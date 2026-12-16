"use client";

import { useEffect, useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { m, useReducedMotion } from "motion/react";
import {
  STUDIO_ACCENT_CSS_VAR,
  type ProjectCaseStudy,
} from "@open-studio/portfolio-schema";

type EvalPhase = "idle" | "flagging" | "fixing" | "verified";

export function YunquePixelEvalDemo({ study }: { study: ProjectCaseStudy }) {
  const prefersReducedMotion = useReducedMotion();
  const [subTab, setSubTab] = useState<"eval" | "case-study">("eval");
  const [evalPhase, setEvalPhase] = useState<EvalPhase>("verified");

  const demo = study.demo?.kind === "yunque-pixel-eval" ? study.demo : null;

  useEffect(() => {
    if (evalPhase !== "flagging" && evalPhase !== "fixing") return;
    const delay = prefersReducedMotion ? 0 : evalPhase === "flagging" ? 650 : 750;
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
        ? "Agent updating component height from 64 px to 100 px."
        : demo?.agentVerification ?? "Checked again: 100 px, 0 px off";

  return (
    <div className="space-y-6">
      <Tabs.Root
        value={subTab}
        onValueChange={(val) => setSubTab(val as "eval" | "case-study")}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--studio-colors-ink)] sm:text-5xl">
              {study.title}
            </h2>
            <p className="mt-1 text-sm font-medium text-[var(--studio-colors-ink-secondary)]">
              {study.eyebrow} &nbsp;/&nbsp; {study.role}
            </p>
          </div>

          <Tabs.List
            aria-label="Yunque views"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-1 shadow-sm"
          >
            <Tabs.Tab
              value="eval"
              className="min-h-[44px] cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors data-[active]:bg-[var(--studio-colors-selection)] data-[active]:text-white"
            >
              Pixel evaluation
            </Tabs.Tab>
            <Tabs.Tab
              value="case-study"
              className="min-h-[44px] cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors data-[active]:bg-[var(--studio-colors-selection)] data-[active]:text-white"
            >
              Case study
            </Tabs.Tab>
          </Tabs.List>
        </div>

        <Tabs.Panel value="eval" className="mt-6">
          {demo && (
            <div
              className="rounded-[var(--studio-rounded-panel)] border border-black/10 p-5 sm:p-7"
              style={{ backgroundColor: "var(--studio-colors-yunque)" }}
            >
              <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
                {/* Left: Prototype 64 px */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span className="text-[var(--studio-colors-ink)]">The prototype</span>
                    <span className="font-mono text-[#B8240E]">
                      {demo.beforeHeightPx} px
                    </span>
                  </div>
                  <div className="rounded-2xl bg-[var(--studio-colors-surface)] p-4 shadow-sm">
                    <div className="relative rounded-lg border-2 border-[var(--studio-colors-selection)] bg-[#EDF2FF] p-3">
                      <span className="pointer-events-none absolute -top-1.5 -left-1.5 h-2.5 w-2.5 border border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -top-1.5 -right-1.5 h-2.5 w-2.5 border border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 border border-[var(--studio-colors-selection)] bg-white" />
                      <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 border border-[var(--studio-colors-selection)] bg-white" />
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-[11px] font-medium text-[var(--studio-colors-ink-secondary)]">
                            Spent this week
                          </div>
                          <div className="text-xl font-bold text-[var(--studio-colors-ink)]">
                            $248
                          </div>
                        </div>
                        <div className="flex gap-1.5 font-mono text-[11px] text-[var(--studio-colors-ink-secondary)]">
                          <span className="rounded bg-[var(--studio-colors-selection)] px-2 py-1 text-white">
                            $112
                          </span>
                          <span className="rounded bg-[#6D90FF] px-2 py-1 text-white">
                            $88
                          </span>
                          <span className="rounded bg-white px-2 py-1 text-[var(--studio-colors-ink)]">
                            $48
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      className="mt-1.5 flex h-9 items-center justify-center rounded-md border border-dashed border-[#E94F28] bg-[#FFE8E2] font-mono text-xs font-semibold text-[#B8240E]"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(-45deg, transparent, transparent 6px, rgba(233,79,40,0.12) 6px, rgba(233,79,40,0.12) 12px)",
                      }}
                    >
                      {demo.deltaPx} px short
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[var(--studio-colors-ink)]">
                          Weekly Spend
                        </div>
                        <div className="text-xs text-[var(--studio-colors-ink-muted)]">
                          Finance
                        </div>
                      </div>
                      <span className="rounded-full bg-[var(--studio-colors-action-quiet)] px-3 py-1 text-xs font-semibold text-[var(--studio-colors-selection)]">
                        Install
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[var(--studio-colors-ink-secondary)]">
                      See where your money goes each week.
                    </p>
                  </div>
                </div>

                {/* Center: 4x optical loupe */}
                <div className="flex flex-col items-center justify-center gap-2">
                  <m.div
                    animate={
                      evalPhase === "flagging" && !prefersReducedMotion
                        ? { scale: [1, 1.06, 1] }
                        : { scale: 1 }
                    }
                    transition={{ duration: 0.45 }}
                    className="flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 border-white bg-[var(--studio-colors-surface)] p-4 text-center shadow-lg sm:h-48 sm:w-48"
                  >
                    <span className="font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                      {demo.beforeHeightPx} px
                    </span>
                    <div
                      className={`my-2 w-full rounded-lg border-y py-2 transition-colors ${
                        evalPhase === "verified"
                          ? "border-[#16A34A]/45 bg-[#E6F7EE]"
                          : "border-[#E94F28] bg-[#FFE8E2]"
                      }`}
                    >
                      <div
                        className={`text-2xl font-extrabold tracking-tight ${
                          evalPhase === "verified" ? "text-[#166534]" : "text-[#B8240E]"
                        }`}
                      >
                        {evalPhase === "verified" ? "0 px off" : `${demo.deltaPx} px`}
                      </div>
                      <div
                        className={`font-mono text-[11px] font-medium ${
                          evalPhase === "verified" ? "text-[#166534]" : "text-[#B8240E]"
                        }`}
                      >
                        {evalPhase === "verified" ? "verified" : "short"}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#166534]">
                      {demo.targetHeightPx} px
                    </span>
                  </m.div>
                  <span className="font-mono text-xs font-medium text-[var(--studio-colors-ink)]">
                    {demo.magnification}× magnification
                  </span>
                </div>

                {/* Right: Agent's fix 100 px */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span className="text-[var(--studio-colors-ink)]">
                      The agent’s fix
                    </span>
                    <span className="font-mono text-[#166534]">
                      {evalPhase === "flagging"
                        ? `${demo.beforeHeightPx} px`
                        : `${demo.targetHeightPx} px`}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-[var(--studio-colors-surface)] p-4 shadow-sm">
                    <m.div
                      animate={{
                        minHeight: evalPhase === "flagging" ? 64 : 104,
                      }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 260, damping: 24 }
                      }
                      className="flex flex-col justify-between rounded-lg border-2 border-[#16A34A] bg-[#EDF2FF] p-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-[11px] font-medium text-[var(--studio-colors-ink-secondary)]">
                            Spent this week
                          </div>
                          <div className="text-xl font-bold text-[var(--studio-colors-ink)]">
                            $248
                          </div>
                        </div>
                        <div className="flex gap-1.5 font-mono text-[11px]">
                          <span className="rounded bg-[var(--studio-colors-selection)] px-2 py-1 text-white">
                            $112
                          </span>
                          <span className="rounded bg-[#6D90FF] px-2 py-1 text-white">
                            $88
                          </span>
                          <span className="rounded bg-white px-2 py-1 text-[var(--studio-colors-ink)]">
                            $48
                          </span>
                        </div>
                      </div>
                      {evalPhase !== "flagging" && (
                        <div className="mt-2 flex justify-between border-t border-black/10 pt-2 font-mono text-[11px] text-[var(--studio-colors-ink-secondary)]">
                          <span>Groceries</span>
                          <span>Dining</span>
                          <span>Transit</span>
                        </div>
                      )}
                    </m.div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[var(--studio-colors-ink)]">
                          Weekly Spend
                        </div>
                        <div className="text-xs text-[var(--studio-colors-ink-muted)]">
                          Finance
                        </div>
                      </div>
                      <span className="rounded-full bg-[var(--studio-colors-action-quiet)] px-3 py-1 text-xs font-semibold text-[var(--studio-colors-selection)]">
                        Install
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[var(--studio-colors-ink-secondary)]">
                      See where your money goes each week.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-black/10 pt-5 md:flex-row md:items-center">
                <div className="max-w-sm">
                  <div className="font-mono text-xs font-semibold uppercase tracking-wide text-[var(--studio-colors-ink-secondary)]">
                    Designer
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-[var(--studio-colors-ink)]">
                    “{demo.designerNote}”
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="min-h-[48px] cursor-pointer rounded-full bg-[var(--studio-colors-tools)] px-6 text-sm font-semibold text-white transition-transform active:scale-[0.97]"
                >
                  {evalPhase === "flagging" || evalPhase === "fixing"
                    ? "Running pixel eval…"
                    : "Replay pixel eval"}
                </button>

                <div className="max-w-sm md:text-right">
                  <div className="font-mono text-xs font-semibold uppercase tracking-wide text-[var(--studio-colors-ink-secondary)]">
                    Agent
                  </div>
                  <p
                    aria-live="polite"
                    className="mt-0.5 font-mono text-sm font-semibold text-[var(--studio-colors-ink)]"
                  >
                    {liveAnnouncement}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-right font-mono text-xs text-[var(--studio-colors-ink-secondary)]">
                {demo.sampleDataDisclaimer}
              </p>
            </div>
          )}
        </Tabs.Panel>

        <Tabs.Panel value="case-study" className="mt-6">
          <CaseStudyNarrative study={study} />
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}

export function AreciboModesDemo({ study }: { study: ProjectCaseStudy }) {
  const [mode, setMode] = useState<"executive" | "analyst">("executive");
  const demo = study.demo?.kind === "arecibo-modes" ? study.demo : null;

  return (
    <div className="space-y-8">
      <Tabs.Root
        value={mode}
        onValueChange={(val) => setMode(val as "executive" | "analyst")}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--studio-colors-ink)] sm:text-5xl">
              {study.title}
            </h2>
            <p className="mt-1 text-sm font-medium text-[var(--studio-colors-ink-secondary)]">
              {study.eyebrow} &nbsp;/&nbsp; {study.role}
            </p>
          </div>

          <Tabs.List
            aria-label="Arecibo reading modes"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-1 shadow-sm"
          >
            <Tabs.Tab
              value="executive"
              className="min-h-[44px] cursor-pointer rounded-full px-5 text-sm font-semibold transition-colors data-[active]:bg-[var(--studio-colors-selection)] data-[active]:text-white"
            >
              Executive
            </Tabs.Tab>
            <Tabs.Tab
              value="analyst"
              className="min-h-[44px] cursor-pointer rounded-full px-5 text-sm font-semibold transition-colors data-[active]:bg-[var(--studio-colors-selection)] data-[active]:text-white"
            >
              Analyst
            </Tabs.Tab>
          </Tabs.List>
        </div>

        {demo && (
          <div className="mt-6 grid overflow-hidden rounded-[var(--studio-rounded-panel)] border border-[var(--studio-colors-line-panel)] shadow-sm lg:grid-cols-[360px_1fr]">
            {/* Left ticket stub — anchored across mode switch */}
            <div
              className="flex flex-col justify-between border-b border-dashed border-black/20 p-6 lg:border-r lg:border-b-0 sm:p-8"
              style={{ backgroundColor: "var(--studio-colors-arecibo)" }}
            >
              <div>
                <div className="font-mono text-xs font-semibold uppercase tracking-wide text-[#5B21B6]">
                  Audience question
                </div>
                <h3 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[var(--studio-colors-ink)]">
                  {demo.question}
                </h3>
                <div className="mt-5 flex flex-wrap gap-2 font-mono text-xs font-semibold text-[#5B21B6]">
                  {demo.sources.map((source) => (
                    <span
                      key={source}
                      className="rounded-md bg-white/60 px-2.5 py-1"
                    >
                      {source}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 font-mono text-xs text-[var(--studio-colors-ink-secondary)]">
                {demo.sampleDataDisclaimer}
              </div>
            </div>

            {/* Right panel — Executive or Analyst in place */}
            <Tabs.Panel
              value="executive"
              className="bg-[var(--studio-colors-surface)] p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="max-w-lg text-2xl font-extrabold tracking-tight text-[var(--studio-colors-ink)]">
                  {demo.executiveHeadline}
                </h4>
                <span className="font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                  Sample data
                </span>
              </div>

              <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-[var(--studio-colors-ink-muted)]">
                Renewals by fan segment
              </p>

              <ul className="mt-4 space-y-3">
                {demo.segments.map((seg, idx) => (
                  <li
                    key={seg.name}
                    className="grid grid-cols-[100px_1fr_42px] items-center gap-3 text-sm"
                  >
                    <span className="font-medium text-[var(--studio-colors-ink)]">
                      {seg.name}
                    </span>
                    <div className="h-6 overflow-hidden rounded-md bg-[var(--studio-colors-surface-inset)]">
                      <div
                        className="h-full rounded-md transition-all duration-300"
                        style={{
                          width: `${seg.renewalIndex}%`,
                          backgroundColor: idx === 0 ? "#6D28D9" : "#C4B5FD",
                        }}
                      />
                    </div>
                    <span className="text-right font-mono text-sm font-semibold text-[var(--studio-colors-ink)]">
                      {seg.renewalIndex}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-5 font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                Renewal index relative to the top segment (100)
              </p>
            </Tabs.Panel>

            <Tabs.Panel
              value="analyst"
              className="bg-[var(--studio-colors-tools)] p-6 text-white sm:p-8"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h4 className="text-2xl font-extrabold tracking-tight">
                    Super-fans renew most.
                  </h4>
                  <p className="mt-1 text-xs text-white/70">{demo.caveat}</p>
                </div>
                <span className="font-mono text-xs text-white/70">
                  {demo.sqlGuardrailLabel}
                </span>
              </div>

              <div className="mt-6 grid gap-6 border-y border-white/15 py-5 md:grid-cols-2">
                <div>
                  <div className="mb-2 font-mono text-xs font-semibold text-[#D9C3FF]">
                    query.sql
                  </div>
                  <pre className="m-0 overflow-x-auto rounded-xl bg-black/30 p-4 font-mono text-xs leading-relaxed text-[#E2E8F0]">
                    {demo.analystSql}
                  </pre>
                </div>

                <div className="space-y-4">
                  {demo.reviewGates.map((gate) => (
                    <div
                      key={gate.step}
                      className="rounded-xl border border-white/10 bg-white/5 p-3.5"
                    >
                      <div className="font-mono text-xs font-semibold text-[#86EFAC]">
                        {gate.step} &nbsp; {gate.title}
                      </div>
                      <p className="mt-1 text-sm text-white/90">{gate.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-5 gap-2 text-center">
                {demo.segments.map((seg, idx) => (
                  <div key={seg.name}>
                    <div
                      className={`font-mono text-xl font-bold ${
                        idx === 0 ? "text-[#D9C3FF]" : "text-white"
                      }`}
                    >
                      {seg.renewalIndex}
                    </div>
                    <div className="mt-0.5 text-xs text-white/70">{seg.name}</div>
                  </div>
                ))}
              </div>
            </Tabs.Panel>
          </div>
        )}
      </Tabs.Root>

      <CaseStudyNarrative study={study} />
    </div>
  );
}

export function CaseStudyNarrative({ study }: { study: ProjectCaseStudy }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {study.metrics.map((metric) => (
          <div
            key={`${metric.value}-${metric.label}`}
            className="rounded-2xl border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-4"
          >
            <div className="font-mono text-2xl font-bold tracking-tight text-[var(--studio-colors-ink)]">
              {metric.value}
            </div>
            <div className="mt-1 text-xs font-medium text-[var(--studio-colors-ink-secondary)]">
              {metric.label}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {study.sections.map((section) => (
          <article
            key={section.id}
            id={section.id}
            className="rounded-[var(--studio-rounded-panel)] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-6"
          >
            <div className="font-mono text-xs uppercase tracking-wide text-[var(--studio-colors-ink-muted)]">
              {section.id}
            </div>
            <h3 className="mt-1 text-xl font-bold tracking-tight text-[var(--studio-colors-ink)]">
              {section.heading}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--studio-colors-ink-secondary)]">
              {section.body}
            </p>
            {section.highlights.length > 0 && (
              <ul className="mt-3 space-y-1.5 border-t border-[var(--studio-colors-line-panel)] pt-3 text-xs text-[var(--studio-colors-ink)]">
                {section.highlights.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="text-[var(--studio-colors-selection)]">
                      •
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </article>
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
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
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
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--studio-colors-action-quiet)] px-4 text-sm font-semibold text-[var(--studio-colors-selection)] no-underline"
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
            className="rounded-[var(--studio-rounded-panel)] border border-black/10 p-6 sm:p-8"
            style={{ backgroundColor: STUDIO_ACCENT_CSS_VAR[study.accentToken] }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-mono text-xs font-semibold text-[var(--studio-colors-ink-secondary)]">
                  {study.index} / 05 · {study.eyebrow}
                </div>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--studio-colors-ink)] sm:text-5xl">
                  {study.title}
                </h2>
                <p className="mt-2 max-w-2xl text-base font-medium text-[var(--studio-colors-ink)]">
                  {study.oneLiner}
                </p>
              </div>
              <img
                src={study.thumbnailUrl}
                alt={`${study.title} miniature`}
                width={96}
                height={96}
                className="h-24 w-24 object-contain"
              />
            </div>
          </div>

          <CaseStudyNarrative study={study} />
        </div>
      )}
    </div>
  );
}
