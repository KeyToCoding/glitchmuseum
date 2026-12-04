import { z } from "zod";
import { schemaVersion, sourceTypes, verificationStatuses } from "./schema.js";
import type { Bundle, Pack } from "./schema.js";

const bundleEntry = z.strictObject({
  kind: z.literal("bundle"),
  id: z.string().regex(/^GM-[0-9]{3,8}$/),
  title: z.string().min(1),
  revision: z.number().int().positive(),
  compatibleWith: z.literal(schemaVersion),
  authors: z.array(z.string().min(1)).min(1),
  sourceType: z.enum(sourceTypes),
  verificationStatus: z.enum(verificationStatuses),
  sourceLicense: z.string().nullable(),
  sourceReferences: z.array(z.url({ protocol: /^https$/ })),
  fingerprint: z.string().regex(/^sha256:[a-f0-9]{64}$/),
});
const packEntry = z.strictObject({
  kind: z.literal("pack"),
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  version: z.string().min(1),
  compatibleWith: z.literal(schemaVersion),
  exhibits: z.array(z.string().regex(/^GM-[0-9]{3,8}$/)).min(1),
});
export const registrySchema = z.strictObject({
  format: z.literal("glitchmuseum-registry-v1"),
  entries: z.array(z.discriminatedUnion("kind", [bundleEntry, packEntry])),
});

export function createRegistry(
  bundles: readonly Bundle[],
  packs: readonly Pack[],
) {
  return registrySchema.parse({
    format: "glitchmuseum-registry-v1",
    entries: [
      ...bundles.map(({ exhibit }) => ({
        kind: "bundle",
        id: exhibit.id,
        title: exhibit.title,
        revision: exhibit.revision,
        compatibleWith: exhibit.schemaVersion,
        authors: exhibit.authors,
        sourceType: exhibit.sourceType,
        verificationStatus: exhibit.verificationStatus,
        sourceLicense: exhibit.sourceLicense,
        sourceReferences: exhibit.sourceReferences.map(({ url }) => url),
        fingerprint: exhibit.fingerprint,
      })),
      ...packs.map((pack) => ({
        kind: "pack",
        id: pack.id,
        title: pack.title,
        version: pack.version,
        compatibleWith: pack.schemaVersion,
        exhibits: pack.exhibits.map(({ id }) => id),
      })),
    ],
  });
}
