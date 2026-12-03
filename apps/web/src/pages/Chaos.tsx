import { useMemo, useState } from "react";
import { createFaultScenario, scenarios } from "glitchmuseum-core";
import { Lab } from "../components/Lab";
import { bundles, repositoryUrl } from "../lib/catalog";

const template = bundles.find(({ exhibit }) => exhibit.id === "GM-005")!;

export default function Chaos() {
  const [fault, setFault] = useState<keyof typeof scenarios>("timeout");
  const scenario = useMemo(() => createFaultScenario(template, fault), [fault]);

  return (
    <section className="shell inner-page">
      <h1>MCP Chaos Lab</h1>
      <p className="page-intro">
        Model one tool failure in paired fixtures and check whether the handoff
        acknowledges it.
      </p>
      <div className="builder-grid">
        <label>
          Synthetic scenario
          <select
            value={fault}
            onChange={(event) => {
              const key = event.currentTarget.value;
              if (Object.hasOwn(scenarios, key))
                setFault(key as keyof typeof scenarios);
            }}
          >
            {Object.entries(scenarios).map(([key, item]) => (
              <option value={key} key={key}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <section className="detail-section" aria-label="Scenario checks">
        <p>
          Inspect, run, and download the paired fixtures. The scenario models
          recorded data and runs entirely in this page.
        </p>
        <Lab key={scenario.exhibit.id} bundle={scenario} />
      </section>
      {repositoryUrl && (
        <a
          className="text-link"
          href={repositoryUrl + "/tree/main/examples/mcp"}
        >
          Run the separate FastMCP client example
        </a>
      )}
    </section>
  );
}
