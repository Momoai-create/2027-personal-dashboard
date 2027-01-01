import { en, t } from './locale';
export const pad = (i: number) => String(i).padStart(2, '0');
export function dateStr(d = new Date()) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
export const today = () => dateStr();
export const dateOf = (day: string) => new Date(day + 'T12:00:00');
export const addDay = (s: string, n: number) => {
  const d = dateOf(s);
  d.setDate(d.getDate() + n);
  return dateStr(d);
};
export const endOfMonth = (m: string) => {
  const d = dateOf(m.slice(0, 7) + '-01');
  d.setMonth(d.getMonth() + 1, 0);
  return dateStr(d);
};
export function addMonth(day: string, n: number) {
  const d = dateOf(day.slice(0, 7) + '-01');
  d.setMonth(d.getMonth() + n);
  const m = dateStr(d).slice(0, 7);
  return day.length === 7 ? m : m + '-' + pad(Math.min(+day.slice(-2), +endOfMonth(m).slice(-2)));
}
export function rangeDays(start: string, length: number) {
  return Array.from({ length }, (_, i) => addDay(start, i));
}
export const monthDays = (m: string) => rangeDays(m.slice(0, 7) + '-01', +endOfMonth(m).slice(-2));
export const weekDay = (s: string) => dateOf(s).getDay();
const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
export const monthLabel = (s: string) => months[Number(s.slice(5, 7)) - 1];
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const weekName = (s: string) => (en ? weekdays[weekDay(s)] : '星期' + '日一二三四五六'[weekDay(s)]);
export function firstOfWeek(day: string, offset = 1) {
  return addDay(day, -(weekDay(day) + 7 - offset) % 7);
}
export function calendarDays(value: string, offset = 1) {
  const month = value.slice(0, 7);
  const first = firstOfWeek(month + '-01', offset);
  const count = Math.round((+dateOf(endOfMonth(month)) - +dateOf(first)) / 86400000) + 1;
  return rangeDays(first, Math.ceil(count / 7) * 7);
}
export const short = (s: string) =>
  en
    ? monthLabel(s).slice(0, 3) + ' ' + Number(s.slice(8))
    : Number(s.slice(5, 7)) + '月' + Number(s.slice(8)) + '日';
export const pretty = (s: string) =>
  en ? monthLabel(s) + ' ' + Number(s.slice(8)) + ', ' + s.slice(0, 4) : s.slice(0, 4) + '年' + short(s);
export const monthName = (s: string) =>
  en ? monthLabel(s) + ' ' + s.slice(0, 4) : s.slice(0, 4) + '年' + Number(s.slice(5, 7)) + '月';
export const displayDate = (s: string) =>
  s === today()
    ? t('今天', 'Today')
    : s === addDay(today(), 1)
      ? t('明天', 'Tomorrow')
      : s === addDay(today(), -1)
        ? t('昨天', 'Yesterday')
        : short(s);
export const planningYear = (d: string) => Number(d.slice(0, 4)) + (d.slice(5, 7) === '12' ? 1 : 0);
export const timeNow = () => {
  const d = new Date();
  return pad(d.getHours()) + ':' + pad(d.getMinutes());
};
export function isDate(s: string) {
  return /^(19|20|21)\d{2}-(0[1-9]|1[0-2])-([0-2]\d|3[0-1])$/.test(s) && dateStr(dateOf(s)) === s;
}
export const MIN_DAY = '1900-01-01';
export const MAX_DAY = '2199-12-31';
export const clampDay = (d: string) => (d < MIN_DAY ? MIN_DAY : d > MAX_DAY ? MAX_DAY : d);
export const seasonNames = {
  spring: t('春', 'Spring'),
  summer: t('夏', 'Summer'),
  autumn: t('秋', 'Autumn'),
  winter: t('冬', 'Winter'),
};
export const seasons = Object.keys(seasonNames) as Season[];
export type Season = keyof typeof seasonNames;
export const periodNames = {
  morning: t('清晨', 'Morning'),
  day: t('白天', 'Day'),
  evening: t('傍晚', 'Evening'),
  night: t('夜晚', 'Night'),
};
export type Period = keyof typeof periodNames;
export const seasonAt = (d: string): Season => seasons[(Math.floor(+d.slice(5, 7) / 3) + 3) % 4];
export const periodAt = (hour: number): Period =>
  hour < 5 || hour >= 20 ? 'night' : hour < 9 ? 'morning' : hour < 17 ? 'day' : 'evening';
export const greeting = (hour: number) =>
  hour >= 5 && hour < 12 ? 'Good morning,' : hour >= 12 && hour < 17 ? 'Good afternoon,' : 'Good evening,';
export const enumerate = (n: number, start = 0) => Array.from({ length: n }, (_, i) => i + start);
export const id = () => crypto.randomUUID();
export const number = (n: number) => n.toLocaleString(t('zh-CN', 'en-US'), { maximumFractionDigits: 2 });
export const money = (cents: number) =>
  '¥' +
  (cents / 100).toLocaleString(t('zh-CN', 'en-US'), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
