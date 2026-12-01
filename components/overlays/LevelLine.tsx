interface Props {
  /** Roll in degrees. The line counter-rotates to stay on the horizon. */
  roll: number;
}

export default function LevelLine({ roll }: Props) {
  const level = Math.abs(roll) <= 1.5;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-0 right-0 top-1/2"
      style={{ transform: `rotate(${-roll}deg)` }}
    >
      <div
        className="mx-auto w-4/5"
        style={{
          borderTop: level
            ? "2px solid rgba(255,255,255,0.95)"
            : "2px dashed rgba(255,255,255,0.6)",
        }}
      />
    </div>
  );
}
