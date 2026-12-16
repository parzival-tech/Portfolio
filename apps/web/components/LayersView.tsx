"use client";

import { useCallback, useEffect, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  STUDIO_ACCENT_CSS_VAR,
  type ProjectCaseStudy,
  type V1ProjectId,
} from "@open-studio/portfolio-schema";

const PROJECT_ARTWORK: Record<V1ProjectId, string> = {
  yunque: "/assets/coqui/coqui-neutral.png",
  arecibo: "/assets/miniatures/arecibo.png",
  ceiba: "/assets/miniatures/ceiba.png",
  morro: "/assets/miniatures/morro.png",
  "planning-toolkit": "/assets/miniatures/planning-toolkit.png",
};

const DEMO_ROW_LABEL: Record<V1ProjectId, string> = {
  yunque: "Agent run · pixel eval fixes a 36 px gap",
  arecibo: "Agent run · audience question",
  ceiba: "Discovery · stakeholder priorities",
  morro: "Release gate · defect triage",
  "planning-toolkit": "Skill chain · notes to tickets",
};

function LayersStackIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
      <path d="m3 12 9 4.5 9-4.5" />
      <path d="m3 16.5 9 4.5 9-4.5" />
    </svg>
  );
}

function SmallCursorYou() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none hidden items-start gap-0.5 sm:inline-flex"
    >
      <svg width="16" height="19" viewBox="0 0 34 40" fill="none">
        <path
          d="M2 2l30 22-13 1-7 13z"
          fill="#245CFF"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <span className="mt-3 rounded-md bg-[var(--studio-colors-selection)] px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
        You
      </span>
    </span>
  );
}

