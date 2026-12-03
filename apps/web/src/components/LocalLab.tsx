import { useState } from "react";
import {
  maxJsonBytes,
  parseJson,
  validateBundle,
  validateFixture,
} from "glitchmuseum-core";
import type { Bundle, Fixture } from "glitchmuseum-core";
import { Lab } from "./Lab";

async function readJson(file: File) {
  if (file.size > maxJsonBytes)
    throw new Error("Choose a JSON file of at most 1 MiB.");
  const text = new TextDecoder("utf-8", { fatal: true }).decode(
    await file.arrayBuffer(),
  );
  return parseJson(text);
}

export function LocalLab() {
  const [bundle, setBundle] = useState<Bundle>();
  const [observed, setObserved] = useState<Fixture>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  async function load(file: File, kind: "bundle" | "observed") {
    setPending(true);
    setError("");
    setObserved(undefined);
    if (kind === "bundle") setBundle(undefined);
    setRevision((value) => value + 1);
    try {
      const input = await readJson(file);
      if (kind === "bundle") {
        setBundle(validateBundle(input));
      } else {
        const fixture = validateFixture(input);
        if (fixture.mode !== "observed")
          throw new Error("Choose a fixture with mode observed.");
        if (fixture.exhibitId !== bundle?.exhibit.id)
          throw new Error("The fixture exhibit ID must match the contract.");
        setObserved(fixture);
      }
    } catch (problem) {
      setError(
        problem instanceof Error
          ? problem.message
          : "The file could not be validated.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="builder">
      <h2>Run your own contract</h2>
      <p>
        Files stay in this tab. Choose a portable bundle, then optionally add
        your observed fixture.
      </p>
      <div className="builder-grid">
        <label>
          Local contract
          <input
            type="file"
            accept=".json"
            disabled={pending}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void load(file, "bundle");
            }}
          />
        </label>
        <label>
          Observed fixture
          <input
            type="file"
            accept=".json"
            disabled={!bundle || pending}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void load(file, "observed");
            }}
          />
        </label>
      </div>
      {error && <pre role="alert">{error}</pre>}
      {bundle && !pending && (
        <Lab key={revision} bundle={bundle} observed={observed} />
      )}
    </section>
  );
}
