"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import type { ProjectCaseStudy } from "@open-studio/portfolio-schema";
import { ProjectDetailPanel } from "../../../components/ProjectDemos.tsx";

export function ProjectPageClient({ study }: { study: ProjectCaseStudy }) {
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <ProjectDetailPanel study={study} />
      </MotionConfig>
    </LazyMotion>
  );
}
