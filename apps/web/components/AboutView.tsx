"use client";

import { useState } from "react";
import {
  PORTFOLIO_PROFILE,
  STUDIO_ACCENT_CSS_VAR,
  type V1ProjectId,
} from "@open-studio/portfolio-schema";

export function AboutView({
  onSelectProject,
}: {
  onSelectProject: (projectId: V1ProjectId) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const highlights: Array<{
    phase: string;
    copy: string;
    projectId: V1ProjectId;
    label: string;
  }> = [
    {
      phase: "Discovery",
      copy: "Co-led a design pod for California’s health insurance marketplace. Stakeholder interviews shaped 18 roadmap change requests.",
      projectId: "ceiba",
      label: "Ceiba",
    },
    {
      phase: "Prototyping",
      copy: "Built a tokenized prototyping kit, pixel-level visual evals, and live multi-device canvas used daily by 40+ Google Play alpha teams.",
      projectId: "yunque",
      label: "Yunque",
    },
    {
      phase: "Delivery",
      copy: "Directed a 10-person UX, engineering, and QA pod at Spectrum by Charter, closing 10 of 10 critical defects without breaking monthly cadence.",
      projectId: "morro",
      label: "Morro",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      {/* Main white studio card (gBXRV) */}
      <section className="rounded-[var(--studio-rounded-panel)] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-6 shadow-xs sm:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <div className="flex items-center gap-4">
              <img
                src={PORTFOLIO_PROFILE.portraitUrl}
                alt="Jaran Arroyo stipple portrait"
                width={76}
                height={76}
                className="h-[76px] w-[76px] rounded-2xl border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-canvas)] object-cover"
              />
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight text-[var(--studio-colors-ink)] sm:text-4xl">
                  {PORTFOLIO_PROFILE.name}
                </h2>
                <p className="text-sm font-semibold text-[var(--studio-colors-ink-secondary)]">
                  Product manager · {PORTFOLIO_PROFILE.location}
                </p>
              </div>
            </div>

            <p className="mt-6 text-xl font-semibold leading-snug tracking-tight text-[var(--studio-colors-ink)]">
              {PORTFOLIO_PROFILE.headline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--studio-colors-ink-secondary)]">
              {PORTFOLIO_PROFILE.subhead}
            </p>
            <p className="mt-4 font-mono text-xs text-[var(--studio-colors-ink-muted)]">
              {PORTFOLIO_PROFILE.recognition}
            </p>
          </div>

          <div className="space-y-4">
            {highlights.map((item) => (
              <div
                key={item.phase}
                className="flex flex-col justify-between gap-3 rounded-2xl bg-[var(--studio-colors-surface-inset)] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--studio-colors-ink)]">
                    {item.phase}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--studio-colors-ink-secondary)]">
                    {item.copy}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectProject(item.projectId)}
                  className="min-h-[44px] shrink-0 cursor-pointer rounded-full px-4 text-xs font-bold text-[var(--studio-colors-ink)] transition-transform active:scale-[0.97]"
                  style={{
                    backgroundColor: STUDIO_ACCENT_CSS_VAR[item.projectId],
                  }}
                >
                  {item.label} →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Engineering Pedigree Spine + Experience */}
      <section className="rounded-[var(--studio-rounded-panel)] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-lg font-bold tracking-tight text-[var(--studio-colors-ink)]">
            Engineering pedigree
          </h3>
          <p className="text-xs font-medium text-[var(--studio-colors-ink-secondary)]">
            {PORTFOLIO_PROFILE.pedigreeCaption}
          </p>
        </div>

        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PORTFOLIO_PROFILE.pedigree.map((stop) => (
            <li
              key={stop.organization}
              className="rounded-xl bg-[var(--studio-colors-surface-inset)] p-4"
            >
              <div className="font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                {stop.timeframe}
              </div>
              <div className="mt-1 text-sm font-bold text-[var(--studio-colors-ink)]">
                {stop.organization}
              </div>
              <p className="mt-1 text-xs text-[var(--studio-colors-ink-secondary)]">
                {stop.summary}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-6 grid gap-6 border-t border-[var(--studio-colors-line-panel)] pt-6 md:grid-cols-3">
          <div>
            <div className="font-mono text-xs uppercase tracking-wide text-[var(--studio-colors-ink-muted)]">
              Experience
            </div>
            <ul className="mt-2 space-y-2 text-sm">
              {PORTFOLIO_PROFILE.experience.map((exp) => (
                <li key={exp.timeframe}>
                  <div className="font-semibold text-[var(--studio-colors-ink)]">
                    {exp.organization} — {exp.role}
                  </div>
                  <div className="font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                    {exp.timeframe}
                    {exp.note ? ` · ${exp.note}` : ""}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-mono text-xs uppercase tracking-wide text-[var(--studio-colors-ink-muted)]">
              Education & Training
            </div>
            <ul className="mt-2 space-y-2 text-sm">
              {PORTFOLIO_PROFILE.education.map((edu) => (
                <li key={edu.institution}>
                  <div className="font-semibold text-[var(--studio-colors-ink)]">
                    {edu.institution}
                  </div>
                  <div className="text-xs text-[var(--studio-colors-ink-secondary)]">
                    {edu.credential}
                  </div>
                </li>
              ))}
              <li className="pt-1 font-mono text-xs text-[var(--studio-colors-ink-muted)]">
                {PORTFOLIO_PROFILE.training.join(" · ")}
              </li>
            </ul>
          </div>

          <div>
            <div className="font-mono text-xs uppercase tracking-wide text-[var(--studio-colors-ink-muted)]">
              Stack & Languages
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--studio-colors-ink-secondary)]">
              {PORTFOLIO_PROFILE.stack.join(" · ")}
            </p>
            <p className="mt-3 font-mono text-xs font-medium text-[var(--studio-colors-ink)]">
              {PORTFOLIO_PROFILE.languages.join(" · ")}
            </p>
          </div>
        </div>
      </section>

      {/* Vibrant blue contact bar (gBXRV) */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-[var(--studio-rounded-panel)] bg-[var(--studio-colors-selection)] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="font-mono text-xs uppercase tracking-wide text-white/80">
            Contact
          </div>
          <a
            href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
            className="mt-1 block text-2xl font-extrabold tracking-tight text-white no-underline sm:text-3xl"
          >
            {PORTFOLIO_PROFILE.contact.email}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-live="polite"
            className="min-h-[48px] cursor-pointer rounded-full bg-white/15 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/25"
          >
            {copied ? "Copied email" : "Copy email"}
          </button>
          <a
            href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
            className="inline-flex min-h-[48px] items-center rounded-full bg-white px-5 text-sm font-semibold text-[var(--studio-colors-selection)] no-underline transition-transform active:scale-[0.97]"
          >
            Write to me
          </a>
          <a
            href={PORTFOLIO_PROFILE.contact.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[48px] items-center rounded-full bg-white/15 px-5 text-sm font-semibold text-white no-underline transition-colors hover:bg-white/25"
          >
            LinkedIn ↗
          </a>
        </div>
      </section>
    </div>
  );
}
