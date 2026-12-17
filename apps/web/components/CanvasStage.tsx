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

// Exact tTgA4 ("Full Canvas Studio · Welcome") card positions relative to 1520×875 artboard center (760, 437.5)
const DESKTOP_CARD_ANCHORS: Record<
  V1ProjectId,
  { left: number; top: number; width: number; rotation: number; windowLabel: string }
> = {
  yunque: {
    left: -685,
    top: -332,
    width: 385,
    rotation: -4.5,
    windowLabel: "App store listing",
  },
  arecibo: {
    left: 255,
    top: -315,
    width: 385,
    rotation: 4.5,
    windowLabel: "Who renews?",
  },
  ceiba: {
    left: -718,
    top: 102,
    width: 382,
    rotation: -4,
    windowLabel: "Roadmap",
  },
  morro: {
    left: -248,
    top: 214,
    width: 382,
    rotation: 3.5,
    windowLabel: "Release gate",
  },
  "planning-toolkit": {
    left: 536,
    top: -50,
    width: 385,
    rotation: 4.5,
    windowLabel: "Interview 01",
  },
};

function CursorArrow({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <svg
      width={size}
      height={Math.round((size * 40) / 34)}
      viewBox="0 0 34 40"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_2px_4px_rgba(24,25,31,0.18)]"
    >
      <path
        d="M2 2l30 22-13 1-7 13z"
        fill={color}
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CardWindowBody({ project }: { project: ProjectCaseStudy }) {
  switch (project.id) {
    case "yunque":
      return (
        <div className="grid grid-cols-2 gap-2.5 bg-white p-3 text-[11px]">
          <div>
            <div className="relative rounded-md border-[1.5px] border-[var(--studio-colors-selection)] bg-[#DFE8FF] px-2 py-2">
              <span className="pointer-events-none absolute -top-1 -left-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
              <span className="pointer-events-none absolute -top-1 -right-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
              <span className="pointer-events-none absolute -bottom-1 -left-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
              <span className="pointer-events-none absolute -bottom-1 -right-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[14px] font-bold tracking-tight text-[#1A3380]">
                  $248
                </span>
                <div className="flex flex-1 items-center gap-0.5">
                  <span className="h-2.5 flex-[1.2] rounded-[2px] bg-[#245CFF]" />
                  <span className="h-2.5 flex-[0.9] rounded-[2px] bg-[#789BFF]" />
                  <span className="h-2.5 flex-[0.45] rounded-[2px] bg-white" />
                </div>
              </div>
            </div>
            <div className="mt-1 rounded-[4px] border border-dashed border-[#E65A35]/70 bg-[#FFE8E2] py-0.5 text-center font-mono text-[10px] font-semibold text-[#B34323]">
              36 px short
            </div>
            <div className="mt-2 font-mono text-[10.5px] font-semibold text-[var(--studio-colors-ink)]">
              Prototype · 64 px
            </div>
          </div>

          <div>
            <div className="rounded-md bg-[#DFE8FF] px-2 py-2">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[14px] font-bold tracking-tight text-[#1A3380]">
                  $248
                </span>
                <div className="flex flex-1 items-center gap-0.5">
                  <span className="h-2.5 flex-[1.2] rounded-[2px] bg-[#245CFF]" />
                  <span className="h-2.5 flex-[0.9] rounded-[2px] bg-[#789BFF]" />
                  <span className="h-2.5 flex-[0.45] rounded-[2px] bg-white" />
                </div>
              </div>
              <div className="mt-2.5 flex justify-between text-[9.5px] font-medium text-[#2A417D]">
                <span>Groceries</span>
                <span>Dining</span>
              </div>
            </div>
            <div className="mt-2 font-mono text-[10.5px] font-semibold text-[#166534]">
              Fixed · 100 px
            </div>
          </div>
        </div>
      );

    case "arecibo":
      return (
        <div className="grid grid-cols-[1.05fr_1fr] gap-2.5 bg-white p-3 text-[11px]">
          <div className="flex flex-col justify-between">
            <div className="text-xs font-semibold text-[var(--studio-colors-ink)]">
              Fan renewals
            </div>
            <div className="mt-2 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-12 shrink-0 text-[10px] font-medium text-[var(--studio-colors-ink)]">
                  Super-fan
                </span>
                <span className="h-2.5 flex-1 rounded-[3px] bg-[#6D28D9]" />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-12 shrink-0 text-[10px] text-[var(--studio-colors-ink-secondary)]">
                  Engaged
                </span>
                <span className="h-2.5 w-[72%] rounded-[3px] bg-[#B79CFF]" />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-12 shrink-0 text-[10px] text-[var(--studio-colors-ink-secondary)]">
                  Casual
                </span>
                <span className="h-2.5 w-[48%] rounded-[3px] bg-[#D1C0FF]" />
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-[#1D1E24] p-2.5 font-mono text-[9.5px] leading-[1.55] text-[#E6E8F0]">
            <span className="text-[#C7B0FF]">SELECT</span> segment,
            <br />
            AVG(renewed)
            <br />
            <span className="text-[#C7B0FF]">FROM</span> fans
            <br />
            <span className="text-[#C7B0FF]">GROUP BY</span> segment
          </div>
        </div>
      );

    case "ceiba":
      return (
        <div className="grid grid-cols-3 gap-2 bg-white p-3 text-[11px]">
          <div>
            <div className="mb-1 text-[10.5px] font-semibold text-[var(--studio-colors-ink)]">
              Now
            </div>
            <div className="relative min-h-[68px] rounded-[4px] border-[1.5px] border-[var(--studio-colors-selection)] bg-[#FFCBB7] p-2 font-medium text-[var(--studio-colors-ink)]">
              <span className="pointer-events-none absolute -top-1 -left-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
              <span className="pointer-events-none absolute -top-1 -right-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
              <span className="pointer-events-none absolute -bottom-1 -left-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
              <span className="pointer-events-none absolute -bottom-1 -right-1 h-2 w-2 rounded-[1px] border border-[var(--studio-colors-selection)] bg-white" />
              Find a doctor
            </div>
          </div>
          <div>
            <div className="mb-1 text-[10.5px] font-medium text-[var(--studio-colors-ink-secondary)]">
              Next
            </div>
            <div className="min-h-[68px] rounded-md bg-[var(--studio-colors-surface-inset)] p-2 text-[var(--studio-colors-ink)]">
              Compare plans
            </div>
          </div>
          <div>
            <div className="mb-1 text-[10.5px] font-medium text-[var(--studio-colors-ink-secondary)]">
              Later
            </div>
            <div className="min-h-[68px] rounded-md bg-[var(--studio-colors-surface-inset)] p-2 text-[var(--studio-colors-ink)]">
              Saved status
            </div>
          </div>
        </div>
      );

    case "morro":
      return (
        <div className="grid grid-cols-[1fr_1.05fr] items-center gap-3 bg-white p-3 text-[11px]">
          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <span className="font-semibold text-[var(--studio-colors-ink)]">
                Critical
              </span>
              <span className="font-mono font-bold text-[#C63A1F]">1 open</span>
            </div>
            <div className="flex justify-between text-[var(--studio-colors-ink-secondary)]">
              <span>Major</span>
              <span className="font-mono">3 open</span>
            </div>
            <div className="flex justify-between text-[var(--studio-colors-ink-muted)]">
              <span>Minor</span>
              <span className="font-mono">7 open</span>
            </div>
          </div>
          <div className="rounded-xl bg-[#FFEAE3] px-3 py-3 text-left">
            <div className="text-xl font-extrabold leading-none tracking-tight text-[#B82F16]">
              Hold
            </div>
            <div className="mt-1 text-[10.5px] font-medium text-[#9A3420]">
              1 blocking defect
            </div>
          </div>
        </div>
      );

    default:
      return (
        <div className="space-y-3 bg-white p-3 text-[11px]">
          <p className="m-0 text-xs font-semibold text-[var(--studio-colors-ink)]">
            “I retype my notes into tickets.”
          </p>
          <div className="flex items-center gap-1">
            {["Notes", "Brief", "Plan", "Ticket"].map((step, i) => {
              const isFinal = step === "Ticket";
              return (
                <div key={step} className="flex items-center gap-1">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${
                      isFinal
                        ? "bg-[var(--studio-colors-navigation)] text-white"
                        : "bg-[#D9EEFF] text-[#123A5C]"
                    }`}
                  >
                    {step}
                  </span>
                  {i < 3 && (
                    <span
                      aria-hidden="true"
                      className="h-[1.5px] w-3 bg-[#7394FF]"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
  }
}

function DraggableCanvasCard({
  project,
  isSelected,
  offset,
  getScale,
  onOffsetCommit,
  onSelect,
  onOpen,
  reducedMotion,
}: {
  project: ProjectCaseStudy;
  isSelected: boolean;
  offset: CardOffset;
  getScale: () => number;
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
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore non-active synthetic pointer IDs.
    }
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
    if (!drag.didDrag && Math.hypot(moveX, moveY) > 6) {
      drag.didDrag = true;
      setDragging(true);
    }
    if (!drag.didDrag) return;
    const scale = Math.max(0.1, getScale());
    drag.dx = drag.originDx + moveX / scale;
    drag.dy = drag.originDy + moveY / scale;
    if (cardRef.current) {
      cardRef.current.style.transform = `translate3d(${drag.dx}px, ${drag.dy}px, 0) rotate(${anchor.rotation}deg)`;
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore non-active synthetic pointer IDs.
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
        width: anchor.width,
        backgroundColor: STUDIO_ACCENT_CSS_VAR[project.accentToken],
      }}
      className={`absolute select-none rounded-[20px] p-3.5 shadow-[0_14px_34px_rgba(24,25,31,0.10)] transition-shadow ${
        dragging ? "z-30 cursor-grabbing shadow-2xl" : "z-10 cursor-grab hover:shadow-xl"
      } ${
        isSelected
          ? "ring-2 ring-[var(--studio-colors-selection)] ring-offset-2"
          : "border border-black/8"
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

      {/* Card header title + client */}
      <div className="flex items-baseline justify-between gap-2 px-1">
        <span className="text-[22px] font-medium tracking-[-0.03em] text-[var(--studio-colors-ink)]">
          {project.title}
        </span>
        <span className="text-xs font-medium text-[var(--studio-colors-ink)]/80">
          {project.client}
        </span>
      </div>

      {/* Fused dark-top browser/window container matching tTgA4 */}
      <div className="mt-2.5 overflow-hidden rounded-[14px] border border-black/8 shadow-[0_2px_8px_rgba(24,25,31,0.06)]">
        <div className="flex items-center justify-between gap-2 bg-[#1B1C22] px-3 py-2">
          <span className="truncate text-xs font-medium text-white/90">
            {anchor.windowLabel}
          </span>
          <button
            type="button"
            onClick={() => {
              onSelect(project.id as V1ProjectId);
              onOpen(project.id as V1ProjectId);
            }}
            className="min-h-[30px] shrink-0 cursor-pointer rounded-full px-3.5 text-[11px] font-bold text-[var(--studio-colors-ink)] transition-transform active:scale-[0.97]"
            style={{ backgroundColor: STUDIO_ACCENT_CSS_VAR[project.accentToken] }}
          >
            {project.primaryActionLabel}
          </button>
        </div>

        <CardWindowBody project={project} />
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
  stageHandleRef: React.MutableRefObject<CanvasStageHandle | null>;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const camera = useCanvasCamera({
    reducedMotion: prefersReducedMotion,
    onPanCommit: () => onCanvasMoved?.(),
  });

  const [cardOffsets, setCardOffsets] = useState<Record<V1ProjectId, CardOffset>>({
    yunque: { dx: 0, dy: 0 },
    arecibo: { dx: 0, dy: 0 },
    ceiba: { dx: 0, dy: 0 },
    morro: { dx: 0, dy: 0 },
    "planning-toolkit": { dx: 0, dy: 0 },
  });

  const handleOffsetCommit = useCallback(
    (id: V1ProjectId, next: CardOffset) => {
      setCardOffsets((prev) => ({ ...prev, [id]: next }));
      onCanvasMoved?.();
    },
    [onCanvasMoved]
  );

  useEffect(() => {
    stageHandleRef.current = {
      focusProject: (projectId, zoom = 1.15) => {
        const anchor = DESKTOP_CARD_ANCHORS[projectId];
        const offset = cardOffsets[projectId];
        const targetX = anchor.left + anchor.width / 2 + offset.dx;
        const targetY = anchor.top + 120 + offset.dy;
        return camera.focusPoint(targetX, targetY, zoom);
      },
      recenter: () => camera.recenter(),
    };
  }, [camera.focusPoint, camera.recenter, cardOffsets, stageHandleRef]);

  const yunqueProject = projects.find((p) => p.id === "yunque") ?? projects[0];
  const otherProjects = projects.filter((p) => p.id !== "yunque");

  return (
    <div className="relative w-full">
      {/* Desktop Spatial Canvas (>= lg) — faithful to tTgA4 */}
      <div
        ref={camera.viewportRef}
        {...camera.pointerHandlers}
        className={`studio-dot-grid relative hidden h-[calc(100svh-69px)] w-full touch-none overflow-hidden select-none lg:block ${
          camera.isPanning ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Top floating instruction pill (tTgA4) */}
        <div
          data-canvas-ui="true"
          className="pointer-events-none absolute top-5 left-1/2 z-20 -translate-x-1/2 rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)]/95 px-6 py-2.5 text-[13px] font-semibold tracking-tight text-[var(--studio-colors-ink)] shadow-[0_4px_16px_rgba(24,25,31,0.06)] backdrop-blur-xs"
        >
          Drag to pan &nbsp;·&nbsp; Scroll to zoom &nbsp;·&nbsp; Click a project to play
        </div>

        {/* Transformed DOM camera world */}
        <div
          ref={camera.worldRef}
          className="absolute inset-0 origin-center will-change-transform"
        >
          {/* Exact curved loop-de-loop Coquí jump route from tTgA4 (1520×875 artboard) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1520 875"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[875px] w-[1520px] -translate-x-1/2 -translate-y-1/2 overflow-visible"
          >
            <path
              d="M-20 239c150-179 195-85 310-33 270 132 435-244 598-41 80 97-40 146-51 78-18-107 351-62 438-51 301 40 293 211 117 294-238 114-362 95-447 229-108 171-323 34-470 22-192-16-359-48-506 49"
              fill="none"
              stroke="#7394FF"
              strokeWidth="1.75"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
          </svg>

          {/* Center Hero Selection Box (KpcLN in tTgA4) */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 z-0 w-[920px] max-w-[82vw] -translate-x-1/2 -translate-y-1/2 text-center">
            <div className="relative inline-block border-[1.5px] border-[var(--studio-colors-selection)] px-12 py-3">
              {/* 4 square white Figma handles */}
              <span className="absolute -top-[5px] -left-[5px] h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
              <span className="absolute -top-[5px] -right-[5px] h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
              <span className="absolute -bottom-[5px] -left-[5px] h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
              <span className="absolute -bottom-[5px] -right-[5px] h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />

              <h1 className="m-0 text-[clamp(76px,8.2vw,136px)] font-extrabold leading-[1.06] tracking-[-0.048em] text-[var(--studio-colors-ink)]">
                {PORTFOLIO_PROFILE.name}
              </h1>

              {/* Blue diagonal cursor + "You" pill at bottom-right corner */}
              <div className="absolute -right-12 -bottom-11 flex items-start gap-1">
                <CursorArrow color="#245CFF" size={24} />
                <span className="mt-5 inline-flex items-center rounded-lg bg-[var(--studio-colors-selection)] px-3.5 py-1 text-xs font-semibold text-white shadow-sm">
                  You
                </span>
              </div>
            </div>

            {/* Tagline with inline Bézier pen curve on "design", terminal "build|", and green cursor "Agent" on "agents." */}
            <p className="mt-8 text-[clamp(20px,1.75vw,26px)] font-semibold tracking-[-0.025em] text-[var(--studio-colors-ink)]">
              Product Builder who loves to{" "}
              <span className="relative inline-block">
                design
                {/* Exact Bézier curve + tangent handle under "design" from tTgA4 */}
                <svg
                  aria-hidden="true"
                  width="82"
                  height="22"
                  viewBox="-4 -4 90 28"
                  className="pointer-events-none absolute -bottom-3.5 left-1/2 -translate-x-1/2 overflow-visible"
                >
                  <path
                    d="M0 10c27.33-14 54.67 14 82 0"
                    fill="none"
                    stroke="#245CFF"
                    strokeWidth="1.6"
                  />
                  <line
                    x1="21"
                    y1="5"
                    x2="61"
                    y2="15"
                    stroke="#245CFF"
                    strokeWidth="1.2"
                  />
                  <rect x="-3" y="7" width="6" height="6" fill="#FFFFFF" stroke="#245CFF" strokeWidth="1.4" />
                  <rect x="79" y="7" width="6" height="6" fill="#FFFFFF" stroke="#245CFF" strokeWidth="1.4" />
                  <circle cx="21" cy="5" r="2.6" fill="#245CFF" />
                  <circle cx="61" cy="15" r="2.6" fill="#245CFF" />
                  <rect x="38" y="7" width="6" height="6" fill="#245CFF" />
                </svg>
              </span>{" "}
              and{" "}
              <span className="inline-flex items-center rounded-lg bg-[var(--studio-colors-tools)] px-2.5 py-0.5 font-mono text-[0.88em] font-medium text-white">
                build
                <span aria-hidden="true" className="ml-0.5 text-[#A78BFA]">
                  |
                </span>
              </span>{" "}
              <span className="relative inline-block rounded-md border border-[#1B8A3A]/20 bg-[#DCF6D2] px-2 py-0.5 text-[var(--studio-colors-ink)]">
                agents.
                <span className="absolute -right-11 -bottom-10 inline-flex items-start gap-0.5">
                  <CursorArrow color="#1B8A3A" size={20} />
                  <span className="mt-4 inline-flex items-center rounded-lg bg-[#1B8A3A] px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                    Agent
                  </span>
                </span>
              </span>
            </p>

            <p className="mt-3 text-[15px] font-medium text-[var(--studio-colors-ink-muted)]">
              Building the best agent experiences from idea to production.
            </p>
          </div>

          {/* 5 Tilted Colored Live Demo Cards */}
          {projects.map((project) => (
            <DraggableCanvasCard
              key={project.id}
              project={project}
              isSelected={selectedProjectId === project.id}
              offset={cardOffsets[project.id as V1ProjectId]}
              getScale={camera.getScale}
              onOffsetCommit={handleOffsetCommit}
              onSelect={onSelectProject}
              onOpen={onOpenProject}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>

        {/* Bottom-left Floating Zoom & Recenter Dock (@base-ui/react Toolbar matching dZWuH) */}
        <Toolbar.Root
          data-canvas-ui="true"
          aria-label="Canvas zoom controls"
          className="absolute bottom-6 left-6 z-20 inline-flex min-h-[48px] items-center gap-1 rounded-[var(--studio-rounded-zoom)] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] px-2 py-1 shadow-[0_6px_22px_rgba(24,25,31,0.08)]"
        >
          <Toolbar.Button
            aria-label="Zoom out"
            onClick={() => camera.zoomBy(-0.15)}
            className="inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full text-lg font-medium text-[var(--studio-colors-ink)] hover:bg-[var(--studio-colors-surface-inset)]"
          >
            −
          </Toolbar.Button>
          <Toolbar.Button
            aria-label={`Reset zoom, currently ${camera.zoomPercent} percent`}
            onClick={camera.recenter}
            className="min-h-[44px] min-w-[58px] cursor-pointer rounded-full px-2 font-mono text-xs font-semibold text-[var(--studio-colors-ink)] hover:bg-[var(--studio-colors-surface-inset)]"
          >
            {camera.zoomPercent}%
          </Toolbar.Button>
          <Toolbar.Button
            aria-label="Zoom in"
            onClick={() => camera.zoomBy(0.15)}
            className="inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full text-lg font-medium text-[var(--studio-colors-ink)] hover:bg-[var(--studio-colors-surface-inset)]"
          >
            +
          </Toolbar.Button>
          <Toolbar.Separator className="mx-1 h-5 w-px bg-[var(--studio-colors-line-chrome)]" />
          <Toolbar.Button
            onClick={camera.recenter}
            className="min-h-[44px] cursor-pointer rounded-full px-3.5 text-xs font-medium text-[var(--studio-colors-ink)] hover:bg-[var(--studio-colors-surface-inset)]"
          >
            Recenter
          </Toolbar.Button>
        </Toolbar.Root>
      </div>

      {/* Mobile Touch Studio (< lg) — faithful to SCfFt ("Studio · Phone · Welcome") */}
      <div className="studio-dot-grid relative overflow-x-hidden px-4 pt-5 pb-32 lg:hidden">
        <div className="mx-auto max-w-md space-y-6">
          {/* Top tilted Yunque card above the selected name (matching SCfFt!) */}
          {yunqueProject && (
            <article
              style={{
                backgroundColor: STUDIO_ACCENT_CSS_VAR[yunqueProject.accentToken],
              }}
              className="-rotate-2 rounded-[20px] border border-black/8 p-3.5 shadow-[0_12px_28px_rgba(24,25,31,0.10)]"
            >
              <div className="flex items-baseline justify-between gap-2 px-1">
                <h2 className="m-0 text-xl font-medium tracking-tight text-[var(--studio-colors-ink)]">
                  {yunqueProject.title}
                </h2>
                <span className="text-xs font-medium text-[var(--studio-colors-ink)]/80">
                  {yunqueProject.client}
                </span>
              </div>
              <div className="mt-2.5 overflow-hidden rounded-[14px] border border-black/8">
                <div className="flex items-center justify-between gap-2 bg-[#1B1C22] px-3 py-2">
                  <span className="text-xs font-medium text-white/90">
                    App store listing
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProject("yunque");
                      onOpenProject("yunque");
                    }}
                    style={{
                      backgroundColor: STUDIO_ACCENT_CSS_VAR.yunque,
                    }}
                    className="min-h-[44px] cursor-pointer rounded-full px-3.5 text-[11px] font-bold text-[var(--studio-colors-ink)]"
                  >
                    {yunqueProject.primaryActionLabel}
                  </button>
                </div>
                <CardWindowBody project={yunqueProject} />
              </div>
            </article>
          )}

          {/* Centered blue-framed Jaran Arroyo + You cursor (matching SCfFt) */}
          <div className="pt-2">
            <div className="relative border-[1.5px] border-[var(--studio-colors-selection)] bg-[var(--studio-colors-surface)]/70 px-3 py-3 text-center">
              <span className="absolute -top-1.5 -left-1.5 h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
              <span className="absolute -top-1.5 -right-1.5 h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
              <span className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
              <span className="absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 rounded-[1px] border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
              <p className="m-0 text-[42px] font-extrabold leading-none tracking-[-0.045em] text-[var(--studio-colors-ink)]">
                {PORTFOLIO_PROFILE.name}
              </p>
              <div className="absolute right-1 -bottom-10 flex items-start gap-1">
                <CursorArrow color="#245CFF" size={20} />
                <span className="mt-4 inline-flex items-center rounded-lg bg-[var(--studio-colors-selection)] px-3 py-1 text-xs font-semibold text-white shadow-sm">
                  You
                </span>
              </div>
            </div>

            <p className="mt-6 max-w-[270px] text-lg font-medium leading-snug tracking-tight text-[var(--studio-colors-ink)]">
              Product Builder who loves to design and build agents.
            </p>
            <p className="mt-2 text-sm text-[var(--studio-colors-ink-secondary)]">
              Puerto Rico to New York
            </p>

            <div className="mt-5 flex justify-center">
              <span className="rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] px-5 py-2 text-xs font-semibold text-[var(--studio-colors-ink)] shadow-sm">
                Tap a card to inspect &nbsp;·&nbsp; Switch to List below
              </span>
            </div>
          </div>

          {/* Remaining 4 project cards */}
          <div className="space-y-4 pt-1">
            {otherProjects.map((project, idx) => {
              const anchor = DESKTOP_CARD_ANCHORS[project.id as V1ProjectId];
              return (
                <article
                  key={project.id}
                  style={{
                    backgroundColor: STUDIO_ACCENT_CSS_VAR[project.accentToken],
                  }}
                  className={`${
                    idx % 2 === 0 ? "rotate-1" : "-rotate-1"
                  } rounded-[20px] border border-black/8 p-3.5 shadow-[0_10px_24px_rgba(24,25,31,0.08)]`}
                >
                  <div className="flex items-baseline justify-between gap-2 px-1">
                    <h2 className="m-0 text-xl font-medium tracking-tight text-[var(--studio-colors-ink)]">
                      {project.title}
                    </h2>
                    <span className="text-xs font-medium text-[var(--studio-colors-ink)]/80">
                      {project.client}
                    </span>
                  </div>
                  <div className="mt-2.5 overflow-hidden rounded-[14px] border border-black/8">
                    <div className="flex items-center justify-between gap-2 bg-[#1B1C22] px-3 py-2">
                      <span className="text-xs font-medium text-white/90">
                        {anchor.windowLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProject(project.id as V1ProjectId);
                          onOpenProject(project.id as V1ProjectId);
                        }}
                        style={{
                          backgroundColor:
                            STUDIO_ACCENT_CSS_VAR[project.accentToken],
                        }}
                        className="min-h-[44px] cursor-pointer rounded-full px-3.5 text-[11px] font-bold text-[var(--studio-colors-ink)]"
                      >
                        {project.primaryActionLabel}
                      </button>
                    </div>
                    <CardWindowBody project={project} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
