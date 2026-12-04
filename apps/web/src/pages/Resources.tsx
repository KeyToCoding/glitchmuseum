import { ArrowUpRight, Download } from "lucide-react";
import { ActionGenerator } from "../components/ActionGenerator";
import { Link } from "react-router-dom";
import schemaUrl from "../../../../packages/spec/exhibit.schema.json?url";
import {
  bundles,
  exhibitRoute,
  packDownload,
  packs,
  repositoryUrl,
} from "../lib/catalog";
import { downloadJson } from "../lib/download";

export function Packs() {
  return (
    <section className="shell inner-page">
      <h1>Glitch Packs</h1>
      <p className="page-intro">
        Portable collections of exhibit contracts with both fixture modes
        included.
      </p>
      <div className="pack-grid">
        {packs.map((pack) => (
          <article key={pack.id} className="resource-card">
            <p className="eyebrow">VERSION {pack.version}</p>
            <h2>{pack.title}</h2>
            <p>{pack.description}</p>
            <ul>
              {pack.exhibits.map(({ id }) => {
                const { exhibit } = bundles.find(
                  ({ exhibit }) => exhibit.id === id,
                )!;
                return (
                  <li key={id}>
                    <Link className="text-link" to={exhibitRoute(exhibit)}>
                      {id} · {exhibit.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <pre className="code-block">
              <code>
                {"npx --no-install glitchmuseum pack verify " +
                  pack.id +
                  " --fixture corrected"}
              </code>
            </pre>
            <button
              className="button subtle"
              onClick={() =>
                downloadJson(pack.id + ".json", packDownload(pack))
              }
            >
              <Download size={17} /> Download pack
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Spec() {
  return (
    <section className="shell inner-page prose">
      <h1>GlitchSpec</h1>
      <p className="page-intro">
        An open, versioned JSON format for replay evidence and offline checks.
      </p>
      <p>
        A bundle contains an exhibit, a failing fixture, and a corrected
        fixture. The stable exhibit ID identifies the case. A SHA-256
        fingerprint identifies the exact contents of the bundle.
      </p>
      <h2>Version 1.0.0</h2>
      <p>
        Event order is explicit. Provenance and verification status are
        independent fields. Each check selects an operator and typed operands,
        so the runner can evaluate it without executing supplied code.
      </p>
      <h2>Fingerprints</h2>
      <p>
        The digest covers the exhibit and both fixtures, excluding the exhibit’s
        own fingerprint. Object keys are sorted, array order is preserved, and
        canonical JSON is hashed as UTF-8. A digest identifies matching
        contents.
      </p>
      <a
        className="button subtle"
        href={schemaUrl}
        download="exhibit.schema.json"
      >
        <Download size={17} /> Download exhibit schema
      </a>
      {repositoryUrl && (
        <a
          className="text-link resource-link"
          href={repositoryUrl + "/blob/HEAD/docs/GLITCHSPEC.md"}
        >
          Read the full specification <ArrowUpRight size={17} />
        </a>
      )}
    </section>
  );
}

export function Toolkit() {
  return (
    <section className="shell inner-page prose">
      <h1>Developer toolkit</h1>
      <p className="page-intro">
        Run the museum’s tests locally, or verify evidence collected by your own
        project.
      </p>
      <h2>Run a built-in case</h2>
      <p>
        Install the pinned{" "}
        <a href="https://www.npmjs.com/package/glitchmuseum/v/0.3.0">
          CLI from npm
        </a>{" "}
        with Node.js 24 or 26.
      </p>
      <pre className="code-block">
        <code>
          {[
            "npm install --save-dev --save-exact glitchmuseum@0.3.0",
            "npx --no-install glitchmuseum verify GM-001 --fixture corrected",
            "npx --no-install glitchmuseum verify GM-001 --fixture failing",
          ].join("\n")}
        </code>
      </pre>
      <p>
        Use the{" "}
        <a href="https://github.com/marketplace/actions/glitchmuseum-regression-check">
          GitHub Marketplace Action
        </a>{" "}
        to run the check in CI.
      </p>
      <ActionGenerator />
      <h2>Verify external evidence</h2>
      <p>
        Download a bundle, capture your own events and state as an observed
        fixture, and compare it with the same contract.
      </p>
      <pre className="code-block">
        <code>
          npx --no-install glitchmuseum verify ./GM-001.json --observed
          ./observed.json
        </code>
      </pre>
      <p>
        Exit code 1 indicates a regression. Exit code 2 indicates invalid data
        or an operational error.
      </p>
      <h2>TypeScript API</h2>
      <pre className="code-block">
        <code>
          npm install --save-exact glitchmuseum-core@0.3.0
          glitchmuseum-spec@0.3.0
        </code>
      </pre>
      <p>
        Import <code>runAssertions</code> from <code>glitchmuseum-core</code>{" "}
        and pass the bundle and your fixture. The report carries the verdict,
        individual check results, and fingerprints for the case and supplied
        evidence.
      </p>
      <p>
        View{" "}
        <a href="https://www.npmjs.com/package/glitchmuseum-core/v/0.3.0">
          Core
        </a>{" "}
        and{" "}
        <a href="https://www.npmjs.com/package/glitchmuseum-spec/v/0.3.0">
          Spec
        </a>{" "}
        on npm.
      </p>
      <h2>Other integrations</h2>
      <ul>
        <li>
          <a href="https://pypi.org/project/glitchmuseum/0.3.0/">
            Python SDK on PyPI
          </a>
          . Use Python 3.10 or later and install the Node CLI above.
          <pre className="code-block">
            <code>python -m pip install glitchmuseum==0.3.0</code>
          </pre>
        </li>
        <li>
          <a href="https://registry.modelcontextprotocol.io/v0.1/servers/io.github.fulminegit%2Fglitchmuseum/versions/0.3.0">
            MCP Registry listing
          </a>{" "}
          and{" "}
          <a href="https://www.npmjs.com/package/glitchmuseum-mcp/v/0.3.0">
            MCP server on npm
          </a>
          . Start the server over local stdio.
          <pre className="code-block">
            <code>npx --yes glitchmuseum-mcp@0.3.0</code>
          </pre>
        </li>
        <li>
          <a href="https://marketplace.visualstudio.com/items?itemName=glitchmuseum.glitchmuseum-vscode">
            GlitchMuseum on Visual Studio Marketplace
          </a>{" "}
          or{" "}
          <a href="https://open-vsx.org/extension/glitchmuseum/glitchmuseum-vscode/0.3.0">
            Open VSX
          </a>
          . For offline installation in VS Code 1.100 or later,{" "}
          <a href="https://github.com/fulminegit/glitchmuseum/releases/download/v0.3.0/glitchmuseum-vscode-0.3.0.vsix">
            download the release VSIX
          </a>{" "}
          and choose <strong>Extensions: Install from VSIX</strong>.
        </li>
      </ul>
      <div className="actions">
        <Link className="button subtle" to="/packs">
          Browse Glitch Packs
        </Link>
        {repositoryUrl && (
          <a className="text-link" href={repositoryUrl + "/tree/HEAD/examples"}>
            Integration examples <ArrowUpRight size={17} />
          </a>
        )}
      </div>
    </section>
  );
}

export function Contribute() {
  return (
    <section className="shell inner-page prose">
      <h1>Contribute an exhibit</h1>
      <p className="page-intro">
        Add a clear failure pattern with evidence and a check the community can
        run.
      </p>
      <Link className="button" to="/builder">
        Create an exhibit in the visual builder
      </Link>
      {repositoryUrl && (
        <a
          className="button subtle"
          href={
            repositoryUrl +
            "/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22"
          }
        >
          Browse good first issues
        </a>
      )}
      <ol className="contribute-steps">
        <li>
          Pick a category and describe a behavior that an observable assertion
          can detect.
        </li>
        <li>
          Start with the custom exhibit example. Add failing and corrected
          fixtures and label their provenance.
        </li>
        <li>Remove sensitive data and run the catalog validation and tests.</li>
        <li>
          Open a pull request with the evidence, its license, and the
          limitations of your fixture.
        </li>
      </ol>
      <p>
        Maintainers review cases for provenance, clarity, privacy, and
        deterministic results.
      </p>
      {repositoryUrl && (
        <a
          className="button subtle"
          href={repositoryUrl + "/blob/HEAD/CONTRIBUTING.md"}
        >
          Read the contribution guide <ArrowUpRight size={17} />
        </a>
      )}
    </section>
  );
}
