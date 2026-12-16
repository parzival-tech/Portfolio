"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  STUDIO_ACCENT_CSS_VAR,
  type ProjectCaseStudy,
  type V1ProjectId,
} from "@open-studio/portfolio-schema";

function InspectorBody({
  project,
  indexNumber,
  totalCount,
  onOpenProject,
}: {
  project: ProjectCaseStudy;
  indexNumber: number;
  totalCount: number;
  onOpenProject: (id: V1ProjectId) => void;
}) {
  return (
    <div className="overflow-hidden rounded-[var(--studio-rounded-panel)] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] shadow-[0_14px_34px_rgba(24,25,31,0.08)]">
      {/* Tinted top header matching qEo1F */}
      <div
        className="relative flex min-h-[168px] items-end justify-between gap-4 p-6"
        style={{ backgroundColor: STUDIO_ACCENT_CSS_VAR[project.accentToken] }}
      >
        <div>
          <div className="font-mono text-xs font-semibold text-[var(--studio-colors-ink-secondary)]">
            {String(indexNumber).padStart(2, "0")} / {String(totalCount).padStart(2, "0")}
          </div>
          <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--studio-colors-ink)] sm:text-4xl">
            {project.title}
          </h3>
        </div>

        <img
          src={project.thumbnailUrl}
          alt={`${project.title} artwork`}
          width={112}
          height={112}
          className="h-24 w-24 shrink-0 object-contain drop-shadow-md sm:h-28 sm:w-28"
        />
      </div>

      {/* Properties, summary, outcomes, actions */}
      <div className="space-y-5 p-5 sm:p-[var(--studio-spacing-panel-inset)]">
        <div>
          <div className="mb-2 font-mono text-xs font-semibold uppercase tracking-wide text-[var(--studio-colors-ink-muted)]">
            Project
          </div>
          <dl className="m-0 divide-y divide-[var(--studio-colors-line-panel)] overflow-hidden rounded-xl bg-[var(--studio-colors-surface-inset)] text-sm">
            <div className="grid grid-cols-[90px_1fr] gap-2 px-3.5 py-2.5">
              <dt className="font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                Client
              </dt>
              <dd className="m-0 font-medium text-[var(--studio-colors-ink)]">
                {project.eyebrow}
              </dd>
            </div>
            <div className="grid grid-cols-[90px_1fr] gap-2 px-3.5 py-2.5">
              <dt className="font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                Role
              </dt>
              <dd className="m-0 font-medium text-[var(--studio-colors-ink)]">
                {project.role}
              </dd>
            </div>
            <div className="grid grid-cols-[90px_1fr] gap-2 px-3.5 py-2.5">
              <dt className="font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                Type
              </dt>
              <dd className="m-0 font-medium text-[var(--studio-colors-ink)]">
                {project.category}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <div className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wide text-[var(--studio-colors-ink-muted)]">
            Summary
          </div>
          <p className="m-0 text-sm leading-relaxed text-[var(--studio-colors-ink-secondary)]">
            {project.summary}
          </p>
        </div>

        <div>
          <div className="mb-2 font-mono text-xs font-semibold uppercase tracking-wide text-[var(--studio-colors-ink-muted)]">
            Outcome
          </div>
          <div className="grid grid-cols-2 gap-3">
            {project.metrics.slice(0, 2).map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl bg-[var(--studio-colors-surface-inset)] p-3.5"
              >
                <div className="font-mono text-xl font-bold tracking-tight text-[var(--studio-colors-ink)]">
                  {metric.value}
                </div>
                <div className="mt-1 text-xs text-[var(--studio-colors-ink-secondary)]">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => onOpenProject(project.id as V1ProjectId)}
            className="min-h-[48px] flex-1 cursor-pointer rounded-[var(--studio-rounded-action)] bg-[var(--studio-colors-selection)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--studio-colors-atomic-hover)] active:bg-[var(--studio-colors-atomic-pressed)]"
          >
            {project.depth === "deep" ? `Open ${project.primaryActionLabel.toLowerCase()}` : "Open summary"} →
          </button>
          <a
            href={`/projects/${project.id}`}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-[var(--studio-rounded-action)] bg-[var(--studio-colors-action-quiet)] px-4 text-sm font-semibold text-[var(--studio-colors-selection)] no-underline transition-colors hover:bg-[var(--studio-colors-selection-row)]"
          >
            Read case study ↗
          </a>
        </div>
      </div>
    </div>
  );
}

