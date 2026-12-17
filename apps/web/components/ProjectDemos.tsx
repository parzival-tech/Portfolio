"use client";

import { useEffect, useMemo, useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { m, useReducedMotion } from "motion/react";
import {
  STUDIO_ACCENT_CSS_VAR,
  type ProjectCaseStudy,
} from "@open-studio/portfolio-schema";

type EvalPhase = "rest" | "flagging" | "fixing" | "verified";

// 22x8 button-corner pixel diff map matching sqy6w ("The right corners look off.")
const DIFF_ROWS = 8;
const DIFF_COLS = 22;
const MISMATCHED_CORNER_CELLS = new Set([
  "0,20",
  "0,21",
  "1,21",
  "6,21",
  "7,20",
  "7,21",
]);
const EMPTY_LEFT_CORNER_CELLS = new Set([
  "0,0",
  "0,1",
  "1,0",
  "6,0",
  "7,0",
  "7,1",
]);

function generateLoupeTicks(): string {
  // 36 divisions (4 px intervals) along both left and right edges inside 298x144 band
  const segments: string[] = [];
  for (let i = 0; i <= 36; i += 1) {
    const y = i * 4;
    const isMajor = i % 6 === 0;
    const len = isMajor ? 16 : 7;
    segments.push(`M28 ${y}h${len}`);
    segments.push(`M270 ${y}h-${len}`);
  }
  return segments.join(" ");
}

const LOUPE_TICKS_PATH = generateLoupeTicks();

// Exact Arecibo stadium fan sections dot-matrix algorithm from one-pager.pen (`ja-arecibo-stands.js`)
function computeAreciboStandsDots() {
  const W = 414;
  const H = 162;
  const cx = W / 2;
  const cy = H + 89;
  const count = 14;
  const size = 6.6;
  const dots: Array<{ cx: number; cy: number; r: number; opacity: number }> = [];

  for (let j = 0; j < count; j += 1) {
    const r = cy - 6 - j * 10.4;
    const d = size + (count - j) / count;
    const freq = Math.floor((Math.PI * r) / 9.6);
    for (let i = 0; i < freq; i += 1) {
      const t = ((i + 0.5) / freq) * Math.PI - Math.PI / 2;
      if (Math.abs(t / 0.387 - Math.round(t / 0.387)) * 0.387 * r < 10) {
        continue;
      }
      const x = cx + Math.sin(t) * r;
      const y = cy - Math.cos(t) * r;
      if (x < 5 || x > W - 5 || y > H - 5 || y < 5) continue;
      dots.push({
        cx: Number(x.toFixed(1)),
        cy: Number(y.toFixed(1)),
        r: Number((d / 2).toFixed(2)),
        opacity: Number((0.35 + (0.65 * (j + 1)) / count).toFixed(2)),
      });
    }
  }
  return dots;
}

const ARECIBO_STANDS_DOTS = computeAreciboStandsDots();

function YunqueSpiralNotebook({ study }: { study: ProjectCaseStudy }) {
  const [showFixedGrid, setShowFixedGrid] = useState(false);

  return (
    <div className="space-y-8">
      {/* Open Spiral-Bound Designer's Notebook matching sqy6w */}
      <div className="relative overflow-hidden rounded-[26px] border border-[#96BE5B] bg-[#ABD56F] p-[6px] shadow-[0_18px_44px_rgba(24,25,31,0.09)]">
        <div className="grid gap-[6px] lg:grid-cols-2">
          {/* Left lime notebook page: "From Figma to code / What chat missed" */}
          <div
            style={{
              backgroundColor: "#DCF7B5",
              backgroundImage:
                "radial-gradient(circle at 20% 25%, rgba(255,255,255,0.45), transparent 60%)",
            }}
            className="flex flex-col justify-between rounded-[21px] px-7 py-8 sm:px-11 sm:py-10 lg:pr-14"
          >
            <div>
              <div className="text-sm font-medium text-[#2F4A17]">
                From Figma to code
              </div>
              <h3 className="mt-3 text-4xl font-extrabold leading-[1.04] tracking-[-0.04em] text-[var(--studio-colors-ink)] sm:text-[46px]">
                What chat missed
              </h3>

              <div className="mt-6 space-y-5 text-[16px] leading-[1.55] text-[#22281E]">
                <p className="m-0">
                  Designers could describe a problem in chat, but they couldn’t
                  point to it. We gave them a canvas where they could mark the
                  exact spot on a prototype.
                </p>
                <p className="m-0">
                  I built visual checks that compare the prototype with the
                  Figma reference. The agent gets the designer’s note and the
                  mismatched pixels, fixes the code and checks again.
                </p>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-6 pt-4">
              <div>
                <div className="text-[44px] font-extrabold leading-none tracking-[-0.04em] text-[var(--studio-colors-ink)]">
                  105
                </div>
                <div className="mt-1.5 text-sm font-medium text-[#2F4A17]">
                  components built
                </div>
              </div>
              <div>
                <div className="text-[44px] font-extrabold leading-none tracking-[-0.04em] text-[var(--studio-colors-ink)]">
                  40+
                </div>
                <div className="mt-1.5 text-sm font-medium text-[#2F4A17]">
                  teams using the alpha kit
                </div>
              </div>
            </div>
          </div>

          {/* Right white notebook page: "The right corners look off." + 22x8 pixel-diff matrix */}
          <div className="flex flex-col justify-between rounded-[21px] bg-white px-7 py-8 sm:px-11 sm:py-10 lg:pl-14">
            <div>
              <h3 className="m-0 text-2xl font-extrabold tracking-[-0.03em] text-[var(--studio-colors-ink)] sm:text-[32px]">
                “The right corners look off.”
              </h3>

              {/* 22×8 Pixel Diff Matrix matching sqy6w */}
              <div className="mt-7">
                <div className="mb-1 flex justify-end gap-1 pr-0.5 font-mono text-[11px] font-semibold text-[#D94B2B]">
                  <span className="w-[4.5%] text-center">20</span>
                  <span className="w-[4.5%] text-center">21</span>
                </div>

                <div className="space-y-1">
                  {Array.from({ length: DIFF_ROWS }).map((_, r) => (
                    <div key={r} className="flex items-center gap-1.5">
                      <span className="w-3.5 shrink-0 font-mono text-[11px] font-semibold text-[#D94B2B]">
                        {r === 0 || r === 1 || r === 6 || r === 7 ? r : ""}
                      </span>
                      <div className="grid flex-1 grid-cols-[repeat(22,minmax(0,1fr))] gap-[3px]">
                        {Array.from({ length: DIFF_COLS }).map((__, c) => {
                          const key = `${r},${c}`;
                          const isLeftEmpty = EMPTY_LEFT_CORNER_CELLS.has(key);
                          const isRightMismatch =
                            MISMATCHED_CORNER_CELLS.has(key);

                          if (isLeftEmpty || (showFixedGrid && isRightMismatch)) {
                            return (
                              <span
                                key={key}
                                className="aspect-square rounded-[2px] border border-[#E3E5EB] bg-white"
                              />
                            );
                          }

                          return (
                            <span
                              key={key}
                              className={`aspect-square rounded-[2px] transition-colors ${
                                isRightMismatch
                                  ? "bg-[#F05837]"
                                  : "bg-[#18191F]"
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Legend + interactive toggle */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-5 text-xs font-medium">
                    <span className="inline-flex items-center gap-1.5 text-[var(--studio-colors-ink)]">
                      <span className="h-3 w-3 rounded-[2px] bg-[#18191F]" />
                      Matches
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#D94B2B]">
                      <span className="h-3 w-3 rounded-[2px] bg-[#F05837]" />
                      {showFixedGrid ? "0 pixels off" : "6 pixels off"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFixedGrid((v) => !v)}
                    className="min-h-[44px] cursor-pointer rounded-full bg-[var(--studio-colors-surface-inset)] px-4 text-xs font-semibold text-[var(--studio-colors-ink)] hover:bg-[var(--studio-colors-control-track)]"
                  >
                    {showFixedGrid ? "Show diff" : "Preview fix"}
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Continue button corner comparison */}
            <div className="mt-7 border-t border-[var(--studio-colors-line-panel)] pt-6">
              <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
                <div>
                  <div className="mb-2 text-xs font-medium text-[var(--studio-colors-ink-secondary)]">
                    Agent build
                  </div>
                  <div className="inline-flex h-[46px] w-full max-w-[168px] items-center justify-center rounded-l-full rounded-r-[4px] bg-[var(--studio-colors-selection)] text-sm font-semibold text-white">
                    Continue
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="mb-5 w-10 border-t border-dashed border-[#969FAA] sm:w-16"
                />

                <div>
                  <div className="mb-2 text-xs font-semibold text-[#166534]">
                    The agent’s fix
                  </div>
                  <div className="inline-flex h-[46px] w-full max-w-[168px] items-center justify-center rounded-full bg-[var(--studio-colors-selection)] text-sm font-semibold text-white">
                    Continue
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 8 Metallic Spiral Binding Rings down center spine (desktop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-10 left-1/2 hidden -translate-x-1/2 flex-col justify-between lg:flex"
        >
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="relative flex items-center justify-between w-[58px]">
              <span className="h-4 w-4 rounded-full bg-[#405431] shadow-inner" />
              <span className="h-4 w-4 rounded-full bg-[#405431] shadow-inner" />
              <span
                style={{
                  background:
                    "linear-gradient(180deg, #E4E7EC 0%, #B8BFC8 48%, #8F97A2 100%)",
                }}
                className="absolute top-1/2 left-1/2 h-[10px] w-[46px] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_2px_4px_rgba(24,25,31,0.28)]"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Supporting narrative cards below the spiral notebook */}
      <CaseStudyNarrative study={study} showMetricsStrip={false} />
    </div>
  );
}

export function YunquePixelEvalDemo({ study }: { study: ProjectCaseStudy }) {
  const prefersReducedMotion = useReducedMotion();
  const [subTab, setSubTab] = useState<"eval" | "case-study">("eval");
  const [evalPhase, setEvalPhase] = useState<EvalPhase>("rest");

  const demo = study.demo?.kind === "yunque-pixel-eval" ? study.demo : null;

  useEffect(() => {
    if (evalPhase !== "flagging" && evalPhase !== "fixing") return;
    const delay = prefersReducedMotion ? 0 : evalPhase === "flagging" ? 700 : 800;
    const timer = setTimeout(() => {
      setEvalPhase((prev) => (prev === "flagging" ? "fixing" : "verified"));
    }, delay);
    return () => clearTimeout(timer);
  }, [evalPhase, prefersReducedMotion]);

  const handleReplay = () => {
    if (prefersReducedMotion) {
      setEvalPhase("verified");
      return;
    }
    setEvalPhase("flagging");
  };

  const liveAnnouncement =
    evalPhase === "flagging"
      ? "Flagging 36 px height mismatch on prototype widget."
      : evalPhase === "fixing"
        ? "Agent expanding component height from 64 px to 100 px."
        : demo?.agentVerification ?? "Checked again: 100 px, 0 px off";

  const showVerifiedLoupe = evalPhase === "verified";

  return (
    <div className="space-y-6">
      <Tabs.Root
        value={subTab}
        onValueChange={(val) => setSubTab(val as "eval" | "case-study")}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="m-0 text-4xl font-extrabold leading-none tracking-[-0.045em] text-[var(--studio-colors-ink)] sm:text-[58px]">
              {study.title}
            </h2>
            <p className="mt-2.5 text-sm font-medium text-[var(--studio-colors-ink-secondary)]">
              {study.eyebrow} &nbsp;/&nbsp; {study.role}
            </p>
          </div>

          <Tabs.List
            aria-label="Yunque views"
            className="inline-flex min-h-[52px] items-center rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-1.5 shadow-[0_6px_18px_rgba(24,25,31,0.06)]"
          >
            <Tabs.Tab
              value="eval"
              className="min-h-[44px] cursor-pointer rounded-full px-5 text-sm font-semibold text-[var(--studio-colors-ink-secondary)] transition-colors data-[active]:bg-[var(--studio-colors-selection)] data-[active]:text-white"
            >
              Pixel evaluation
            </Tabs.Tab>
            <Tabs.Tab
              value="case-study"
              className="min-h-[44px] cursor-pointer rounded-full px-5 text-sm font-semibold text-[var(--studio-colors-ink-secondary)] transition-colors data-[active]:bg-[var(--studio-colors-selection)] data-[active]:text-white"
            >
              Case study
            </Tabs.Tab>
          </Tabs.List>
        </div>

        {/* Pixel Evaluation Panel matching chPAi */}
        <Tabs.Panel value="eval" className="mt-6">
          {demo && (
            <div
              className="relative overflow-hidden rounded-[26px] border border-[#B2DE72] p-6 shadow-[0_18px_44px_rgba(24,25,31,0.08)] sm:p-9"
              style={{ backgroundColor: "#D6F8A1" }}
            >
              {/* Subtle green dot-grid band behind center loupe (chPAi) */}
              <div
                aria-hidden="true"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, rgba(72, 130, 32, 0.45) 1.25px, transparent 1.25px)",
                  backgroundSize: "12px 12px",
                }}
                className="pointer-events-none absolute top-4 left-1/2 hidden h-[330px] w-[300px] -translate-x-1/2 lg:block"
              />

              {/* Red measurement projection lines linking 36px gap to center loupe */}
              <svg
                aria-hidden="true"
                viewBox="0 0 418 144"
                preserveAspectRatio="none"
                className="pointer-events-none absolute top-[134px] left-1/2 hidden h-[144px] w-[420px] -translate-x-1/2 lg:block"
              >
                <path
                  d="M0 39h44l80-39h170l80 75h44m-418 0h44l80 69h170l80-69"
                  fill="none"
                  stroke="#E65A35"
                  strokeWidth="1.4"
                />
              </svg>

              <div className="relative z-10 grid items-center gap-7 lg:grid-cols-[1fr_auto_1fr]">
                {/* Left: Prototype 64 px */}
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between text-base font-bold">
                    <span className="text-[var(--studio-colors-ink)]">
                      The prototype
                    </span>
                    <span className="font-mono text-sm font-bold text-[#9C3518]">
                      {demo.beforeHeightPx} px
                    </span>
                  </div>
                  <div className="rounded-[20px] bg-white p-5 shadow-[0_8px_24px_rgba(24,25,31,0.08)]">
                    <div className="relative rounded-md border-[1.5px] border-[var(--studio-colors-selection)] bg-[#DDE7FF] p-3">
                      <span className="pointer-events-none absolute -top-1.5 -left-1.5 h-2.5 w-2.5 border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -top-1.5 -right-1.5 h-2.5 w-2.5 border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 border-[1.5px] border-[var(--studio-colors-selection)] bg-white" />
                      <div className="flex items-center justify-between gap-3">
                        <div className="shrink-0">
                          <div className="text-[11px] font-medium text-[#2A417D]">
                            Spent this week
                          </div>
                          <div className="text-[22px] font-extrabold leading-tight tracking-tight text-[#122D72]">
                            $248
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-1">
                            <span className="h-3.5 flex-[1.2] rounded-[3px] bg-[#245CFF]" />
                            <span className="h-3.5 flex-[0.9] rounded-[3px] bg-[#789BFF]" />
                            <span className="h-3.5 flex-[0.45] rounded-[3px] bg-white" />
                          </div>
                          <div className="mt-1 flex justify-between font-mono text-[10px] font-medium text-[#2A417D]">
                            <span>$112</span>
                            <span>$88</span>
                            <span>$48</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-1 flex h-8 items-center justify-center rounded-[4px] border border-dashed border-[#E65A35] bg-[#FFE8E0] font-mono text-xs font-semibold text-[#B34323]">
                      {demo.deltaPx} px short
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[19px] font-bold tracking-tight text-[var(--studio-colors-ink)]">
                          Weekly Spend
                        </div>
                        <div className="text-xs text-[var(--studio-colors-ink-muted)]">
                          Finance
                        </div>
                      </div>
                      <span className="rounded-full bg-[var(--studio-colors-action-quiet)] px-4 py-1.5 text-xs font-semibold text-[var(--studio-colors-selection)]">
                        Install
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs text-[var(--studio-colors-ink-secondary)]">
                      See where your money goes each week.
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[var(--studio-colors-line-panel)] pt-3 text-xs">
                      <span className="text-[var(--studio-colors-ink-muted)]">
                        Rating{" "}
                        <strong className="ml-1.5 font-semibold text-[var(--studio-colors-ink)]">
                          4.8 of 5
                        </strong>
                      </span>
                      <span className="text-[var(--studio-colors-ink-muted)]">
                        Price{" "}
                        <strong className="ml-1.5 font-semibold text-[var(--studio-colors-ink)]">
                          Free
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Center: Giant 4x Optical Loupe with 36-division ruler ticks (chPAi) */}
                <div className="flex flex-col items-center justify-center gap-2.5">
                  <m.div
                    animate={
                      evalPhase === "flagging" && !prefersReducedMotion
                        ? { scale: [1, 1.05, 1] }
                        : { scale: 1 }
                    }
                    transition={{ duration: 0.45 }}
                    className="relative flex h-[236px] w-[236px] flex-col overflow-hidden rounded-full border-[5px] border-white bg-white shadow-[0_14px_34px_rgba(24,25,31,0.14)] sm:h-[252px] sm:w-[252px]"
                  >
                    {/* Top 64 px cap */}
                    <div className="flex h-[62px] items-end justify-center border-b-[1.5px] border-[var(--studio-colors-selection)] bg-[#DCE6FF] pb-2">
                      <span className="font-mono text-xs font-bold text-[#1A3380]">
                        {demo.beforeHeightPx} px
                      </span>
                    </div>

                    {/* Center 36 px ruler measurement band (or verified green flash) */}
                    <div
                      className={`relative flex flex-1 flex-col items-center justify-center border-b-[1.5px] transition-colors ${
                        showVerifiedLoupe
                          ? "border-[#16A34A] bg-[#E6F7EE]"
                          : "border-[#E65A35] bg-[#FFE8E0]"
                      }`}
                    >
                      {!showVerifiedLoupe && (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 298 144"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute inset-0 h-full w-full"
                        >
                          <path
                            d={LOUPE_TICKS_PATH}
                            fill="none"
                            stroke="#B34323"
                            strokeWidth="1.4"
                            opacity="0.72"
                          />
                        </svg>
                      )}
                      <div
                        className={`relative z-10 text-[40px] font-extrabold leading-none tracking-[-0.04em] ${
                          showVerifiedLoupe ? "text-[#166534]" : "text-[#B34323]"
                        }`}
                      >
                        {showVerifiedLoupe ? "0 px off" : `${demo.deltaPx} px`}
                      </div>
                      <div
                        className={`relative z-10 mt-1 text-sm font-bold ${
                          showVerifiedLoupe ? "text-[#166534]" : "text-[#B34323]"
                        }`}
                      >
                        {showVerifiedLoupe ? "verified" : "short"}
                      </div>
                    </div>

                    {/* Bottom 100 px cap */}
                    <div className="flex h-[54px] items-start justify-center bg-white pt-2.5">
                      <span className="font-mono text-xs font-bold text-[var(--studio-colors-ink)]">
                        {demo.targetHeightPx} px
                      </span>
                    </div>
                  </m.div>

                  <span className="text-xs font-semibold text-[#2B4316]">
                    {demo.magnification}× magnification
                  </span>
                </div>

                {/* Right: Agent's fix 100 px */}
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between text-base font-bold">
                    <span className="text-[var(--studio-colors-ink)]">
                      The agent’s fix
                    </span>
                    <span className="font-mono text-sm font-bold text-[#146534]">
                      {evalPhase === "flagging"
                        ? `${demo.beforeHeightPx} px`
                        : `${demo.targetHeightPx} px`}
                    </span>
                  </div>
                  <div className="rounded-[20px] bg-white p-5 shadow-[0_8px_24px_rgba(24,25,31,0.08)]">
                    <m.div
                      animate={{
                        minHeight: evalPhase === "flagging" ? 68 : 104,
                      }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 260, damping: 24 }
                      }
                      className="flex flex-col justify-between rounded-md border-b-2 border-[#168A48] bg-[#DDE7FF] p-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="shrink-0">
                          <div className="text-[11px] font-medium text-[#2A417D]">
                            Spent this week
                          </div>
                          <div className="text-[22px] font-extrabold leading-tight tracking-tight text-[#122D72]">
                            $248
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-1">
                            <span className="h-3.5 flex-[1.2] rounded-[3px] bg-[#245CFF]" />
                            <span className="h-3.5 flex-[0.9] rounded-[3px] bg-[#789BFF]" />
                            <span className="h-3.5 flex-[0.45] rounded-[3px] bg-white" />
                          </div>
                          <div className="mt-1 flex justify-between font-mono text-[10px] font-medium text-[#2A417D]">
                            <span>$112</span>
                            <span>$88</span>
                            <span>$48</span>
                          </div>
                        </div>
                      </div>
                      {evalPhase !== "flagging" && (
                        <div className="mt-2.5 flex justify-end gap-5 text-[10.5px] font-medium text-[#2A417D]">
                          <span>Groceries</span>
                          <span>Dining</span>
                          <span>Transit</span>
                        </div>
                      )}
                    </m.div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[19px] font-bold tracking-tight text-[var(--studio-colors-ink)]">
                          Weekly Spend
                        </div>
                        <div className="text-xs text-[var(--studio-colors-ink-muted)]">
                          Finance
                        </div>
                      </div>
                      <span className="rounded-full bg-[var(--studio-colors-action-quiet)] px-4 py-1.5 text-xs font-semibold text-[var(--studio-colors-selection)]">
                        Install
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs text-[var(--studio-colors-ink-secondary)]">
                      See where your money goes each week.
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[var(--studio-colors-line-panel)] pt-3 text-xs">
                      <span className="text-[var(--studio-colors-ink-muted)]">
                        Rating{" "}
                        <strong className="ml-1.5 font-semibold text-[var(--studio-colors-ink)]">
                          4.8 of 5
                        </strong>
                      </span>
                      <span className="text-[var(--studio-colors-ink-muted)]">
                        Price{" "}
                        <strong className="ml-1.5 font-semibold text-[var(--studio-colors-ink)]">
                          Free
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Designer / Replay / Agent bar (chPAi) */}
              <div className="relative z-10 mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#9AC95B] pt-5">
                <div className="max-w-sm">
                  <div className="text-xs font-medium text-[#2F4A17]">
                    Designer
                  </div>
                  <div className="mt-0.5 text-[14px] font-semibold text-[var(--studio-colors-ink)]">
                    “{demo.designerNote}”
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="min-h-[48px] cursor-pointer rounded-full bg-[#18191F] px-7 text-sm font-semibold text-white shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  {evalPhase === "flagging" || evalPhase === "fixing"
                    ? "Running pixel eval…"
                    : "Replay pixel eval"}
                </button>

                <div className="text-left sm:text-right">
                  <div className="text-xs font-medium text-[#2F4A17]">Agent</div>
                  <p
                    aria-live="polite"
                    className="m-0 mt-0.5 text-[14px] font-bold text-[var(--studio-colors-ink)]"
                  >
                    {liveAnnouncement}
                  </p>
                </div>
              </div>
            </div>
          )}
        </Tabs.Panel>

        <Tabs.Panel value="case-study" className="mt-6">
          <YunqueSpiralNotebook study={study} />
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}

export function AreciboModesDemo({ study }: { study: ProjectCaseStudy }) {
  const [mode, setMode] = useState<"executive" | "analyst">("executive");
  const demo = study.demo?.kind === "arecibo-modes" ? study.demo : null;

  const sqlLines = useMemo(
    () => (demo?.analystSql ?? "").split("\n"),
    [demo?.analystSql]
  );

  return (
    <div className="space-y-8">
      <Tabs.Root
        value={mode}
        onValueChange={(val) => setMode(val as "executive" | "analyst")}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="m-0 text-4xl font-extrabold leading-none tracking-[-0.045em] text-[var(--studio-colors-ink)] sm:text-[58px]">
              {study.title}
            </h2>
            <p className="mt-2.5 text-sm font-medium text-[var(--studio-colors-ink-secondary)]">
              {study.eyebrow} &nbsp;/&nbsp; {study.role}
            </p>
          </div>

          <Tabs.List
            aria-label="Arecibo answer mode"
            className="inline-flex min-h-[52px] items-center rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-1.5 shadow-[0_6px_18px_rgba(24,25,31,0.06)]"
          >
            <Tabs.Tab
              value="executive"
              className="min-h-[44px] cursor-pointer rounded-full px-6 text-sm font-semibold text-[var(--studio-colors-ink-secondary)] transition-colors data-[active]:bg-[var(--studio-colors-selection)] data-[active]:text-white"
            >
              Executive
            </Tabs.Tab>
            <Tabs.Tab
              value="analyst"
              className="min-h-[44px] cursor-pointer rounded-full px-6 text-sm font-semibold text-[var(--studio-colors-ink-secondary)] transition-colors data-[active]:bg-[var(--studio-colors-selection)] data-[active]:text-white"
            >
              Analyst
            </Tabs.Tab>
          </Tabs.List>
        </div>

        {/* Perforated Split Ticket matching a3nFR & ZPsFp */}
        {demo && (
          <div className="relative mt-6">
            <div className="relative grid overflow-hidden rounded-[28px] border border-[var(--studio-colors-line-panel)] shadow-[0_18px_46px_rgba(24,25,31,0.09)] lg:grid-cols-[420px_1fr]">
              {/* Semicircular top & bottom ticket cutout notches on desktop perforation seam */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-5 left-[420px] z-20 hidden h-10 w-10 -translate-x-1/2 rounded-full border border-[#D0B9FA] bg-[var(--studio-colors-canvas)] lg:block"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-5 left-[420px] z-20 hidden h-10 w-10 -translate-x-1/2 rounded-full border border-[#D0B9FA] bg-[var(--studio-colors-canvas)] lg:block"
              />

              {/* Left Lavender Stub with exact Stadium Fan Sections SVG dot matrix */}
              <div
                style={{ backgroundColor: "#EADFFF" }}
                className="relative flex flex-col justify-between overflow-hidden border-b border-dashed border-[#9978CF] px-8 pt-9 pb-0 lg:border-r lg:border-b-0"
              >
                <div className="relative z-10">
                  <div className="text-sm font-semibold text-[#5C34B6]">
                    Audience question
                  </div>
                  <h3 className="mt-4 text-4xl font-extrabold leading-[1.04] tracking-[-0.04em] text-[var(--studio-colors-ink)] sm:text-[46px]">
                    {demo.question}
                  </h3>

                  {/* Clean inline Tickets | Surveys | Social row matching a3nFR */}
                  <div className="mt-7 flex flex-wrap items-center gap-3 text-sm font-semibold text-[#4F307E]">
                    {demo.sources.map((src, idx) => (
                      <span key={src} className="inline-flex items-center gap-3">
                        <span>{src}</span>
                        {idx < demo.sources.length - 1 && (
                          <span
                            aria-hidden="true"
                            className="h-3.5 w-px bg-[#B79CE8]"
                          />
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Exact Stadium Fan Sections Radiating Dot Arc from ja-arecibo-stands.js */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 414 162"
                  className="mt-6 block w-full"
                >
                  {ARECIBO_STANDS_DOTS.map((dot, i) => (
                    <circle
                      key={i}
                      cx={dot.cx}
                      cy={dot.cy}
                      r={dot.r}
                      fill="#5A32C3"
                      opacity={dot.opacity}
                    />
                  ))}
                </svg>
              </div>

              {/* Right Panel: Executive White Card (a3nFR) */}
              <Tabs.Panel
                value="executive"
                className="flex flex-col justify-between bg-white px-7 py-8 sm:px-11 sm:py-10"
              >
                <div>
                  <h4 className="m-0 text-3xl font-extrabold leading-[1.1] tracking-[-0.035em] text-[var(--studio-colors-ink)] sm:text-[36px]">
                    {demo.executiveHeadline}
                  </h4>

                  <div className="mt-8 flex items-baseline justify-between border-b border-[var(--studio-colors-line-panel)] pb-3">
                    <span className="text-sm font-semibold text-[var(--studio-colors-ink)]">
                      Renewals by fan segment
                    </span>
                    <span className="text-xs font-medium text-[var(--studio-colors-ink-muted)]">
                      Sample data
                    </span>
                  </div>

                  <div className="mt-6 space-y-4">
                    {demo.segments.map((seg, i) => (
                      <div
                        key={seg.name}
                        className="grid grid-cols-[100px_1fr_44px] items-center gap-4"
                      >
                        <span
                          className={`text-sm ${
                            i === 0
                              ? "font-bold text-[var(--studio-colors-ink)]"
                              : "font-medium text-[var(--studio-colors-ink-secondary)]"
                          }`}
                        >
                          {seg.name}
                        </span>
                        <div className="h-8 overflow-hidden rounded-lg bg-transparent">
                          <div
                            style={{
                              width: `${seg.renewalIndex}%`,
                              backgroundColor: i === 0 ? "#6936D6" : "#CEB8FC",
                            }}
                            className="h-full rounded-lg transition-all duration-300"
                          />
                        </div>
                        <span
                          className={`text-right font-mono text-base font-bold ${
                            i === 0
                              ? "text-[#6936D6]"
                              : "text-[var(--studio-colors-ink)]"
                          }`}
                        >
                          {seg.renewalIndex}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="mt-8 mb-0 text-xs text-[var(--studio-colors-ink-muted)]">
                  Renewal index relative to the top segment (100)
                </p>
              </Tabs.Panel>

              {/* Right Panel: Analyst Charcoal SQL + Review Gates (ZPsFp) */}
              <Tabs.Panel
                value="analyst"
                className="flex flex-col justify-between bg-[#1B1C22] px-7 py-8 text-white sm:px-11 sm:py-10"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <h4 className="m-0 text-3xl font-extrabold leading-tight tracking-[-0.035em] text-white sm:text-[36px]">
                      Super-fans renew most.
                    </h4>
                    <span className="shrink-0 text-xs text-white/55">
                      Sample data
                    </span>
                  </div>
                  <p className="mt-2 mb-0 text-xs text-white/60">
                    This query assumes the sample covers only losing seasons.
                  </p>

                  {/* query.sql header rule */}
                  <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3 font-mono text-xs">
                    <span className="font-semibold text-[#C8B0FF]">
                      query.sql
                    </span>
                    <span className="text-white/55">
                      Read-only &nbsp;/&nbsp; 500 rows max
                    </span>
                  </div>

                  {/* Two-column numbered SQL + open editorial review gates (ZPsFp) */}
                  <div className="mt-6 grid gap-6 sm:grid-cols-[1.15fr_1fr]">
                    <div className="space-y-2.5 font-mono text-[15px] leading-relaxed">
                      {sqlLines.map((line, idx) => (
                        <div key={idx} className="flex gap-4">
                          <span className="w-3 shrink-0 select-none text-white/30">
                            {idx + 1}
                          </span>
                          <span className="whitespace-pre text-white/95">
                            {line.replace(
                              /^(SELECT|FROM|GROUP BY|AVG)/,
                              ""
                            ) !== line ? (
                              <>
                                <span className="text-[#C8B0FF]">
                                  {line.match(/^(SELECT|FROM|GROUP BY|AVG)/)?.[0]}
                                </span>
                                {line.replace(/^(SELECT|FROM|GROUP BY|AVG)/, "")}
                              </>
                            ) : (
                              line
                            )}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-6 border-t border-white/12 pt-5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-7">
                      {demo.reviewGates.map((gate) => (
                        <div key={gate.step}>
                          <div className="font-mono text-xs font-semibold text-[#64DE9E]">
                            {gate.step} &nbsp; {gate.title}
                          </div>
                          <div className="mt-1.5 text-sm font-medium text-white/95">
                            {gate.detail}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Renewal Index Strip (ZPsFp) */}
                <div className="mt-8 border-t border-white/12 pt-5">
                  <div className="mb-3 flex items-baseline justify-between text-xs text-white/55">
                    <span>Renewal index</span>
                    <span>Top segment = 100</span>
                  </div>
                  <div className="grid grid-cols-5 gap-3">
                    {demo.segments.map((seg, i) => (
                      <div key={seg.name}>
                        <div
                          className={`font-mono text-2xl font-extrabold tracking-tight ${
                            i === 0 ? "text-[#C8B0FF]" : "text-white"
                          }`}
                        >
                          {seg.renewalIndex}
                        </div>
                        <div className="mt-1 text-xs text-white/60">
                          {seg.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Tabs.Panel>
            </div>
          </div>
        )}
      </Tabs.Root>

      <CaseStudyNarrative study={study} />
    </div>
  );
}

export function CaseStudyNarrative({
  study,
  showMetricsStrip = true,
}: {
  study: ProjectCaseStudy;
  showMetricsStrip?: boolean;
}) {
  return (
    <div className="space-y-6">
      {showMetricsStrip && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {study.metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-2xl border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-4 shadow-xs"
            >
              <div className="font-mono text-2xl font-extrabold text-[var(--studio-colors-ink)]">
                {metric.value}
              </div>
              <div className="mt-1 text-xs font-medium text-[var(--studio-colors-ink-secondary)]">
                {metric.label}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {study.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="rounded-[var(--studio-rounded-panel)] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-6 shadow-xs"
          >
            <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--studio-colors-ink-muted)]">
              {section.id}
            </div>
            <h3 className="mt-1.5 text-lg font-bold tracking-tight text-[var(--studio-colors-ink)]">
              {section.heading}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--studio-colors-ink-secondary)]">
              {section.body}
            </p>
            {section.highlights.length > 0 && (
              <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-[var(--studio-colors-ink)]">
                {section.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

export function ProjectDetailPanel({
  study,
  onBack,
  standaloneHref,
}: {
  study: ProjectCaseStudy;
  onBack?: () => void;
  standaloneHref?: string;
}) {
  const accent = STUDIO_ACCENT_CSS_VAR[study.accentToken];

  return (
    <div className="mx-auto max-w-[1240px] space-y-6 px-4 pt-6 pb-20 sm:px-8">
      {/* Subtle studio navigation row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] px-4 text-sm font-semibold text-[var(--studio-colors-ink)] shadow-xs transition-colors hover:bg-[var(--studio-colors-surface-inset)]"
          >
            <span aria-hidden="true">←</span> Back to studio
          </button>
        ) : (
          <a
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] px-4 text-sm font-semibold text-[var(--studio-colors-ink)] no-underline shadow-xs transition-colors hover:bg-[var(--studio-colors-surface-inset)]"
          >
            <span aria-hidden="true">←</span> Back to Open Studio
          </a>
        )}

        {standaloneHref && (
          <a
            href={standaloneHref}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--studio-colors-action-quiet)] px-4 text-sm font-semibold text-[var(--studio-colors-selection)] no-underline hover:bg-[var(--studio-colors-selection-row)]"
          >
            Permalink <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>

      {study.id === "yunque" ? (
        <YunquePixelEvalDemo study={study} />
      ) : study.id === "arecibo" ? (
        <AreciboModesDemo study={study} />
      ) : (
        <div className="space-y-6">
          <div
            style={{ backgroundColor: accent }}
            className="rounded-[26px] border border-black/8 p-7 sm:p-9"
          >
            <span className="font-mono text-xs font-semibold text-[var(--studio-colors-ink)]/75">
              {study.index} &nbsp;·&nbsp; {study.eyebrow}
            </span>
            <h2 className="mt-2 text-4xl font-extrabold tracking-[-0.04em] text-[var(--studio-colors-ink)] sm:text-5xl">
              {study.title}
            </h2>
            <p className="mt-3 max-w-2xl text-lg font-medium text-[var(--studio-colors-ink)]">
              {study.oneLiner}
            </p>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--studio-colors-ink-secondary)]">
              {study.summary}
            </p>
          </div>

          <CaseStudyNarrative study={study} />
        </div>
      )}
    </div>
  );
}
