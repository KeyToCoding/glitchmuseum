import { lazy, Suspense, useState } from "react";
import { ArrowDown, ArrowRight, Github } from "lucide-react";
import { Link } from "react-router-dom";
import { ExhibitCard } from "../components/ExhibitCard";
import { Lab } from "../components/Lab";
import { bundles, exhibitRoute, repositoryUrl } from "../lib/catalog";

const Artifact = lazy(() =>
  import("../components/Artifact").then(({ Artifact }) => ({
    default: Artifact,
  })),
);
const demo = bundles.find(({ exhibit }) => exhibit.id === "GM-001")!;
const featuredIds = new Set(["GM-001", "GM-002", "GM-005"]);
const featured = bundles.filter(({ exhibit }) => featuredIds.has(exhibit.id));

export function Home() {
  const [artifactOpen, setArtifactOpen] = useState(false);

  return (
    <>
      <section className="hero shell">
        <div className="hero-copy">
          <h1>Turn AI agent failures into reproducible regression tests.</h1>
          <p className="hero-lede">
            Check recorded tool calls, results, and completion claims against a
            versioned contract. Replay a failure here, then run the same checks
            in CI.
          </p>
          <div className="actions">
            <button
              className="button primary"
              type="button"
              onClick={() => {
                document.getElementById("home-demo")?.focus();
              }}
            >
              Try the live test <ArrowDown size={16} aria-hidden="true" />
            </button>
            {repositoryUrl && (
              <a className="button subtle" href={repositoryUrl}>
                <Github size={17} aria-hidden="true" /> View source
              </a>
            )}
          </div>
        </div>

        <section className="hero-demo" aria-labelledby="home-demo">
          <div className="hero-demo-heading">
            <div>
              <p>{demo.exhibit.id} · Synthetic fixture</p>
              <h2 id="home-demo" tabIndex={-1}>
                {demo.exhibit.title}
              </h2>
            </div>
            <Link className="text-link" to={exhibitRoute(demo.exhibit)}>
              View timeline <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <p className="hero-demo-instruction">
            An agent claims tests passed. Run both fixtures to see what the
            evidence supports.
          </p>
          <Lab bundle={demo} />
        </section>
      </section>

      <section className="shell section home-workflow">
        <div className="section-head">
          <div>
            <h2>Bring your own evidence</h2>
            <p>Traces stay in your browser. The evaluator runs offline.</p>
          </div>
        </div>
        <div className="hero-install">
          <code>npm install --save-dev --save-exact glitchmuseum@0.3.0</code>
          <Link to="/toolkit">
            Quick start <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <ol className="workflow-list">
          <li>
            <Link to="/studio">
              <strong>Import a trace in Studio</strong>
              <span>
                Review redactions and edit the checks for the events you expect.
              </span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </li>
          <li>
            <Link to="/lab">
              <strong>Check the contract in the Lab</strong>
              <span>
                Verify a bundle against its fixtures or attach evidence from
                your own run.
              </span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </li>
          <li>
            <Link to="/toolkit">
              <strong>Run it in CI</strong>
              <span>
                Install the CLI or use the GitHub Action with a pinned contract
                and observed fixture.
              </span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </li>
        </ol>
      </section>

      <section className="shell section home-collection">
        <div className="section-head">
          <h2>Cases from the Museum</h2>
          <Link className="text-link" to="/museum">
            Browse all exhibits <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="cards">
          {featured.map(({ exhibit }) => (
            <ExhibitCard key={exhibit.id} exhibit={exhibit} />
          ))}
        </div>
        <div className="home-catalog-links">
          <Link className="text-link" to="/packs">
            Download Glitch Packs <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link className="text-link" to="/spec">
            Read the JSON specification{" "}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="shell section contribution">
        <div>
          <h2>Contribute an exhibit</h2>
          <p>
            Pair a failure with corrected evidence and a check others can run.
          </p>
        </div>
        <Link to="/contribute" className="button subtle">
          Contribution guide <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
      <details
        className="shell museum-artwork"
        onToggle={(event) => setArtifactOpen(event.currentTarget.open)}
      >
        <summary>Museum artwork</summary>
        {artifactOpen && (
          <Suspense fallback={null}>
            <Artifact />
          </Suspense>
        )}
      </details>
    </>
  );
}
