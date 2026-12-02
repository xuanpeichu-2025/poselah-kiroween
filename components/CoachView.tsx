"use client";

import { useEffect, useRef, useState } from "react";
import CameraView from "./CameraView";
import HeadingArrows from "./overlays/HeadingArrows";
import TiltArrows from "./overlays/TiltArrows";
import LevelLine from "./overlays/LevelLine";
import ReadyState from "./overlays/ReadyState";
import {
  MOTION_DENIED_COPY,
  MOTION_PROMPT_COPY,
  MOTION_UNAVAILABLE_COPY,
  StatusBanner,
} from "./StatusMessage";
import { useDeviceOrientation } from "@/hooks/useDeviceOrientation";
import {
  headingDelta,
  headingWithinTolerance,
  orientForCamera,
  withinTolerance,
} from "@/lib/heading";

// TEMPORARY (T9): fixed tilt target in degrees. Removed in T13.
const TEMP_TILT_TARGET = 10;

export default function CoachView() {
  const [front, setFront] = useState(false);
  const { status, orientation, source, requestPermission } =
    useDeviceOrientation(true);
  // Camera-corrected heading target (TEMPORARY test target; removed in T12).
  const [targetHeading, setTargetHeading] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );
  const showToast = (msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2000);
  };

  const corrected = orientation
    ? orientForCamera(
        orientation.heading,
        orientation.tilt,
        front ? "front" : "back",
      )
    : null;

  const hasTarget = targetHeading !== null && corrected !== null;
  const hDelta = hasTarget ? headingDelta(corrected.heading, targetHeading) : 0;
  const tDelta = hasTarget ? TEMP_TILT_TARGET - corrected.tilt : 0;
  const roll = orientation?.roll ?? 0;
  const ready =
    hasTarget &&
    headingWithinTolerance(corrected.heading, targetHeading, 5) &&
    withinTolerance(corrected.tilt, TEMP_TILT_TARGET, 5) &&
    withinTolerance(roll, 0, 3);

  return (
    <>
      <CameraView active onFacingChange={(f) => setFront(f === "user")} />
      {status === "active" && orientation ? (
        <div className="pointer-events-none fixed inset-0">
          <LevelLine roll={roll} />
          {hasTarget && !ready ? (
            <>
              <HeadingArrows delta={hDelta} front={front} />
              <TiltArrows delta={tDelta} />
            </>
          ) : null}
          {ready ? <ReadyState /> : null}
          <div className="absolute right-3 top-3 rounded bg-black/50 px-2 py-1 font-mono text-xs text-white">
            h {corrected?.heading.toFixed(0)} t {corrected?.tilt.toFixed(0)} r{" "}
            {roll.toFixed(0)} {source === "absolute" ? "abs" : "rel"}
          </div>
          {!hasTarget ? (
            <div className="absolute inset-x-0 top-14 text-center text-sm text-white drop-shadow">
              Scan to find the best spot
            </div>
          ) : null}
          <div className="pointer-events-auto absolute bottom-6 left-4 flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (!corrected) return;
                const t = Math.round((corrected.heading + 90) % 360) % 360;
                setTargetHeading(t);
                showToast(`Target set: ${t} deg`);
              }}
              className="rounded-full bg-white/90 px-4 py-2 text-sm text-zinc-900"
            >
              Set test target
            </button>
            <button
              type="button"
              onClick={() => {
                setTargetHeading(null);
                showToast("Target cleared");
              }}
              className="rounded-full bg-white/90 px-4 py-2 text-sm text-zinc-900"
            >
              Clear target
            </button>
          </div>
          {toast ? (
            <div className="absolute inset-x-0 bottom-20 text-center text-sm text-white drop-shadow">
              {toast}
            </div>
          ) : null}
        </div>
      ) : null}
      {status === "needs-permission" ? (
        <StatusBanner
          message={MOTION_PROMPT_COPY}
          actionLabel="Allow motion"
          onAction={requestPermission}
        />
      ) : null}
      {status === "denied" ? (
        <StatusBanner
          message={MOTION_DENIED_COPY}
          actionLabel="Try again"
          onAction={requestPermission}
        />
      ) : null}
      {status === "unavailable" ? (
        <StatusBanner message={MOTION_UNAVAILABLE_COPY} />
      ) : null}
    </>
  );
}
