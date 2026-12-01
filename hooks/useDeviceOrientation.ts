"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  headingFromOrientation,
  rollFromOrientation,
  smooth,
  smoothAngle,
  tiltFromBeta,
} from "@/lib/heading";

export type MotionStatus =
  | "pending"
  | "needs-permission"
  | "active"
  | "denied"
  | "unavailable";

export interface Orientation {
  /** Raw device heading (back of phone), not camera-corrected. */
  heading: number;
  tilt: number;
  roll: number;
}

type AbsoluteSource = "absolute" | "relative" | null;

const SMOOTH_FACTOR = 0.25;
const UI_INTERVAL_MS = 40; // ~25 Hz
const FALLBACK_MS = 1500;
const NO_EVENT_MS = 4000;

type PermissionCtor = {
  requestPermission?: () => Promise<"granted" | "denied">;
};

export function useDeviceOrientation(active: boolean) {
  const [status, setStatus] = useState<MotionStatus>("pending");
  const [orientation, setOrientation] = useState<Orientation | null>(null);
  const [source, setSource] = useState<AbsoluteSource>(null);
  const [granted, setGranted] = useState(false);

  const rawRef = useRef<{ alpha: number; beta: number; gamma: number } | null>(
    null,
  );
  const smoothedRef = useRef<Orientation | null>(null);

  // Decide whether permission is needed.
  useEffect(() => {
    if (!active) return;
    // Deferred so state is not set synchronously inside the effect.
    const id = setTimeout(() => {
      if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
        setStatus("unavailable");
        return;
      }
      const ctor = window.DeviceOrientationEvent as unknown as PermissionCtor;
      if (typeof ctor.requestPermission === "function") {
        setStatus("needs-permission");
      } else {
        setGranted(true);
      }
    }, 0);
    return () => clearTimeout(id);
  }, [active]);

  const requestPermission = useCallback(async () => {
    const ctor = window.DeviceOrientationEvent as unknown as PermissionCtor;
    try {
      const res = await ctor.requestPermission?.();
      if (res === "granted") setGranted(true);
      else setStatus("denied");
    } catch {
      setStatus("denied");
    }
  }, []);

  // Listeners start only after permission is granted.
  useEffect(() => {
    if (!active || !granted) return;
    let lastUi = 0;
    let first = false;
    let current: AbsoluteSource = null;
    let relativeAttached = false;

    const handle = (kind: Exclude<AbsoluteSource, null>) => (e: Event) => {
      const ev = e as DeviceOrientationEvent;
      if (ev.alpha == null || ev.beta == null || ev.gamma == null) return;
      // Never mix references: once absolute fires, ignore relative.
      if (kind === "relative" && current === "absolute") return;
      if (kind === "absolute" && current === "relative") {
        window.removeEventListener("deviceorientation", onRelative);
        relativeAttached = false;
      }
      if (current !== kind) {
        current = kind;
        setSource(kind);
      }
      if (!first) {
        first = true;
        clearTimeout(fallbackTimer);
        clearTimeout(noEventTimer);
        setStatus("active");
      }
      rawRef.current = { alpha: ev.alpha, beta: ev.beta, gamma: ev.gamma };
      const h = headingFromOrientation(ev.alpha, ev.beta, ev.gamma);
      const t = tiltFromBeta(ev.beta);
      const r = rollFromOrientation(ev.beta, ev.gamma);
      const prev = smoothedRef.current;
      const next: Orientation = prev
        ? {
            heading: smoothAngle(prev.heading, h, SMOOTH_FACTOR),
            tilt: smooth(prev.tilt, t, SMOOTH_FACTOR),
            roll: smooth(prev.roll, r, SMOOTH_FACTOR),
          }
        : { heading: h, tilt: t, roll: r };
      smoothedRef.current = next;
      const now = performance.now();
      if (now - lastUi >= UI_INTERVAL_MS) {
        lastUi = now;
        setOrientation(next);
      }
    };

    const onAbsolute = handle("absolute");
    const onRelative = handle("relative");

    window.addEventListener("deviceorientationabsolute", onAbsolute);
    // Fallback timer starts now, after permission was granted.
    const fallbackTimer = setTimeout(() => {
      if (!first) {
        window.addEventListener("deviceorientation", onRelative);
        relativeAttached = true;
      }
    }, FALLBACK_MS);
    const noEventTimer = setTimeout(() => {
      if (!first) setStatus("unavailable");
    }, NO_EVENT_MS);

    return () => {
      clearTimeout(fallbackTimer);
      clearTimeout(noEventTimer);
      window.removeEventListener("deviceorientationabsolute", onAbsolute);
      if (relativeAttached) {
        window.removeEventListener("deviceorientation", onRelative);
      }
    };
  }, [active, granted]);

  return { status, orientation, source, requestPermission };
}
