import {
  compareEvidence,
  maxJsonBytes,
  parseJson,
  runAssertions,
  validateBundle,
} from "glitchmuseum-core";

export async function exchange() {
  const maxBytes = 4 * maxJsonBytes;
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    const data = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    size += data.length;
    if (size > maxBytes) throw new Error("Bridge request exceeds 4 MiB.");
    chunks.push(data);
  }
  const input = parseJson(
    new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks)),
    maxBytes,
  );
  if (!input || typeof input !== "object")
    throw new Error("Expected a JSON bridge request.");
  const request = input as Record<string, unknown>;
  switch (request.operation) {
    case "validate": {
      const { exhibit } = validateBundle(request.bundle);
      return { valid: true, exhibitId: exhibit.id, revision: exhibit.revision };
    }
    case "verify":
      return runAssertions(request.bundle, request.fixture);
    case "compare":
      return compareEvidence(request.before, request.after, request.bundle);
    default:
      throw new Error("Unknown bridge operation.");
  }
}
