import { OUTLINES, SAFE_BOTTOM, type OutlineId } from "@/lib/outline";

interface Props {
  outline: OutlineId;
  tip: string;
  spooky?: boolean;
}

export default function ModeOutline({ outline, tip, spooky }: Props) {
  const o = OUTLINES[outline];
  const stroke = spooky ? "rgba(214,222,235,0.75)" : "rgba(255,255,255,0.9)";
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center"
      style={{ bottom: `${SAFE_BOTTOM * 100}%` }}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
        className="min-h-0 w-full flex-1"
        style={spooky ? { filter: "drop-shadow(0 0 3px rgba(190,205,230,0.8))" } : undefined}
      >
        <g fill="none" stroke={stroke} strokeWidth={0.7} strokeDasharray="2 1.6" strokeLinejoin="round">
          {o.head.r > 0 ? <circle cx={o.head.cx} cy={o.head.cy} r={o.head.r} /> : null}
          <path d={o.body} />
          {o.oval ? <ellipse cx={o.oval.cx} cy={o.oval.cy} rx={o.oval.rx} ry={o.oval.ry} /> : null}
        </g>
      </svg>
      <div
        className={`mb-1 rounded px-3 py-1 text-xs ${
          spooky ? "bg-zinc-950/80 text-zinc-200" : "bg-white/80 text-zinc-800"
        }`}
      >
        {tip}
      </div>
    </div>
  );
}
