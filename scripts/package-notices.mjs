import { copyFile } from "node:fs/promises";

const workspace = process.argv[2];
if (!["core", "cli", "spec", "mcp-server"].includes(workspace))
  throw new Error("Unknown package workspace.");
for (const name of ["LICENSE", "NOTICE"]) {
  await copyFile(
    new URL("../" + name, import.meta.url),
    new URL("../packages/" + workspace + "/" + name, import.meta.url),
  );
}
