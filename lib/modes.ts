import type { OutlineId } from "./outline";
import type { ScoreProfile } from "./scoring";

export type ModeId = "fullBody" | "halfBody" | "selfie" | "spooky";
export type Camera = "front" | "back";

export interface Mode {
  id: ModeId;
  label: string;
  camera: Camera;
  /** Pitch in degrees; positive means the camera looks up. Untested guess. */
  targetTiltDeg: number;
  outline: OutlineId;
  tip: string;
  profile: ScoreProfile;
}

export const MODES: Record<ModeId, Mode> = {
  fullBody: {
    id: "fullBody",
    label: "Full body",
    camera: "back",
    targetTiltDeg: 8,
    outline: "fullBody",
    tip: "Stand inside the outline, feet at the bottom.",
    profile: "back",
  },
  halfBody: {
    id: "halfBody",
    label: "Half body",
    camera: "back",
    targetTiltDeg: -6,
    outline: "halfBody",
    tip: "Line up your waist with the guide.",
    profile: "back",
  },
  selfie: {
    id: "selfie",
    label: "Selfie",
    camera: "front",
    targetTiltDeg: -12,
    outline: "selfie",
    tip: "Center your face in the oval.",
    profile: "selfie",
  },
  spooky: {
    id: "spooky",
    label: "Spooky",
    camera: "back",
    targetTiltDeg: 10,
    outline: "spooky",
    tip: "Stand against the bright sky and hold still.",
    profile: "spooky",
  },
};

export const MODE_ORDER: ModeId[] = ["fullBody", "halfBody", "selfie", "spooky"];
export const DEFAULT_BACK_MODE: ModeId = "fullBody";
