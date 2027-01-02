import { t } from './locale';
import { makeEntry } from './logic';
import { blank, journalSchema, type Journal } from './schema';
import { planningYear, today } from './dates';

// Read defaults once. They apply to a new planner only, never to a saved journal.
const raw = typeof document !== 'undefined' ? document.getElementById('planner-config')?.textContent : null;
const config = raw ? JSON.parse(raw) : {};
const profile =
  typeof config.profile === 'string' && /^[a-z0-9_-]{1,64}$/.test(config.profile)
    ? config.profile
    : 'default';
export const studioDemo =
  typeof location !== 'undefined' && new URLSearchParams(location.search).get('demo') === 'studio';
export const storageKey = 'four-seasons-planner.v1.' + (studioDemo ? 'demo.studio' : profile);

export function initialJournal(): Journal {
  const data = blank();
  if (studioDemo) {
    data.prefs.avatar = 'female';
    const day = today();
    data.words[data.prefs.year || Math.min(2199, planningYear(day))] = t('从容', 'Ease');
    data.entries = [
      t('给花浇水', 'Water the plants'),
      t('读十页书', 'Read ten pages'),
      t('去公园散步', 'Walk in the park'),
      t('画一朵花', 'Draw a flower'),
      t('写睡前日记', 'Write a journal entry'),
    ].map((title, i) => ({ ...makeEntry('task', day, title), done: i < 2 ? [day] : [] }));
    return journalSchema.parse(data);
  }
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
