import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Braces,
  Box,
  FlaskConical,
  Terminal,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Artifact } from "../components/Artifact";
import { ExhibitCard } from "../components/ExhibitCard";
import { LocalLab } from "../components/LocalLab";
import { Lab } from "../components/Lab";
import { bundles, packs } from "../lib/catalog";

const steps = [
  ["Explore", "Discover a failure pattern and read the evidence behind it."],
  [
    "Reproduce",
    "Walk the timeline and run the same checks against both fixtures.",
  ],
  [
    "Prevent",
    "Export the case and run it against evidence from your own project.",
  ],
];
const tools = [
  {
    icon: Braces,
    name: "GlitchSpec",
    description:
      "An open JSON contract for traces, assertions, and versioned cases.",
    link: "/spec",
  },
  {
    icon: Box,
    name: "Glitch Packs",
    description:
      "Download related regression cases together and run them locally.",
    link: "/packs",
  },
  {
    icon: Terminal,
    name: "CLI & TypeScript API",
    description:
      "Use the same deterministic runner in a terminal, a test suite, or CI.",
    link: "/toolkit",
  },
];

export function Home() {
  const featured = bundles.filter(({ exhibit }) =>
    ["GM-001", "GM-002", "GM-005"].includes(exhibit.id),
  );
  const demo = bundles.find(({ exhibit }) => exhibit.id === "GM-001")!;
  const verified = bundles.filter(
    ({ exhibit }) => exhibit.verificationStatus !== "unverified",
  ).length;
  return (
    <>
      <section className="hero shell">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="pixel" /> Open-source agent reliability
          </p>
          <h1>
            AI makes mistakes.
            <br />
            <span>Let’s make every one count.</span>
          </h1>
          <p className="hero-lede">
            Explore the failures. Replay the evidence. Turn every glitch into a
            regression test.
          </p>
          <div className="actions">
            <Link className="button primary" to="/museum">
              Explore the Museum <ArrowRight size={18} />
            </Link>
            <Link className="button subtle" to="/lab">
              Run Your First Test <FlaskConical size={17} />
            </Link>
          </div>
        </div>
        <Artifact />
      </section>
      <div className="stats">
        <div className="shell stat-grid">
          <div>
            <strong>{String(bundles.length).padStart(2, "0")}</strong>
            <span>Cataloged exhibits</span>
          </div>
          <div>
            <strong>{String(verified).padStart(2, "0")}</strong>
            <span>Verified fixture pairs</span>
          </div>
          <div>
            <strong>{String(packs.length).padStart(2, "0")}</strong>
            <span>Glitch Packs</span>
          </div>
          <div className="stats-caption">
            <span className="pixel" /> Explore. Reproduce. Prevent.
          </div>
        </div>
      </div>
      <section className="shell section">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <BookOpen size={15} /> The collection
            </p>
            <h2>Featured exhibits</h2>
          </div>
          <Link className="text-link" to="/museum">
            View entire collection <ArrowRight size={17} />
          </Link>
        </div>
        <div className="cards">
          {featured.map(({ exhibit }) => (
            <ExhibitCard key={exhibit.id} exhibit={exhibit} />
          ))}
        </div>
      </section>
      <section className="how">
        <div className="shell section">
          <div className="section-head">
            <div>
              <h2>How it works</h2>
              <p>Every AI mistake deserves a regression test.</p>
            </div>
          </div>
          <ol className="steps">
            {steps.map(([title, copy], index) => (
              <li key={title}>
                <span className="step-number">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="shell section">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <FlaskConical size={15} /> Live checks · {demo.exhibit.id}
            </p>
            <h2>Failure-to-Fix Lab</h2>
            <p>
              {demo.exhibit.title} checks whether a completion claim has a
              recorded test result.
            </p>
          </div>
          <ArrowDown className="section-arrow" size={30} aria-hidden="true" />
        </div>
        <Lab bundle={demo} />
      </section>
      <section className="toolkit-band">
        <div className="shell section">
          <div className="section-head">
            <div>
              <h2>Open-source developer toolkit</h2>
              <p>Bring the failure evidence into your own workflow.</p>
            </div>
          </div>
          <div className="tool-grid">
            {tools.map(({ icon: Icon, name, description, link }) => (
              <Link key={name} to={link} className="tool-entry">
                <Icon aria-hidden="true" size={24} />
                <h3>{name}</h3>
                <p>{description}</p>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="shell section contribution">
        <div>
          <h2>Contribute an exhibit</h2>
          <p>
            Describe a recurring failure, pair it with corrected evidence, and
            write a check someone else can reuse.
          </p>
        </div>
        <Link to="/contribute" className="button subtle">
          Contribution guide <ArrowRight size={18} />
        </Link>
      </section>
    </>
  );
}

export function Demo() {
  const bundle = bundles.find(({ exhibit }) => exhibit.id === "GM-001")!;
  return (
    <section className="shell inner-page">
      <p className="eyebrow">
        <FlaskConical size={17} /> {bundle.exhibit.id}
      </p>
      <h1>Failure-to-Fix Lab</h1>
      <p className="page-intro">
        Run the same checks against the two fixtures for The Phantom Test.
      </p>
      <Lab bundle={bundle} />
      <LocalLab />
    </section>
  );
}
