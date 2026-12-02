export const maxJsonBytes = 1_048_576;
export const maxPackBytes = 8 * maxJsonBytes;
const encoder = new TextEncoder();
const blockedKeys = new Set(["__proto__", "prototype", "constructor"]);

export function guardJson(input: unknown, limit = maxJsonBytes): void {
  const ancestors = new Set<object>();
  let nodes = 0;
  let byteCount = 0;

  function visit(value: unknown, depth: number) {
    if (++nodes > 100_000 || depth > 32)
      throw new Error("JSON exceeds the complexity limit.");
    if (typeof value === "string") {
      if (value.length > limit - byteCount)
        throw new Error("JSON exceeds the size limit.");
      byteCount += encoder.encode(JSON.stringify(value)).length;
    } else if (
      value === null ||
      typeof value === "boolean" ||
      (typeof value === "number" && Number.isFinite(value))
    ) {
      byteCount += JSON.stringify(value).length;
    } else if (typeof value === "object" && value !== null) {
      if (ancestors.has(value)) throw new Error("JSON cannot contain cycles.");
      if (Object.getOwnPropertySymbols(value).length)
        throw new Error("JSON cannot contain symbol properties.");
      ancestors.add(value);
      byteCount += 2;
      if (Array.isArray(value)) {
        if (value.length > 10_000)
          throw new Error("JSON array exceeds the item limit.");
        if (
          Object.getPrototypeOf(value) !== Array.prototype ||
          Object.getOwnPropertyNames(value).length !== value.length + 1
        ) {
          throw new Error(
            "JSON arrays require plain values and indexed properties.",
          );
        }
        byteCount += Math.max(0, value.length - 1);
        for (let index = 0; index < value.length; index++) {
          const descriptor = Object.getOwnPropertyDescriptor(value, index);
          if (!descriptor || !("value" in descriptor))
            throw new Error("JSON arrays require plain values.");
          visit(descriptor.value, depth + 1);
        }
      } else {
        const prototype = Object.getPrototypeOf(value);
        if (prototype !== Object.prototype && prototype !== null)
          throw new Error("Expected a plain JSON object.");
        const descriptors = Object.entries(
          Object.getOwnPropertyDescriptors(value),
        );
        byteCount += Math.max(0, descriptors.length - 1);
        for (const [key, descriptor] of descriptors) {
          if (blockedKeys.has(key))
            throw new Error("JSON contains a reserved property.");
          if (!descriptor.enumerable || !("value" in descriptor))
            throw new Error("JSON objects require enumerable plain values.");
          if (key.length > limit - byteCount)
            throw new Error("JSON exceeds the size limit.");
          byteCount += encoder.encode(JSON.stringify(key)).length + 1;
          visit(descriptor.value, depth + 1);
        }
      }
      ancestors.delete(value);
    } else {
      throw new Error("Expected a JSON value.");
    }
    if (byteCount > limit) throw new Error("JSON exceeds the size limit.");
  }

  visit(input, 0);
}

export function parseJson(text: string, limit = maxJsonBytes): unknown {
  if (text.length > limit || encoder.encode(text).length > limit)
    throw new Error("JSON exceeds the file size limit.");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new SyntaxError("Invalid JSON syntax.");
  }
  guardJson(data, limit);
  return data;
}

const sensitivePatterns = [
  ["private key", /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/u],
  [
    "credential-like token",
    /\b(?:gh[pousr]_[A-Za-z0-9]{30,255}|github_pat_[A-Za-z0-9_]{30,255}|sk-(?:ant-|proj-)?[A-Za-z0-9_-]{24,255}|AKIA[A-Z0-9]{16})\b/u,
  ],
  [
    "email address",
    /(?:^|[^A-Z0-9._%+-])[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,253}\.[A-Z]{2,63}\b/iu,
  ],
] as const;

export function scanSensitive(input: unknown): string[] {
  guardJson(input, maxPackBytes);
  const text = JSON.stringify(input);
  return sensitivePatterns
    .filter(([, pattern]) => pattern.test(text))
    .map(([label]) => label);
}
