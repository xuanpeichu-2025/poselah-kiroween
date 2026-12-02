"use client";

import { useState } from "react";
import CaptureButton from "./CaptureButton";
import Gallery from "./Gallery";
import ModeSwitcher from "./ModeSwitcher";
import ModeOutline from "./overlays/ModeOutline";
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
import { useCapture } from "@/hooks/useCapture";
import { useGallery } from "@/hooks/useGallery";
import { DEFAULT_BACK_MODE, MODES, type ModeId } from "@/lib/modes";
import { defaultPoseId, getPose } from "@/lib/poses";
import { canStop, coveredCount } from "@/lib/slices";
import {
  headingDelta,
  headingWithinTolerance,
  orientForCamera,
  withinTolerance,
} from "@/lib/heading";


export default function CoachView() {
  const [mode, setMode] = useState<ModeId>(DEFAULT_BACK_MODE);
  const [lastBack, setLastBack] = useState<ModeId>(DEFAULT_BACK_MODE);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const cfg = MODES[mode];
  const front = cfg.camera === "front";
  const spooky = mode === "spooky";
  const pose = getPose(mode, defaultPoseId(mode));
  const selectMode = (m: ModeId) => {
    setMode(m);
    if (MODES[m].camera === "back") setLastBack(m);
  };
  const flip = () => selectMode(front ? lastBack : "selfie");
  const gallery = useGallery();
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

  const capture = useCapture(video, front, mode);
  const onCapture = async () => {
    const url = await capture();
    if (url) gallery.add(url);
  };
  const scan = useScan({
    video,
    heading: corrected?.heading ?? null,
    profile: cfg.profile,
    camera: cfg.camera,
    resetKey: mode,
  });
  const pill = spooky
    ? "bg-zinc-950/90 text-zinc-200"
    : "bg-white/90 text-zinc-900";
  const targetHeading = scan.targetHeading;
  const hasTarget = targetHeading !== null && corrected !== null;
  const hDelta = hasTarget ? headingDelta(corrected.heading, targetHeading) : 0;
  const tDelta = hasTarget ? cfg.targetTiltDeg - corrected.tilt : 0;
  const roll = orientation?.roll ?? 0;
  const ready =
    hasTarget &&
    headingWithinTolerance(corrected.heading, targetHeading, 5) &&
    withinTolerance(corrected.tilt, cfg.targetTiltDeg, 5) &&
    withinTolerance(roll, 0, 3);

  return (
    <>
      <CameraView
        active
        facing={front ? "user" : "environment"}
        onFlip={flip}
        spooky={spooky}
        onVideoChange={setVideo}
      />
      {status === "active" && orientation ? (
        <div className="pointer-events-none fixed inset-0">
          {pose ? (
            <ModeOutline outline={pose.outline} tip={pose.tip} spooky={spooky} />
          ) : null}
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
                className={`rounded-full px-4 py-2 text-sm disabled:opacity-50 ${pill}`}
              >
                Stop scan
              </button>
            ) : (
              <button
                type="button"
                onClick={scan.start}
                className={`rounded-full px-4 py-2 text-sm ${pill}`}
              >
                {hasTarget ? "Rescan" : "Start scan"}
              </button>
            )}
          </div>
          <div className="absolute inset-x-0 bottom-24 flex justify-center">
            <ModeSwitcher mode={mode} onSelect={selectMode} />
          </div>
          <div className="pointer-events-auto absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3">
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className={`rounded-full px-3 py-2 text-xs ${pill}`}
            >
              Photos ({gallery.photos.length})
            </button>
            <CaptureButton onCapture={onCapture} spooky={spooky} />
          </div>
        </div>
      ) : null}
      {galleryOpen ? (
        <Gallery
          photos={gallery.photos}
          onClose={() => setGalleryOpen(false)}
          spooky={spooky}
        />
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
