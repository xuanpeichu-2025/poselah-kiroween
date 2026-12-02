"use client";
import { useCallback } from "react";
import { coverCrop } from "@/lib/crop";
import type { ModeId } from "@/lib/modes";
import { vignetteParams } from "@/lib/vignette";

/**
 * Renders one photo from the raw video frame (no DOM overlays): cover crop to
 * the viewport aspect, mirrored for the front camera, Spooky vignette baked in.
 * Resolves to a blob URL, or null on failure.
 */
export function useCapture(
  video: HTMLVideoElement | null,
  front: boolean,
  mode: ModeId,
) {
  return useCallback(async (): Promise<string | null> => {
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return null;
    const c = coverCrop(
      video.videoWidth,
      video.videoHeight,
      window.innerWidth / window.innerHeight,
    );
    const w = Math.round(c.sw);
    const h = Math.round(c.sh);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    if (front) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, c.sx, c.sy, c.sw, c.sh, 0, 0, w, h);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const v = vignetteParams(mode);
    if (v) {
      const half = Math.hypot(w, h) / 2;
      const g = ctx.createRadialGradient(
        w / 2, h / 2, v.innerRadius * half,
        w / 2, h / 2, v.outerRadius * half,
      );
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, `rgba(0,0,0,${v.strength})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob(res, "image/jpeg", 0.92),
    );
    return blob ? URL.createObjectURL(blob) : null;
  }, [video, front, mode]);
}
