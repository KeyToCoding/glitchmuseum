import { lstat, readFile, readdir, writeFile } from "node:fs/promises";
import {
  fingerprintBundle,
  loadPack,
  loadPortablePack,
  maxJsonBytes,
  parseJson,
  runAssertions,
  scanSensitive,
  validateBundle,
} from "glitchmuseum-core";

const exhibitsRoot = new URL("../exhibits/", import.meta.url);
const packsRoot = new URL("../packs/", import.meta.url);
async function read(url) {
  const stat = await lstat(url);
  if (!stat.isFile() || stat.size > maxJsonBytes) {
    throw new Error(
      "Expected a bounded, regular catalog file: " + url.pathname,
    );
  }
  return parseJson(await readFile(url, "utf8"));
}

export async function readCatalog({ stamp = false } = {}) {
  for (const name of ["exhibits", "packs"]) {
    if (!(await lstat(new URL("../" + name, import.meta.url))).isDirectory()) {
      throw new Error("Expected a catalog directory: " + name);
    }
  }
  const cases = (await readdir(exhibitsRoot, { withFileTypes: true }))
    .filter(
      (entry) => entry.isDirectory() && /^GM-[0-9]{3,8}$/.test(entry.name),
    )
    .map((entry) => entry.name)
    .sort();
  if (!cases.length)
    throw new Error("The catalog must include at least one exhibit.");
  const bundles = [];
  const slugs = new Set();
  for (const id of cases) {
    const directory = new URL(id + "/", exhibitsRoot);
    const exhibitFile = new URL("exhibit.json", directory);
    const [exhibit, failing, corrected] = await Promise.all([
      read(exhibitFile),
      read(new URL("failing.json", directory)),
      read(new URL("corrected.json", directory)),
    ]);
    if (stamp) delete exhibit.fingerprint;
    const bundle = validateBundle({ exhibit, failing, corrected });
    if (bundle.exhibit.id !== id || slugs.has(bundle.exhibit.slug)) {
      throw new Error("Exhibit paths, IDs and unique slugs must agree.");
    }
    slugs.add(bundle.exhibit.slug);
    if (!stamp && !bundle.exhibit.fingerprint)
      throw new Error("Missing fingerprint for " + id);
    if (scanSensitive(bundle).length)
      throw new Error("Potential sensitive data in " + id);
    if (
      runAssertions(bundle, bundle.failing).status !== "fail" ||
      runAssertions(bundle, bundle.corrected).status !== "pass"
    ) {
      throw new Error("Expected failing and corrected verdicts for " + id);
    }
    if (stamp) {
      exhibit.fingerprint = fingerprintBundle(bundle);
      await writeFile(exhibitFile, JSON.stringify(exhibit, null, 2) + "\n");
      bundle.exhibit.fingerprint = exhibit.fingerprint;
    }
    bundles.push(bundle);
  }

  const packs = [];
  for (const filename of (await readdir(packsRoot))
    .filter((name) => /^[a-z0-9-]+\.json$/.test(name))
    .sort()) {
    const pack = loadPack(await read(new URL(filename, packsRoot)));
    if (filename !== pack.id + ".json")
      throw new Error("Pack filename and ID must agree.");
    loadPortablePack({
      pack,
      bundles: bundles.filter((bundle) =>
        pack.exhibits.some(({ id }) => id === bundle.exhibit.id),
      ),
    });
    packs.push(pack);
  }
  return { bundles, packs };
}
