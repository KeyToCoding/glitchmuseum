import { constants } from "node:fs";
import { lstat, open, realpath } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { maxPackBytes, parseJson } from "glitchmuseum-core";

function within(root: string, file: string) {
  const path = relative(root, file);
  return path !== ".." && !path.startsWith(".." + sep) && !isAbsolute(path);
}

export async function readLocalJson(argument: string): Promise<unknown> {
  const root = await realpath(process.cwd());
  const requested = resolve(root, argument);
  if (
    !within(root, requested) ||
    relative(root, requested).includes(":") ||
    !requested.toLowerCase().endsWith(".json")
  ) {
    throw new Error("Select a JSON file inside the working directory.");
  }
  const file = await realpath(requested).catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
      const displayPath = isAbsolute(argument)
        ? relative(root, requested)
        : argument;
      throw new Error(
        `Cannot find ${JSON.stringify(displayPath)} in the current working directory.`,
      );
    },
  );
  if (!within(root, file) || !file.toLowerCase().endsWith(".json")) {
    throw new Error(
      "The resolved JSON file must stay inside the working directory.",
    );
  }
  if (!(await lstat(file)).isFile())
    throw new Error("Expected a regular JSON file.");
  const handle = await open(
    file,
    constants.O_RDONLY |
      (constants.O_NONBLOCK ?? 0) |
      (constants.O_NOFOLLOW ?? 0),
  );
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size > maxPackBytes)
      throw new Error("Expected a regular JSON file no larger than 8 MiB.");
    const buffer = Buffer.alloc(stat.size + 1);
    let offset = 0;
    while (offset < buffer.length) {
      const { bytesRead } = await handle.read(
        buffer,
        offset,
        buffer.length - offset,
        offset,
      );
      if (bytesRead === 0) break;
      offset += bytesRead;
    }
    if (offset > stat.size)
      throw new Error("JSON file changed during the read.");
    return parseJson(
      new TextDecoder("utf-8", { fatal: true }).decode(
        buffer.subarray(0, offset),
      ),
      maxPackBytes,
    );
  } finally {
    await handle.close();
  }
}
