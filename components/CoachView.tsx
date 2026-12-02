"use client";

import { useState } from "react";
import CameraView from "./CameraView";
import HeadingArrows from "./overlays/HeadingArrows";
import TiltArrows from "./overlays/TiltArrows";
import LevelLine from "./overlays/LevelLine";
import ReadyState from "./overlays/ReadyState";
import ScanRing from "./overlays/ScanRing";
import {
  MOTION_DENIED_COPY,
  MOTION_PROMPT_COPY,
  MOTION_UNAVAILABLE_COPY,
  StatusBanner,
} from "./StatusMessage";
import { useDeviceOrientation } from "@/hooks/useDeviceOrientation";
import { useScan } from "@/hooks/useScan";
import { canStop, coveredCount } from "@/lib/slices";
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
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const corrected = orientation
    ? orientForCamera(
        orientation.heading,
        orientation.tilt,
        front ? "front" : "back",
      )
    : null;

  const scan = useScan({
    video,
    heading: corrected?.heading ?? null,
    profile: front ? "selfie" : "back",
    camera: front ? "front" : "back",
  });
  const targetHeading = scan.targetHeading;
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
      <CameraView
        active
        onFacingChange={(f) => setFront(f === "user")}
        onVideoChange={setVideo}
      />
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
          {scan.scanning ? <ScanRing coverage={scan.coverage} /> : null}
          {!hasTarget && !scan.scanning ? (
            <div className="absolute inset-x-0 top-14 text-center text-sm text-white drop-shadow">
              Scan to find the best spot
            </div>
          ) : null}
          {scan.scanning ? (
            <div className="absolute inset-x-0 top-14 text-center text-sm text-white drop-shadow">
              Turn slowly in place. {coveredCount(scan.coverage)} of 12
            </div>
          ) : null}
          <div className="pointer-events-auto absolute bottom-6 left-4 flex gap-2">
            {scan.scanning ? (
              <button
                type="button"
                onClick={scan.stop}
                disabled={!canStop(scan.coverage)}
                className="rounded-full bg-white/90 px-4 py-2 text-sm text-zinc-900 disabled:opacity-50"
              >
                Stop scan
              </button>
            ) : (
              <button
                type="button"
                onClick={scan.start}
                className="rounded-full bg-white/90 px-4 py-2 text-sm text-zinc-900"
              >
                {hasTarget ? "Rescan" : "Start scan"}
              </button>
            )}
          </div>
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
