"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface CameraTransform {
  x: number;
  y: number;
  scale: number;
}

const MIN_SCALE = 0.5;
const MAX_SCALE = 2.0;
const EDGE_LIMIT_X = 920;
const EDGE_LIMIT_Y = 620;
const EDGE_RESISTANCE = 0.2;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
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
  const rafRef = useRef<number | null>(null);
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
    const world = worldRef.current;
    if (world) {
      world.style.transform = `translate3d(${next.x.toFixed(2)}px, ${next.y.toFixed(2)}px, 0) scale(${next.scale.toFixed(4)})`;
    }
  }, []);

  const cancelAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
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

      if (options?.reducedMotion || durationMs <= 0) {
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
          setZoomPercent(Math.round(clampedTarget.scale * 100));
        }
      };

      rafRef.current = requestAnimationFrame(step);
      setZoomPercent(Math.round(clampedTarget.scale * 100));
      return clampedTarget.scale;
    },
    [applyTransformDom, cancelAnimation, options?.reducedMotion]
  );

  const zoomBy = useCallback(
    (delta: number) => {
      const current = transformRef.current;
      const nextScale = clamp(
        Math.round((current.scale + delta) * 100) / 100,
        MIN_SCALE,
        MAX_SCALE
      );
      return animateTo({ ...current, scale: nextScale }, 220);
    },
    [animateTo]
  );

  const recenter = useCallback(() => {
    animateTo({ x: 0, y: 0, scale: 1 }, 360);
    options?.onPanCommit?.(600);
  }, [animateTo, options]);

  const focusPoint = useCallback(
    (worldOffsetX: number, worldOffsetY: number, zoom = 1.12) => {
      const clampedScale = clamp(zoom, MIN_SCALE, MAX_SCALE);
      const next = {
        x: -worldOffsetX * clampedScale,
        y: -worldOffsetY * clampedScale,
        scale: clampedScale,
      };
      const applied = animateTo(next, 420);
      options?.onPanCommit?.(520);
      return applied;
    },
    [animateTo, options]
  );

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
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaZ) > 0) {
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
      event.currentTarget.setPointerCapture(event.pointerId);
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
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      activePointers.current.delete(event.pointerId);

      if (activePointers.current.size < 2) {
        pinchStartRef.current = null;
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
          options?.onPanCommit?.(moved);
        }
      }
    },
    [animateTo, options]
  );

  useEffect(() => () => cancelAnimation(), [cancelAnimation]);

  return {
    viewportRef,
    worldRef,
    zoomPercent,
    isPanning,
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
