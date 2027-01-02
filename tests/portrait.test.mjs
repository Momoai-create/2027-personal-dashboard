import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const bundle = await build({
  entryPoints: [fileURLToPath(new URL('../app/planner/portraitImage.ts', import.meta.url))],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const { analyzePortrait, preparePortrait } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
);

function picture(width, height, background) {
  const data = new Uint8ClampedArray(width * height * 4);
  function draw(x, y, w, h, rgba) {
    for (let row = y; row < y + h; row++)
      for (let col = x; col < x + w; col++) data.set(rgba, (width * row + col) * 4);
  }
  draw(0, 0, width, height, background);
  return { data, width, height, draw };
}
const paper = [255, 255, 255, 255],
  ink = [0, 0, 0, 255];

test('remove only the outer paper, keep enclosed whites, isolated marks and distinct warm colour patches', () => {
  const image = picture(100, 100, paper);
  image.draw(10, 10, 80, 80, ink);
  image.draw(15, 15, 70, 30, [255, 225, 162, 255]);
  image.draw(15, 45, 70, 22, [255, 243, 204, 255]);
  image.draw(25, 53, 20, 10, [255, 202, 207, 255]);
  image.draw(15, 67, 70, 18, [255, 209, 106, 255]);
  image.draw(55, 55, 4, 4, paper);
  image.draw(3, 10, 3, 3, ink);
  image.draw(9, 15, 1, 3, [128, 128, 128, 255]);
  const { colors, cutout } = analyzePortrait(image);
  const at = (x, y) => [...cutout.slice((y * 100 + x) * 4, (y * 100 + x + 1) * 4)];
  assert.equal(at(1, 1)[3], 0);
  assert.deepEqual(at(4, 11), ink);
  assert.deepEqual(at(56, 56), paper);
  assert.deepEqual(at(9, 16), [0, 0, 0, 127]);
  assert.equal(image.data[3], 255);
  assert.deepEqual(new Set(colors), new Set(['#ffe1a2', '#fff3cc', '#ffcacf', '#ffd16a']));
});

test('leave existing transparency and non-uniform backgrounds alone', () => {
  const transparent = picture(30, 40, [0, 0, 0, 0]);
  transparent.draw(8, 8, 13, 13, ink);
  const busy = picture(30, 40, paper);
  busy.draw(0, 0, 15, 40, [60, 128, 247, 255]);
  for (const image of [transparent, busy, picture(20, 20, paper)]) {
    const { cutout, colors } = analyzePortrait(image);
    assert.equal(cutout, null);
    assert.ok(new Set(colors).size >= 4);
    assert.ok(colors.every((c) => /^#[\da-f]{6}$/.test(c)));
  }
});

test('reject unsupported files and oversized uploads before decoding', async () => {
  await assert.rejects(preparePortrait(new File(['<svg/>'], 'fake.png', { type: 'image/png' })), /PNG/);
  await assert.rejects(preparePortrait({ size: 20000001 }), /20 MB/);
});
