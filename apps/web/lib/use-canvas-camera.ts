"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export interface CameraTransform {
  x: number;
  y: number;
  scale: number;
}

export const CAMERA_LIMITS = {
  minScale: 0.5,
  maxScale: 2.0,
  edgeX: 920,
  edgeY: 620,
  edgeResistance: 0.2,
  minRestScale: 0.72,
} as const;

const MIN_SCALE = CAMERA_LIMITS.minScale;
const MAX_SCALE = CAMERA_LIMITS.maxScale;
const EDGE_LIMIT_X = CAMERA_LIMITS.edgeX;
const EDGE_LIMIT_Y = CAMERA_LIMITS.edgeY;
const EDGE_RESISTANCE = CAMERA_LIMITS.edgeResistance;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes the resting desktop canvas scale so standard laptop viewports
 * (e.g. 1280×800) frame Yunque, Ceiba, Arecibo, and Morro without clipping,
 * while 1520×875+ artboards stay at an exact 100% scale.
 */
export function computeRestScale(width: number, height: number): number {
  if (width <= 0 || height <= 0) return 1;
  if (width >= 1460 && height >= 790) return 1;
  const raw = Math.min(width / 1500, height / 800);
  return Math.round(clamp(raw, CAMERA_LIMITS.minRestScale, 1) * 100) / 100;
}

export function stepZoomScale(currentScale: number, delta: number): number {
  return clamp(Math.round((currentScale + delta) * 100) / 100, MIN_SCALE, MAX_SCALE);
}

function applyEdgeResistance(value: number, limit: number): number {
  if (Math.abs(value) <= limit) return value;
  const overflow = Math.abs(value) - limit;
  return Math.sign(value) * (limit + overflow * EDGE_RESISTANCE);
}

/**
 * Direct-DOM Pointer Events canvas camera controller.
 * Writes CSS transforms straight to the world element during pan/wheel/pinch so
 * 60fps camera motion triggers zero React re-renders, while syncing discrete zoom/pan
 * milestones for HUD readouts and Coquí's follow-hop choreography.
 */
