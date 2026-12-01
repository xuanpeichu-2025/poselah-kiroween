interface Props {
  /** Signed degrees to tilt; positive means tilt the camera up. */
  delta: number;
}

export default function TiltArrows({ delta }: Props) {
  const abs = Math.abs(delta);
  if (abs <= 5) return null;
  const up = delta > 0;
  const size = Math.round(24 + Math.min(abs, 45) * 0.8);
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 text-white drop-shadow ${
        up ? "top-16" : "bottom-24"
      }`}
      style={{ fontSize: size, lineHeight: 1 }}
    >
      {up ? "\u2303" : "\u2304"}
    </div>
  );
}
