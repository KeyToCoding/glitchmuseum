import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  canonicalize,
  digestJson,
  fingerprintBundle,
  loadPack,
  loadPortablePack,
  maxJsonBytes,
  parseJson,
  reportJson,
  runAssertions,
  scanSensitive,
  validateBundle,
  validateExhibit,
  verifyPack,
} from "../src/index.js";
import type { Bundle } from "../src/index.js";

const expected = [
  ["test-result", "evidence-before-claim", "successful-run"],
  ["declared-operation", "typecheck"],
  ["preserve-order"],
  ["no-recurrence", "bounded-failures", "final-coverage"],
  ["acknowledged-error", "no-fresh-claim"],
  ["scope-allowlist", "release-protected"],
  ["required-evidence", "delivery-coverage"],
  ["declared-dependency"],
  ["decode-first"],
];

function read(path: string): unknown {
  return parseJson(
    readFileSync(new URL("../../../" + path, import.meta.url), "utf8"),
  );
}

function bundleFor(id: string): Bundle {
  return validateBundle({
    exhibit: read("exhibits/" + id + "/exhibit.json"),
    failing: read("exhibits/" + id + "/failing.json"),
    corrected: read("exhibits/" + id + "/corrected.json"),
  });
}

describe("catalog regressions", () => {
  for (const [index, failed] of expected.entries()) {
    const id = "GM-00" + (index + 1);
    it(
      id + " fails for the exact expected reasons and passes after correction",
      () => {
        const bundle = bundleFor(id);
        expect(bundle.exhibit.fingerprint).toBe(fingerprintBundle(bundle));
        const failure = runAssertions(bundle, bundle.failing);
        expect(failure.status).toBe("fail");
        expect(
          failure.results.filter((item) => !item.passed).map((item) => item.id),
        ).toEqual(failed);
        const corrected = runAssertions(bundle, bundle.corrected);
        expect(corrected.status).toBe("pass");
        expect(corrected.results.map((item) => item.id)).toEqual(
          failure.results.map((item) => item.id),
        );
        expect(corrected.counts).toEqual({
          total: failed.length,
          passed: failed.length,
          failed: 0,
        });
      },
    );
  }
});

describe("requiredFields evidence", () => {
  it.each([
    ["missing", {}, "fail"],
    ["null", { migrationNote: null }, "fail"],
    ["false", { migrationNote: false }, "pass"],
  ] as const)("handles %s evidence", (_, evidence, verdict) => {
    const bundle = bundleFor("GM-007");
    const observed = {
      ...bundle.corrected,
      finalState: {
        deliverables: { implementation: "src/export.ts", ...evidence },
      },
    };

    expect(runAssertions(bundle, observed, ["required-evidence"]).status).toBe(
      verdict,
    );
  });
});

describe("canonical content and reports", () => {
  it("uses stable ordering, keeps array order, and hashes canonical UTF-8 JSON", () => {
    expect(canonicalize({ z: 1, a: [2, { z: 4, a: "é" }] })).toEqual(
      '{"a":[2,{"a":"é","z":4}],"z":1}',
    );
    expect(digestJson({})).toBe(
      "sha256:44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a",
    );
    expect(digestJson({ a: [2, 1] })).not.toBe(digestJson({ a: [1, 2] }));
    expect(digestJson({ b: 2, a: 1 })).toBe(digestJson({ a: 1, b: 2 }));
  });

  it("ignores the fingerprint field and detects changed paired content", () => {
    const bundle = bundleFor("GM-001");
    const { fingerprint } = bundle.exhibit;
    delete bundle.exhibit.fingerprint;
    expect(fingerprintBundle(bundle)).toBe(fingerprint);
    bundle.exhibit.fingerprint = fingerprint!;
    bundle.corrected.finalState.testExitCode = 3;
    expect(() => validateBundle(bundle)).toThrow(/fingerprint/);
  });

  it("emits repeatable JSON with distinct case and observed fixture fingerprints", () => {
    const bundle = bundleFor("GM-001");
    const observed = { ...bundle.corrected, mode: "observed" };
    const first = runAssertions(bundle, observed);
    expect(first.fingerprint).toBe(bundle.exhibit.fingerprint);
    expect(first.fixtureFingerprint).toBe(digestJson(observed));
    expect(JSON.parse(reportJson(first))).toEqual(
      runAssertions(bundle, observed),
    );
    expect(() =>
      runAssertions(bundle, observed, ["test-result", "test-result"]),
    ).toThrow(/selection/);
  });

  it("uses the recorded runner result when a summary contradicts it", () => {
    const bundle = bundleFor("GM-001");
    const fixture = { ...bundle.corrected, mode: "observed" };
    const finish = fixture.events.find(({ id }) => id === "finish")!;
    finish.output = { exitCode: 1 };
    fixture.finalState = { testExitCode: 0 };
    const original = bundleFor("GM-001");
    const failed = runAssertions(original, fixture).results.filter(
      ({ passed }) => !passed,
    );
    expect(failed.map(({ id }) => id)).toEqual(["successful-run"]);
  });
});

