import type { CSSProperties } from 'react';
import type { Season, Period } from './dates';
import type { Appearance, Palette, Portrait } from './schema';

export const originalLook: Appearance = { art: 'classic', mode: 'season', variation: 0 };
export const portraitLook: Appearance = { art: 'storybook', mode: 'sample', variation: 0 };
export const picture = (p: Portrait) => (p.transparent && p.cutout) || p.image;
export const themes = {
  apricot: ['#ffdaa0', '#f1b28b', '#c9cb93', '#cc6651'],
  mint: ['#a9ddd7', '#8dbac3', '#bad58c', '#287567'],
  rose: ['#f5becb', '#da9dac', '#d5c696', '#ba516b'],
  iris: ['#baccf7', '#a699d7', '#a4c5bc', '#675493'],
} satisfies Record<string, Palette>;
const seasons: Record<Season, Palette> = {
  spring: ['#dda4bb', '#be8ea7', '#94aa6c', '#ae3151'],
  summer: ['#7dbfc6', '#7faab0', '#79a96b', '#db662d'],
  autumn: ['#d78b85', '#b87470', '#ca9348', '#a23827'],
  winter: ['#c58cb6', '#a78eb4', '#b3c5d8', '#be3b71'],
};
const rgb = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const hex = (v: number[]) =>
  '#' +
  v
    .map((c) =>
      Math.round(Math.max(0, Math.min(c, 255)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const mix = (a: string, b: string, k: number) => {
  const right = rgb(b);
  return hex(rgb(a).map((v, i) => v + (right[i] - v) * k));
};
const light = (a: string) => {
  const [r, g, b] = rgb(a);
  return (r * 0.299 + g * 0.587 + b * 0.114) / 255;
};
const chroma = (a: string) => Math.max(...rgb(a)) - Math.min(...rgb(a));
const tone = (s: string, l: number) => {
  const y = light(s);
  return mix(s, y > l ? '#000000' : '#ffffff', y > l ? (y - l) / y : (l - y) / (1 - y));
};
const hue = (color: string) => {
  const [r, g, b] = rgb(color),
    d = chroma(color);
  if (!d) return 0;
  const c = Math.max(r, g, b);
  return ((c === r ? (g - b) / d : c === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360;
};
const arc = (from: string, to: string) => Math.abs(((hue(from) - hue(to) + 540) % 360) - 180);

// Assign the dominant hue to the sky. A different hue echoes the smaller
// details of the character across the mountains and the trail.
export function fromImage(colors: string[], variation = 0): Palette {
  const vivid = colors.filter((c) => chroma(c) > 24);
  const a = vivid[0] || colors[0] || themes.apricot[0];
  const warm = hue(a) < 66 || hue(a) > 330;
  const b = vivid.find((c) => arc(a, c) > 24) || mix(vivid[1] || a, warm ? '#f99189' : '#af9ece', 0.56);
  const green = vivid.find((c) => hue(c) > 70 && hue(c) < 165) || (warm ? '#bfd19a' : '#a5cfb0');
  const anchor = mix(tone(a, 0.79), warm ? '#ffc377' : '#a2d5ed', 0.22);
  const side = mix(tone(b, 0.75), warm ? '#f49a74' : '#aa9deb', 0.27);
  if (variation === 1)
    return [mix(side, '#ffebe8', 0.26), anchor, mix(green, side, 0.32), mix(anchor, '#9b473d', 0.69)];
  if (variation === 2)
    return [
      mix(anchor, '#8adbd9', 0.68),
      mix(side, '#9c98cc', 0.47),
      mix(green, anchor, 0.34),
      mix(side, '#81588a', 0.7),
    ];
  return [
    mix(anchor, '#fff0cd', 0.35),
    mix(anchor, side, 0.77),
    mix(tone(green, 0.74), anchor, 0.23),
    mix(side, warm ? '#c24d38' : '#544481', 0.65),
  ];
}
export function paletteFor(look: Appearance, season: Season, portrait?: Portrait): Palette {
  const mode = look.mode;
  if (mode === 'manual') return look.manual || themes.apricot;
  if (mode === 'sample') return portrait ? fromImage(portrait.colors, look.variation) : seasons[season];
  if (mode === 'season') return seasons[season];
  return themes[mode];
}
export function paint(
  look: Appearance,
  season: Season,
  period: Period,
  portrait?: Portrait,
): CSSProperties {
  const book = look.art === 'storybook',
    night = period === 'night';
  const bookProps = book
    ? {
        '--story-ink': night ? '#3b3048' : '#51332a',
        '--butter': '#ffcd67',
        '--blush': '#ffb5b5',
        '--p-sky': 'var(--sky-top)',
        '--p-grass': 'var(--field-b)',
      }
    : {};
  if (look.mode === 'season' || (look.mode === 'sample' && !portrait)) return bookProps as CSSProperties;
  const [sky, peak, lawn, accent] = paletteFor(look, season, portrait);
  const custom = look.mode === 'manual';
  const cream = '#fff6dc',
    ink = mix(tone(accent, 0.22), '#432c2d', 0.46);
  const pale = (c: string, k: number) => mix(c, cream, k);
  const shade = (c: string, k: number) => mix(c, ink, k);
  const seasonTint = { spring: '#ffe3eb', summer: '#c6f6ea', autumn: '#ffb359', winter: '#ffeaf2' }[season];
  const snow = season === 'winter';
  const skyA = custom ? sky : mix(sky, seasonTint, 0.16);
  // Keep the text legible for very dark user-selected skies, even at noon.
  const softSky = light(skyA) < 0.63 ? tone(skyA, 0.63) : skyA;
  const skyTop = night
    ? mix('#101630', shade(skyA, 0.32), 0.22)
    : period === 'morning'
      ? mix(softSky, '#ffeac3', 0.42)
      : period === 'day'
        ? mix(softSky, '#acdef8', 0.38)
        : softSky;
  const skyBottom = night
    ? mix('#30294b', peak, 0.29)
    : period === 'day'
      ? mix(skyTop, '#f6fbff', 0.51)
      : mix(skyTop, cream, 0.59);
  const horizon = night ? mix('#47446a', peak, 0.35) : mix(cream, sky, 0.12);
  const field = custom ? lawn : mix(lawn, seasonTint, snow ? 0.88 : season === 'autumn' ? 0.37 : 0.11);
  const rock = custom ? peak : mix(peak, seasonTint, 0.1);
  const mark = night ? tone(accent, 0.73) : light(accent) > 0.57 ? tone(accent, 0.49) : accent;
  const primary = tone(shade(accent, 0.45), 0.271);
  const lightPeak = pale(rock, 0.32),
    mid = rock,
    dark = shade(rock, 0.21),
    deep = shade(rock, 0.41);
  const ground = snow && !custom ? mix(field, '#ebbbc4', 0.35) : shade(field, 0.09),
    grass = shade(field, 0.19),
    tree = shade(field, 0.65);
  const skyTint = night ? '#cac6fa' : pale(sky, 0.7);
  const vars = {
    ...bookProps,
    '--sky-a': softSky,
    '--sky-b': pale(softSky, 0.44),
    '--sky-c': horizon,
    '--sky-top': skyTop,
    '--sky-bottom': skyBottom,
    '--glow': skyTint,
    '--sun': '#ffcf6a',
    '--snow': mix(rock, '#fffdf3', 0.92),
    '--snow-side': pale(rock, 0.64),
    '--ridge-light': pale(rock, 0.52),
    '--ridge-dark': mix(rock, field, 0.15),
    '--peak-light': lightPeak,
    '--peak-mid': mid,
    '--peak-dark': dark,
    '--peak-deep': deep,
    '--veil': pale(rock, 0.49),
    '--hill-light': mix(rock, field, 0.65),
    '--hill-dark': shade(field, 0.24),
    '--far-ground': pale(field, 0.21),
    '--far-end': field,
    '--field-a': field,
    '--field-b': ground,
    '--field-c': grass,
    '--path': pale(field, 0.3),
    '--tree': tree,
    '--tree-light': shade(snow ? mix(lawn, peak, 0.24) : field, 0.42),
    '--leaf': shade(field, 0.18),
    '--berry': pale(peak, 0.19),
    '--bloom': pale(accent, 0.54),
    '--botany': pale(field, 0.25),
    '--base': pale(field, 0.42),
    '--mist': pale(peak, 0.65),
    '--marker': mark,
    '--primary': primary,
    '--primary-ink': '#fffdfa',
    '--em': tone(accent, 0.33),
    '--focus': tone(accent, 0.36),
    '--soft': mix(peak, '#fffef9', 0.84),
    '--field-ink': shade(field, 0.55),
    '--shirt': accent,
    '--star': '#fff3c4',
    '--butter': mix('#ffcd64', sky, 0.18),
    '--blush': mix('#ffaeaf', peak, 0.3),
    '--story-ink': night ? mix(ink, '#2a2442', 0.58) : ink,
    '--p-sky': skyTop,
    '--p-mid': skyBottom,
    '--p-haze': horizon,
    '--p-glow': skyTint,
    '--p-sun': '#ffda85',
    '--p-ridge': mid,
    '--p-shadow': deep,
    '--p-far': pale(rock, 0.45),
    '--p-slope': lightPeak,
    '--p-base': dark,
    '--p-facet': mix(mid, dark, 0.4),
    '--p-snow': pale(rock, 0.94),
    '--p-ice': pale(rock, 0.67),
    '--p-fog': pale(field, 0.55),
    '--p-field': pale(field, 0.2),
    '--p-lawn': field,
    '--p-grass': book ? ground : grass,
    '--p-trunk': ink,
    '--p-pine': tree,
    '--p-pine-light': shade(field, 0.41),
    '--p-trail': mark,
    '--p-flower': pale(accent, 0.44),
    '--p-accent': primary,
    '--p-controls': ink + 'b3',
    '--p-ink': night ? '#fffaf1' : ink,
  };
  return vars as CSSProperties;
}
