import { loadPack, validateBundle } from "glitchmuseum-core";
import type { Exhibit, Pack } from "glitchmuseum-core";

const data = import.meta.glob("../../../../exhibits/*/*.json", {
  eager: true,
  import: "default",
});
const manifests = import.meta.glob("../../../../packs/*.json", {
  eager: true,
  import: "default",
});

export const bundles = Object.keys(data)
  .filter((path) => path.endsWith("/exhibit.json"))
  .sort()
  .map((path) => {
    const folder = path.slice(0, -"exhibit.json".length);
    return validateBundle({
      exhibit: data[path],
      failing: data[folder + "failing.json"],
      corrected: data[folder + "corrected.json"],
    });
  });
export const packs = Object.values(manifests).map(loadPack);

export function packDownload(pack: Pack) {
  return {
    pack,
    bundles: bundles.filter(({ exhibit }) =>
      pack.exhibits.some(({ id }) => id === exhibit.id),
    ),
  };
}

export const exhibitRoute = ({ slug }: Exhibit) => "/museum/" + slug;
export const provenance = {
  synthetic: "Synthetic",
  "documented-incident": "Documented incident",
  "contributed-trace": "Contributed trace",
} as const;
export const verification = {
  unverified: "Unverified",
  "fixture-verified": "Fixture verified",
  "independently-reproduced": "Independently reproduced",
} as const;

const repo = import.meta.env.VITE_GITHUB_REPOSITORY;
export const repositoryUrl =
  typeof repo === "string" && /^[a-z\d_.-]+\/[a-z\d_.-]+$/i.test(repo)
    ? "https://github.com/" + repo
    : null;

export function relatedExhibits(exhibit: Exhibit) {
  return bundles
    .filter(({ exhibit: other }) => other.id !== exhibit.id)
    .map(({ exhibit: other }) => ({
      exhibit: other,
      score: other.tags.filter((tag) => exhibit.tags.includes(tag)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.exhibit);
}
