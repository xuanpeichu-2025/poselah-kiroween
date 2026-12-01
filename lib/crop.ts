export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Largest centered rectangle of the source with the target aspect (w / h).
 * Matches CSS object-fit: cover.
 */
export function coverCrop(
  srcW: number,
  srcH: number,
  aspect: number,
): CropRect {
  if (!(srcW > 0) || !(srcH > 0) || !(aspect > 0)) {
    return { sx: 0, sy: 0, sw: Math.max(0, srcW), sh: Math.max(0, srcH) };
  }
  const srcAspect = srcW / srcH;
  if (srcAspect > aspect) {
    const sw = srcH * aspect;
    return { sx: (srcW - sw) / 2, sy: 0, sw, sh: srcH };
  }
  const sh = srcW / aspect;
  return { sx: 0, sy: (srcH - sh) / 2, sw: srcW, sh };
}
