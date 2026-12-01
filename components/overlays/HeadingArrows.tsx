interface Props {
  /** Signed degrees to turn; positive means turn right. */
  delta: number;
  front: boolean;
}

export default function HeadingArrows({ delta, front }: Props) {
  const abs = Math.abs(delta);
  if (abs <= 5) return null;
  const right = front ? delta < 0 : delta > 0;
  const size = Math.round(24 + Math.min(abs, 90) * 0.4);
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-white drop-shadow ${
        right ? "right-3" : "left-3"
      }`}
      style={{ fontSize: size, lineHeight: 1 }}
    >
      {right ? "\u203A" : "\u2039"}
    </div>
  );
}
