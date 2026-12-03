import { mkdir, writeFile } from "node:fs/promises";
import { readCatalog } from "./catalog.mjs";

const destination = process.argv[2] ?? "cli";
if (destination !== "cli" && destination !== "mcp-server")
  throw new Error("Unknown catalog destination.");
const output = new URL(
  destination === "cli"
    ? "../packages/cli/data/"
    : "../packages/mcp-server/dist/",
  import.meta.url,
);
await mkdir(output, { recursive: true });
await writeFile(
  new URL("catalog.json", output),
  JSON.stringify(await readCatalog()) + "\n",
);
