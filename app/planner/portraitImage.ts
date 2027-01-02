import { t } from './locale';

type RGB = [number, number, number];
type Pixels = Pick<ImageData, 'data' | 'width' | 'height'>;
type Portrait = { original: string; cutout: string | null; colors: string[] };

// Only remove a flat colour that occurs along most of the outside edge.
// Starting from the border keeps enclosed whites (e.g. eyes) intact.
function removeBackdrop({ data, width: w, height: h }: Pixels) {
  const edge: number[] = [];
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) edge.push(y * w, y * w + w - 1);
  if (edge.some((p) => data[p * 4 + 3] < 230)) return null;
  const median = (k: number) => edge.map((p) => data[p * 4 + k]).sort((a, b) => a - b)[edge.length >> 1];
  const bg = [median(0), median(1), median(2)];
  const delta = (p: number) =>
    Math.max(
      Math.abs(data[p * 4] - bg[0]),
      Math.abs(data[p * 4 + 1] - bg[1]),
      Math.abs(data[p * 4 + 2] - bg[2]),
    );
  if (edge.filter((p) => delta(p) <= 12).length < edge.length * 0.75) return null;

  const count = w * h;
  const mark = new Uint8Array(count);
  const queue = new Uint32Array(count);
  const outline: number[] = [];
  let end = 0;
  function visit(p: number) {
    if (mark[p]) return;
    mark[p] = 1;
    if (delta(p) <= 19) queue[end++] = p;
    else outline.push(p);
  }
  edge.forEach(visit);
  for (let i = 0; i < end; i++) {
    const p = queue[i];
    if (p % w) visit(p - 1);
    if (p % w !== w - 1) visit(p + 1);
    if (p >= w) visit(p - w);
    if (p < count - w) visit(p + w);
  }
  if (end < count * 0.015 || end > count * 0.998) return null;

  const out = data.slice();
  for (let i = 0; i < end; i++) out[queue[i] * 4 + 3] = 0;
  // Unmix antialiased edge pixels before shrinking. A white fringe would
  // otherwise remain against the night sky. Only accept close colour matches.
  for (const p of outline) {
    const x = p % w;
    if (!x || x === w - 1 || p < w || p >= count - w) continue;
    let q = p;
    for (let y = p - w; y <= p + w; y += w)
      for (let i = y - 1; i <= y + 1; i++) if (delta(i) > delta(q)) q = i;
    const alpha = delta(p) / delta(q);
    if (alpha >= 0.94 || delta(q) < 50) continue;
    if (bg.some((v, k) => Math.abs(v + alpha * (data[q * 4 + k] - v) - data[p * 4 + k]) > 10)) continue;
    for (let k = 0; k < 3; k++) out[p * 4 + k] = data[q * 4 + k];
    out[p * 4 + 3] *= alpha;
  }
  return out;
}

function palette(pixels: Uint8ClampedArray) {
  type Bucket = { rgb: RGB; n: number };
  const bins = new Map<number, Bucket>();
  const distance = (a: RGB, b: RGB) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // Quantise for counting only. Return averages of the original samples.
  const stride = 4 * Math.max(1, Math.floor(pixels.length / 400000));
  for (let i = 0; i < pixels.length; i += stride) {
    if (pixels[i + 3] < 190) continue;
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2];
    if (Math.max(r, g, b) < 48 || Math.min(r, g, b) > 238) continue;
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const v = bins.get(key);
    if (!v) bins.set(key, { rgb: [r, g, b], n: 1 });
    else {
      v.n++;
      for (let c = 0; c < 3; c++) v.rgb[c] += (pixels[i + c] - v.rgb[c]) / v.n;
    }
  }
  const groups: Bucket[] = [];
  for (const bin of [...bins.values()].sort((a, b) => b.n - a.n).slice(0, 256)) {
    const match = groups.find((g) => distance(g.rgb, bin.rgb) < 34);
    if (!match) groups.push(bin);
    else {
      match.n += bin.n;
      for (let c = 0; c < 3; c++) match.rgb[c] += ((bin.rgb[c] - match.rgb[c]) * bin.n) / match.n;
    }
  }
  // Favour substantial patches of chromatic colour over outlines and shading.
  const score = ({ n, rgb }: Bucket) => Math.sqrt(n) * (18 + Math.max(...rgb) - Math.min(...rgb));
  const colors: RGB[] = [];
  for (const { rgb } of groups.sort((a, b) => score(b) - score(a))) {
    if (colors.every((other) => distance(other, rgb) >= 36)) colors.push(rgb);
    if (colors.length === 5) break;
  }
  // For a monochrome sticker, complete the palette with tints and shades.
  const base = colors[0] || [101, 109, 126];
  for (const tone of [226, 64, 171, 112, 24, 255]) {
    if (colors.length >= 4) break;
    const swatch = base.map((v) => Math.round(v * 0.21 + tone * 0.79)) as RGB;
    if (colors.every((other) => distance(other, swatch) >= 32)) colors.push(swatch);
  }
  return colors.map((rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''));
}

export function analyzePortrait(image: Pixels) {
  const cutout = removeBackdrop(image);
  return { cutout, colors: palette(cutout || image.data) };
}

function encode(canvas: HTMLCanvasElement, pixels: Uint8ClampedArray) {
  const { width, height } = canvas;
  let left = width,
    top = height,
    right = -1,
    bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!pixels[(y * width + x) * 4 + 3]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < left)
    throw new Error(
      t('这张图片完全透明，请换一张。', 'This image is completely transparent. Try another.'),
    );
  const w = right - left + 1,
    h = bottom - top + 1;
  const target = document.createElement('canvas');
  for (let size = 384; size >= 96; size = Math.floor(size * 0.82)) {
    const scale = Math.min(1, size / Math.max(w, h));
    target.width = Math.max(1, Math.round(w * scale));
    target.height = Math.max(1, Math.round(h * scale));
    const ctx = target.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, left, top, w, h, 0, 0, target.width, target.height);
    const url = target.toDataURL('image/png');
    if (url.startsWith('data:image/png;base64,') && url.length <= 200000) return url;
  }
  throw new Error(t('图片处理失败，请换一张。', 'Could not process this image. Try another.'));
}

export async function preparePortrait(file: File): Promise<Portrait> {
  const unsupported = t('请选择有效的 PNG、JPG 或 WebP 图片。', 'Choose a valid PNG, JPEG or WebP image.');
  if (file.size > 20_000_000)
    throw new Error(t('请选择 20 MB 以内的图片。', 'Choose an image up to 20 MB.'));
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const header = String.fromCharCode(...bytes);
  if (
    !(
      header.startsWith('\x89PNG\r\n\x1a\n') ||
      header.startsWith('\xff\xd8\xff') ||
      (header.startsWith('RIFF') && header.slice(8) === 'WEBP')
    )
  )
    throw new Error(unsupported);

  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode().catch(() => {
      throw new Error(unsupported);
    });
    const w = image.naturalWidth,
      h = image.naturalHeight;
    if (!w || !h) throw new Error(unsupported);
    if (w * h > 64_000_000)
      throw new Error(t('图片分辨率太高，请先缩小尺寸。', 'Reduce the image resolution and try again.'));
    const scale = Math.min(1, 1024 / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const { cutout, colors } = analyzePortrait(imageData);
    const original = encode(canvas, imageData.data);
    if (!cutout) return { original, cutout: null, colors };
    imageData.data.set(cutout);
    ctx.putImageData(imageData, 0, 0);
    return { original, cutout: encode(canvas, cutout), colors };
  } finally {
    URL.revokeObjectURL(url);
  }
}
