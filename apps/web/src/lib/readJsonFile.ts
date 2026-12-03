import { maxJsonBytes, parseJson } from "glitchmuseum-core";

export async function readJsonFile(file: File) {
  if (file.size > maxJsonBytes)
    throw new Error("Choose a JSON file of at most 1 MiB.");
  const text = new TextDecoder("utf-8", { fatal: true }).decode(
    await file.arrayBuffer(),
  );
  return parseJson(text);
}
