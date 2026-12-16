"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import {
  PORTFOLIO_PROFILE,
  getCaseStudyById,
  getPublishedCaseStudies,
  type StudioView,
  type V1ProjectId,
} from "@open-studio/portfolio-schema";
import { createCanvasController } from "../lib/canvas-actions.ts";
import { registerOpenStudioWebMcp } from "../lib/webmcp.ts";
import { AboutView } from "./AboutView.tsx";
import { CanvasStage, type CanvasStageHandle } from "./CanvasStage.tsx";
import { CoquiChat } from "./CoquiChat.tsx";
import { LayersView } from "./LayersView.tsx";
import { ProjectDetailPanel } from "./ProjectDemos.tsx";

export function OpenStudioShell({
  initialProjectId = null,
}: {
  initialProjectId?: V1ProjectId | null;
}) {
  const projects = useMemo(() => getPublishedCaseStudies(), []);
  const [section, setSection] = useState<"work" | "about">("work");
  const [view, setView] = useState<StudioView>("canvas");
  const [selectedProjectId, setSelectedProjectId] = useState<V1ProjectId | null>(
    initialProjectId
  );
  const [openedProjectId, setOpenedProjectId] = useState<V1ProjectId | null>(
    initialProjectId
  );
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [coquiOpen, setCoquiOpen] = useState(false);
  const [hopTrigger, setHopTrigger] = useState(0);

  const stageHandleRef = useRef<CanvasStageHandle | null>(null);
  const viewRef = useRef<StudioView>(view);
  viewRef.current = view;

  const triggerCoquiHop = useCallback(() => {
    setHopTrigger((count) => count + 1);
  }, []);

  const handleOpenProject = useCallback((projectId: V1ProjectId) => {
    setSection("work");
    setSelectedProjectId(projectId);
    setOpenedProjectId(projectId);
    setHopTrigger((count) => count + 1);
  }, []);

  // Unified Canvas Action Controller shared by Coquí (`useChat`) and WebMCP (`document.modelContext`)
  const controller = useMemo(
    () =>
      createCanvasController({
        getView: () => viewRef.current,
        setView: (nextView) => {
          setSection("work");
          setOpenedProjectId(null);
          setView(nextView);
          triggerCoquiHop();
        },
        setSelectedProjectId: (projectId) => {
          setSection("work");
          setSelectedProjectId(projectId);
          triggerCoquiHop();
        },
        openInspector: (projectId, sectionAnchor) => {
          setSection("work");
          setSelectedProjectId(projectId);
          setOpenedProjectId(projectId);
          setMobileInspectorOpen(true);
          triggerCoquiHop();
          if (sectionAnchor && typeof document !== "undefined") {
            requestAnimationFrame(() => {
              document.getElementById(sectionAnchor)?.scrollIntoView({
                behavior: "smooth",
              });
            });
          }
        },
        focusNode: (nodeId, zoom) => {
          setSection("work");
          setOpenedProjectId(null);
          setView("canvas");
          const validProject = projects.find((p) => p.id === nodeId);
          if (validProject) {
            setSelectedProjectId(validProject.id as V1ProjectId);
            return (
              stageHandleRef.current?.focusProject(
                validProject.id as V1ProjectId,
                zoom
              ) ??
              zoom ??
              1
            );
          }
          stageHandleRef.current?.recenter();
          return 1;
        },
      }),
    [projects, triggerCoquiHop]
  );

  // Register progressive-enhancement WebMCP tools on Chromium 151–160+ browsers
  useEffect(() => {
    return registerOpenStudioWebMcp(controller);
  }, [controller]);

  const openedStudy = openedProjectId ? getCaseStudyById(openedProjectId) : null;

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <div className="min-h-svh bg-[var(--studio-colors-canvas)] text-[var(--studio-colors-ink)]">
          {/* Fixed top studio chrome bar (68px desktop; compact 2-row on mobile) */}
          <header className="sticky top-0 z-30 border-b border-[var(--studio-colors-line-chrome)] bg-[var(--studio-colors-surface)]/95 px-4 py-2 backdrop-blur-sm sm:px-6">
            <div className="flex min-h-[52px] flex-wrap items-center justify-between gap-2 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-3">
              {/* Left identity breadcrumb */}
              <div className="order-1 flex items-center justify-start">
                <button
                  type="button"
                  onClick={() => {
                    setSection("work");
                    setOpenedProjectId(null);
                  }}
                  className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg px-1 text-left"
                >
                  <span className="text-base font-bold tracking-tight text-[var(--studio-colors-ink)]">
                    {PORTFOLIO_PROFILE.name}
                  </span>
                  <span aria-hidden="true" className="text-[var(--studio-colors-line-chrome)]">
                    /
                  </span>
                  <span className="text-sm font-medium text-[var(--studio-colors-ink-secondary)]">
                    Open studio
                  </span>
                </button>
              </div>

              {/* Mobile-only Mail button on row 1 */}
              <a
                href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
                aria-label={`Email ${PORTFOLIO_PROFILE.name}`}
                title={`Email ${PORTFOLIO_PROFILE.contact.email}`}
                className="order-2 inline-flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[var(--studio-colors-navigation)] text-white no-underline shadow-xs transition-transform hover:bg-[var(--studio-colors-atomic-hover)] active:scale-[0.97] md:hidden"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </a>

              {/* Center primary section switch (Work | About — Ideas hidden in v1 per Q6) */}
              <div className="order-3 flex w-full items-center justify-between gap-2 md:contents">
                <nav
                  aria-label="Primary sections"
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[var(--studio-colors-control-track)] p-1 md:order-2 md:justify-self-center"
                >
                  <button
                    type="button"
                    aria-current={section === "work" ? "page" : undefined}
                    onClick={() => {
                      setSection("work");
                      setOpenedProjectId(null);
                    }}
                    className={`min-h-[38px] cursor-pointer rounded-full px-4 text-sm font-semibold transition-all active:scale-[0.97] ${
                      section === "work"
                        ? "bg-[var(--studio-colors-surface)] text-[var(--studio-colors-navigation)] shadow-xs"
                        : "text-[var(--studio-colors-ink-secondary)] hover:text-[var(--studio-colors-ink)]"
                    }`}
                  >
                    Work
                  </button>
                  <button
                    type="button"
                    aria-current={section === "about" ? "page" : undefined}
                    onClick={() => {
                      setSection("about");
                      setOpenedProjectId(null);
                    }}
                    className={`min-h-[38px] cursor-pointer rounded-full px-4 text-sm font-semibold transition-all active:scale-[0.97] ${
                      section === "about"
                        ? "bg-[var(--studio-colors-surface)] text-[var(--studio-colors-navigation)] shadow-xs"
                        : "text-[var(--studio-colors-ink-secondary)] hover:text-[var(--studio-colors-ink)]"
                    }`}
                  >
                    About
                  </button>
                </nav>

                {/* Right: Canvas / List @base-ui/react Tabs + Desktop Mail button */}
                <div className="flex items-center gap-2 md:order-3 md:justify-self-end">
                  <Tabs.Root
                    value={view}
                    onValueChange={(next) => {
                      setSection("work");
                      setOpenedProjectId(null);
                      setView(next as StudioView);
                    }}
                  >
                    <Tabs.List
                      aria-label="Work view mode"
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[var(--studio-colors-control-track)] p-1"
                    >
                      <Tabs.Tab
                        value="canvas"
                        className="min-h-[38px] cursor-pointer rounded-full px-3.5 text-sm font-semibold text-[var(--studio-colors-ink-secondary)] transition-all active:scale-[0.97] data-[active]:bg-[var(--studio-colors-surface)] data-[active]:text-[var(--studio-colors-navigation)] data-[active]:shadow-xs"
                      >
                        Canvas
                      </Tabs.Tab>
                      <Tabs.Tab
                        value="list"
                        className="min-h-[38px] cursor-pointer rounded-full px-3.5 text-sm font-semibold text-[var(--studio-colors-ink-secondary)] transition-all active:scale-[0.97] data-[active]:bg-[var(--studio-colors-surface)] data-[active]:text-[var(--studio-colors-navigation)] data-[active]:shadow-xs"
                      >
                        List
                      </Tabs.Tab>
                    </Tabs.List>
                  </Tabs.Root>

                  <a
                    href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
                    aria-label={`Email ${PORTFOLIO_PROFILE.name}`}
                    title={`Email ${PORTFOLIO_PROFILE.contact.email}`}
                    className="hidden h-[44px] w-[44px] items-center justify-center rounded-full bg-[var(--studio-colors-navigation)] text-white no-underline shadow-xs transition-transform hover:bg-[var(--studio-colors-atomic-hover)] active:scale-[0.97] md:inline-flex"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </header>

          {/* Main Workspace */}
          <main id="studio-main">
            {section === "about" ? (
              <AboutView onSelectProject={handleOpenProject} />
            ) : openedStudy ? (
              <div className="studio-dot-grid min-h-[calc(100svh-68px)] pb-32">
                <ProjectDetailPanel
                  study={openedStudy}
                  standaloneHref={`/projects/${openedStudy.id}`}
                  onBack={() => setOpenedProjectId(null)}
                />
              </div>
            ) : null}

            {/* Keep Canvas mounted while hidden so pan/zoom/card drags survive opening a project (Q1!) */}
            <div
              className={
                section === "work" && !openedStudy && view === "canvas"
                  ? "block"
                  : "hidden"
              }
            >
              <CanvasStage
                projects={projects}
                selectedProjectId={selectedProjectId}
                onSelectProject={setSelectedProjectId}
                onOpenProject={handleOpenProject}
                onCanvasMoved={triggerCoquiHop}
                stageHandleRef={stageHandleRef}
              />
            </div>

            {section === "work" && !openedStudy && view === "list" && (
              <LayersView
                projects={projects}
                selectedProjectId={selectedProjectId ?? "yunque"}
                mobileInspectorOpen={mobileInspectorOpen}
                onSelectProject={setSelectedProjectId}
                onMobileInspectorChange={setMobileInspectorOpen}
                onOpenProject={handleOpenProject}
              />
            )}
          </main>

          {/* Persistent Coquí AI guide */}
          <CoquiChat
            isOpen={coquiOpen}
            onOpenChange={setCoquiOpen}
            showGreetingSurface={
              section === "work" && !openedStudy && view === "canvas"
            }
            canvasState={{
              selectedProjectId,
              activeView: view,
              inspectorOpen: Boolean(openedProjectId) || mobileInspectorOpen,
            }}
            controller={controller}
            hopTrigger={hopTrigger}
            onJumpToProject={(projectId) => {
              setSection("work");
              setOpenedProjectId(null);
              setView("canvas");
              setSelectedProjectId(projectId);
              requestAnimationFrame(() => {
                stageHandleRef.current?.focusProject(projectId, 1.15);
              });
            }}
          />
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
