import { FlaskConical } from "lucide-react";
import { Lab } from "../components/Lab";
import { LocalLab } from "../components/LocalLab";
import { bundles } from "../lib/catalog";

export default function Demo() {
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
