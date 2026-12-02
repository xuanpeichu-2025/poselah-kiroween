import type { ModeId } from "./modes";

export interface VignetteParams {
  /** Fractions of the half-diagonal. */
  innerRadius: number;
  outerRadius: number;
  strength: number;
}

export function vignetteParams(mode: ModeId): VignetteParams | null {
  return mode === "spooky"
    ? { innerRadius: 0.35, outerRadius: 0.9, strength: 0.55 }
    : null;
}
