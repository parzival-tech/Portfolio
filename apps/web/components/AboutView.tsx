"use client";

import { useState } from "react";
import {
  PORTFOLIO_PROFILE,
  type V1ProjectId,
} from "@open-studio/portfolio-schema";

const CAPABILITY_PILLARS: ReadonlyArray<{
  title: string;
  summary: string;
  projectId: V1ProjectId;
  bg: string;
  label: string;
}> = [
  {
    title: "Discovery",
    summary:
      "I co-led a design pod for California’s health insurance marketplace. Interviews shaped the roadmap.",
    projectId: "ceiba",
    bg: "#FFE2D6",
    label: "Ceiba",
  },
  {
    title: "Prototyping",
    summary:
      "For Google, I created a way for designers to flag visual errors and have an AI agent fix them.",
    projectId: "yunque",
    bg: "#D7F8A4",
    label: "Yunque",
  },
  {
    title: "Delivery",
    summary:
      "I led a UX, engineering and QA pod at Spectrum. We agreed on what had to pass before release.",
    projectId: "morro",
    bg: "#FFF0A8",
    label: "Morro",
  },
];

export function AboutView({
  onSelectProject,
}: {
  onSelectProject: (projectId: V1ProjectId) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [showTimeline, setShowTimeline] = useState(true);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="studio-dot-grid min-h-[calc(100svh-69px)] px-4 pt-8 pb-32 sm:px-8">
      <div className="mx-auto max-w-[1260px] space-y-7">
        {/* 1. Primary Hero Card matching gBXRV ("Full Canvas Studio · About Jaran") */}
        <section
          aria-label="About Jaran Arroyo"
          className="relative overflow-hidden rounded-[24px] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-7 shadow-[0_14px_38px_rgba(24,25,31,0.06)] sm:p-12"
        >
          {/* Exact branching dashed blue SVG jump route from gBXRV */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1288 474"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          >
            <path
              d="M36 227c257 60 404-118 518-25 99 71-68 77-15-16 58-93 109-83 175-83-57 39-93 108 0 126-103 69-38 129 10 136"
              fill="none"
              stroke="#7394FF"
              strokeWidth="1.75"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
            {/* Left identity & lead statement */}
            <div className="flex flex-col justify-between space-y-12">
              <div>
                <h2 className="m-0 text-5xl font-extrabold leading-none tracking-[-0.045em] text-[var(--studio-colors-ink)] sm:text-[64px]">
                  {PORTFOLIO_PROFILE.name}
                </h2>
                <p className="mt-4 mb-0 text-xl font-bold tracking-tight text-[var(--studio-colors-ink)] sm:text-[24px]">
                  Product manager
                </p>
                <p className="mt-1.5 mb-0 text-base text-[var(--studio-colors-ink-secondary)]">
                  Puerto Rico to New York
                </p>
              </div>

              <p className="m-0 max-w-[460px] text-2xl font-semibold leading-[1.24] tracking-[-0.03em] text-[var(--studio-colors-ink)] sm:text-[30px]">
                I lead discovery, prototype with AI and help teams get products
                ready for release.
              </p>
            </div>

            {/* Right airy Discovery / Prototyping / Delivery jump list (matching gBXRV) */}
            <div className="space-y-8 lg:pl-8">
              {CAPABILITY_PILLARS.map((cap) => (
                <div key={cap.title} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="m-0 text-xl font-bold tracking-[-0.02em] text-[var(--studio-colors-ink)]">
                      {cap.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onSelectProject(cap.projectId)}
                      style={{ backgroundColor: cap.bg }}
                      className="min-h-[44px] min-w-[96px] cursor-pointer rounded-full px-5 text-xs font-bold text-[var(--studio-colors-ink)] transition-transform hover:scale-[1.03] active:scale-[0.97]"
                    >
                      {cap.label}
                    </button>
                  </div>
                  <p className="m-0 max-w-[430px] text-[15px] leading-relaxed text-[var(--studio-colors-ink-secondary)]">
                    {cap.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Iconic Full-Width Vibrant Blue Contact Bar (gBXRV) */}
        <section
          aria-label="Contact"
          className="flex flex-wrap items-center justify-between gap-5 rounded-[22px] bg-[var(--studio-colors-selection)] px-7 py-6 text-white shadow-[0_14px_34px_rgba(36,92,255,0.28)] sm:px-10 sm:py-7 lg:mr-28"
        >
          <a
            href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
            className="inline-flex min-h-[44px] items-center text-2xl font-extrabold tracking-[-0.035em] text-white no-underline hover:underline sm:text-[42px]"
          >
            {PORTFOLIO_PROFILE.contact.email}
          </a>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-live="polite"
              className="min-h-[48px] cursor-pointer rounded-full bg-[#1545D8] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1038B5]"
            >
              {copied ? "Copied!" : "Copy email"}
            </button>
            <a
              href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
              className="inline-flex min-h-[48px] items-center rounded-full bg-white px-6 text-sm font-bold text-[var(--studio-colors-selection)] no-underline transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Write to me
            </a>
          </div>
        </section>

        {/* 3. Perforated-Dot Background & Engineering Pedigree Sheet (matching IvR98) */}
        <section
          aria-label="Background and engineering pedigree"
          className="relative overflow-hidden rounded-[12px] border border-[var(--studio-colors-line-panel)] bg-[#FCFBF8] px-7 py-10 shadow-[0_12px_34px_rgba(24,25,31,0.06)] sm:px-12"
        >
          {/* Top & bottom tractor-feed sprocket dots (IvR98) */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                "radial-gradient(circle, transparent 3px, #CFCBC0 3.5px, #CFCBC0 4.5px, transparent 5px)",
              backgroundSize: "28px 16px",
            }}
            className="pointer-events-none absolute inset-x-4 top-2.5 h-4 opacity-75"
          />
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                "radial-gradient(circle, transparent 3px, #CFCBC0 3.5px, #CFCBC0 4.5px, transparent 5px)",
              backgroundSize: "28px 16px",
            }}
            className="pointer-events-none absolute inset-x-4 bottom-2.5 h-4 opacity-75"
          />

          {/* Sheet Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--studio-colors-ink)]/85 pb-6">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#B8CBFF] bg-white p-1.5">
                <img
                  src="/assets/portrait/jaran-stipple.png"
                  alt="Jaran Arroyo stipple portrait"
                  width={72}
                  height={72}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h3 className="m-0 text-3xl font-extrabold tracking-[-0.04em] text-[var(--studio-colors-ink)] sm:text-[42px]">
                  {PORTFOLIO_PROFILE.name}
                </h3>
                <p className="mt-1 mb-0 text-sm font-medium text-[var(--studio-colors-ink-secondary)]">
                  Industrial engineer and product manager &nbsp;/&nbsp; New York
                  City
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowTimeline((v) => !v)}
              aria-expanded={showTimeline}
              className="min-h-[44px] cursor-pointer rounded-full bg-[#18191F] px-6 text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {showTimeline ? "Hide engineering timeline" : "Engineering timeline"}
            </button>
          </div>

          {/* 2-Column Resume Body matching IvR98 */}
          <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:divide-x lg:divide-[var(--studio-colors-line-panel)]">
            <div className="space-y-6 lg:pr-8">
              <div>
                <div className="text-lg font-bold text-[var(--studio-colors-ink)]">
                  Deloitte Digital
                </div>
                <div className="mt-0.5 text-sm font-medium text-[var(--studio-colors-selection)]">
                  Product Manager &nbsp;/&nbsp; Jul 2024 – present
                </div>
                <p className="mt-2 mb-0 text-sm leading-relaxed text-[var(--studio-colors-ink-secondary)]">
                  I build AI tools with the people who use them and design
                  checks for the mistakes they miss.
                </p>
              </div>

              <div>
                <div className="text-lg font-bold text-[var(--studio-colors-ink)]">
                  Deloitte
                </div>
                <div className="mt-0.5 text-sm font-medium text-[var(--studio-colors-selection)]">
                  Product Strategy Analyst &nbsp;/&nbsp; Jul 2022 – Jul 2024
                </div>
                <p className="mt-2 mb-0 text-sm leading-relaxed text-[var(--studio-colors-ink-secondary)]">
                  I managed the backlog for five developers working on Indiana
                  eligibility services and verified interface behavior with SQL.
                </p>
              </div>

              <div>
                <div className="text-lg font-bold text-[var(--studio-colors-ink)]">
                  Recognition
                </div>
                <div className="mt-1 text-sm font-semibold text-[var(--studio-colors-selection)]">
                  Deloitte Outstanding Performance Award
                </div>
                <div className="mt-0.5 text-sm text-[var(--studio-colors-ink-secondary)]">
                  Deloitte Applause Award &nbsp;·&nbsp; May 2026
                </div>
              </div>
            </div>

            <div className="space-y-6 lg:pl-8">
              <div>
                <div className="text-base font-bold text-[var(--studio-colors-ink)]">
                  Education
                </div>
                <ul className="mt-1.5 list-none space-y-1 p-0 text-sm text-[var(--studio-colors-ink-secondary)]">
                  {PORTFOLIO_PROFILE.education.map((edu) => (
                    <li key={edu.institution}>
                      {edu.credential} &nbsp;·&nbsp; {edu.institution}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-base font-bold text-[var(--studio-colors-ink)]">
                  Training
                </div>
                <p className="mt-1 mb-0 text-sm text-[var(--studio-colors-ink-secondary)]">
                  {PORTFOLIO_PROFILE.training.join(" · ")}
                </p>
              </div>

              <div>
                <div className="text-base font-bold text-[var(--studio-colors-ink)]">
                  Tools
                </div>
                <p className="mt-1 mb-0 text-sm leading-relaxed text-[var(--studio-colors-ink-secondary)]">
                  {PORTFOLIO_PROFILE.stack.join(", ")}
                </p>
              </div>

              <div>
                <div className="text-base font-bold text-[var(--studio-colors-ink)]">
                  Languages
                </div>
                <p className="mt-1 mb-0 text-sm text-[var(--studio-colors-ink-secondary)]">
                  {PORTFOLIO_PROFILE.languages.join(" · ")}
                </p>
              </div>
            </div>
          </div>

          {/* Toggleable 4-stop Engineering Pedigree Spine */}
          {showTimeline && (
            <div className="mt-8 border-t border-[var(--studio-colors-line-panel)] pt-6">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-[var(--studio-colors-ink)]">
                  Engineering pedigree
                </span>
                <span className="text-xs text-[var(--studio-colors-ink-secondary)]">
                  {PORTFOLIO_PROFILE.pedigreeCaption}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {PORTFOLIO_PROFILE.pedigree.map((stop) => (
                  <div
                    key={stop.organization}
                    className="rounded-xl border border-[var(--studio-colors-line-panel)] bg-white p-3.5"
                  >
                    <div className="font-mono text-[11px] font-semibold text-[var(--studio-colors-selection)]">
                      {stop.timeframe}
                    </div>
                    <div className="mt-1 text-sm font-bold text-[var(--studio-colors-ink)]">
                      {stop.organization}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--studio-colors-ink-secondary)]">
                      {stop.summary}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom LinkedIn link */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-10 border-t border-[var(--studio-colors-line-panel)] pt-5 text-sm font-semibold">
            <a
              href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
              className="inline-flex min-h-[44px] items-center text-[var(--studio-colors-selection)] no-underline hover:underline"
            >
              {PORTFOLIO_PROFILE.contact.email}
            </a>
            <a
              href={PORTFOLIO_PROFILE.contact.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center text-[var(--studio-colors-selection)] no-underline hover:underline"
            >
              linkedin.com/in/jaran-arroyo
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
