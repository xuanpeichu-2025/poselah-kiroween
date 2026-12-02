"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { coverCrop } from "@/lib/crop";
import { computeMetrics } from "@/lib/metrics";
import { buildRegions } from "@/lib/regions";
import { TUNING, scoreSlice, type ScoreProfile } from "@/lib/scoring";
import {
  SLICE_COUNT,
  canStop,
  createCoverage,
  isComplete,
  markSlice,
  sliceCenter,
  sliceIndex,
} from "@/lib/slices";
const SAMPLE_W = 64;
const INTERVAL_MS = 200; // 5 Hz
function isBlank(d: Uint8ClampedArray): boolean {
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] | d[i + 1] | d[i + 2]) return false;
  }
  return true;
}
/**
 * Reads a downscaled frame. Some Android Chrome builds return black frames
 * from a willReadFrequently (software) canvas, so retry on a regular canvas.
 */
function grab(
  video: HTMLVideoElement,
  c: { sx: number; sy: number; sw: number; sh: number },
  w: number,
  h: number,
  cpuRef: { current: HTMLCanvasElement | null },
  gpuRef: { current: HTMLCanvasElement | null },
): ImageData | null {
  const attempt = (
    ref: { current: HTMLCanvasElement | null },
    opts?: CanvasRenderingContext2DSettings,
  ) => {
    const canvas = (ref.current ??= document.createElement("canvas"));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", opts);
    if (!ctx) return null;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(video, c.sx, c.sy, c.sw, c.sh, 0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h);
    return isBlank(img.data) ? null : img;
  };
  return (
    attempt(cpuRef, { willReadFrequently: true }) ?? attempt(gpuRef)
  );
}
interface Options {
  video: HTMLVideoElement | null;
  /** Camera-corrected heading in degrees, or null if unavailable. */
  heading: number | null;
  profile: ScoreProfile;
  camera: "front" | "back";
  /** Extra key; a change clears the target (e.g. the mode id). */
  resetKey?: string;
}
export function useScan({ video, heading, profile, camera, resetKey }: Options) {
  const [scanning, setScanning] = useState(false);
  const [coverage, setCoverage] = useState(createCoverage);
  const [targetHeading, setTargetHeading] = useState<number | null>(null);
  const best = useRef<number[]>(Array(SLICE_COUNT).fill(-1));
  const covRef = useRef(coverage);
  const headingRef = useRef(heading);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gpuCanvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    headingRef.current = heading;
  }, [heading]);
  const finish = useCallback(() => {
    const scores = best.current;
    const top = Math.max(...scores);
    if (top >= 0) {
      const tied = scores.flatMap((v, i) => (top - v < 1e-9 ? [i] : []));
      setTargetHeading(sliceCenter(tied[Math.floor(tied.length / 2)]));
    }
    setScanning(false);
  }, []);
  const reset = useCallback(() => {
    best.current = Array(SLICE_COUNT).fill(-1);
    covRef.current = createCoverage();
    setCoverage(covRef.current);
    setTargetHeading(null);
    setScanning(false);
  }, []);
  // Clear on mode (profile) or camera change.
  const key = `${profile}|${camera}|${resetKey ?? ""}`;
  const lastKey = useRef(key);
  useEffect(() => {
    if (lastKey.current === key) return;
    lastKey.current = key;
    reset();
  }, [key, reset]);
  const start = useCallback(() => {
    reset();
    setScanning(true);
  }, [reset]);
  const stop = useCallback(() => {
    if (canStop(covRef.current)) finish();
  }, [finish]);
  useEffect(() => {
    if (!scanning || !video) return;
    const id = setInterval(() => {
      const h = headingRef.current;
      if (h === null || !Number.isFinite(h) || video.videoWidth === 0 || video.videoHeight === 0)
        return;
      const aspect = window.innerWidth / window.innerHeight;
      const c = coverCrop(video.videoWidth, video.videoHeight, aspect);
      const w = SAMPLE_W;
      const hh = Math.max(1, Math.round(SAMPLE_W / aspect));
      const img = grab(video, c, w, hh, canvasRef, gpuCanvasRef);
      if (!img) return; // blank frame: do not score or mark coverage
      const t = TUNING[profile];
      const regions = buildRegions(w, hh, {
        outerStripFraction: t.outerStripFraction,
        centerFraction: "centerFraction" in t ? t.centerFraction : undefined,
      });
      const m = computeMetrics(
        { width: w, height: hh, data: img.data },
        regions,
        "blownThreshold" in t ? t.blownThreshold : undefined,
      );
      const score = scoreSlice(m, profile);
      const i = sliceIndex(h);
      if (score > best.current[i]) best.current[i] = score;
      const next = markSlice(covRef.current, i);
      if (next !== covRef.current) {
        covRef.current = next;
        setCoverage(next);
        if (isComplete(next)) finish();
      }
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, [scanning, video, profile, finish]);
  return { scanning, coverage, targetHeading, start, stop, reset };
}
