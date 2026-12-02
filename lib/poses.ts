import type { ModeId } from "./modes";
import { MODES } from "./modes";
import type { OutlineId } from "./outline";

export interface Pose {
  id: string;
  label: string;
  outline: OutlineId;
  tip: string;
}

export const MAX_POSES_PER_MODE = 6;

export const POSES: Record<ModeId, Pose[]> = {
  fullBody: [
    { id: "full_stand", label: "Standing", outline: "fullBody", tip: MODES.fullBody.tip },
    { id: "full_hip", label: "Hand on hip", outline: "fullBodyHip", tip: "Rest one hand on your hip, weight on one leg." },
  ],
  halfBody: [
    { id: "half_front", label: "Facing front", outline: "halfBody", tip: MODES.halfBody.tip },
    { id: "half_lean", label: "Slight lean", outline: "halfBodyLean", tip: "Lean a little to one side, shoulders relaxed." },
  ],
  selfie: [
    { id: "selfie_center", label: "Centered", outline: "selfie", tip: MODES.selfie.tip },
    { id: "selfie_tilt", label: "Head tilt", outline: "selfieTilt", tip: "Tilt your head slightly toward the light." },
  ],
  spooky: [
    { id: "spooky_stand", label: "Still figure", outline: "spooky", tip: MODES.spooky.tip },
    { id: "spooky_low", label: "Looming", outline: "spookyLow", tip: "Stand close to the lens and look down." },
  ],
};

export function defaultPoseId(mode: ModeId): string {
  return POSES[mode][0].id;
}

export function getPose(mode: ModeId, id: string): Pose | undefined {
  return POSES[mode].find((p) => p.id === id);
}

export function isValidPoseId(mode: ModeId, id: unknown): id is string {
  return (
    typeof id === "string" &&
    Object.prototype.hasOwnProperty.call(POSES, mode) &&
    POSES[mode].some((p) => p.id === id)
  );
}
