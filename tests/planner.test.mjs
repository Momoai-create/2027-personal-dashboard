// The same pure functions run in the local HTML client and the deployed app.
import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const bundle = await build({
  stdin: {
    contents:
      "export * from './app/planner/palette';export * from './app/planner/logic';export * from './app/planner/dates';export * from './app/planner/schema';export { portraitPoint } from './app/planner/PortraitScene';",
    resolveDir: root,
    loader: 'ts',
  },
  write: false,
  platform: 'node',
  bundle: true,
  format: 'cjs',
});
const exports = {};
new Function('exports', 'module', 'require', bundle.outputFiles[0].text)(
  exports,
  exports,
  createRequire(import.meta.url),
);
const {
  blank,
  paint,
  fromImage,
  originalLook,
  portraitLook,
  portraitPoint,
  makeEntry,
  daily,
  overview,
  calendarDays,
  addMonth,
  due,
  monthly,
  activeHabit,
  habitFrequency,
  weekDay,
  weekName,
  seasonAt,
  periodAt,
  greeting,
  finances,
  id,
  quantity,
  goalFinished,
  achieved,
  journalSchema,
  safeURL,
  toggle,
  planningYear,
  isDate,
  endOfMonth,
  firstOfWeek,
} = exports.exports;
test('每月 31 日在小月和闰年二月取最后一天，三月恢复', () => {
  const e = { ...makeEntry('event', '2027-01-31', '月末安排'), repeat: 'monthly' };
  for (const d of ['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30', '2028-02-29'])
    assert.equal(due(e, d), true, d);
  for (const d of ['2026-12-31', '2027-02-27', '2027-03-28', '2028-02-28'])
    assert.equal(due(e, d), false, d);
  e.skipped.push('2027-04-30');
  assert.ok(!due(e, '2027-04-30'));
  e.until = '2027-03-31';
  assert.ok(due(e, '2027-03-31') && !due(e, '2027-05-31'));
});
test('闰日年更与世纪边界', () => {
  const e = { ...makeEntry('reminder', '2024-02-29', '闰日纪念'), repeat: 'yearly' };
  for (const d of ['2025-02-28', '2026-02-28', '2028-02-29', '2100-02-28']) assert.ok(due(e, d));
  assert.ok(!due(e, '2028-02-28') && !due(e, '2028-03-29'));
  assert.equal(addMonth('2024-02-29', 12), '2025-02-28');
  assert.equal(endOfMonth('2000-02'), '2000-02-29');
  assert.equal(isDate('2100-02-29'), false);
});
test('周一与周日开周，周视图横跨新年', () => {
  for (const m of ['2027-01', '2026-12', '2028-02', '2027-10'])
    for (const start of [0, 1]) {
      const days = calendarDays(m, start);
      assert.equal(weekDay(days[0]), start);
      assert.equal(days.length % 7, 0);
      assert.equal(days.filter((d) => d.startsWith(m)).length, Number(endOfMonth(m).slice(-2)));
    }
  assert.equal(firstOfWeek('2027-01-01', 1), '2026-12-28');
  assert.equal(weekName('2027-01-01'), '星期五');
});
test('仅工作日打卡以及结束与跳过', () => {
  const h = {
    id: id(),
    title: '晨间阅读',
    week: [1, 2, 3, 4, 5],
    start: '2026-12-28',
    end: '2027-01-07',
    skipped: ['2026-12-30'],
    done: [],
  };
  assert.equal(habitFrequency(h), '周一至周五');
  for (const d of ['2026-12-28', '2026-12-31', '2027-01-01', '2027-01-07']) assert.ok(activeHabit(h, d));
  for (const d of ['2026-12-27', '2026-12-30', '2027-01-02', '2027-01-03', '2027-01-08'])
    assert.ok(!activeHabit(h, d));
});
test('四季、问候和计划年份随日期变化', () => {
  assert.deepEqual(
    Array.from({ length: 12 }, (_, n) => seasonAt('2026-' + String(n + 1).padStart(2, '0') + '-02')),
    [
      'winter',
      'winter',
      'spring',
      'spring',
      'spring',
      'summer',
      'summer',
      'summer',
      'autumn',
      'autumn',
      'autumn',
      'winter',
    ],
  );
  assert.deepEqual([4, 5, 10, 17, 20].map(periodAt), ['night', 'morning', 'day', 'evening', 'night']);
  assert.equal(greeting(18), 'Good evening,');
  assert.equal(planningYear('2026-11-30'), 2026);
  assert.equal(planningYear('2026-12-01'), 2027);
});
test('空白手帐、登顶和取消完成时重新计算积分', () => {
  const j = blank(),
    day = '2026-12-31';
  assert.equal(j.prefs.name, 'name');
  assert.equal(j.prefs.avatar, null);
  assert.equal(overview(j, day).level, 1);
  assert.ok(!daily(j, day).top);
  j.priorities[day] = { title: '最重要的事', done: true };
  const t = makeEntry('task', day, '读书');
  j.entries.push(t, makeEntry('event', day, '聚会'));
  assert.equal(daily(j, day).percent, 50);
  assert.equal(overview(j, day).points, 20);
  toggle(t.done, day);
  assert.equal(daily(j, day).percent, 100);
  assert.equal(overview(j, day).level, 2);
  assert.equal(overview(j, day).points, 50);
  assert.equal(overview(j, day).summits, 1);
  toggle(t.done, day);
  assert.equal(overview(j, day).points, 20);
  assert.equal(overview(j, day).summits, 0);
});
test('连续打卡包括昨天，未来记录不会提前延长连续天数', () => {
  const j = blank(),
    e = makeEntry('workout', '2026-12-29', '爬山');
  e.repeat = 'daily';
  e.done = ['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-05'];
  j.entries.push(e);
  const stats = overview(j, '2026-12-31');
  assert.equal(stats.streak, 3);
  assert.equal(stats.longest, 3);
  assert.equal(overview(j, '2027-01-02').streak, 4);
  assert.equal(overview(j, '2027-01-03').streak, 0);
  assert.equal(monthly(j, stats, '2026-12').minutes, 90);
});
test('目标小数累加精确，跨月记录的完成日只计算一次', () => {
  const j = blank(),
    g = {
      id: id(),
      title: '跑步',
      due: '2027-01-31',
      target: 0.3,
      unit: '公里',
      note: '',
      steps: [
        { id: id(), date: '2027-01-01', title: '元旦', amount: 0.2, done: true },
        { id: id(), date: '2026-12-01', title: '第一步', amount: 0.1, done: true },
      ],
    };
  j.goals.push(g);
  assert.equal(quantity(g), 0.3);
  assert.ok(achieved(g));
  assert.equal(goalFinished(g), '2027-01-01');
  assert.equal(overview(j, '2027-01-02').points, 130);
  assert.equal(monthly(j, overview(j), '2026-12').goals, 0);
});
test('收支以分存储，跨月不混算，分组累计', () => {
  const j = blank();
  for (const [type, amount, date] of [
    ['expense', 10, '2026-12-31'],
    ['expense', 20, '2026-12-01'],
    ['income', 65, '2026-12-23'],
    ['income', 40000, '2027-01-01'],
  ])
    j.money.push({ id: id(), type, amount, date, category: '日常', note: '' });
  const result = finances(j, '2026-12');
  assert.equal(result.balance, 35);
  assert.equal(result.groupsSorted[0][1], 30);
});
test('拒绝损坏日期和重复标识，过滤非网页链接', () => {
  const j = blank(),
    e = makeEntry('task', '2026-12-31', '阅读');
  assert.ok(journalSchema.safeParse(j).success);
  j.entries.push(e, e);
  assert.ok(!journalSchema.safeParse(j).success);
  j.entries = [{ ...e, date: '2025-02-29' }];
  assert.ok(!journalSchema.safeParse(j).success);
  assert.equal(safeURL('data:text/plain,x'), '');
  assert.equal(safeURL('/hello'), '');
  assert.ok(safeURL('https://example.org/'));
});

