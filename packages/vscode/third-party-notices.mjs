import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const notices = await Promise.all(
  ["zod", "@noble/hashes"].map(async (dependency) => {
    for (const root of require.resolve.paths(dependency) ?? []) {
      try {
        return (
          dependency +
          "\n\n" +
          (await readFile(join(root, dependency, "LICENSE"), "utf8"))
        );
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }
    throw new Error("Missing bundled license for " + dependency);
  }),
);
await writeFile(
  new URL("./dist/third-party-licenses.txt", import.meta.url),
  notices.join("\n\n"),
);
