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
