import type { FrameMetrics } from "./metrics";
export type ScoreProfile = "back" | "selfie" | "spooky";
export const TUNING = {
  back: {
    targetLuma: 0.5,
    contrastRef: 0.18,
    edgeRef: 0.12,
    blownThreshold: 0.96,
    outerStripFraction: 0.15,
    wExp: 0.35,
    wCon: 0.25,
    wTidy: 0.25,
    wBlown: 0.5,
  },
  selfie: {
    targetFaceLuma: 0.6,
    faceVsBgRef: 0.2,
    blownThreshold: 0.96,
    outerStripFraction: 0.15,
    wFace: 0.35,
    wEven: 0.25,
    wFaceVsBg: 0.25,
    wBlown: 0.5,
  },
  spooky: {
    targetBgLuma: 0.7,
    silhouetteRef: 0.3,
    centerFraction: 0.3,
    outerStripFraction: 0.2,
    wBack: 0.5,
    wSil: 0.5,
  },
} as const;
const EPS = 1e-6;
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const fin = (v: number) => (Number.isFinite(v) ? v : 0);
export function scoreSlice(m: FrameMetrics, profile: ScoreProfile): number {
  let s: number;
  if (profile === "back") {
    const t = TUNING.back;
    const exposure = clamp(1 - 2 * Math.abs(m.meanLuma - t.targetLuma), 0, 1);
    const contrastS = clamp(m.contrast / (t.contrastRef + EPS), 0, 1);
    const tidiness = clamp(1 - m.outerEdgeDetail / (t.edgeRef + EPS), 0, 1);
    s =
      t.wExp * exposure +
      t.wCon * contrastS +
      t.wTidy * tidiness -
      t.wBlown * m.blownFraction;
  } else if (profile === "selfie") {
    const t = TUNING.selfie;
    const faceBright = clamp(m.faceLuma / (t.targetFaceLuma + EPS), 0, 1);
    const evenness = clamp(
      1 - Math.abs(m.leftLuma - m.rightLuma) / (m.leftLuma + m.rightLuma + EPS),
      0,
      1,
    );
    const faceVsBg = clamp(
      (m.faceLuma - m.selfieBgLuma) / (t.faceVsBgRef + EPS),
      0,
      1,
    );
    s =
      t.wFace * faceBright +
      t.wEven * evenness +
      t.wFaceVsBg * faceVsBg -
      t.wBlown * m.faceBlownFraction;
  } else {
    const t = TUNING.spooky;
    const bgBright = clamp(m.bgLuma / (t.targetBgLuma + EPS), 0, 1);
    const sil = clamp((m.bgLuma - m.subjectLuma) / (t.silhouetteRef + EPS), 0, 1);
    s = t.wBack * bgBright + t.wSil * sil;
  }
  return clamp(fin(s), 0, 1);
}
