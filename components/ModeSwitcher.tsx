import { MODES, MODE_ORDER, type ModeId } from "@/lib/modes";

interface Props {
  mode: ModeId;
  onSelect: (m: ModeId) => void;
}

export default function ModeSwitcher({ mode, onSelect }: Props) {
  const spooky = mode === "spooky";
  return (
    <div
      className={`pointer-events-auto flex gap-1 rounded-full p-1 ${
        spooky ? "bg-zinc-950/90" : "bg-white/80"
      }`}
    >
      {MODE_ORDER.map((id) => {
        const on = id === mode;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            aria-pressed={on}
            className={`rounded-full px-3 py-1 text-xs ${
              on
                ? spooky
                  ? "bg-zinc-200 text-zinc-900"
                  : "bg-zinc-900 text-white"
                : spooky
                  ? "text-zinc-300"
                  : "text-zinc-700"
            }`}
          >
            {MODES[id].label}
          </button>
        );
      })}
    </div>
  );
}
