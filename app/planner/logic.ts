import { en, t } from './locale';
import { addDay, weekDay, endOfMonth, today, id, monthDays } from './dates';
import type { Journal, Habit, Entry, Kind, Goal, Status } from './schema';

export const kinds: Record<Kind, string> = {
  event: t('日程', 'Event'),
  reminder: t('提醒', 'Reminder'),
  task: t('待办', 'To-do'),
  workout: t('运动', 'Workout'),
};
export const repeats: Record<Entry['repeat'], string> = {
  none: t('不重复', 'Never'),
  daily: t('每天', 'Daily'),
  workdays: t('周一至周五', 'Weekdays'),
  weekly: t('每周', 'Weekly'),
  monthly: t('每月', 'Monthly'),
  yearly: t('每年', 'Yearly'),
};
export const stages: Record<Status, string> = {
  idea: t('灵感', 'Idea'),
  draft: t('写作中', 'In progress'),
  ready: t('待发布', 'Ready'),
  published: t('已发布', 'Published'),
};
export const stageList = Object.keys(stages) as Status[];
export const dayNames = en
  ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  : ['日', '一', '二', '三', '四', '五', '六'];
export const allWeek = [1, 2, 3, 4, 5, 6, 0];
export const prices = {
  habit: 10,
  task: 10,
  workout: 15,
  priority: 20,
  step: 15,
  publish: 25,
  review: 50,
  goal: 100,
  summit: 20,
};
export function makeEntry(kind: Kind, date: string, title = ''): Entry {
  return {
    id: id(),
    title,
    kind,
    date,
    repeat: 'none',
    time: '',
    until: '',
    minutes: kind === 'workout' ? 30 : 0,
    note: '',
    done: [],
    skipped: [],
  };
}
export function due(e: Entry, day: string): boolean {
  if (e.date > day || e.skipped.includes(day) || (e.until && day > e.until)) return false;
  if (e.repeat === 'none') return e.date === day;
  if (e.repeat === 'workdays') return weekDay(day) > 0 && weekDay(day) < 6;
  if (e.repeat === 'weekly') return weekDay(e.date) === weekDay(day);
  if (e.repeat === 'yearly' && e.date.slice(5, 7) !== day.slice(5, 7)) return false;
  if (e.repeat === 'monthly' || e.repeat === 'yearly') {
    return (
      e.date.slice(-2) === day.slice(-2) || (e.date.slice(-2) > day.slice(-2) && day === endOfMonth(day))
    );
  }
  return true;
}
export const activeHabit = (h: Habit, day: string) =>
  day >= h.start &&
  (!h.end || day <= h.end) &&
  !h.skipped.includes(day) &&
  (h.week.includes(weekDay(day)) || h.done.includes(day));
export const habitFrequency = (h: Habit) =>
  h.week.length === 7
    ? t('每天', 'Daily')
    : h.week.length === 5 && [1, 2, 3, 4, 5].every((i) => h.week.includes(i))
      ? t('周一至周五', 'Weekdays')
      : h.week.length === 2 && h.week.includes(0) && h.week.includes(6)
        ? t('周末', 'Weekends')
        : t('周', '') +
          allWeek
            .filter((v) => h.week.includes(v))
            .map((v) => dayNames[v])
            .join(t('、', ', '));
export function daily(data: Journal, day: string) {
  const priority = data.priorities[day],
    habits = data.habits.filter((h) => activeHabit(h, day));
  const entries = data.entries
    .filter((e) => due(e, day))
    .sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  const tasks = entries.filter((e) => e.kind === 'task'),
    events = entries.filter((e) => e.kind !== 'task');
  const counted = [...habits, ...tasks, ...events.filter((x) => x.kind === 'workout')];
  const n = counted.length + Number(!!priority),
    done = counted.filter((e) => e.done.includes(day)).length + Number(!!priority?.done);
  const percent = n ? Math.min(n === done ? 100 : 99, Math.round((100 * done) / n)) : 0;
  return { priority, habits, entries, tasks, events, n, done, percent, top: !!n && n === done };
}
export const quantity = (g: Goal) =>
  Math.round(g.steps.reduce((v, s) => (s.done ? v + s.amount : v), 0) * 1000) / 1000;
