import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";
import { guardJson } from "./input.js";
import type { Bundle } from "./schema.js";

function serialize(input: unknown): string {
  if (Array.isArray(input)) return "[" + input.map(serialize).join(",") + "]";
  if (typeof input === "object" && input !== null) {
    return (
      "{" +
      Object.entries(input)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([key, value]) => JSON.stringify(key) + ":" + serialize(value))
        .join(",") +
      "}"
    );
  }
  return JSON.stringify(input) as string;
}

export function canonicalize(input: unknown): string {
  guardJson(input);
  return serialize(input);
}

export function digestJson(input: unknown): string {
  return (
    "sha256:" +
    bytesToHex(sha256(new TextEncoder().encode(canonicalize(input))))
  );
}

export function fingerprintBundle(bundle: Bundle): string {
  const exhibit = { ...bundle.exhibit };
  delete exhibit.fingerprint;
  return digestJson({
    exhibit,
    failing: bundle.failing,
    corrected: bundle.corrected,
  });
}
