import { mkdir, writeFile } from "node:fs/promises";
import { readCatalog } from "./catalog.mjs";

const output = new URL("../packages/cli/data/", import.meta.url);
await mkdir(output, { recursive: true });
await writeFile(
  new URL("catalog.json", output),
  JSON.stringify(await readCatalog()) + "\n",
);
