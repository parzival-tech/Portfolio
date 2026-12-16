import {
  PORTFOLIO_PROFILE,
  STUDIO_ACCENT_CSS_VAR,
  getProjectSummaries,
} from "@open-studio/portfolio-schema";

export default function HomePage() {
  const projects = getProjectSummaries();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="mb-10 border-b border-[var(--studio-colors-line-panel)] pb-8">
        <p className="font-mono text-sm text-[var(--studio-colors-ink-muted)]">
          {PORTFOLIO_PROFILE.location}
        </p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[var(--studio-colors-ink)]">
          {PORTFOLIO_PROFILE.name}
        </h1>
        <p className="mt-3 max-w-2xl text-lg font-medium text-[var(--studio-colors-ink-secondary)]">
          {PORTFOLIO_PROFILE.headline}
        </p>
      </header>

      <section aria-labelledby="projects-heading">
        <div className="mb-6 flex items-baseline justify-between">
          <h2
            id="projects-heading"
            className="text-2xl font-bold tracking-tight text-[var(--studio-colors-ink)]"
          >
            Open Studio · Selected Work
          </h2>
          <span className="font-mono text-sm text-[var(--studio-colors-ink-muted)]">
            {projects.length} layers
          </span>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <li
              key={project.id}
              className="rounded-[var(--studio-rounded-panel)] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-[var(--studio-spacing-panel-inset)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center rounded-[var(--studio-rounded-badge)] px-2.5 py-1 text-xs font-semibold text-[var(--studio-colors-ink)]"
                  style={{ backgroundColor: STUDIO_ACCENT_CSS_VAR[project.accentToken] }}
                >
                  {project.eyebrow}
                </span>
                <span className="font-mono text-sm text-[var(--studio-colors-ink-muted)]">
                  {project.index}
                </span>
              </div>
              <h3 className="mt-3 text-xl font-semibold tracking-tight text-[var(--studio-colors-ink)]">
                {project.title}
              </h3>
              <p className="mt-1 text-sm text-[var(--studio-colors-ink-secondary)]">
                {project.oneLiner}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