export function LayersView({
  projects,
  selectedProjectId,
  mobileInspectorOpen,
  onSelectProject,
  onMobileInspectorChange,
  onOpenProject,
}: {
  projects: readonly ProjectCaseStudy[];
  selectedProjectId: V1ProjectId;
  mobileInspectorOpen: boolean;
  onSelectProject: (id: V1ProjectId) => void;
  onMobileInspectorChange: (open: boolean) => void;
  onOpenProject: (id: V1ProjectId) => void;
}) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    [selectedProjectId]: true,
  });

  const selectedIndex = Math.max(
    0,
    projects.findIndex((p) => p.id === selectedProjectId)
  );
  const selectedProject = projects[selectedIndex] ?? projects[0]!;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRowKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
    id: V1ProjectId
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = projects[(idx + 1) % projects.length];
      if (next) onSelectProject(next.id as V1ProjectId);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prev = projects[(idx - 1 + projects.length) % projects.length];
      if (prev) onSelectProject(prev.id as V1ProjectId);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setExpandedIds((prev) => ({ ...prev, [id]: true }));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setExpandedIds((prev) => ({ ...prev, [id]: false }));
    } else if (event.key === "Enter") {
      event.preventDefault();
      onOpenProject(id);
    }
  };

  return (
    <div className="studio-dot-grid min-h-[calc(100svh-68px)] px-3 pt-6 pb-32 sm:px-6 lg:px-10">
      <div className="mx-auto grid max-w-7xl items-start gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(380px,500px)]">
        {/* Left: Layer tree */}
        <section aria-labelledby="layers-heading">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 px-1">
            <h1
              id="layers-heading"
              className="m-0 text-3xl font-bold tracking-tight text-[var(--studio-colors-ink)] sm:text-4xl"
            >
              Layers
            </h1>
            <span className="font-mono text-xs font-medium text-[var(--studio-colors-ink-secondary)]">
              {projects.length} frames · 1 selected
            </span>
          </div>

          <ol className="m-0 list-none space-y-2 p-0">
            {projects.map((project, idx) => {
              const id = project.id as V1ProjectId;
              const isSelected = id === selectedProjectId;
              const isExpanded = Boolean(expandedIds[id]);

              return (
                <li
                  key={id}
                  className={`relative rounded-xl transition-colors ${
                    isSelected
                      ? "bg-[var(--studio-colors-selection-row)] ring-2 ring-[var(--studio-colors-selection)]"
                      : "bg-[var(--studio-colors-surface)]/85 ring-1 ring-[var(--studio-colors-line-panel)] hover:bg-[var(--studio-colors-surface)]"
                  }`}
                >
                  {/* Selection handles on active row */}
                  {isSelected && (
                    <>
                      <span className="pointer-events-none absolute -top-1 -left-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -top-1 -right-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -bottom-1 -left-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -bottom-1 -right-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
                    </>
                  )}

                  <div className="flex min-h-[64px] items-center gap-2 px-2 py-2 sm:min-h-[80px] sm:px-3">
                    {/* Separate disclosure control per DESIGN.md */}
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-label={`${isExpanded ? "Collapse" : "Expand"} ${project.title} details`}
                      onClick={() => toggleExpand(id)}
                      className="inline-flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-sm font-semibold text-[var(--studio-colors-ink-secondary)] hover:bg-black/5"
                    >
                      <span aria-hidden="true">{isExpanded ? "▾" : "▸"}</span>
                    </button>

                    {/* Named selection control */}
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onKeyDown={(e) => handleRowKeyDown(e, idx, id)}
                      onClick={() => {
                        onSelectProject(id);
                        if (window.innerWidth < 1024) {
                          onMobileInspectorChange(true);
                        }
                      }}
                      className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-between gap-3 rounded-lg px-2 text-left"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <img
                          src={project.thumbnailUrl}
                          alt=""
                          aria-hidden="true"
                          width={44}
                          height={44}
                          className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
                        />
                        <span className="min-w-0">
                          <span className="block text-lg font-semibold tracking-tight text-[var(--studio-colors-ink)] sm:text-2xl">
                            {project.title}
                          </span>
                          <span className="block text-xs font-medium text-[var(--studio-colors-ink-secondary)] sm:hidden">
                            {project.client}
                          </span>
                        </span>
                      </span>

                      <span className="flex shrink-0 items-center gap-3">
                        <span className="hidden text-sm font-medium text-[var(--studio-colors-ink-secondary)] sm:inline">
                          {project.client}
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs font-medium text-[var(--studio-colors-ink-muted)] sm:text-sm"
                        >
                          {project.index}
                        </span>
                      </span>
                    </button>
                  </div>

                  {/* Expanded child layer items matching qEo1F */}
                  {isExpanded && (
                    <div className="border-t border-[var(--studio-colors-selection)]/20 bg-[var(--studio-colors-selection-tree)] px-4 py-3 text-sm">
                      <ul className="m-0 list-none space-y-2 p-0">
                        <li className="flex items-baseline justify-between gap-4">
                          <span className="text-[var(--studio-colors-ink)]">
                            {project.oneLiner}
                          </span>
                          <span className="shrink-0 font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                            Text
                          </span>
                        </li>
                        {project.metrics.slice(0, 2).map((metric) => (
                          <li
                            key={metric.label}
                            className="flex items-baseline justify-between gap-4"
                          >
                            <span className="text-[var(--studio-colors-ink-secondary)]">
                              <strong className="font-mono text-[var(--studio-colors-ink)]">
                                {metric.value}
                              </strong>{" "}
                              {metric.label}
                            </span>
                            <span className="shrink-0 font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                              Figure
                            </span>
                          </li>
                        ))}
                        <li className="flex items-center justify-between gap-4 pt-1">
                          <button
                            type="button"
                            onClick={() => onOpenProject(id)}
                            className="min-h-[44px] cursor-pointer text-left text-sm font-semibold text-[var(--studio-colors-selection)] underline-offset-4 hover:underline"
                          >
                            Open {project.title} ({project.primaryActionLabel})
                          </button>
                          <span className="shrink-0 font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                            {project.depth === "deep" ? "Demo" : "Summary"}
                          </span>
                        </li>
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          <p className="mt-4 hidden px-2 font-mono text-xs text-[var(--studio-colors-ink-muted)] lg:block">
            ↑ ↓ to move &nbsp;·&nbsp; → to expand &nbsp;·&nbsp; Enter to open
          </p>
        </section>

        {/* Right: Inline desktop inspector (lg+) */}
        <aside aria-label="Selected project inspector" className="hidden lg:sticky lg:top-24 lg:block">
          <InspectorBody
            project={selectedProject}
            indexNumber={selectedIndex + 1}
            totalCount={projects.length}
            onOpenProject={onOpenProject}
          />
        </aside>
      </div>

      {/* Mobile / Narrow Modal Inspector (@base-ui/react Dialog) */}
      <Dialog.Root
        open={mobileInspectorOpen}
        onOpenChange={onMobileInspectorChange}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden" />
          <Dialog.Popup className="fixed inset-x-3 bottom-3 z-50 max-h-[85svh] overflow-y-auto rounded-[var(--studio-rounded-panel)] bg-[var(--studio-colors-surface)] p-4 shadow-2xl lg:hidden">
            <div className="mb-3 flex items-center justify-between gap-2">
              <Dialog.Title className="m-0 text-lg font-bold text-[var(--studio-colors-ink)]">
                {selectedProject.title}
              </Dialog.Title>
              <Dialog.Close className="min-h-[44px] min-w-[44px] cursor-pointer rounded-full bg-[var(--studio-colors-surface-inset)] px-3.5 text-sm font-semibold text-[var(--studio-colors-ink)]">
                Close
              </Dialog.Close>
            </div>
            <InspectorBody
              project={selectedProject}
              indexNumber={selectedIndex + 1}
              totalCount={projects.length}
              onOpenProject={(id) => {
                onMobileInspectorChange(false);
                onOpenProject(id);
              }}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
