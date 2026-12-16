"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Toolbar } from "@base-ui/react/toolbar";
import { m, useReducedMotion } from "motion/react";
import {
  PORTFOLIO_PROFILE,
  STUDIO_ACCENT_CSS_VAR,
  type ProjectCaseStudy,
  type V1ProjectId,
} from "@open-studio/portfolio-schema";
import { useCanvasCamera } from "../lib/use-canvas-camera.ts";

interface CardOffset {
  dx: number;
  dy: number;
}

const GRID_STEP = 22;

function snapToGrid(value: number): number {
  return Math.round(value / GRID_STEP) * GRID_STEP;
}

// Desktop studio world coordinates relative to center (balanced for 1280×800–1440×900 without overlapping zoom dock or Coquí)
const DESKTOP_CARD_ANCHORS: Record<
  V1ProjectId,
  { left: number; top: number; rotation: number }
> = {
  yunque: { left: -660, top: -325, rotation: -2.0 },
  arecibo: { left: 265, top: -320, rotation: 1.8 },
  ceiba: { left: -675, top: 75, rotation: -1.8 },
  morro: { left: -195, top: 175, rotation: 1.2 },
  "planning-toolkit": { left: 305, top: 10, rotation: -1.4 },
};

function CardMiniPreview({ project }: { project: ProjectCaseStudy }) {
  switch (project.id) {
    case "yunque":
      return (
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-lg border border-black/10 bg-white p-2">
            <div className="rounded border border-[var(--studio-colors-selection)] bg-[#EDF2FF] px-1.5 py-1">
              <div className="font-bold text-[var(--studio-colors-ink)]">$248</div>
              <div className="mt-1 h-1.5 rounded bg-[var(--studio-colors-selection)]" />
            </div>
            <div className="mt-1 rounded bg-[#FFE8E2] py-0.5 text-center font-mono text-[10px] font-semibold text-[#B8240E]">
              36 px short
            </div>
            <div className="mt-1 font-mono text-[10px] text-[var(--studio-colors-ink-muted)]">
              Prototype · 64 px
            </div>
          </div>
          <div className="rounded-lg border border-black/10 bg-white p-2">
            <div className="rounded border border-[#16A34A] bg-[#EDF2FF] px-1.5 py-1.5">
              <div className="font-bold text-[var(--studio-colors-ink)]">$248</div>
              <div className="mt-1 h-1.5 rounded bg-[var(--studio-colors-selection)]" />
              <div className="mt-1.5 flex justify-between font-mono text-[9px] text-[var(--studio-colors-ink-secondary)]">
                <span>Groceries</span>
                <span>Dining</span>
              </div>
            </div>
            <div className="mt-1 font-mono text-[10px] font-semibold text-[#166534]">
              Fixed · 100 px
            </div>
          </div>
        </div>
      );

    case "arecibo":
      return (
        <div className="grid grid-cols-[1.05fr_1fr] gap-2 text-[11px]">
          <div className="rounded-lg border border-black/10 bg-white p-2">
            <div className="font-semibold text-[var(--studio-colors-ink)]">
              Fan renewals
            </div>
            <div className="mt-1.5 space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="w-12 truncate text-[10px]">Super-fan</span>
                <span className="h-2 flex-1 rounded bg-[#6D28D9]" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-12 truncate text-[10px]">Engaged</span>
                <span className="h-2 w-3/4 rounded bg-[#A78BFA]" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-12 truncate text-[10px]">Casual</span>
                <span className="h-2 w-1/2 rounded bg-[#C4B5FD]" />
              </div>
            </div>
          </div>
          <div className="rounded-lg bg-[var(--studio-colors-tools)] p-2 font-mono text-[9.5px] leading-snug text-[#E2E8F0]">
            <span className="text-[#D9C3FF]">SELECT</span> segment,
            <br />
            AVG(renewed)
            <br />
            <span className="text-[#D9C3FF]">FROM</span> fans
            <br />
            <span className="text-[#D9C3FF]">GROUP BY</span> segment
          </div>
        </div>
      );

    case "ceiba":
      return (
        <div className="grid grid-cols-3 gap-1.5 text-[10.5px]">
          <div className="rounded-lg border-2 border-[var(--studio-colors-selection)] bg-[#FFE5DA] p-2">
            <div className="font-mono text-[9.5px] font-bold text-[var(--studio-colors-ink)]">
              Now
            </div>
            <div className="mt-1 font-medium text-[var(--studio-colors-ink)]">
              Find a doctor
            </div>
          </div>
          <div className="rounded-lg bg-[var(--studio-colors-surface-inset)] p-2">
            <div className="font-mono text-[9.5px] font-semibold text-[var(--studio-colors-ink-muted)]">
              Next
            </div>
            <div className="mt-1 text-[var(--studio-colors-ink-secondary)]">
              Compare plans
            </div>
          </div>
          <div className="rounded-lg bg-[var(--studio-colors-surface-inset)] p-2">
            <div className="font-mono text-[9.5px] font-semibold text-[var(--studio-colors-ink-muted)]">
              Later
            </div>
            <div className="mt-1 text-[var(--studio-colors-ink-secondary)]">
              Saved status
            </div>
          </div>
        </div>
      );

    case "morro":
      return (
        <div className="grid grid-cols-[1fr_1fr] items-center gap-2 text-[11px]">
          <div className="space-y-1 rounded-lg bg-white p-2 font-mono text-[10px]">
            <div className="flex justify-between">
              <span className="font-semibold text-[var(--studio-colors-ink)]">Critical</span>
              <span className="font-bold text-[#B8240E]">1 open</span>
            </div>
            <div className="flex justify-between text-[var(--studio-colors-ink-secondary)]">
              <span>Major</span>
              <span>3 open</span>
            </div>
            <div className="flex justify-between text-[var(--studio-colors-ink-muted)]">
              <span>Minor</span>
              <span>7 open</span>
            </div>
          </div>
          <div className="rounded-lg border border-[#E94F28]/30 bg-[#FFE8E2] p-2.5 text-center">
            <div className="text-sm font-extrabold text-[#B8240E]">Hold</div>
            <div className="mt-0.5 font-mono text-[9.5px] text-[#B8240E]">
              1 blocking defect
            </div>
          </div>
        </div>
      );

    default:
      return (
        <div className="space-y-2 rounded-lg bg-white p-2.5 text-[11px]">
          <p className="m-0 font-medium text-[var(--studio-colors-ink)]">
            “I retype my notes into tickets.”
          </p>
          <div className="flex flex-wrap items-center gap-1 font-mono text-[10px]">
            {["Notes", "Brief", "Plan", "Ticket"].map((step, i) => (
              <span key={step} className="inline-flex items-center gap-1">
                <span className="rounded-full bg-[#E0F2FE] px-2 py-0.5 font-semibold text-[#0369A1]">
                  {step}
                </span>
                {i < 3 && (
                  <span aria-hidden="true" className="text-[var(--studio-colors-ink-muted)]">
                    →
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      );
  }
}

function DraggableCanvasCard({
  project,
  isSelected,
  offset,
  onOffsetCommit,
  onSelect,
  onOpen,
  reducedMotion,
}: {
  project: ProjectCaseStudy;
  isSelected: boolean;
  offset: CardOffset;
  onOffsetCommit: (id: V1ProjectId, next: CardOffset) => void;
  onSelect: (id: V1ProjectId) => void;
  onOpen: (id: V1ProjectId) => void;
  reducedMotion: boolean;
}) {
  const anchor = DESKTOP_CARD_ANCHORS[project.id as V1ProjectId];
  const cardRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    originDx: number;
    originDy: number;
    dx: number;
    dy: number;
    didDrag: boolean;
  } | null>(null);
  const [dragging, setDragging] = useState(false);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button, a")) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originDx: offset.dx,
      originDy: offset.dy,
      dx: offset.dx,
      dy: offset.dy,
      didDrag: false,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const moveX = event.clientX - drag.startX;
    const moveY = event.clientY - drag.startY;
    // Open Studio motion notes: 6 px drag threshold so clicks still open cleanly.
    if (!drag.didDrag && Math.hypot(moveX, moveY) > 6) {
      drag.didDrag = true;
      setDragging(true);
    }
    if (!drag.didDrag) return;
    drag.dx = drag.originDx + moveX;
    drag.dy = drag.originDy + moveY;
    if (cardRef.current) {
      cardRef.current.style.transform = `translate3d(${drag.dx}px, ${drag.dy}px, 0) rotate(${anchor.rotation}deg)`;
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    setDragging(false);

    if (drag.didDrag) {
      onOffsetCommit(project.id as V1ProjectId, {
        dx: snapToGrid(drag.dx),
        dy: snapToGrid(drag.dy),
      });
    } else {
      onSelect(project.id as V1ProjectId);
      onOpen(project.id as V1ProjectId);
    }
  };

  return (
    <m.div
      ref={cardRef}
      data-draggable-card="true"
      data-project-id={project.id}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      animate={
        dragging
          ? undefined
          : {
              x: offset.dx,
              y: offset.dy,
              rotate: anchor.rotation,
            }
      }
      transition={
        reducedMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 320, damping: 24, bounce: 0.2 }
      }
      style={{
        left: `calc(50% + ${anchor.left}px)`,
        top: `calc(50% + ${anchor.top}px)`,
        backgroundColor: STUDIO_ACCENT_CSS_VAR[project.accentToken],
      }}
      className={`absolute w-[368px] select-none rounded-[20px] p-3.5 shadow-[0_12px_30px_rgba(24,25,31,0.10)] transition-shadow ${
        dragging ? "z-30 cursor-grabbing shadow-2xl" : "z-10 cursor-grab hover:shadow-xl"
      } ${
        isSelected
          ? "ring-2 ring-[var(--studio-colors-selection)] ring-offset-2"
          : "border border-black/10"
      }`}
    >
      {/* Square selection handles when active */}
      {isSelected && (
        <>
          <span className="pointer-events-none absolute -top-1.5 -left-1.5 h-2.5 w-2.5 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
          <span className="pointer-events-none absolute -top-1.5 -right-1.5 h-2.5 w-2.5 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
          <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
          <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
        </>
      )}

      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <span className="text-lg font-bold tracking-tight text-[var(--studio-colors-ink)]">
          {project.title}
        </span>
        <span className="text-xs font-medium text-[var(--studio-colors-ink-secondary)]">
          {project.client}
        </span>
      </div>

      {/* Dark strip header matching tTgA4 */}
      <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-[var(--studio-colors-tools)] px-3 py-2">
        <span className="truncate text-[11.5px] font-medium text-white/90">
          {project.category}
        </span>
        <button
          type="button"
          onClick={() => {
            onSelect(project.id as V1ProjectId);
            onOpen(project.id as V1ProjectId);
          }}
          className="min-h-[34px] shrink-0 cursor-pointer rounded-full px-3 text-[11px] font-bold text-[var(--studio-colors-ink)] transition-transform active:scale-[0.97]"
          style={{ backgroundColor: STUDIO_ACCENT_CSS_VAR[project.accentToken] }}
        >
          {project.primaryActionLabel}
        </button>
      </div>

      <div className="mt-2.5">
        <CardMiniPreview project={project} />
      </div>
    </m.div>
  );
}

export interface CanvasStageHandle {
  focusProject: (projectId: V1ProjectId, zoom?: number) => number;
  recenter: () => void;
}

export function CanvasStage({
  projects,
  selectedProjectId,
  onSelectProject,
  onOpenProject,
  onCanvasMoved,
  stageHandleRef,
}: {
  projects: readonly ProjectCaseStudy[];
  selectedProjectId: V1ProjectId | null;
  onSelectProject: (id: V1ProjectId) => void;
  onOpenProject: (id: V1ProjectId) => void;
  onCanvasMoved?: () => void;
  stageHandleRef?: React.MutableRefObject<CanvasStageHandle | null>;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [cardOffsets, setCardOffsets] = useState<Record<V1ProjectId, CardOffset>>({
    yunque: { dx: 0, dy: 0 },
    arecibo: { dx: 0, dy: 0 },
    ceiba: { dx: 0, dy: 0 },
    morro: { dx: 0, dy: 0 },
    "planning-toolkit": { dx: 0, dy: 0 },
  });

  const camera = useCanvasCamera({
    reducedMotion: prefersReducedMotion,
    onPanCommit: () => onCanvasMoved?.(),
  });

  const focusProject = useCallback(
    (projectId: V1ProjectId, zoom = 1.15) => {
      const anchor = DESKTOP_CARD_ANCHORS[projectId];
      const offset = cardOffsets[projectId];
      return camera.focusPoint(
        anchor.left + offset.dx + 178,
        anchor.top + offset.dy + 115,
        zoom
      );
    },
    [camera, cardOffsets]
  );

  useEffect(() => {
    if (!stageHandleRef) return;
    stageHandleRef.current = {
      focusProject,
      recenter: camera.recenter,
    };
  }, [camera.recenter, focusProject, stageHandleRef]);

  const handleOffsetCommit = useCallback((id: V1ProjectId, next: CardOffset) => {
    setCardOffsets((prev) => ({ ...prev, [id]: next }));
  }, []);

  return (
    <div className="relative">
      {/* Desktop spatial pannable canvas (lg+) */}
      <div
        ref={camera.viewportRef}
        {...camera.pointerHandlers}
        aria-label="Open Studio spatial canvas"
        className={`studio-dot-grid relative hidden min-h-[calc(100svh-68px)] w-full overflow-hidden touch-none lg:block ${
          camera.isPanning ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Top instruction hint pill */}
        <div
          data-canvas-ui="true"
          className="pointer-events-none absolute top-5 left-1/2 z-20 -translate-x-1/2 rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)]/95 px-5 py-2.5 text-xs font-medium text-[var(--studio-colors-ink-secondary)] shadow-sm backdrop-blur-xs"
        >
          Drag to pan &nbsp;·&nbsp; Scroll to zoom &nbsp;·&nbsp; Click a project to play
        </div>

        {/* Transformed DOM camera world */}
        <div
          ref={camera.worldRef}
          className="absolute inset-0 origin-center will-change-transform"
        >
          {/* Dashed blue connector path threading behind the cards */}
          <svg
            aria-hidden="true"
            viewBox="-760 -420 1520 840"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[840px] w-[1520px] -translate-x-1/2 -translate-y-1/2 overflow-visible"
          >
            <path
              d="M -720 -180 C -580 -340, -340 -260, -140 -290 C 60 -320, 120 -160, 260 -230 C 440 -310, 620 -200, 690 -40 C 750 110, 480 180, 280 240 C 80 300, -120 340, -340 280 C -540 220, -640 260, -760 290"
              fill="none"
              stroke="#245CFF"
              strokeOpacity="0.34"
              strokeWidth="1.75"
              strokeDasharray="6 7"
            />
          </svg>

          {/* Center Hero Selection Box (tTgA4) */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 z-0 w-[680px] -translate-x-1/2 -translate-y-1/2 text-center">
            <div className="relative inline-block border-2 border-[var(--studio-colors-selection)] bg-[var(--studio-colors-surface)]/80 px-8 py-4 backdrop-blur-[1px]">
              <span className="absolute -top-1.5 -left-1.5 h-2.5 w-2.5 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
              <span className="absolute -top-1.5 -right-1.5 h-2.5 w-2.5 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
              <span className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
              <span className="absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />

              <h1 className="m-0 text-7xl font-extrabold leading-none tracking-[-0.045em] text-[var(--studio-colors-ink)]">
                {PORTFOLIO_PROFILE.name}
              </h1>

              {/* Floating "You" pointer badge */}
              <span className="absolute -right-7 -bottom-6 inline-flex items-center rounded-md bg-[var(--studio-colors-selection)] px-2.5 py-1 font-mono text-xs font-semibold text-white shadow-sm">
                You
              </span>
            </div>

            <p className="mt-6 text-xl font-semibold tracking-tight text-[var(--studio-colors-ink)]">
              Product Builder who loves to design and{" "}
              <span className="rounded-md bg-[var(--studio-colors-tools)] px-2 py-0.5 font-mono text-base text-white">
                build
              </span>{" "}
              <span className="rounded-md bg-[var(--studio-colors-yunque)] px-2 py-0.5 font-semibold text-[var(--studio-colors-ink)]">
                agents.
              </span>
            </p>
            <p className="mt-2 text-sm font-medium text-[var(--studio-colors-ink-secondary)]">
              {PORTFOLIO_PROFILE.headline}
            </p>
          </div>

          {/* 5 Tilted Colored Live Demo Cards */}
          {projects.map((project) => (
            <DraggableCanvasCard
              key={project.id}
              project={project}
              isSelected={selectedProjectId === project.id}
              offset={cardOffsets[project.id as V1ProjectId]}
              onOffsetCommit={handleOffsetCommit}
              onSelect={onSelectProject}
              onOpen={onOpenProject}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>

        {/* Bottom-left Floating Zoom & Recenter Dock (@base-ui/react Toolbar) */}
        <Toolbar.Root
          data-canvas-ui="true"
          aria-label="Canvas zoom controls"
          className="absolute bottom-6 left-6 z-20 inline-flex min-h-[48px] items-center gap-1 rounded-[var(--studio-rounded-zoom)] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] px-2 py-1 shadow-[0_8px_24px_rgba(24,25,31,0.08)]"
        >
          <Toolbar.Button
            aria-label="Zoom out"
            onClick={() => camera.zoomBy(-0.15)}
            className="inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full text-lg font-semibold text-[var(--studio-colors-ink)] hover:bg-[var(--studio-colors-surface-inset)]"
          >
            −
          </Toolbar.Button>
          <Toolbar.Button
            aria-label={`Reset zoom, currently ${camera.zoomPercent} percent`}
            onClick={camera.recenter}
            className="min-h-[44px] min-w-[60px] cursor-pointer rounded-full px-2 font-mono text-xs font-semibold text-[var(--studio-colors-ink)] hover:bg-[var(--studio-colors-surface-inset)]"
          >
            {camera.zoomPercent}%
          </Toolbar.Button>
          <Toolbar.Button
            aria-label="Zoom in"
            onClick={() => camera.zoomBy(0.15)}
            className="inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full text-lg font-semibold text-[var(--studio-colors-ink)] hover:bg-[var(--studio-colors-surface-inset)]"
          >
            +
          </Toolbar.Button>
          <Toolbar.Separator className="mx-1 h-5 w-px bg-[var(--studio-colors-line-panel)]" />
          <Toolbar.Button
            onClick={camera.recenter}
            className="min-h-[44px] cursor-pointer rounded-full px-3.5 text-xs font-semibold text-[var(--studio-colors-ink)] hover:bg-[var(--studio-colors-surface-inset)]"
          >
            Recenter
          </Toolbar.Button>
        </Toolbar.Root>
      </div>

      {/* Compact / Touch Canvas Deck (< lg) — touch-friendly, 44px targets, zero clipping */}
      <div className="studio-dot-grid px-4 pt-6 pb-32 lg:hidden">
        <div className="mx-auto max-w-xl">
          <div className="rounded-2xl border-2 border-[var(--studio-colors-selection)] bg-[var(--studio-colors-surface)] p-5 text-center shadow-xs">
            <h1 className="m-0 text-4xl font-extrabold tracking-tight text-[var(--studio-colors-ink)]">
              {PORTFOLIO_PROFILE.name}
            </h1>
            <p className="mt-2 text-sm font-medium text-[var(--studio-colors-ink-secondary)]">
              {PORTFOLIO_PROFILE.headline}
            </p>
          </div>

          <div className="mt-5 space-y-4">
            {projects.map((project) => (
              <article
                key={project.id}
                style={{
                  backgroundColor: STUDIO_ACCENT_CSS_VAR[project.accentToken],
                }}
                className="rounded-[20px] border border-black/10 p-4 shadow-sm"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="m-0 text-xl font-bold tracking-tight text-[var(--studio-colors-ink)]">
                    {project.title}
                  </h2>
                  <span className="font-mono text-xs text-[var(--studio-colors-ink-secondary)]">
                    {project.index} · {project.client}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-[var(--studio-colors-ink-secondary)]">
                  {project.oneLiner}
                </p>
                <div className="mt-3">
                  <CardMiniPreview project={project} />
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProject(project.id as V1ProjectId);
                      onOpenProject(project.id as V1ProjectId);
                    }}
                    className="min-h-[44px] flex-1 cursor-pointer rounded-[var(--studio-rounded-action)] bg-[var(--studio-colors-tools)] px-4 text-sm font-semibold text-white"
                  >
                    {project.primaryActionLabel}
                  </button>
                  <a
                    href={`/projects/${project.id}`}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--studio-rounded-action)] bg-white/85 px-4 text-sm font-semibold text-[var(--studio-colors-ink)] no-underline"
                  >
                    Details
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
