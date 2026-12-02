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
interface Options {
  video: HTMLVideoElement | null;
  /** Camera-corrected heading in degrees, or null if unavailable. */
  heading: number | null;
  profile: ScoreProfile;
  camera: "front" | "back";
}
export function useScan({ video, heading, profile, camera }: Options) {
  const [scanning, setScanning] = useState(false);
  const [coverage, setCoverage] = useState(createCoverage);
  const [targetHeading, setTargetHeading] = useState<number | null>(null);
  const best = useRef<number[]>(Array(SLICE_COUNT).fill(-1));
  const covRef = useRef(coverage);
  const headingRef = useRef(heading);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    headingRef.current = heading;
  }, [heading]);
  const finish = useCallback(() => {
    let bi = -1;
    for (let i = 0; i < SLICE_COUNT; i++) {
      if (best.current[i] >= 0 && (bi < 0 || best.current[i] > best.current[bi]))
        bi = i;
    }
    if (bi >= 0) setTargetHeading(sliceCenter(bi));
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
  const key = `${profile}|${camera}`;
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
      if (h === null || video.videoWidth === 0 || video.videoHeight === 0)
        return;
      const aspect = window.innerWidth / window.innerHeight;
      const c = coverCrop(video.videoWidth, video.videoHeight, aspect);
      const w = SAMPLE_W;
      const hh = Math.max(1, Math.round(SAMPLE_W / aspect));
      let canvas = canvasRef.current;
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvasRef.current = canvas;
      }
      canvas.width = w;
      canvas.height = hh;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(video, c.sx, c.sy, c.sw, c.sh, 0, 0, w, hh);
      const img = ctx.getImageData(0, 0, w, hh);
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
