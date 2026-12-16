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
  "Switch to the Layers list",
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
  onJumpToProject,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  canvasState: CanvasStateSnapshot;
  controller: CanvasController;
  hopTrigger: number;
  showGreetingSurface?: boolean;
  onJumpToProject: (projectId: V1ProjectId) => void;
}) {
  const [draft, setDraft] = useState("");
  const [hovered, setHovered] = useState(false);
  const [showGreeting, setShowGreeting] = useState(true);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const canvasStateRef = useRef(canvasState);
  canvasStateRef.current = canvasState;

  const controllerRef = useRef(controller);
  controllerRef.current = controller;

  // Preserve message draft across refresh per DESIGN.md
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) setDraft(saved);
    } catch {
      // Ignore storage access errors in private browsing contexts.
    }
  }, []);

  useEffect(() => {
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

  const { messages, sendMessage, addToolOutput, status, error, clearError } =
    useChat({
      transport,
      sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
      onToolCall({ toolCall }) {
        // Strict narrowing per AI SDK v7 spec before executing client-side canvas tools.
        if (toolCall.dynamic) return;
        if (!CANVAS_TOOL_SET.has(toolCall.toolName)) return;

        try {
          const output = controllerRef.current.execute(
            toolCall.toolName as CanvasToolName,
            toolCall.input
          );
          // Call without `await` to avoid deadlocking the UI message stream.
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

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isPending, isOpen]);

  const submitQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isPending) return;
    clearError();
    setLastFailedPrompt(null);
    setDraft("");
    setShowGreeting(false);
    try {
      await sendMessage({ text: trimmed });
    } catch {
      setDraft(trimmed);
      setLastFailedPrompt(trimmed);
    }
  };

  const coquiActivity: CoquiActivity = isPending
    ? "thinking"
    : hovered
      ? "hover"
      : messages.length > 0 && messages.at(-1)?.role === "assistant"
        ? "replying"
        : "idle";

  return (
    <div
      data-canvas-ui="true"
      className="fixed right-4 bottom-4 z-30 flex flex-col items-end sm:right-6 sm:bottom-6"
    >
      {!isOpen ? (
        <div className="flex items-end gap-3">
          {/* First-hello greeting bubbles (tTgA4) — shown cleanly beside Coquí on initial Canvas only */}
          {showGreeting && showGreetingSurface && (
            <div className="hidden max-w-[260px] flex-col items-end gap-1.5 pb-1 sm:flex">
              <div className="flex items-start gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenChange(true)}
                  className="cursor-pointer rounded-2xl border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] px-3.5 py-2 text-left text-xs font-medium text-[var(--studio-colors-ink)] shadow-md transition-transform hover:-translate-y-0.5"
                >
                  Hi, I’m Coquí, Jaran’s AI guide.
                </button>
                <button
                  type="button"
                  onClick={() => setShowGreeting(false)}
                  aria-label="Dismiss Coquí greeting"
                  className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] text-xs text-[var(--studio-colors-ink-secondary)] shadow-xs hover:text-[var(--studio-colors-ink)]"
                >
                  ×
                </button>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(true)}
                className="cursor-pointer rounded-2xl border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] px-3.5 py-2 text-left text-xs font-medium text-[var(--studio-colors-ink)] shadow-md transition-transform hover:-translate-y-0.5"
              >
                What would you like to know about Jaran or his work?
              </button>
            </div>
          )}

          {/* Coquí frog + Ask Coquí button */}
          <button
            type="button"
            onClick={() => onOpenChange(true)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            aria-label="Open Coquí AI portfolio guide"
            className="group relative flex min-h-[44px] cursor-pointer flex-col items-center focus-visible:rounded-2xl"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 h-9 w-24 rounded-full bg-[var(--studio-colors-yunque)]/45 blur-md sm:h-10 sm:w-28"
            />
            <span className="sm:hidden">
              <CoquiActor
                size={68}
                activity={coquiActivity}
                hopTrigger={hopTrigger}
              />
            </span>
            <span className="hidden sm:inline-flex">
              <CoquiActor
                size={88}
                activity={coquiActivity}
                hopTrigger={hopTrigger}
              />
            </span>
            <span className="-mt-2 inline-flex min-h-[36px] items-center rounded-full bg-[var(--studio-colors-tools)] px-3.5 text-xs font-semibold text-white shadow-md transition-transform group-active:scale-[0.97] sm:min-h-[38px] sm:px-4">
              Ask Coquí
            </span>
          </button>
        </div>
      ) : (
        <section
          aria-label="Coquí AI guide conversation"
          data-canvas-scroll-lock="true"
          className="flex max-h-[min(78svh,640px)] w-[min(calc(100vw-24px),390px)] flex-col overflow-hidden rounded-[var(--studio-rounded-panel)] border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] shadow-[0_20px_50px_rgba(24,25,31,0.18)]"
        >
          {/* Conversation header (ZB9IF) */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--studio-colors-line-panel)] px-4 py-3">
            <div className="flex items-center gap-3">
              <CoquiActor size={52} activity={coquiActivity} />
              <div>
                <h2 className="m-0 text-base font-bold text-[var(--studio-colors-ink)]">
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
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {/* Initial greeting */}
            <div className="space-y-1.5">
              <div className="inline-block max-w-[85%] rounded-2xl bg-[var(--studio-colors-surface-inset)] px-3.5 py-2.5 text-sm text-[var(--studio-colors-ink)]">
                Hi, I’m Coquí, Jaran’s AI guide.
              </div>
              <div className="inline-block max-w-[88%] rounded-2xl bg-[var(--studio-colors-surface-inset)] px-3.5 py-2.5 text-sm text-[var(--studio-colors-ink)]">
                What would you like to know about Jaran or his work?
              </div>
            </div>

            {/* Suggested starter questions before first visitor message */}
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isPending}
                    onClick={() => void submitQuestion(q)}
                    className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] px-3 py-2 text-left text-xs font-medium text-[var(--studio-colors-ink)] transition-colors hover:border-[var(--studio-colors-selection)] hover:bg-[var(--studio-colors-action-quiet)]"
                  >
                    {q}
                  </button>
                ))}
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
                          className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                            isUser
                              ? "bg-[var(--studio-colors-selection)] text-white"
                              : "bg-[var(--studio-colors-surface-inset)] text-[var(--studio-colors-ink)]"
                          }`}
                        >
                          {part.text}
                        </div>
                      );
                    }

                    // Render colored Canvas Link cards for canvas tool calls (ZB9IF)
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
                            className="w-full rounded-2xl border border-black/10 p-3.5"
                          >
                            <div className="text-sm font-bold text-[var(--studio-colors-ink)]">
                              {study.title}
                            </div>
                            <p className="mt-0.5 text-xs text-[var(--studio-colors-ink-secondary)]">
                              {study.oneLiner}
                            </p>
                            <button
                              type="button"
                              onClick={() => onJumpToProject(pid)}
                              className="mt-2.5 min-h-[40px] cursor-pointer rounded-full bg-[var(--studio-colors-tools)] px-4 text-xs font-semibold text-white"
                            >
                              Show me on the canvas
                            </button>
                          </div>
                        );
                      }

                      if (part.type === "tool-switch_view" && typeof inputObj.view === "string") {
                        return (
                          <div
                            key={`${message.id}-tool-${idx}`}
                            className="rounded-xl border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-action-quiet)] px-3 py-2 font-mono text-xs font-medium text-[var(--studio-colors-selection)]"
                          >
                            Switched to {inputObj.view === "list" ? "Layers list" : "Canvas"} view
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
                className="inline-flex items-center gap-2 rounded-2xl bg-[var(--studio-colors-surface-inset)] px-3.5 py-2 text-xs font-medium text-[var(--studio-colors-ink-secondary)]"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--studio-colors-selection)]" />
                Coquí is thinking…
              </div>
            )}

            {/* Failure recovery preserving question + retry per DESIGN.md */}
            {(error || lastFailedPrompt) && (
              <div
                role="status"
                className="rounded-xl border border-[#E94F28]/30 bg-[#FFE8E2] p-3 text-xs text-[#B8240E]"
              >
                <p className="m-0 font-semibold">
                  Could not reach Coquí right now. Your question was preserved.
                </p>
                <button
                  type="button"
                  onClick={() => void submitQuestion(lastFailedPrompt ?? draft)}
                  className="mt-2 min-h-[36px] cursor-pointer rounded-full bg-[#B8240E] px-3 text-xs font-semibold text-white"
                >
                  Retry
                </button>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Composer (>= 1rem input text per Apple/Safari iOS zoom rule) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitQuestion(draft);
            }}
            className="flex items-center gap-2 border-t border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface)] p-3"
          >
            <label htmlFor="coqui-message-input" className="sr-only">
              Message Coquí
            </label>
            <input
              id="coqui-message-input"
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Message Coquí…"
              autoComplete="off"
              className="min-h-[44px] flex-1 rounded-full border border-[var(--studio-colors-line-panel)] bg-[var(--studio-colors-surface-inset)] px-4 text-base text-[var(--studio-colors-ink)] placeholder:text-[var(--studio-colors-ink-muted)]"
            />
            <button
              type="submit"
              disabled={isPending || draft.trim().length === 0}
              className="min-h-[44px] cursor-pointer rounded-full bg-[var(--studio-colors-selection)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--studio-colors-atomic-hover)] disabled:cursor-not-allowed disabled:bg-[var(--studio-colors-control-track)] disabled:text-[var(--studio-colors-ink-secondary)]"
            >
              Send
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
