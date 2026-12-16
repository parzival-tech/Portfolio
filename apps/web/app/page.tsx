import {
  PORTFOLIO_PROFILE,
  getPublishedCaseStudies,
} from "@open-studio/portfolio-schema";
import { OpenStudioShell } from "../components/OpenStudioShell.tsx";
import { buildPortfolioJsonLd } from "../lib/json-ld.ts";

export default function HomePage() {
  const siteUrl =
    process.env.SITE_URL?.trim().replace(/\/+$/, "") || "http://localhost:3000";
  const apiUrl =
    process.env.API_URL?.trim().replace(/\/+$/, "") || "http://localhost:8787";
  const projects = getPublishedCaseStudies();
  const jsonLd = buildPortfolioJsonLd({ siteUrl, apiUrl });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Semantic SSR catalog preserved for crawlers, screen readers, and no-JS agents */}
      <nav aria-label="Case study permalinks" className="sr-only">
        <h2>{PORTFOLIO_PROFILE.name} — Selected Case Studies</h2>
        <p>{PORTFOLIO_PROFILE.headline}</p>
        <ul>
          {projects.map((project) => (
            <li key={project.id}>
              <a href={`/projects/${project.id}`}>
                {project.title} ({project.eyebrow}) — {project.oneLiner}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <OpenStudioShell />
    </>
  );
}