export function useCanvasCamera(options?: {
  onPanCommit?: (distancePx: number) => void;
  reducedMotion?: boolean;
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const transformRef = useRef<CameraTransform>({ x: 0, y: 0, scale: 1 });
  const targetTransformRef = useRef<CameraTransform>({ x: 0, y: 0, scale: 1 });
  const rafRef = useRef<number | null>(null);
  const hasFittedRef = useRef(false);
  const onPanCommitRef = useRef(options?.onPanCommit);
  onPanCommitRef.current = options?.onPanCommit;
  const reducedMotionRef = useRef(Boolean(options?.reducedMotion));
  reducedMotionRef.current = Boolean(options?.reducedMotion);
  const activePointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const panStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    originX: number;
    originY: number;
    movedPx: number;
  } | null>(null);
  const pinchStartRef = useRef<{
    distance: number;
    scale: number;
    midX: number;
    midY: number;
  } | null>(null);

  const [zoomPercent, setZoomPercent] = useState(100);
  const [isPanning, setIsPanning] = useState(false);

  const applyTransformDom = useCallback((next: CameraTransform) => {
    transformRef.current = next;
    if (rafRef.current === null) {
      targetTransformRef.current = next;
    }
    const world = worldRef.current;
    if (world) {
      world.style.transform = `translate3d(${next.x.toFixed(2)}px, ${next.y.toFixed(2)}px, 0) scale(${next.scale.toFixed(4)})`;
    }
  }, []);

  const getRestScale = useCallback(() => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return 1;
    return computeRestScale(rect.width, rect.height);
  }, []);

  const getScale = useCallback(() => transformRef.current.scale, []);

  const cancelAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      targetTransformRef.current = { ...transformRef.current };
    }
  }, []);

  const animateTo = useCallback(
    (target: CameraTransform, durationMs = 340) => {
      cancelAnimation();
      const clampedTarget: CameraTransform = {
        x: clamp(target.x, -EDGE_LIMIT_X, EDGE_LIMIT_X),
        y: clamp(target.y, -EDGE_LIMIT_Y, EDGE_LIMIT_Y),
        scale: clamp(target.scale, MIN_SCALE, MAX_SCALE),
      };
      targetTransformRef.current = clampedTarget;

      if (reducedMotionRef.current || durationMs <= 0) {
        applyTransformDom(clampedTarget);
        setZoomPercent(Math.round(clampedTarget.scale * 100));
        return clampedTarget.scale;
      }

      const start = { ...transformRef.current };
      const startTime = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        // Smooth ease-out curve matching Open Studio's motion notes.
        const eased = 1 - Math.pow(1 - t, 3);
        const current: CameraTransform = {
          x: start.x + (clampedTarget.x - start.x) * eased,
          y: start.y + (clampedTarget.y - start.y) * eased,
          scale: start.scale + (clampedTarget.scale - start.scale) * eased,
        };
        applyTransformDom(current);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          applyTransformDom(clampedTarget);
          setZoomPercent(Math.round(clampedTarget.scale * 100));
        }
      };

      rafRef.current = requestAnimationFrame(step);
      setZoomPercent(Math.round(clampedTarget.scale * 100));
      return clampedTarget.scale;
    },
    [applyTransformDom, cancelAnimation]
  );

  const zoomBy = useCallback(
    (delta: number) => {
      const queued = targetTransformRef.current;
      const nextScale = stepZoomScale(queued.scale, delta);
      return animateTo({ ...queued, scale: nextScale }, 220);
    },
    [animateTo]
  );

  const recenter = useCallback(() => {
    animateTo({ x: 0, y: 0, scale: getRestScale() }, 360);
    onPanCommitRef.current?.(600);
  }, [animateTo, getRestScale]);

  const focusPoint = useCallback(
    (worldOffsetX: number, worldOffsetY: number, zoom = 1.12) => {
      const clampedScale = clamp(zoom, MIN_SCALE, MAX_SCALE);
      const next = {
        x: -worldOffsetX * clampedScale,
        y: -worldOffsetY * clampedScale,
        scale: clampedScale,
      };
      const applied = animateTo(next, 420);
      onPanCommitRef.current?.(520);
      return applied;
    },
    [animateTo]
  );

  // Fit the canvas once on first non-zero desktop viewport measurement
  useIsomorphicLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || hasFittedRef.current) return;

    const fitIfReady = () => {
      if (hasFittedRef.current) return;
      const rect = viewport.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      hasFittedRef.current = true;
      const restScale = computeRestScale(rect.width, rect.height);
      if (restScale !== 1) {
        applyTransformDom({ x: 0, y: 0, scale: restScale });
        setZoomPercent(Math.round(restScale * 100));
      }
    };

    fitIfReady();
    if (hasFittedRef.current || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      fitIfReady();
      if (hasFittedRef.current) observer.disconnect();
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [applyTransformDom]);

  // Wheel zoom toward cursor / trackpad pan
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleWheel = (event: WheelEvent) => {
      // Allow native scroll inside nested dialogs/panels (like Coquí chat)
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-canvas-scroll-lock='true']")) {
        return;
      }

      event.preventDefault();
      cancelAnimation();

      const current = transformRef.current;
      const isZoomGesture =
        event.ctrlKey ||
        event.metaKey ||
        Math.abs(event.deltaZ) > 0 ||
        (Math.abs(event.deltaX) === 0 && Math.abs(event.deltaY) > 0);
      if (isZoomGesture) {
        const rect = viewport.getBoundingClientRect();
        const cursorX = event.clientX - (rect.left + rect.width / 2);
        const cursorY = event.clientY - (rect.top + rect.height / 2);
        const factor = Math.exp(-event.deltaY * 0.0025);
        const nextScale = clamp(current.scale * factor, MIN_SCALE, MAX_SCALE);
        const ratio = nextScale / current.scale;
        applyTransformDom({
          x: clamp(cursorX - (cursorX - current.x) * ratio, -EDGE_LIMIT_X, EDGE_LIMIT_X),
          y: clamp(cursorY - (cursorY - current.y) * ratio, -EDGE_LIMIT_Y, EDGE_LIMIT_Y),
          scale: nextScale,
        });
        setZoomPercent(Math.round(nextScale * 100));
      } else {
        const nextX = clamp(current.x - event.deltaX, -EDGE_LIMIT_X, EDGE_LIMIT_X);
        const nextY = clamp(current.y - event.deltaY, -EDGE_LIMIT_Y, EDGE_LIMIT_Y);
        applyTransformDom({ ...current, x: nextX, y: nextY });
      }
    };

    viewport.addEventListener("wheel", handleWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", handleWheel);
  }, [applyTransformDom, cancelAnimation]);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.closest(
          "button, a, input, textarea, [data-draggable-card='true'], [data-canvas-ui='true']"
        )
      ) {
        return;
      }

      cancelAnimation();
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore non-active synthetic pointer IDs.
      }
      activePointers.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      if (activePointers.current.size === 1) {
        panStartRef.current = {
          pointerX: event.clientX,
          pointerY: event.clientY,
          originX: transformRef.current.x,
          originY: transformRef.current.y,
          movedPx: 0,
        };
        setIsPanning(true);
      } else if (activePointers.current.size === 2) {
        const [p1, p2] = Array.from(activePointers.current.values());
        if (p1 && p2) {
          pinchStartRef.current = {
            distance: Math.hypot(p2.x - p1.x, p2.y - p1.y),
            scale: transformRef.current.scale,
            midX: (p1.x + p2.x) / 2,
            midY: (p1.y + p2.y) / 2,
          };
        }
        panStartRef.current = null;
      }
    },
    [cancelAnimation]
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!activePointers.current.has(event.pointerId)) return;
      activePointers.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      if (activePointers.current.size === 2 && pinchStartRef.current) {
        const [p1, p2] = Array.from(activePointers.current.values());
        if (!p1 || !p2) return;
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const ratio = dist / Math.max(1, pinchStartRef.current.distance);
        const nextScale = clamp(
          pinchStartRef.current.scale * ratio,
          MIN_SCALE,
          MAX_SCALE
        );
        applyTransformDom({ ...transformRef.current, scale: nextScale });
        setZoomPercent(Math.round(nextScale * 100));
        return;
      }

      const start = panStartRef.current;
      if (!start) return;
      const dx = event.clientX - start.pointerX;
      const dy = event.clientY - start.pointerY;
      start.movedPx = Math.hypot(dx, dy);

      applyTransformDom({
        ...transformRef.current,
        x: applyEdgeResistance(start.originX + dx, EDGE_LIMIT_X),
        y: applyEdgeResistance(start.originY + dy, EDGE_LIMIT_Y),
      });
    },
    [applyTransformDom]
  );

  const onPointerEnd = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore non-active synthetic pointer IDs.
      }
      activePointers.current.delete(event.pointerId);

      if (activePointers.current.size < 2) {
        pinchStartRef.current = null;
      }
      if (activePointers.current.size === 1) {
        const remaining = Array.from(activePointers.current.values())[0];
        if (remaining) {
          panStartRef.current = {
            pointerX: remaining.x,
            pointerY: remaining.y,
            originX: transformRef.current.x,
            originY: transformRef.current.y,
            movedPx: 0,
          };
          setIsPanning(true);
        }
        return;
      }
      if (activePointers.current.size === 0) {
        const moved = panStartRef.current?.movedPx ?? 0;
        panStartRef.current = null;
        setIsPanning(false);

        const current = transformRef.current;
        const clampedX = clamp(current.x, -EDGE_LIMIT_X, EDGE_LIMIT_X);
        const clampedY = clamp(current.y, -EDGE_LIMIT_Y, EDGE_LIMIT_Y);
        if (clampedX !== current.x || clampedY !== current.y) {
          animateTo({ ...current, x: clampedX, y: clampedY }, 220);
        }
        if (moved > 116) {
          onPanCommitRef.current?.(moved);
        }
      }
    },
    [animateTo]
  );

  useEffect(() => () => cancelAnimation(), [cancelAnimation]);

  return {
    viewportRef,
    worldRef,
    zoomPercent,
    isPanning,
    getScale,
    zoomBy,
    recenter,
    focusPoint,
    pointerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
    },
  };
}
