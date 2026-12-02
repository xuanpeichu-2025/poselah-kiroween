import type { Coverage } from "@/lib/slices";
import { SLICE_COUNT, SLICE_DEG } from "@/lib/slices";
interface Props {
  coverage: Coverage;
}
const R = 44;
const C = 50;
function arc(i: number): string {
  const a0 = ((i * SLICE_DEG - 90 + 1.5) * Math.PI) / 180;
  const a1 = (((i + 1) * SLICE_DEG - 90 - 1.5) * Math.PI) / 180;
  const p = (a: number) =>
    `${(C + R * Math.cos(a)).toFixed(2)} ${(C + R * Math.sin(a)).toFixed(2)}`;
  return `M ${p(a0)} A ${R} ${R} 0 0 1 ${p(a1)}`;
}
export default function ScanRing({ coverage }: Props) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2"
    >
      {Array.from({ length: SLICE_COUNT }, (_, i) => (
        <path
          key={i}
          d={arc(i)}
          fill="none"
          strokeWidth={3}
          strokeLinecap="round"
          stroke={coverage[i] ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.25)"}
        />
      ))}
    </svg>
  );
}
