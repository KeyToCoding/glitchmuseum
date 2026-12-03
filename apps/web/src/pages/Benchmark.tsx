import { useState } from "react";
import { benchmarkCatalog } from "glitchmuseum-core";
import { bundles } from "../lib/catalog";
import { downloadJson } from "../lib/download";

export default function Benchmark() {
  const [results, setResults] = useState<ReturnType<typeof benchmarkCatalog>>();
  const detected = results?.filter((result) => result.detected).length ?? 0;
  return (
    <section className="shell inner-page">
      <h1>Benchmark Lab</h1>
      <p className="page-intro">
        Check that the local evaluator detects each recorded regression and
        accepts its paired correction.
      </p>
      <p>
        Each fixture is warmed up once and measured seven times. The timings
        describe this browser and device.
      </p>
      <button
        className="button primary"
        onClick={() => setResults(benchmarkCatalog(bundles))}
      >
        Run catalog benchmark
      </button>
      {results && (
        <>
          <p role="status">
            {detected}/{results.length} pairs detected
          </p>
          <table className="workbench-table">
            <caption>Median check time in milliseconds</caption>
            <thead>
              <tr>
                <th scope="col">Exhibit</th>
                <th scope="col">Original</th>
                <th scope="col">Correction</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result) => (
                <tr key={result.exhibitId}>
                  <th scope="row">{result.exhibitId}</th>
                  <td>
                    {result.failing.status.toUpperCase()}{" "}
                    <span className="measure">
                      {result.failing.medianMs?.toFixed(2)} ms
                    </span>
                  </td>
                  <td>
                    {result.corrected.status.toUpperCase()}{" "}
                    <span className="measure">
                      {result.corrected.medianMs?.toFixed(2)} ms
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            className="button subtle"
            onClick={() =>
              downloadJson("glitchmuseum-benchmark.json", {
                samples: 7,
                count: detected,
                cases: results,
              })
            }
          >
            Download benchmark results
          </button>
        </>
      )}
    </section>
  );
}
