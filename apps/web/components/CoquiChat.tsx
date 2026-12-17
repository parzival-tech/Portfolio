"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
} from "ai";
import {
  STUDIO_ACCENT_CSS_VAR,
  getCaseStudyById,
  type CanvasStateSnapshot,
  type CanvasToolName,
  type V1ProjectId,
} from "@open-studio/portfolio-schema";
import { getPublicApiBaseUrl } from "../lib/api-client.ts";
import type { CanvasController } from "../lib/canvas-actions.ts";
import { CoquiActor, type CoquiActivity } from "./CoquiActor.tsx";

const DRAFT_STORAGE_KEY = "open-studio-coqui-draft";

const SUGGESTED_QUESTIONS = [
  "What did Jaran build at Google?",
  "Show me Yunque on the canvas",
  "How does Arecibo check SQL queries?",
  "How can I reach him?",
] as const;

const CANVAS_TOOL_SET = new Set<string>([
  "select_project",
  "focus_canvas_node",
  "switch_view",
  "open_inspector",
]);

export function CoquiChat({
  isOpen,
  onOpenChange,
  canvasState,
  controller,
  hopTrigger,
  showGreetingSurface = true,
  dockPosition = "bottom-right",
  onJumpToProject,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  canvasState: CanvasStateSnapshot;
  controller: CanvasController;
  hopTrigger: number;
  showGreetingSurface?: boolean;
  dockPosition?: "bottom-right" | "layers-center";
  onJumpToProject: (projectId: V1ProjectId) => void;
}) {
  const [draft, setDraft] = useState("");
  const [hovered, setHovered] = useState(false);
  const [showGreeting, setShowGreeting] = useState(true);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const lastSubmittedPromptRef = useRef<string | null>(null);
  const draftHydratedRef = useRef(false);

  const canvasStateRef = useRef(canvasState);
  canvasStateRef.current = canvasState;

  const controllerRef = useRef(controller);
  controllerRef.current = controller;

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) setDraft(saved);
    } catch {
      // Ignore storage access errors in private browsing contexts.
    }
  }, []);

  useEffect(() => {
    if (!draftHydratedRef.current) {
      draftHydratedRef.current = true;
      return;
    }
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, draft);
    } catch {
      // Ignore storage write errors.
    }
  }, [draft]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: `${getPublicApiBaseUrl()}/api/chat`,
        body: () => ({ canvasState: canvasStateRef.current }),
      }),
    []
  );

  const {
    messages,
    sendMessage,
    regenerate,
    addToolOutput,
    status,
    error,
    clearError,
  } = useChat({
      transport,
      sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
      onToolCall({ toolCall }) {
        if (toolCall.dynamic) return;
        if (!CANVAS_TOOL_SET.has(toolCall.toolName)) return;

        try {
          const output = controllerRef.current.execute(
            toolCall.toolName as CanvasToolName,
            toolCall.input
          );
          void addToolOutput({
            tool: toolCall.toolName,
            toolCallId: toolCall.toolCallId,
            output,
          });
        } catch (err) {
          void addToolOutput({
            tool: toolCall.toolName,
            toolCallId: toolCall.toolCallId,
            state: "output-error",
            errorText:
              err instanceof Error ? err.message : "Could not update canvas.",
          });
        }
      },
    });

  const isPending = status === "submitted" || status === "streaming";

  // AI SDK v7 `useChat` catches network errors internally into `error` instead of rejecting `sendMessage`.
  useEffect(() => {
    if (error && lastSubmittedPromptRef.current) {
      const failed = lastSubmittedPromptRef.current;
      setLastFailedPrompt(failed);
      setDraft((current) => (current.trim().length === 0 ? failed : current));
    } else if (status === "ready" && !error) {
      lastSubmittedPromptRef.current = null;
    }
  }, [error, status]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isPending, isOpen]);

  const submitQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isPending) return;
    const shouldRegenerate =
      Boolean(error || lastFailedPrompt) &&
      lastFailedPrompt === trimmed &&
      messages.at(-1)?.role === "user";
    lastSubmittedPromptRef.current = trimmed;
    clearError();
    setLastFailedPrompt(null);
    setDraft("");
    setShowGreeting(false);
    try {
      if (shouldRegenerate) {
        await regenerate();
      } else {
        await sendMessage({ text: trimmed });
      }
    } catch {
      setDraft(trimmed);
      setLastFailedPrompt(trimmed);
    }
  };

  const retryLastQuestion = async () => {
    const promptToRetry = (lastFailedPrompt ?? draft).trim();
    if (!promptToRetry || isPending) return;
    const hasTrailingUserMessage = messages.at(-1)?.role === "user";
    lastSubmittedPromptRef.current = promptToRetry;
    clearError();
    setLastFailedPrompt(null);
    setDraft("");
    try {
      if (hasTrailingUserMessage) {
        await regenerate();
      } else {
        await sendMessage({ text: promptToRetry });
      }
    } catch {
      setDraft(promptToRetry);
      setLastFailedPrompt(promptToRetry);
    }
  };

  const coquiActivity: CoquiActivity = isPending
    ? "thinking"
    : hovered
      ? "hover"
      : messages.length > 0 && messages.at(-1)?.role === "assistant"
        ? "replying"
        : "idle";

  const dockClassName =
    !isOpen && dockPosition === "layers-center"
      ? "fixed right-4 bottom-3 z-30 flex flex-col items-end sm:bottom-4 lg:right-[calc(max(2rem,50vw-670px)+468px)]"
      : "fixed right-4 bottom-4 z-30 flex flex-col items-end sm:right-6 sm:bottom-6";

  return (
    <div data-canvas-ui="true" className={dockClassName}>
      {!isOpen ? (
        <div className="flex items-end gap-3.5">
          {/* First-hello greeting bubbles (jcgJn in tTgA4) */}
          {showGreeting && showGreetingSurface && (
            <div className="hidden max-w-[320px] flex-col items-end gap-2 pb-2 sm:flex">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenChange(true)}
                  className="min-h-[44px] cursor-pointer rounded-[18px] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] px-4 py-2.5 text-left text-[13.5px] font-medium text-[var(--studio-colors-ink)] shadow-[0_6px_22px_rgba(24,25,31,0.08)] transition-transform hover:-translate-y-0.5"
                >
                  Hi, I’m Coquí, Jaran’s AI guide.
                </button>
                <button
                  type="button"
                  onClick={() => setShowGreeting(false)}
                  aria-label="Dismiss Coquí greeting"
                  className="-m-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-xs text-[var(--studio-colors-ink-secondary)] hover:text-[var(--studio-colors-ink)]"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] shadow-xs"
                  >
                    ×
                  </span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(true)}
                className="cursor-pointer rounded-[18px] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] px-4 py-2.5 text-left text-[13.5px] font-medium text-[var(--studio-colors-ink)] shadow-[0_6px_22px_rgba(24,25,31,0.08)] transition-transform hover:-translate-y-0.5"
              >
                What would you like to know about Jaran or his work?
              </button>
            </div>
          )}

          {/* Coquí frog + solid crisp charcoal Ask Coquí pill (Bg5xU) */}
          <button
            type="button"
            onClick={() => onOpenChange(true)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            aria-label="Open Coquí AI portfolio guide"
            className="group relative flex min-h-[44px] cursor-pointer flex-col items-center focus-visible:rounded-2xl"
          >
            {/* Subtle green halftone dot halo behind frog feet matching Bg5xU */}
            <div
              aria-hidden="true"
              style={{
                backgroundImage:
                  "radial-gradient(circle, rgba(114, 185, 58, 0.38) 1.3px, transparent 1.3px)",
                backgroundSize: "7px 7px",
                maskImage:
                  "radial-gradient(ellipse at center, black 35%, transparent 72%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse at center, black 35%, transparent 72%)",
              }}
              className="pointer-events-none absolute -inset-x-4 bottom-2 h-16"
            />
            <span className="relative z-10 sm:hidden">
              <CoquiActor
                size={76}
                activity={coquiActivity}
                hopTrigger={hopTrigger}
              />
            </span>
            <span className="relative z-10 hidden sm:inline-flex">
              <CoquiActor
                size={96}
                activity={coquiActivity}
                hopTrigger={hopTrigger}
              />
            </span>
            <span className="relative z-20 -mt-2 inline-flex min-h-[38px] items-center rounded-full bg-[#18191F] px-5 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(24,25,31,0.22)] transition-transform group-hover:scale-[1.02] group-active:scale-[0.97]">
              Ask Coquí
            </span>
          </button>
        </div>
      ) : (
        <section
          aria-label="Coquí AI guide conversation"
          data-canvas-scroll-lock="true"
          className="flex max-h-[min(82svh,680px)] w-[min(calc(100vw-24px),410px)] flex-col overflow-hidden rounded-[var(--studio-rounded-panel)] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] shadow-[0_22px_54px_rgba(24,25,31,0.16)]"
        >
          {/* Conversation header (K7yIP / ZB9IF) */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--studio-colors-line-panel)] px-5 py-3.5">
            <div className="flex items-center gap-3">
              <CoquiActor size={52} activity={coquiActivity} />
              <div>
                <h2 className="m-0 text-lg font-bold tracking-tight text-[var(--studio-colors-ink)]">
                  Coquí
                </h2>
                <p className="m-0 text-xs text-[var(--studio-colors-ink-secondary)]">
                  Jaran’s AI guide
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="min-h-[44px] cursor-pointer rounded-full bg-[var(--studio-colors-surface-inset)] px-4 text-xs font-semibold text-[var(--studio-colors-ink)] hover:bg-[var(--studio-colors-control-track)]"
            >
              Hide
            </button>
          </div>

          {/* Messages scroll area */}
          <div className="flex-1 space-y-3 overflow-x-hidden overflow-y-auto px-5 py-4">
            {/* Initial Coquí greeting */}
            <div className="flex flex-col items-start gap-2">
              <div className="max-w-[85%] rounded-[18px] bg-[var(--studio-colors-control-track)] px-4 py-2.5 text-[14px] text-[var(--studio-colors-ink)]">
                Hi, I’m Coquí, Jaran’s AI guide.
              </div>
              <div className="max-w-[88%] rounded-[18px] bg-[var(--studio-colors-control-track)] px-4 py-2.5 text-[14px] text-[var(--studio-colors-ink)]">
                What would you like to know about Jaran or his work?
              </div>
            </div>

            {/* Right-aligned light-blue suggested question pills (K7yIP / npBbM) */}
            {messages.length === 0 && (
              <div className="pt-5">
                <div className="mb-2.5 text-xs font-medium text-[var(--studio-colors-ink-muted)]">
                  Try a question
                </div>
                <div className="flex flex-col items-end gap-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={isPending}
                      onClick={() => void submitQuestion(q)}
                      className="min-h-[44px] cursor-pointer rounded-full border border-[#D4E2FF] bg-[var(--studio-colors-action-quiet)] px-4 py-2 text-right text-[13.5px] font-semibold text-[var(--studio-colors-selection)] transition-colors hover:bg-[var(--studio-colors-selection-row)]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Live conversation messages */}
            {messages.map((message) => {
              const isUser = message.role === "user";
              const renderedProjectCards = new Set<string>();
              return (
                <div
                  key={message.id}
                  className={`flex flex-col gap-2 ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  {(message.parts ?? []).map((part, idx) => {
                    if (part.type === "text" && part.text.trim()) {
                      return (
                        <div
                          key={`${message.id}-text-${idx}`}
                          className={`min-w-0 max-w-[88%] whitespace-pre-wrap break-words rounded-[18px] px-4 py-2.5 text-[14px] leading-relaxed [overflow-wrap:anywhere] ${
                            isUser
                              ? "bg-[var(--studio-colors-selection)] text-white"
                              : "bg-[var(--studio-colors-control-track)] text-[var(--studio-colors-ink)]"
                          }`}
                        >
                          {part.text}
                        </div>
                      );
                    }

                    // Render colored Canvas Link cards matching ZB9IF
                    if (
                      typeof part.type === "string" &&
                      part.type.startsWith("tool-") &&
                      "input" in part &&
                      part.input &&
                      typeof part.input === "object"
                    ) {
                      const inputObj = part.input as Record<string, unknown>;
                      const pid =
                        typeof inputObj.projectId === "string"
                          ? (inputObj.projectId as V1ProjectId)
                          : typeof inputObj.nodeId === "string"
                            ? (inputObj.nodeId as V1ProjectId)
                            : null;
                      const study = pid ? getCaseStudyById(pid) : null;

                      if (study && pid) {
                        if (renderedProjectCards.has(pid)) return null;
                        renderedProjectCards.add(pid);
                        return (
                          <div
                            key={`${message.id}-tool-${idx}`}
                            style={{
                              backgroundColor:
                                STUDIO_ACCENT_CSS_VAR[study.accentToken],
                            }}
                            className="w-full rounded-[18px] p-4"
                          >
                            <div className="text-base font-semibold tracking-tight text-[var(--studio-colors-ink)]">
                              {study.title}
                            </div>
                            <p className="mt-0.5 text-xs text-[var(--studio-colors-ink)]/85">
                              {study.oneLiner}
                            </p>
                            <button
                              type="button"
                              onClick={() => onJumpToProject(pid)}
                              className="mt-3 min-h-[44px] cursor-pointer rounded-full bg-[#18191F] px-5 text-xs font-semibold text-white transition-transform active:scale-[0.97]"
                            >
                              Show me on the canvas
                            </button>
                          </div>
                        );
                      }

                      if (
                        part.type === "tool-switch_view" &&
                        typeof inputObj.view === "string"
                      ) {
                        return (
                          <div
                            key={`${message.id}-tool-${idx}`}
                            className="rounded-xl border border-[#D4E2FF] bg-[var(--studio-colors-action-quiet)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--studio-colors-selection)]"
                          >
                            Switched to{" "}
                            {inputObj.view === "list" ? "Layers list" : "Canvas"}{" "}
                            view
                          </div>
                        );
                      }
                    }
                    return null;
                  })}
                </div>
              );
            })}

            {/* Polite pending indicator */}
            {isPending && (
              <div
                aria-live="polite"
                className="inline-flex items-center gap-2 rounded-[18px] bg-[var(--studio-colors-control-track)] px-4 py-2 text-xs font-medium text-[var(--studio-colors-ink-secondary)]"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--studio-colors-selection)]" />
                Coquí is thinking…
              </div>
            )}

            {/* Failure recovery preserving question + retry per DESIGN.md */}
            {(error || lastFailedPrompt) && (
              <div
                role="status"
                className="rounded-2xl border border-[#E94F28]/30 bg-[#FFE8E2] p-3 text-xs text-[#B8240E]"
              >
                <p className="m-0 font-semibold">
                  Could not reach Coquí right now. Your question was preserved.
                </p>
                <button
                  type="button"
                  onClick={() => void retryLastQuestion()}
                  className="mt-2 min-h-[44px] cursor-pointer rounded-full bg-[#B8240E] px-4 text-xs font-semibold text-white"
                >
                  Retry
                </button>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Single unified pill composer matching K7yIP / ZB9IF / npBbM */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitQuestion(draft);
            }}
            className="p-4 pt-2"
          >
            <div className="flex items-center gap-2 rounded-full border border-[var(--studio-colors-line-chrome)] bg-[var(--studio-colors-surface)] p-1.5 pl-4 focus-within:border-[var(--studio-colors-selection)]">
              <label htmlFor="coqui-message-input" className="sr-only">
                Message Coquí
              </label>
              <input
                id="coqui-message-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Message Coquí..."
                autoComplete="off"
                className="min-h-[40px] min-w-0 flex-1 border-0 bg-transparent text-base text-[var(--studio-colors-ink)] placeholder:text-[var(--studio-colors-ink-muted)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isPending || draft.trim().length === 0}
                className="min-h-[44px] cursor-pointer rounded-full bg-[var(--studio-colors-selection)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--studio-colors-atomic-hover)] disabled:cursor-not-allowed disabled:bg-[var(--studio-colors-control-track)] disabled:text-[var(--studio-colors-ink-secondary)]"
              >
                Send
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
