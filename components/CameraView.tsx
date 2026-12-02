"use client";

import { useEffect } from "react";
import { coverCrop } from "@/lib/crop";
import { useCamera } from "@/hooks/useCamera";
import StatusMessage, { CAMERA_DENIED_COPY } from "./StatusMessage";

interface Props {
  active: boolean;
  onFacingChange?: (facing: "user" | "environment") => void;
  onVideoChange?: (video: HTMLVideoElement | null) => void;
}

export default function CameraView({ active, onFacingChange, onVideoChange }: Props) {
  const { videoRef, facing, status, resolution, flip, retry } =
    useCamera(active);
  useEffect(() => {
    onFacingChange?.(facing);
  }, [facing, onFacingChange]);
  useEffect(() => {
    onVideoChange?.(videoRef.current);
    return () => onVideoChange?.(null);
  }, [videoRef, onVideoChange]);
  const mirrored = facing === "user";

  let crop = "";
  if (resolution && typeof window !== "undefined") {
    const c = coverCrop(
      resolution.width,
      resolution.height,
      window.innerWidth / window.innerHeight,
    );
    crop = ` crop ${Math.round(c.sw)}x${Math.round(c.sh)}`;
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="absolute inset-0 h-full w-full object-cover"
        style={{ transform: mirrored ? "scaleX(-1)" : undefined }}
      />
      {status === "denied" ? (
        <StatusMessage
          message={CAMERA_DENIED_COPY}
          actionLabel="Try again"
          onAction={retry}
        />
      ) : null}
      {status === "error" ? (
        <StatusMessage
          message="The camera could not start. Check that no other app is using it."
          actionLabel="Try again"
          onAction={retry}
        />
      ) : null}
      {status === "ready" && resolution ? (
        <div className="absolute left-3 top-3 rounded bg-black/50 px-2 py-1 font-mono text-xs text-white">
          {resolution.width}x{resolution.height}
          {crop}
        </div>
      ) : null}
      <button
        type="button"
        onClick={flip}
        className="absolute bottom-6 right-4 rounded-full bg-white/90 px-4 py-2 text-sm text-zinc-900"
      >
        Flip camera
      </button>
    </div>
  );
}
