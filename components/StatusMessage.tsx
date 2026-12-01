export const CAMERA_DENIED_COPY =
  "PoseLah needs your camera to coach the shot. Allow camera access in your browser settings and come back.";

interface Props {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function StatusMessage({ message, actionLabel, onAction }: Props) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white px-8 text-center">
      <p className="max-w-xs text-sm leading-6 text-zinc-700">{message}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="rounded-full border border-zinc-300 px-5 py-2 text-sm text-zinc-900"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export const MOTION_DENIED_COPY =
  "PoseLah uses motion sensors for the arrows and level line. Allow motion access when prompted and try again.";

export const MOTION_UNAVAILABLE_COPY =
  "This device has no motion sensors, so the arrows and level line are off. You can still frame and take photos.";

export const MOTION_PROMPT_COPY =
  "PoseLah uses motion sensors for the arrows and level line.";

/** Compact banner that leaves the camera visible. */
export function StatusBanner({ message, actionLabel, onAction }: Props) {
  return (
    <div className="absolute inset-x-4 top-14 flex flex-col items-center gap-2 rounded-lg bg-white/95 px-4 py-3 text-center">
      <p className="text-sm leading-5 text-zinc-700">{message}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm text-zinc-900"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