function InspectorBody({
  project,
  onOpenProject,
  onBackMobile,
}: {
  project: ProjectCaseStudy;
  onOpenProject: (id: V1ProjectId) => void;
  onBackMobile?: () => void;
}) {
  const artwork = PROJECT_ARTWORK[project.id as V1ProjectId];
  const accentVar = STUDIO_ACCENT_CSS_VAR[project.accentToken];

  return (
    <div className="flex flex-col overflow-hidden rounded-[var(--studio-rounded-panel)] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] shadow-[0_14px_38px_rgba(24,25,31,0.08)]">
      {/* Tinted dotted hero banner matching ggDVZ / qEo1F / OCsu7 */}
      <div
        style={{
          backgroundColor: accentVar,
          backgroundImage:
            "radial-gradient(circle, rgba(24, 25, 31, 0.14) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
        className="relative flex min-h-[196px] items-end justify-between gap-4 px-7 pt-6 pb-6"
      >
        <div className="flex min-h-[148px] flex-col justify-between">
          <div className="flex flex-col items-start gap-3">
            {onBackMobile && (
              <button
                type="button"
                onClick={onBackMobile}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-white/95 px-3.5 text-xs font-semibold text-[var(--studio-colors-ink)] shadow-xs"
              >
                <span aria-hidden="true">‹</span>
                <span>Layers</span>
              </button>
            )}
            <span className="font-mono text-xs font-medium tracking-wider text-[var(--studio-colors-ink)]/75">
              {project.index} / 05
            </span>
          </div>

          <h3 className="m-0 text-[42px] font-extrabold leading-[1.02] tracking-[-0.04em] text-[var(--studio-colors-ink)]">
            {project.title}
          </h3>
        </div>

        <img
          src={artwork}
          alt={`${project.title} artwork`}
          width={148}
          height={148}
          className="h-[138px] w-[138px] shrink-0 object-contain drop-shadow-[0_12px_20px_rgba(24,25,31,0.16)]"
        />
      </div>

      {/* Inspector content */}
      <div className="space-y-5 p-6 sm:p-7">
        {/* Project metadata rows */}
        <div>
          <div className="mb-2 text-xs font-medium text-[var(--studio-colors-ink-muted)]">
            Project
          </div>
          <dl className="divide-y divide-[var(--studio-colors-line-panel)] rounded-2xl bg-[var(--studio-colors-surface-inset)] px-4">
            <div className="flex items-baseline gap-4 py-2.5 text-sm">
              <dt className="w-14 shrink-0 text-[var(--studio-colors-ink-muted)]">
                Client
              </dt>
              <dd className="m-0 font-medium text-[var(--studio-colors-ink)]">
                {project.eyebrow}
              </dd>
            </div>
            <div className="flex items-baseline gap-4 py-2.5 text-sm">
              <dt className="w-14 shrink-0 text-[var(--studio-colors-ink-muted)]">
                Role
              </dt>
              <dd className="m-0 font-medium text-[var(--studio-colors-ink)]">
                {project.role}
              </dd>
            </div>
            <div className="flex items-baseline gap-4 py-2.5 text-sm">
              <dt className="w-14 shrink-0 text-[var(--studio-colors-ink-muted)]">
                Type
              </dt>
              <dd className="m-0 font-medium text-[var(--studio-colors-ink)]">
                {project.category}
              </dd>
            </div>
          </dl>
        </div>

        {/* Summary */}
        <div>
          <div className="mb-1.5 text-xs font-medium text-[var(--studio-colors-ink-muted)]">
            Summary
          </div>
          <p className="m-0 text-[16.5px] font-medium leading-snug tracking-[-0.015em] text-[var(--studio-colors-ink)]">
            {project.oneLiner}
          </p>
          <p className="mt-1.5 mb-0 text-[13.5px] leading-relaxed text-[var(--studio-colors-ink-secondary)]">
            {project.summary}
          </p>
        </div>

        {/* Outcome 2-up metric tiles */}
        <div>
          <div className="mb-2 text-xs font-medium text-[var(--studio-colors-ink-muted)]">
            Outcome
          </div>
          <div className="grid grid-cols-2 gap-3">
            {project.metrics.slice(0, 2).map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl bg-[var(--studio-colors-surface-inset)] px-4 py-3.5"
              >
                <div className="text-[28px] font-extrabold leading-tight tracking-[-0.03em] text-[var(--studio-colors-ink)]">
                  {metric.value}
                </div>
                <div className="mt-1 text-xs leading-snug text-[var(--studio-colors-ink-secondary)]">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom action row (Open project ↓ + Read the case study ↗) */}
        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onOpenProject(project.id as V1ProjectId)}
            className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--studio-rounded-action)] bg-[var(--studio-colors-selection)] px-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-[var(--studio-colors-atomic-hover)] active:bg-[var(--studio-colors-atomic-pressed)]"
          >
            <span>Open project</span>
            <span aria-hidden="true">↓</span>
          </button>
          <a
            href={`/projects/${project.id}`}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--studio-rounded-action)] bg-[var(--studio-colors-action-quiet)] px-3 text-[13.5px] font-semibold text-[var(--studio-colors-selection)] no-underline transition-colors hover:bg-[var(--studio-colors-selection-row)]"
          >
            <span>Read the case study</span>
            <span aria-hidden="true">↗</span>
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
  const [expandedIds, setExpandedIds] = useState<Set<V1ProjectId>>(
    () => new Set([selectedProjectId])
  );

  // Keep selected project expanded in tree when selection shifts
  useEffect(() => {
    setExpandedIds((prev) => {
      if (prev.has(selectedProjectId)) return prev;
      return new Set([selectedProjectId]);
    });
  }, [selectedProjectId]);

  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) ?? projects[0]!;

  const toggleExpand = useCallback((id: V1ProjectId) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleTreeKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = projects.findIndex((p) => p.id === selectedProjectId);
    if (currentIndex === -1) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = projects[(currentIndex + 1) % projects.length];
      if (next) onSelectProject(next.id as V1ProjectId);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prev =
        projects[(currentIndex - 1 + projects.length) % projects.length];
      if (prev) onSelectProject(prev.id as V1ProjectId);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setExpandedIds((prev) => new Set(prev).add(selectedProjectId));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.delete(selectedProjectId);
        return next;
      });
    } else if (event.key === "Enter") {
      event.preventDefault();
      onOpenProject(selectedProjectId);
    }
  };

  return (
    <div className="studio-dot-grid min-h-[calc(100svh-64px)] px-4 pt-6 pb-32 sm:px-8 lg:px-12 lg:pt-8">
      <div className="mx-auto grid max-w-[1340px] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-12">
        {/* Left: Open borderless Figma Layers tree directly on dotted canvas (qEo1F / ggDVZ / E0lS40) */}
        <section
          aria-label="Layers"
          onKeyDown={handleTreeKeyDown}
          className="space-y-4"
        >
          <div className="flex items-baseline justify-between gap-4 px-1">
            <div className="flex items-center gap-3 text-[var(--studio-colors-ink)]">
              <LayersStackIcon />
              <h1 className="m-0 text-[30px] font-bold tracking-[-0.04em] sm:text-[37px]">
                Layers
              </h1>
            </div>
            <span className="font-mono text-xs text-[var(--studio-colors-ink-muted)] sm:text-[13px]">
              {projects.length} frames &nbsp;·&nbsp; 1 selected
            </span>
          </div>

          <div className="space-y-0.5" role="list">
            {projects.map((project) => {
              const id = project.id as V1ProjectId;
              const isSelected = id === selectedProjectId;
              const isExpanded = expandedIds.has(id);
              const artwork = PROJECT_ARTWORK[id];
              const demoLabel = DEMO_ROW_LABEL[id];

              return (
                <div
                  key={id}
                  role="listitem"
                  className={`relative transition-colors ${
                    isSelected
                      ? "mb-5 border-[1.5px] border-[var(--studio-colors-selection)] bg-[var(--studio-colors-selection-tree)]"
                      : "rounded-xl hover:bg-white/55"
                  }`}
                >
                  {/* 4 square white selection handles + bottom "5 layers" badge on selected row */}
                  {isSelected && (
                    <>
                      <span className="pointer-events-none absolute -top-[5px] -left-[5px] z-10 h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -top-[5px] -right-[5px] z-10 h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -bottom-[5px] -left-[5px] z-10 h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -bottom-[5px] -right-[5px] z-10 h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
                      {isExpanded && (
                        <span className="pointer-events-none absolute -bottom-7 left-1/2 hidden -translate-x-1/2 rounded-md bg-[var(--studio-colors-selection)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white shadow-xs sm:inline-flex">
                          5 layers
                        </span>
                      )}
                    </>
                  )}

                  {/* Main Layer Row (68px desktop, 64px mobile matching ggDVZ) */}
                  <div
                    className={`flex min-h-[64px] items-center gap-1.5 px-2 sm:min-h-[68px] sm:gap-2.5 sm:px-3 ${
                      isSelected
                        ? "bg-[var(--studio-colors-selection-row)]"
                        : ""
                    }`}
                  >
                    {/* Separate disclosure control per DESIGN.md */}
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-label={`${isExpanded ? "Collapse" : "Expand"} ${project.title} details`}
                      onClick={() => toggleExpand(id)}
                      className={`inline-flex h-[44px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-sm transition-colors hover:bg-black/5 ${
                        isSelected
                          ? "text-[var(--studio-colors-selection)]"
                          : "text-[var(--studio-colors-ink-secondary)]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`inline-block transition-transform ${
                          isExpanded ? "rotate-90" : ""
                        }`}
                      >
                        ›
                      </span>
                    </button>

                    {/* Named selection control */}
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        const alreadySelected = id === selectedProjectId;
                        onSelectProject(id);
                        if (
                          typeof window !== "undefined" &&
                          window.innerWidth < 1024
                        ) {
                          if (alreadySelected) {
                            onMobileInspectorChange(true);
                          } else {
                            setExpandedIds(new Set([id]));
                          }
                        }
                      }}
                      className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-between gap-3 rounded-lg px-1 py-2 text-left"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`hidden font-mono text-lg font-medium sm:inline ${
                            isSelected
                              ? "text-[var(--studio-colors-selection)]"
                              : "text-[var(--studio-colors-ink)]/70"
                          }`}
                        >
                          #
                        </span>
                        <img
                          src={artwork}
                          alt=""
                          aria-hidden="true"
                          width={46}
                          height={46}
                          className="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-3">
                            <span className="truncate text-[20px] font-semibold tracking-[-0.03em] text-[var(--studio-colors-ink)] sm:text-[26px]">
                              {project.title}
                            </span>
                            {isSelected && <SmallCursorYou />}
                          </div>
                          {/* Client subtitle on phone under title (E0lS40) */}
                          <span className="block truncate text-xs text-[var(--studio-colors-ink-secondary)] sm:hidden">
                            {project.client}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-baseline gap-3.5 pr-1">
                        <span className="hidden text-sm font-medium text-[var(--studio-colors-ink-secondary)] sm:inline">
                          {project.client}
                        </span>
                        <span
                          className={`font-mono text-xs font-medium sm:text-sm ${
                            isSelected
                              ? "text-[var(--studio-colors-selection)]"
                              : "text-[var(--studio-colors-ink-muted)]"
                          }`}
                        >
                          {project.index}
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* Expanded Figma sublayer tree (T / ❖ / # / # / ↗) */}
                  {isExpanded && (
                    <div className="border-t border-[var(--studio-colors-selection)]/15 px-4 pt-1.5 pb-2.5 sm:px-6">
                      <div className="space-y-0.5 border-l border-[#B8CBFF] pl-4 text-[13.5px] sm:pl-5">
                        {/* 1. Text summary */}
                        <div className="flex items-baseline justify-between gap-3 py-1.5">
                          <div className="flex items-baseline gap-3">
                            <span
                              aria-hidden="true"
                              className="w-4 shrink-0 text-center font-serif text-sm text-[var(--studio-colors-ink-secondary)]"
                            >
                              T
                            </span>
                            <span className="text-[var(--studio-colors-ink)]">
                              {project.oneLiner}
                            </span>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] text-[var(--studio-colors-ink-muted)]">
                            Text
                          </span>
                        </div>

                        {/* 2. Interactive Demo trigger */}
                        <div className="flex items-center justify-between gap-3 py-0.5">
                          <button
                            type="button"
                            onClick={() => onOpenProject(id)}
                            className="flex min-h-[38px] cursor-pointer items-center gap-3 text-left font-medium text-[var(--studio-colors-ink)] hover:text-[var(--studio-colors-selection)]"
                          >
                            <span
                              aria-hidden="true"
                              className="w-4 shrink-0 text-center text-xs text-[var(--studio-colors-ink-secondary)]"
                            >
                              ❖
                            </span>
                            <span>{demoLabel}</span>
                          </button>
                          <span className="shrink-0 font-mono text-[11px] text-[var(--studio-colors-ink-muted)]">
                            Demo
                          </span>
                        </div>

                        {/* 3 & 4. Verified Figures */}
                        {project.metrics.slice(0, 2).map((metric) => (
                          <div
                            key={metric.label}
                            className="flex items-baseline justify-between gap-3 py-1.5"
                          >
                            <div className="flex items-baseline gap-3">
                              <span
                                aria-hidden="true"
                                className="w-4 shrink-0 text-center font-mono text-xs text-[var(--studio-colors-ink-secondary)]"
                              >
                                #
                              </span>
                              <span className="text-[var(--studio-colors-ink)]">
                                <strong className="font-semibold">
                                  {metric.value}
                                </strong>{" "}
                                {metric.label}
                              </span>
                            </div>
                            <span className="shrink-0 font-mono text-[11px] text-[var(--studio-colors-ink-muted)]">
                              Figure
                            </span>
                          </div>
                        ))}

                        {/* 5. Case study link */}
                        <div className="flex items-center justify-between gap-3 py-0.5">
                          <a
                            href={`/projects/${project.id}`}
                            className="flex min-h-[38px] items-center gap-3 font-medium text-[var(--studio-colors-ink)] no-underline hover:text-[var(--studio-colors-selection)]"
                          >
                            <span
                              aria-hidden="true"
                              className="w-4 shrink-0 text-center text-xs text-[var(--studio-colors-ink-secondary)]"
                            >
                              ↗
                            </span>
                            <span>Read the case study</span>
                          </a>
                          <span className="shrink-0 font-mono text-[11px] text-[var(--studio-colors-ink-muted)]">
                            Link
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p className="hidden px-2 pt-4 font-mono text-xs text-[var(--studio-colors-ink-muted)] lg:block">
            ↑ ↓ to move &nbsp;·&nbsp; → to expand &nbsp;·&nbsp; Enter to open
          </p>
          <p className="px-2 pt-3 text-xs text-[var(--studio-colors-ink-secondary)] lg:hidden">
            Tap to expand &nbsp;·&nbsp; Tap again to open
          </p>
        </section>

        {/* Right: Wide-screen Inline Inspector (ggDVZ / qEo1F) */}
        <aside
          aria-label="Selected project inspector"
          className="hidden lg:sticky lg:top-[88px] lg:block"
        >
          <InspectorBody
            project={selectedProject}
            onOpenProject={onOpenProject}
          />
        </aside>
      </div>

      {/* Narrow-screen Modal Inspector via @base-ui/react Dialog (OCsu7) */}
      <Dialog.Root
        open={mobileInspectorOpen}
        onOpenChange={onMobileInspectorChange}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[2px] lg:hidden" />
          <Dialog.Popup className="fixed inset-x-3 top-1/2 z-50 max-h-[90svh] -translate-y-1/2 overflow-y-auto rounded-[var(--studio-rounded-panel)] focus:outline-none lg:hidden">
            <Dialog.Title className="sr-only">
              {selectedProject.title} project inspector
            </Dialog.Title>
            <InspectorBody
              project={selectedProject}
              onBackMobile={() => onMobileInspectorChange(false)}
              onOpenProject={(pid) => {
                onMobileInspectorChange(false);
                onOpenProject(pid);
              }}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
