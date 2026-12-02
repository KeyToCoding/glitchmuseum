import { canonicalize, fingerprintBundle } from "./fingerprint.js";
import { guardJson, maxPackBytes } from "./input.js";
import {
  bundleSchema,
  exhibitSchema,
  fixtureSchema,
  packSchema,
  portablePackSchema,
} from "./schema.js";
import type { Bundle, Exhibit, Fixture, Pack, PortablePack } from "./schema.js";

export function validateExhibit(input: unknown): Exhibit {
  guardJson(input);
  return exhibitSchema.parse(input);
}

export function validateFixture(input: unknown): Fixture {
  guardJson(input);
  return fixtureSchema.parse(input);
}

export function validateBundle(input: unknown): Bundle {
  guardJson(input);
  const bundle = bundleSchema.parse(input);
  const { exhibit, failing, corrected } = bundle;
  if (failing.exhibitId !== exhibit.id || corrected.exhibitId !== exhibit.id) {
    throw new Error("Fixture exhibit IDs must match the exhibit.");
  }
  if (canonicalize(exhibit.events) !== canonicalize(failing.events)) {
    throw new Error("The exhibit timeline must match the failing fixture.");
  }
  for (const fixture of [failing, corrected]) {
    if (
      canonicalize(exhibit.initialState) !== canonicalize(fixture.initialState)
    ) {
      throw new Error(
        "Paired fixtures must share the exhibit's initial state.",
      );
    }
  }
  if (
    exhibit.fingerprint &&
    exhibit.fingerprint !== fingerprintBundle(bundle)
  ) {
    throw new Error(
      "The exhibit fingerprint does not match the paired content.",
    );
  }
  return bundle;
}

export function loadPack(input: unknown): Pack {
  guardJson(input);
  const pack = packSchema.parse(input);
  if (
    new Set(pack.exhibits.map(({ id }) => id)).size !== pack.exhibits.length
  ) {
    throw new Error("A pack must contain unique exhibit IDs.");
  }
  for (const { assertionIds } of pack.exhibits) {
    if (assertionIds && new Set(assertionIds).size !== assertionIds.length) {
      throw new Error("Pack assertion selections must be unique.");
    }
  }
  return pack;
}

export function loadPortablePack(input: unknown): PortablePack {
  guardJson(input, maxPackBytes);
  const parsed = portablePackSchema.parse(input);
  const pack = loadPack(parsed.pack);
  const bundles = parsed.bundles.map(validateBundle);
  const supplied = new Map(
    bundles.map((bundle) => [bundle.exhibit.id, bundle]),
  );
  if (
    supplied.size !== bundles.length ||
    bundles.length !== pack.exhibits.length
  ) {
    throw new Error(
      "Portable pack data must contain exactly one bundle for each exhibit.",
    );
  }
  for (const selection of pack.exhibits) {
    const bundle = supplied.get(selection.id);
    if (!bundle)
      throw new Error("Portable pack is missing exhibit " + selection.id + ".");
    if (
      selection.assertionIds?.some(
        (id) => !bundle.exhibit.assertions.some((item) => item.id === id),
      )
    ) {
      throw new Error("Portable pack selects an unknown assertion.");
    }
  }
  return { pack, bundles };
}
