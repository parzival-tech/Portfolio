"use client";

import { useEffect, useState } from "react";
import { m, useReducedMotion } from "motion/react";

export type CoquiExpression =
  | "neutral"
  | "half-blink"
  | "closed"
  | "smile"
  | "curious"
  | "thinking"
  | "co"
  | "qui";

export type CoquiActivity = "idle" | "hover" | "thinking" | "replying" | "hopping";

export interface CoquiActorProps {
  size: number;
  activity?: CoquiActivity;
  hopTrigger?: number;
  className?: string;
}

const EXPRESSION_SRC: Record<CoquiExpression, string> = {
  neutral: "/assets/coqui/coqui-neutral.png",
  "half-blink": "/assets/coqui/coqui-half-blink.png",
  closed: "/assets/coqui/coqui-closed.png",
  smile: "/assets/coqui/coqui-smile.png",
  curious: "/assets/coqui/coqui-curious.png",
  thinking: "/assets/coqui/coqui-thinking.png",
  co: "/assets/coqui/coqui-co.png",
  qui: "/assets/coqui/coqui-qui.png",
};

/**
 * Isolated Coquí character renderer.
 * v1 drives the 8 transparent 1024×1024 PNG expressions with a lightweight blink/chirp/hop
 * state machine; v2 can swap in a lazy-loaded Three.js + Blender GLB behind this exact interface.
 */
export function CoquiActor({
  size,
  activity = "idle",
  hopTrigger = 0,
  className = "",
}: CoquiActorProps) {
  const prefersReducedMotion = useReducedMotion();
  const [blinkFrame, setBlinkFrame] = useState<CoquiExpression | null>(null);
  const [chirpFrame, setChirpFrame] = useState<CoquiExpression | null>(null);

  // Natural blink cadence (every 3.4–5.6s, 120ms close) — kept even under reduced motion per eHAMU.
  useEffect(() => {
    let active = true;
    let t1: ReturnType<typeof setTimeout> | undefined;
    let t2: ReturnType<typeof setTimeout> | undefined;
    let t3: ReturnType<typeof setTimeout> | undefined;

    const scheduleBlink = () => {
      const delay = 3400 + Math.floor(Math.random() * 2200);
      t1 = setTimeout(() => {
        if (!active) return;
        setBlinkFrame("half-blink");
        t2 = setTimeout(() => {
          if (!active) return;
          setBlinkFrame("closed");
          t3 = setTimeout(() => {
            if (!active) return;
            setBlinkFrame(null);
            scheduleBlink();
          }, 110);
        }, 45);
      }, delay);
    };

    scheduleBlink();
    return () => {
      active = false;
      if (t1) clearTimeout(t1);
      if (t2) clearTimeout(t2);
      if (t3) clearTimeout(t3);
    };
  }, []);

  // Brief two-beat "co-quí" throat pulse when a reply lands (skipped under reduced motion).
  useEffect(() => {
    if (activity !== "replying" || prefersReducedMotion) {
      setChirpFrame(null);
      return;
    }
    setChirpFrame("co");
    const t1 = setTimeout(() => setChirpFrame("qui"), 180);
    const t2 = setTimeout(() => setChirpFrame("smile"), 440);
    const t3 = setTimeout(() => setChirpFrame(null), 1600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [activity, prefersReducedMotion]);

  const baseExpression: CoquiExpression =
    activity === "thinking"
      ? "thinking"
      : activity === "hover"
        ? "curious"
        : activity === "replying"
          ? "smile"
          : "neutral";

  const expression: CoquiExpression = blinkFrame ?? chirpFrame ?? baseExpression;

  return (
    <m.div
      key={prefersReducedMotion ? "reduced" : `hop-${hopTrigger}`}
      initial={
        hopTrigger > 0 && !prefersReducedMotion
          ? { y: 0, scaleY: 0.9, scaleX: 1.06 }
          : false
      }
      animate={
        hopTrigger > 0 && !prefersReducedMotion
          ? {
              y: [0, -18, 0, -9, 0],
              scaleY: [0.9, 1.08, 0.94, 1.03, 1],
              scaleX: [1.06, 0.95, 1.04, 0.98, 1],
            }
          : { y: 0, scaleX: 1, scaleY: 1 }
      }
      transition={{ duration: 0.52, ease: [0.23, 1, 0.32, 1] }}
      className={`relative inline-flex select-none items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={EXPRESSION_SRC[expression]}
        alt="Coquí, Jaran Arroyo's AI portfolio guide"
        width={size}
        height={size}
        decoding="async"
        className="h-full w-full object-contain drop-shadow-[0_6px_12px_rgba(24,25,31,0.14)]"
        draggable={false}
      />
    </m.div>
  );
}
