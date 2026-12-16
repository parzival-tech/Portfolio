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

function CanvasViewIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 2.2 10.6 6.6H5.4L8 2.2Z" />
      <rect x="2.2" y="9.2" width="4.4" height="4.4" rx="1" />
      <circle cx="11.6" cy="11.4" r="2.3" />
    </svg>
  );
}

function ListViewIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="2.75" cy="4" r="0.9" fill="currentColor" stroke="none" />
      <path d="M5.5 4h8" />
      <circle cx="2.75" cy="8" r="0.9" fill="currentColor" stroke="none" />
      <path d="M5.5 8h8" />
      <circle cx="2.75" cy="12" r="0.9" fill="currentColor" stroke="none" />
      <path d="M5.5 12h8" />
    </svg>
  );
}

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
          {/* Fixed top studio chrome bar (64px single-row matching tTgA4 / SCfFt) */}
          <header className="sticky top-0 z-30 border-b border-[var(--studio-colors-line-chrome)] bg-[var(--studio-colors-surface)]/95 px-3.5 py-2 backdrop-blur-sm sm:px-6">
            <div className="grid min-h-[48px] grid-cols-[1fr_auto_auto] items-center gap-2 md:grid-cols-[1fr_auto_1fr] md:gap-3">
              {/* Left identity breadcrumb */}
              <div className="flex items-center justify-start">
                <button
                  type="button"
                  onClick={() => {
                    setSection("work");
                    setOpenedProjectId(null);
                  }}
                  className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg px-1 text-left"
                >
                  <span className="text-[15px] font-semibold tracking-tight text-[var(--studio-colors-ink)] sm:text-base">
                    {PORTFOLIO_PROFILE.name}
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden text-[var(--studio-colors-line-chrome)] sm:inline"
                  >
                    /
                  </span>
                  <span className="hidden text-sm font-medium text-[var(--studio-colors-ink-secondary)] sm:inline">
                    Open studio
                  </span>
                </button>
              </div>

              {/* Center primary section switch (Work | Jaran — Ideas hidden in v1 per Q6) */}
              <nav
                aria-label="Primary sections"
                className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[var(--studio-colors-control-track)] p-1 justify-self-center"
              >
                <button
                  type="button"
                  aria-current={section === "work" ? "page" : undefined}
                  onClick={() => {
                    setSection("work");
                    setOpenedProjectId(null);
                  }}
                  className={`min-h-[44px] cursor-pointer rounded-full px-4 text-sm font-semibold transition-all active:scale-[0.97] sm:px-5 ${
                    section === "work"
                      ? "bg-[var(--studio-colors-surface)] text-[var(--studio-colors-navigation)] shadow-[0_1px_3px_rgba(24,25,31,0.08)]"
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
                  className={`min-h-[44px] cursor-pointer rounded-full px-4 text-sm font-semibold transition-all active:scale-[0.97] sm:px-5 ${
                    section === "about"
                      ? "bg-[var(--studio-colors-surface)] text-[var(--studio-colors-navigation)] shadow-[0_1px_3px_rgba(24,25,31,0.08)]"
                      : "text-[var(--studio-colors-ink-secondary)] hover:text-[var(--studio-colors-ink)]"
                  }`}
                >
                  Jaran
                </button>
              </nav>

              {/* Right: Desktop Canvas/List pill + Mail button (Mobile Canvas/List floats bottom-left per SCfFt/E0lS40) */}
              <div className="flex items-center justify-end gap-2.5">
                <div className="hidden md:block">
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
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold text-[var(--studio-colors-ink-secondary)] transition-all active:scale-[0.97] data-[active]:bg-[var(--studio-colors-surface)] data-[active]:text-[var(--studio-colors-navigation)] data-[active]:shadow-[0_1px_3px_rgba(24,25,31,0.08)]"
                      >
                        <CanvasViewIcon />
                        <span>Canvas</span>
                      </Tabs.Tab>
                      <Tabs.Tab
                        value="list"
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold text-[var(--studio-colors-ink-secondary)] transition-all active:scale-[0.97] data-[active]:bg-[var(--studio-colors-surface)] data-[active]:text-[var(--studio-colors-navigation)] data-[active]:shadow-[0_1px_3px_rgba(24,25,31,0.08)]"
                      >
                        <ListViewIcon />
                        <span>List</span>
                      </Tabs.Tab>
                    </Tabs.List>
                  </Tabs.Root>
                </div>

                <a
                  href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
                  aria-label={`Email ${PORTFOLIO_PROFILE.name}`}
                  title={`Email ${PORTFOLIO_PROFILE.contact.email}`}
                  className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[var(--studio-colors-navigation)] text-white no-underline shadow-xs transition-transform hover:bg-[var(--studio-colors-atomic-hover)] active:scale-[0.97]"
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
          </header>

          {/* Main Workspace */}
          <main id="studio-main">
            {section === "about" ? (
              <AboutView onSelectProject={handleOpenProject} />
            ) : openedStudy ? (
              <div className="studio-dot-grid min-h-[calc(100svh-64px)] pb-32">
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

          {/* Floating Mobile Bottom-Left Canvas | List Pill (SCfFt / E0lS40) */}
          {!coquiOpen && (
            <div
              data-canvas-ui="true"
              className="fixed bottom-4 left-4 z-30 md:hidden"
            >
              <Tabs.Root
                value={view}
                onValueChange={(next) => {
                  setSection("work");
                  setOpenedProjectId(null);
                  setView(next as StudioView);
                }}
              >
                <Tabs.List
                  aria-label="Mobile work view mode"
                  className="inline-flex min-h-[48px] items-center gap-1 rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)]/95 p-1 shadow-[0_8px_24px_rgba(24,25,31,0.12)] backdrop-blur-xs"
                >
                  <Tabs.Tab
                    value="canvas"
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[var(--studio-colors-ink-secondary)] transition-all active:scale-[0.97] data-[active]:bg-[var(--studio-colors-action-quiet)] data-[active]:text-[var(--studio-colors-navigation)]"
                  >
                    <CanvasViewIcon />
                    <span>Canvas</span>
                  </Tabs.Tab>
                  <Tabs.Tab
                    value="list"
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[var(--studio-colors-ink-secondary)] transition-all active:scale-[0.97] data-[active]:bg-[var(--studio-colors-action-quiet)] data-[active]:text-[var(--studio-colors-navigation)]"
                  >
                    <ListViewIcon />
                    <span>List</span>
                  </Tabs.Tab>
                </Tabs.List>
              </Tabs.Root>
            </div>
          )}

          {/* Persistent Coquí AI guide */}
          <CoquiChat
            isOpen={coquiOpen}
            onOpenChange={setCoquiOpen}
            showGreetingSurface={
              section === "work" && !openedStudy && view === "canvas"
            }
            dockPosition={
              section === "work" && !openedStudy && view === "list"
                ? "layers-center"
                : "bottom-right"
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
