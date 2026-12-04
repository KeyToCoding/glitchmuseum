import { mkdir, writeFile } from "node:fs/promises";
import { readCatalog } from "./catalog.mjs";

const destination = process.argv[2] ?? "cli";
const directories = {
  cli: "../packages/cli/data/",
  "mcp-server": "../packages/mcp-server/dist/",
  vscode: "../packages/vscode/dist/",
};
if (!Object.hasOwn(directories, destination))
  throw new Error("Unknown catalog destination.");
const output = new URL(directories[destination], import.meta.url);
await mkdir(output, { recursive: true });
await writeFile(
  new URL("catalog.json", output),
  JSON.stringify(await readCatalog()) + "\n",
);