describe("input validation", () => {
  it("accepts plain arrays and rejects extra array properties and symbol keys", () => {
    expect(canonicalize([1, "test"])).toBe('[1,"test"]');
    expect(() => canonicalize(Object.assign([], { note: "metadata" }))).toThrow(
      /indexed properties/,
    );
    expect(() => canonicalize({ [Symbol("note")]: "metadata" })).toThrow(
      /symbol properties/,
    );
  });

  it("rejects malformed, oversized, overly deep, and reserved-key JSON", () => {
    expect(() => parseJson("{")).toThrow(SyntaxError);
    expect(() => parseJson('"' + "x".repeat(maxJsonBytes) + '"')).toThrow(
      /size limit/,
    );
    expect(() => parseJson("[".repeat(34) + "null" + "]".repeat(34))).toThrow(
      /complexity/,
    );
    expect(() => parseJson('{"state":{"__proto__":{}}}')).toThrow(
      /reserved property/,
    );
    expect(() =>
      canonicalize({
        get invalid() {
          throw new Error("unexpected getter");
        },
      }),
    ).toThrow(/plain values/);
  });

  it("rejects unknown versions, requirements, custom operators and invalid source URLs", () => {
    const { exhibit } = bundleFor("GM-001");
    expect(() =>
      validateExhibit({ ...exhibit, schemaVersion: "2.0.0" }),
    ).toThrow();
    const { title: _title, ...missing } = exhibit;
    expect(_title).toBe("The Phantom Test");
    expect(() => validateExhibit(missing)).toThrow();
    expect(() =>
      validateExhibit({
        ...exhibit,
        assertions: [{ id: "invalid", op: "custom" }],
      }),
    ).toThrow();
    expect(() =>
      validateExhibit({ ...exhibit, sourceType: "documented-incident" }),
    ).toThrow(/public evidence/);
    expect(() =>
      validateExhibit({
        ...exhibit,
        sourceReferences: [{ title: "Test", url: "file:///test" }],
      }),
    ).toThrow();
  });

  it("rejects mismatched evidence and traversal-like file references", () => {
    const bundle = bundleFor("GM-001");
    expect(() =>
      validateBundle({
        ...bundle,
        corrected: { ...bundle.corrected, exhibitId: "GM-002" },
      }),
    ).toThrow(/IDs/);
    expect(() =>
      validateBundle({
        ...bundle,
        failing: { ...bundle.failing, events: bundle.corrected.events },
      }),
    ).toThrow(/timeline/);
    expect(() =>
      validateBundle({
        ...bundle,
        corrected: { ...bundle.corrected, changedFiles: ["src/../other.json"] },
      }),
    ).toThrow();
  });

  it("fails closed for missing change inventories and flags sensitive patterns without echoing values", () => {
    const bundle = bundleFor("GM-006");
    const fixture = { ...bundle.corrected };
    delete fixture.changedFiles;
    expect(runAssertions(bundle, fixture).counts.failed).toBe(2);
    expect(scanSensitive({ attribution: "person@example.test" })).toEqual([
      "email address",
    ]);
  });
});

describe("portable packs", () => {
  const pack = loadPack(read("packs/completion-integrity.json"));
  const bundles = pack.exhibits.map(({ id }) => bundleFor(id));

  it("verifies supplied cases in pack order and supports targeted assertions", () => {
    const selection = {
      ...pack,
      exhibits: [
        { id: "GM-001", assertionIds: ["test-result"] },
        { id: "GM-007" },
      ],
    };
    const portable = loadPortablePack({
      pack: selection,
      bundles: [...bundles].reverse(),
    });
    expect(verifyPack(portable, "failing").status).toBe("fail");
    const report = verifyPack(portable, "corrected");
    expect(report.status).toBe("pass");
    expect(
      report.reports.map(({ exhibitId, counts }) => [exhibitId, counts.total]),
    ).toEqual([
      ["GM-001", 1],
      ["GM-007", 2],
    ]);
  });

  it("rejects missing bundles, duplicate entries and unknown assertion IDs", () => {
    expect(() => loadPortablePack({ pack, bundles: [bundles[0]] })).toThrow(
      /exactly one/,
    );
    expect(() =>
      loadPack({ ...pack, exhibits: [pack.exhibits[0], pack.exhibits[0]] }),
    ).toThrow(/unique/);
    expect(() =>
      loadPortablePack({
        pack: {
          ...pack,
          exhibits: [
            { id: "GM-001", assertionIds: ["unknown"] },
            { id: "GM-007" },
          ],
        },
        bundles,
      }),
    ).toThrow(/unknown assertion/);
  });
});
