import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const bundle = await build({
  entryPoints: [fileURLToPath(new URL('../app/planner/tint.ts', import.meta.url))],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const { tintPixels } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
);

const base = { source: '#5080c0', target: '#cc8041', range: 38, seasonal: false };
test('custom tint keeps transparency, shading and unrelated colors intact', () => {
  const data = new Uint8ClampedArray([80, 128, 192, 255, 75, 123, 187, 100, 80, 128, 192, 0, 0, 0, 0, 255]);
  tintPixels(data, base, 'winter');
  assert.deepEqual([...data], [204, 128, 65, 255, 199, 123, 60, 100, 80, 128, 192, 0, 0, 0, 0, 255]);
});
test('seasonal tints differ and changing the tolerance controls selection', () => {
  const colors = new Set();
  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    const rgba = new Uint8ClampedArray([80, 128, 192, 255]);
    tintPixels(rgba, { ...base, seasonal: true }, season);
    colors.add(rgba.join());
  }
  assert.equal(colors.size, 4);
  const data = new Uint8ClampedArray([60, 108, 172, 255]);
  tintPixels(data, { ...base, range: 10 }, 'spring');
  assert.deepEqual([...data], [60, 108, 172, 255]);
  tintPixels(data, { ...base, range: 80 }, 'spring');
  assert.deepEqual([...data], [184, 108, 45, 255]);
});