test('手机山路从帐篷出发，进度 40% 经过回弯，完成全部计划后到达山顶', () => {
  const start = portraitPoint(0);
  const turn = portraitPoint(0.4);
  const top = portraitPoint(1);
  assert.deepEqual([start.x, start.y, start.distance], [122, 461.5, 0]);
  assert.deepEqual([turn.x, turn.y, turn.left], [179, 380, true]);
  assert.deepEqual([top.x, top.y, top.distance], [199, 126, 100]);
  let previous = start;
  for (let i = 1; i <= 100; i++) {
    const step = portraitPoint(i / 100);
    assert.ok(step.distance > previous.distance);
    assert.ok(step.y <= previous.y);
    assert.ok(step.x > 100 && step.x < 290);
    previous = step;
  }
});

test('新手帐等待选择角色，旧备份保留女生形象与原有穿搭', () => {
  const journal = blank();
  assert.equal(journal.prefs.name, 'name');
  assert.equal(journalSchema.parse(journal).prefs.avatar, null);
  delete journal.prefs.avatar;
  delete journal.prefs.maleOutfit;
  journal.prefs.outfit = 'spring';
  const { prefs } = journalSchema.parse(journal);
  assert.equal(prefs.avatar, 'female');
  assert.equal(prefs.outfit, 'spring');
  assert.equal(prefs.maleOutfit, 'auto');
});
test('切换角色时分别保留两套穿搭，拒绝无效角色', () => {
  const journal = blank();
  Object.assign(journal.prefs, { outfit: 'autumn', maleOutfit: 'summer' });
  for (const avatar of ['male', 'female']) {
    journal.prefs.avatar = avatar;
    assert.deepEqual(journalSchema.parse(journal).prefs, journal.prefs);
  }
  journal.prefs.avatar = 'unknown';
  assert.equal(journalSchema.safeParse(journal).success, false);
});

