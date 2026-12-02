import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { Exhibit } from "glitchmuseum-core";
import { exhibitRoute, provenance, verification } from "../lib/catalog";

export function ExhibitCard({
  exhibit,
  headingLevel = 3,
}: {
  exhibit: Exhibit;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="exhibit-card">
      <div className="card-index">
        <span>{exhibit.id}</span>
        <span className={"severity " + exhibit.severity}>
          {exhibit.severity}
        </span>
      </div>
      <div className="card-details">
        <p className="card-category">{exhibit.category}</p>
        <Heading className="card-title">
          <Link to={exhibitRoute(exhibit)}>
            {exhibit.title}
            <ArrowUpRight size={19} aria-hidden="true" />
          </Link>
        </Heading>
        <p>{exhibit.summary}</p>
      </div>
      <div className="card-footer">
        <span>{provenance[exhibit.sourceType]}</span>
        <span>{verification[exhibit.verificationStatus]}</span>
      </div>
    </article>
  );
}
