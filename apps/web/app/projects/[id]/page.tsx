import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  PORTFOLIO_PROFILE,
  ProjectIdSchema,
  V1_PROJECT_IDS,
  getCaseStudyById,
} from "@open-studio/portfolio-schema";
import { ProjectPageClient } from "./ProjectPageClient.tsx";

export function generateStaticParams() {
  return V1_PROJECT_IDS.map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const parsed = ProjectIdSchema.safeParse(id);
  const study = parsed.success ? getCaseStudyById(parsed.data) : null;

  if (!study || !study.publishedInV1) {
    return {
      title: `Not Found — ${PORTFOLIO_PROFILE.name}`,
    };
  }

  return {
    title: `${study.title} (${study.client}) — ${PORTFOLIO_PROFILE.name}`,
    description: `${study.oneLiner} ${study.summary}`,
    openGraph: {
      title: `${study.title} — ${study.eyebrow}`,
      description: study.oneLiner,
      type: "article",
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const parsed = ProjectIdSchema.safeParse(id);
  const study = parsed.success ? getCaseStudyById(parsed.data) : null;

  if (!study || !study.publishedInV1) {
    notFound();
  }

  return (
    <main
      id="studio-main"
      className="studio-dot-grid min-h-svh bg-[var(--studio-colors-canvas)] pb-20 text-[var(--studio-colors-ink)]"
    >
      <header className="sticky top-0 z-20 flex min-h-[68px] items-center justify-between border-b border-[var(--studio-colors-line-chrome)] bg-[var(--studio-colors-surface)]/95 px-4 backdrop-blur-sm sm:px-6">
        <a
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--studio-colors-ink)] no-underline"
        >
          <span>{PORTFOLIO_PROFILE.name}</span>
          <span aria-hidden="true" className="text-[var(--studio-colors-line-chrome)]">
            /
          </span>
          <span className="font-medium text-[var(--studio-colors-ink-secondary)]">
            {study.title}
          </span>
        </a>
        <a
          href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
          className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--studio-colors-selection)] px-4 text-xs font-semibold text-white no-underline"
        >
          Email Jaran
        </a>
      </header>

      <ProjectPageClient study={study} />
    </main>
  );
}