test('English dates, weekdays and labels preserve the same daily progress and CNY amounts', () => {
  const mod = { exports: {} };
  const lang = { documentElement: { lang: 'zh-CN' }, title: '' };
  const run = new Function(
    'exports',
    'module',
    'require',
    'document',
    'location',
    bundle.outputFiles[0].text,
  );
  run(mod.exports, mod, createRequire(import.meta.url), lang, { search: '?lang=en' });
  const en = mod.exports;
  const day = '2027-09-29';
  assert.equal(lang.documentElement.lang, 'en');
  assert.equal(en.pretty(day), 'September 29, 2027');
  assert.equal(en.weekName(day), 'Wednesday');
  assert.equal(en.monthName(day.slice(0, 7)), 'September 2027');
  assert.equal(en.habitFrequency({ week: [3, 5] }), 'Wed, Fri');
  assert.equal(en.money(120005), '¥1,200.05');
  const journal = blank();
  journal.entries.push(makeEntry('task', day, '散步'), makeEntry('task', day, 'Read'));
  journal.entries[0].done.push(day);
  assert.deepEqual(en.daily(journal, day), daily(journal, day));
  assert.equal(en.journalSchema.parse(journal).entries[0].title, '散步');
});

test('自动配色能生成三种方案，随季节与时段变化，不影响原版配色', () => {
  const colors = ['#f3c469', '#fcdea1', '#fcf2d5', '#fccdcd'];
  assert.equal(new Set([0, 1, 2].map((i) => fromImage(colors, i).join())).size, 3);
  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    assert.deepEqual(paint(originalLook, season, 'night'), {});
    const day = paint(portraitLook, season, 'day', { colors });
    const night = paint(portraitLook, season, 'night', { colors });
    assert.notEqual(day['--sky-top'], night['--sky-top']);
    assert.equal(day['--p-sky'], day['--sky-top']);
    for (const scheme of [day, night])
      for (const c of Object.values(scheme)) assert.match(c, /^#[a-f0-9]{6}([a-f0-9]{2})?$/i);
  }
  const fields = ['spring', 'summer', 'autumn', 'winter'].map(
    (s) => paint(portraitLook, s, 'day', { colors })['--field-a'],
  );
  assert.equal(new Set(fields).size, 4);
});
test('备份保留自选颜色和角色，拒绝远程图片、脚本、错误颜色和失控尺寸', () => {
  const j = blank();
  const url =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNgYGD4DwABBAEAHnOcQAAAAABJRU5ErkJggg==';
  j.prefs.portrait = {
    image: url,
    active: true,
    round: false,
    size: 100,
    transparent: false,
    colors: ['#fa9ec4'],
  };
  j.prefs.appearance = {
    ...portraitLook,
    mode: 'manual',
    manual: ['#f1a28c', '#e23a99', '#abcdef', '#41426e'],
  };
  assert.deepEqual(journalSchema.parse(JSON.parse(JSON.stringify(j))), j);
  for (const change of [
    { image: 'https://example.org/a.png' },
    { image: 'data:image/svg+xml,<svg/>' },
    { size: 6000 },
    { colors: ['url(http://example.org)'] },
  ]) {
    const bad = structuredClone(j);
    Object.assign(bad.prefs.portrait, change);
    assert.equal(journalSchema.safeParse(bad).success, false);
  }
  assert.equal(paint(j.prefs.appearance, 'spring', 'evening')['--peak-mid'], '#e23a99');
});
