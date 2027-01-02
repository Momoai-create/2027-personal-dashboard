import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const bundle = await build({
  entryPoints: [fileURLToPath(new URL('../app/planner/usage.ts', import.meta.url))],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const { readUsage } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
);
const when = '2027-01-01T08:00:00.487+08:00';
const stamp = Date.UTC(2027, 0, 1) / 1000;
const parse = (value) => readUsage(JSON.stringify(value));
const row = { kind: 'session', usedPercent: 42, remainingPercent: 58, resetsAt: '2027-01-01T05:00:00Z' };
const source = { provider: 'claude', status: 'ok', updatedAt: when, windows: [row] };
const helper = (windows) => ({
  format: 'dashboard-usage-v1',
  providers: { codex: { updatedAt: stamp, windows } },
});

test('local helper keeps only supported providers and quota metrics, including zero', () => {
  const payload = helper([{ minutes: 300, usedPercent: 0, resetsAt: stamp + 60, secret: 'private' }]);
  payload.providers.claude = {
    updatedAt: stamp + 1,
    account: 'private',
    windows: [{ minutes: 10080, usedPercent: 100 }],
  };
  payload.providers.other = payload.providers.codex;
  assert.deepEqual(parse(payload), [
    {
      provider: 'codex',
      updatedAt: stamp,
      windows: [{ minutes: 300, usedPercent: 0, resetsAt: stamp + 60 }],
    },
    { provider: 'claude', updatedAt: stamp + 1, windows: [{ minutes: 10080, usedPercent: 100 }] },
  ]);
});

test('Token Monitor supports full export and limits-only form, ISO dates and remaining percentages', () => {
  const limits = {
    updatedAt: when,
    providers: [
      { ...source, account: 'private' },
      {
        provider: 'codex',
        status: 'ok',
        windows: [
          { kind: 'weekly', remainingPercent: 72.1 },
          { kind: 'daily', usedPercent: 2 },
          { kind: 'billing', usedPercent: 5.5, resetsAt: null },
        ],
      },
    ],
  };
  const expected = [
    {
      provider: 'claude',
      updatedAt: stamp,
      windows: [{ kind: 'session', usedPercent: 42, resetsAt: stamp + 18000 }],
    },
    {
      provider: 'codex',
      updatedAt: stamp,
      windows: [
        { kind: 'weekly', usedPercent: 27.9 },
        { kind: 'daily', usedPercent: 2 },
        { kind: 'billing', usedPercent: 5.5 },
      ],
    },
  ];
  assert.deepEqual(parse({ limits, sessions: ['private'] }), expected);
  assert.deepEqual(parse(limits), expected);
});

test('ignore stale, failed, unsupported and malformed provider data without mixing accounts', () => {
  const latest = { ...source, updatedAt: '2027-01-01T00:01:00Z', windows: [{ ...row, usedPercent: 61 }] };
  const result = parse({
    providers: [
      source,
      latest,
      source,
      { ...source, updatedAt: stamp + 120, status: 'error' },
      { ...source, updatedAt: stamp + 121, windows: [null] },
      { ...source, provider: 'other' },
      { ...source, provider: 'codex', updatedAt: '2027-02-29T00:00:00Z' },
      { ...source, provider: 'codex', updatedAt: stamp * 1000 },
    ],
  });
  assert.deepEqual(result, [
    {
      provider: 'claude',
      updatedAt: stamp + 60,
      windows: [{ kind: 'session', usedPercent: 61, resetsAt: stamp + 18000 }],
    },
  ]);
});

test('unknown formats, malformed windows and empty inputs fail without exposing input contents', () => {
  const invalid = [
    null,
    {},
    [],
    { providers: [] },
    { format: 'other', providers: helper([{ minutes: 1, usedPercent: 2 }]).providers },
    helper([
      { minutes: 0, usedPercent: 12 },
      { minutes: 3, usedPercent: 101 },
      { minutes: 5, usedPercent: '42' },
    ]),
    {
      providers: [
        {
          ...source,
          windows: [
            { ...row, kind: 'other' },
            { ...row, usedPercent: -5 },
            { ...row, resetsAt: 'invalid' },
          ],
        },
      ],
    },
  ];
  for (const value of invalid) assert.throws(() => parse(value));
  assert.throws(
    () => readUsage('private data'),
    (error) => !error.message.includes('private'),
  );
});
