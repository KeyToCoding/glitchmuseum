import { readFile, writeFile } from "node:fs/promises";
import { z } from "zod";
import {
  exhibitSchema,
  fixtureSchema,
  bundleSchema,
  packSchema,
  portablePackSchema,
  registrySchema,
} from "glitchmuseum-core";

export async function checkSchemas(write = false) {
  const schemas = {
    exhibit: exhibitSchema,
    fixture: fixtureSchema,
    bundle: bundleSchema,
    pack: packSchema,
    "portable-pack": portablePackSchema,
    registry: registrySchema,
  };

  for (const [name, schema] of Object.entries(schemas)) {
    const output = new URL(
      "../packages/spec/" + name + ".schema.json",
      import.meta.url,
    );
    const expected = JSON.stringify(z.toJSONSchema(schema), null, 2) + "\n";
    if (write) await writeFile(output, expected);
    else if ((await readFile(output, "utf8")) !== expected)
      throw new Error("Stale JSON Schema: " + name);
  }
}

if (process.argv.includes("--write")) await checkSchemas(true);
