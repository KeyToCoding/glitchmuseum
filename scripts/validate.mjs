import { createRegistry } from "glitchmuseum-core";
import { readCatalog } from "./catalog.mjs";
import { checkSchemas } from "./schema.mjs";

const { bundles, packs } = await readCatalog({
  stamp: process.argv.includes("--stamp"),
});
createRegistry(bundles, packs);
await checkSchemas();
console.log(
  "Validated " +
    bundles.length +
    " paired exhibits and " +
    packs.length +
    " packs.",
);
