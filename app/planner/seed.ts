import { blank, journalSchema, type Journal } from './schema';
import { planningYear, today } from './dates';

// Read defaults once. They apply to a new planner only, never to a saved journal.
const raw = typeof document !== 'undefined' ? document.getElementById('planner-config')?.textContent : null;
const config = raw ? JSON.parse(raw) : {};
const profile =
  typeof config.profile === 'string' && /^[a-z0-9_-]{1,64}$/.test(config.profile)
    ? config.profile
    : 'default';
export const storageKey = 'four-seasons-planner.v1.' + profile;

export function initialJournal(): Journal {
  const data = blank();
  for (const key of [
    'name',
    'avatar',
    'season',
    'outfit',
    'maleOutfit',
    'portrait',
    'appearance',
    'period',
    'year',
    'motion',
  ] as const) {
    if (Object.hasOwn(config, key)) Object.assign(data.prefs, { [key]: config[key] });
  }
  if (typeof config.word === 'string' && config.word.trim()) {
    const year = data.prefs.year || Math.min(2199, planningYear(today()));
    data.words[year] = config.word.trim();
  }
  return journalSchema.parse(data);
}
