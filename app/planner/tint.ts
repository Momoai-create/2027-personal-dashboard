import type { Season } from './dates';
import type { Portrait } from './schema';

export type Tint = NonNullable<Portrait['tint']>;
export const seasonalDyes: Record<Season, string> = {
  spring: '#f799b3',
  summer: '#6bd4b9',
  autumn: '#ef864b',
  winter: '#a1b6ed',
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

// Work on a disposable display buffer. A soft threshold preserves highlights
// and the tonal variations in a chosen fabric; alpha is never modified.
export function tintPixels(pixels: Uint8ClampedArray, tint: Tint, season: Season) {
  const from = rgb(tint.source),
    to = rgb(tint.seasonal ? seasonalDyes[season] : tint.target);
  const radius = tint.range;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] === 0) continue;
    const r = pixels[i] - from[0],
      g = pixels[i + 1] - from[1],
      b = pixels[i + 2] - from[2];
    const dist = Math.sqrt((r * r + g * g + b * b) / 3);
    if (dist >= radius) continue;
    const factor = Math.min(1, 2 * (1 - dist / radius));
    const mix = factor * factor * (3 - 2 * factor);
    for (let c = 0; c < 3; c++) pixels[i + c] += mix * (to[c] - from[c]);
  }
}