export const achieved = (g: Goal) => quantity(g) >= g.target;
export function goalFinished(g: Goal) {
  const dates = g.steps.filter((s) => s.done).sort((a, b) => a.date.localeCompare(b.date));
  let n = 0;
  for (const step of dates)
    if ((n = Math.round((n + step.amount) * 1000) / 1000) >= g.target) return step.date;
  return '';
}
export function overview(data: Journal, now = today()) {
  const days: Record<string, { points: number; checks: number; top: boolean }> = {};
  let checks = 0,
    summits = 0,
    points = 0;
  function add(day: string, amount: number, check = false) {
    if (!day) return;
    const e = days[day] ?? (days[day] = { points: 0, checks: 0, top: false });
    points += amount;
    e.points += amount;
    if (check) {
      e.checks++;
      checks++;
    }
  }
  for (const [day, p] of Object.entries(data.priorities)) if (p.done) add(day, prices.priority, true);
  for (const h of data.habits)
    for (const d of new Set(h.done)) if (activeHabit(h, d)) add(d, prices.habit, true);
  for (const e of data.entries)
    if (e.kind === 'task' || e.kind === 'workout') {
      const amount = prices[e.kind];
      for (const d of new Set(e.done)) if (due(e, d)) add(d, amount, true);
    }
  for (const g of data.goals) {
    for (const step of g.steps) if (step.done) add(step.date, prices.step, true);
    if (achieved(g)) add(goalFinished(g), prices.goal);
  }
  for (const p of data.posts) if (p.status === 'published') add(p.date, prices.publish, true);
  for (const r of Object.values(data.reviews)) if (r.finished) add(r.date, prices.review);
  const keys = Object.keys(days).sort();
  let longest = 0,
    length = 0,
    last = '',
    streak = 0;
  const months: Record<string, number> = {};
  for (const key of keys) {
    const d = days[key];
    if (daily(data, key).top) {
      summits++;
      d.top = true;
      add(key, prices.summit);
    }
    if (!d.checks) continue;
    const month = key.slice(0, 7);
    months[month] = (months[month] || 0) + 1;
    if (key > now) continue;
    length = last && addDay(last, 1) === key ? length + 1 : 1;
    longest = Math.max(longest, length);
    last = key;
    if (key === now || key === addDay(now, -1)) streak = length;
  }
  // Each level requires 50 more points than the last one.
  const level = Math.floor((1 + Math.sqrt(1 + (points * 4) / 25)) / 2);
  const threshold = 25 * (level - 1) * level;
  const left = 25 * level * (level + 1) - points;
  const reached = data.goals.filter(achieved).length;
  const resets = Object.values(data.reviews).filter((r) => r.finished).length;
  const markers: [string, number, number][] = [
    [t('第一次打卡', 'First check-in'), checks, 1],
    [t('连续 3 天', '3-day streak'), longest, 3],
    [t('坚持一整周', '7-day streak'), longest, 7],
    [t('第一次登顶', 'First summit'), summits, 1],
    [t('登顶 10 次', '10 summits'), summits, 10],
    [t('打卡 100 次', '100 check-ins'), checks, 100],
    [t('达成首个目标', 'First goal reached'), reached, 1],
    [t('首次月度回顾', 'First monthly review'), resets, 1],
    [t('积累 1,000 分', '1,000 points'), points, 1000],
    [t('连续 30 天', '30-day streak'), longest, 30],
    [t('登顶 50 次', '50 summits'), summits, 50],
    [t('连续 100 天', '100-day streak'), longest, 100],
  ];
  return {
    days,
    months,
    points,
    level,
    left,
    levelProgress: (points - threshold) / (50 * level),
    checks,
    longest,
    streak,
    summits,
    markers,
  };
}
export type Stats = ReturnType<typeof overview>;
export function finances(data: Journal, month: string) {
  const list = data.money
    .filter((t) => t.date.startsWith(month))
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));
  let income = 0,
    expense = 0;
  const groups = new Map<string, number>();
  for (const e of list)
    if (e.type === 'income') income += e.amount;
    else {
      expense += e.amount;
      groups.set(e.category, (groups.get(e.category) || 0) + e.amount);
    }
  const groupsSorted = [...groups.entries()].sort((a, b) => b[1] - a[1]);
  return { income, expense, balance: income - expense, list, groupsSorted, budget: data.budgets[month] || 0 };
}
export function monthly(data: Journal, stats: Stats, m: string) {
  let checks = 0,
    summits = 0,
    points = 0,
    workout = 0,
    minutes = 0;
  for (const d of monthDays(m)) {
    const log = stats.days[d];
    if (log) {
      checks += log.checks;
      points += log.points;
      summits += Number(log.top);
    }
    for (const e of data.entries)
      if (e.kind === 'workout' && e.done.includes(d) && due(e, d)) {
        workout++;
        minutes += e.minutes;
      }
  }
  const posts = data.posts.filter((p) => p.status === 'published' && p.date.startsWith(m)).length;
  const goals = data.goals.filter((g) => goalFinished(g).startsWith(m)).length;
  return { checks, summits, points, workout, minutes, posts, goals, active: stats.months[m] || 0 };
}
export function safeURL(input: string) {
  try {
    const u = new URL(input);
    return ['https:', 'http:'].includes(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
}
