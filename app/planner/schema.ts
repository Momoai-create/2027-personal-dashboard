import { t } from './locale';
import { z } from 'zod';
import { isDate } from './dates';

const day = z.string().refine(isDate);
const month = z.string().regex(/^(?:19|20|21)\d\d-(0[1-9]|1[0-2])$/);
const year = z.string().regex(/^(19|20|21|22)\d\d$/);
const uuid = z.string().uuid();
const line = z.string().max(180);
const title = line.trim().min(1);
const note = z.string().max(24000);
const dates = z.array(day).max(50000);
const season = z.enum(['auto', 'spring', 'summer', 'autumn', 'winter']);
const weekdays = z.array(z.number().int().min(0).max(6)).min(1).max(7);
const cost = z.number().int().min(1).max(99999999999);
const status = z.enum(['idea', 'draft', 'ready', 'published']);
const kind = z.enum(['task', 'event', 'reminder', 'workout']);
const repeat = z.enum(['none', 'daily', 'workdays', 'weekly', 'monthly', 'yearly']);
const entry = z.object({
  id: uuid,
  title,
  kind,
  date: day,
  time: z.union([z.literal(''), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)]),
  repeat,
  until: day.or(z.literal('')),
  done: dates,
  skipped: dates,
  note,
  minutes: z.number().int().min(0).max(1440),
});
const habit = z.object({
  id: uuid,
  title,
  start: day,
  end: day.or(z.literal('')),
  week: weekdays,
  done: dates,
  skipped: dates,
});
const step = z.object({
  id: uuid,
  title: line,
  amount: z.number().finite().positive().max(1e9),
  date: day,
  done: z.boolean(),
});
const goal = z.object({
  id: uuid,
  title,
  note,
  unit: z.string().max(12),
  target: z.number().finite().positive().max(1e9),
  due: day,
  steps: z.array(step),
});
const post = z.object({
  id: uuid,
  title,
  note,
  status,
  channel: z.string().max(48),
  date: day.or(z.literal('')),
  url: z.string().max(2048),
});
const record = z.object({
  id: uuid,
  category: z.string().trim().min(1).max(32),
  note: line,
  date: day,
  amount: cost,
  type: z.enum(['expense', 'income']),
});
const measurement = z.object({
  water: z.number().int().min(0).max(80),
  mood: z.number().int().min(0).max(5),
  sleep: z.number().min(0).max(24).nullable(),
  weight: z.number().positive().max(600).nullable(),
  steps: z.number().int().min(0).max(200000).nullable(),
  note: z.string().max(1200),
});
const review = z.object({ best: note, change: note, next: note, finished: z.boolean(), date: day });
const vision = z.object({
  id: uuid,
  title,
  note,
  photo: uuid.or(z.literal('')),
  art: z.enum(['peaks', 'sea', 'garden', 'moon', 'sun', 'paper']),
  goal: uuid.or(z.literal('')),
});
const win = z.object({ id: uuid, title, date: day });
const habitsKey = z.object({ title, done: z.boolean() });
// Small, re-encoded PNGs only. Keep the original and optional cutout together
// so switching back to an outfit, exporting or undoing never loses a character.
const png = z
  .string()
  .max(200000)
  .regex(/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/);
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const portrait = z.object({
  image: png,
  cutout: png.optional(),
  colors: z.array(hex).min(1).max(6),
  active: z.boolean(),
  transparent: z.boolean(),
  round: z.boolean(),
  size: z.number().int().min(75).max(135),
  tint: z
    .object({
      source: hex,
      target: hex,
      seasonal: z.boolean(),
      range: z.number().int().min(10).max(110),
    })
    .optional(),
});
const appearance = z.object({
  art: z.enum(['classic', 'storybook']),
  mode: z.enum(['season', 'sample', 'apricot', 'mint', 'rose', 'iris', 'manual']),
  variation: z.number().int().min(0).max(2),
  manual: z.tuple([hex, hex, hex, hex]).optional(),
});
export type Portrait = z.infer<typeof portrait>;
export type Appearance = z.infer<typeof appearance>;
export type Palette = NonNullable<Appearance['manual']>;
export const journalSchema = z
  .object({
    format: z.literal(1),
    prefs: z.object({
      name: z.string().trim().min(1).max(24),
      season,
      // Existing backups saved before avatar selection used the original female hiker.
      avatar: z.enum(['female', 'male']).nullable().default('female'),
      outfit: season,
      maleOutfit: season.default('auto'),
      portrait: portrait.optional(),
      appearance: appearance.optional(),
      period: z.enum(['auto', 'morning', 'day', 'evening', 'night']),
      motion: z.boolean(),
      weekStart: z.union([z.literal(0), z.literal(1)]),
      year: z.number().int().min(1900).max(2200).nullable(),
      waterGoal: z.number().int().min(1).max(40),
      alerts: z.boolean(),
    }),
    words: z.record(year, z.string().max(20)),
    letters: z.record(year, note),
    priorities: z.record(day, habitsKey),
    habits: z.array(habit),
    entries: z.array(entry),
    goals: z.array(goal),
    posts: z.array(post),
    wins: z.array(win),
    money: z.array(record),
    budgets: z.record(month, cost),
    health: z.record(day, measurement),
    reviews: z.record(month, review),
    visions: z.array(vision),
  })
  .superRefine((data, ctx) => {
    for (const items of [
      data.habits,
      data.entries,
      data.goals,
      data.posts,
      data.wins,
      data.money,
      data.visions,
    ]) {
      if (new Set(items.map((x) => x.id)).size !== items.length)
        ctx.addIssue({ code: 'custom', message: t('有重复记录', 'Duplicate records') });
    }
  });
export type Journal = z.infer<typeof journalSchema>;
export type Preferences = Journal['prefs'];
export type Avatar = NonNullable<Preferences['avatar']>;
export type Entry = z.infer<typeof entry>;
export type Kind = Entry['kind'];
export type Habit = z.infer<typeof habit>;
export type Goal = z.infer<typeof goal>;
export type Step = z.infer<typeof step>;
export type Post = z.infer<typeof post>;
export type Status = Post['status'];
export type Transaction = z.infer<typeof record>;
export type Review = z.infer<typeof review>;
export type Measurement = z.infer<typeof measurement>;
export type Vision = z.infer<typeof vision>;
export type Win = z.infer<typeof win>;
export const defaultHealth = (): Measurement => ({
  water: 0,
  steps: null,
  sleep: null,
  weight: null,
  mood: 0,
  note: '',
});
export function blank(): Journal {
  return {
    format: 1,
    prefs: {
      name: 'name',
      avatar: null,
      maleOutfit: 'auto',
      season: 'auto',
      period: 'auto',
      outfit: 'auto',
      motion: true,
      weekStart: 1,
      year: null,
      waterGoal: 8,
      alerts: false,
    },
    words: {},
    letters: {},
    priorities: {},
    habits: [],
    entries: [],
    goals: [],
    posts: [],
    wins: [],
    money: [],
    budgets: {},
    health: {},
    reviews: {},
    visions: [],
  };
}
export const uniquePhotos = (data: Journal) =>
  Array.from(new Set(data.visions.map((v) => v.photo).filter(Boolean)));
export type Edit = (current: Journal) => void;
export const replaceById = <T extends { id: string }>(list: T[], item: T) => {
  const k = list.findIndex((x) => x.id === item.id);
  if (k < 0) list.push(item);
  else list[k] = item;
};
export const toggle = (list: string[], value: string) => {
  const i = list.indexOf(value);
  if (i < 0) list.push(value);
  else list.splice(i, 1);
};
export function move<T extends { id: string }>(list: T[], from: string, to: string) {
  const i = list.findIndex((x) => x.id === from),
    j = list.findIndex((x) => x.id === to);
  if (i >= 0 && j >= 0 && i !== j) list.splice(j, 0, ...list.splice(i, 1));
}
