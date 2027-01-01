import { en, t, switchLanguage } from './locale';
import { useState, useRef } from 'react';
import {
  Download,
  FileUp,
  CalendarDays,
  ChevronRight,
  HardDrive,
  Flower2,
  Sun,
  Leaf,
  Snowflake,
  Shirt,
} from 'lucide-react';
import { usePlan, stop, Field, SaveRow } from './ui';
import { seasons, seasonNames, planningYear } from './dates';
import { Daylight } from './Today';
import { parseBackup } from './vault';
import type { Avatar, Preferences } from './schema';
import { AvatarButtons } from './Profile';
import { Hiker, outfitNames } from './Hiker';

export const seasonGlyph = { spring: Flower2, summer: Sun, autumn: Leaf, winter: Snowflake };
export function SeasonSwitch({ mini = false }: { mini?: boolean }) {
  const { journal, season, prefs } = usePlan();
  const automatic = journal.prefs.season === 'auto';
  return (
    <div className={'season-switch' + (mini ? ' mini' : '')}>
      <div className="season-heading">
        <span>{t('四季', 'Seasons')}</span>
        <button
          className={'auto-season' + (automatic ? ' on' : '')}
          title={t('按所选日期自动切换季节', 'Match the season to the selected date')}
          aria-pressed={automatic}
          onClick={() =>
            prefs(
              { season: automatic ? season : 'auto' },
              automatic
                ? t('已固定当前季节', 'Season locked')
                : t('季节跟随日期变化', 'Season now follows the selected date'),
            )
          }
        >
          <CalendarDays size={13} />
          {automatic ? t('随日期', 'By date') : t('自动', 'Auto')}
        </button>
      </div>
      <div className="season-options" role="group" aria-label={t('切换季节', 'Choose season')}>
        {seasons.map((s) => {
          const Glyph = seasonGlyph[s];
          return (
            <button
              key={s}
              aria-pressed={season === s}
              aria-label={t(seasonNames[s] + '季', seasonNames[s])}
              title={t(`切换到${seasonNames[s]}季`, `Switch to ${seasonNames[s]}`)}
              onClick={() => prefs({ season: s })}
            >
              <Glyph size={mini ? 15 : 19} />
              <span>{seasonNames[s]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
export function Wardrobe() {
  const { journal, season, prefs, close } = usePlan();
  const [avatar, choose] = useState<Avatar>(journal.prefs.avatar ?? 'female');
  const [choices, stage] = useState({ female: journal.prefs.outfit, male: journal.prefs.maleOutfit });
  const outfit = choices[avatar];
  const set = (choice: Preferences['outfit']) => stage((prev) => ({ ...prev, [avatar]: choice }));
  const outfitName = outfitNames[avatar];
  return (
    <form
      className="stack form wardrobe-form"
      onSubmit={stop(() => {
        prefs(
          { avatar, outfit: choices.female, maleOutfit: choices.male },
          outfit === 'auto'
            ? t('服装已随季节切换', 'Outfit now follows the season')
            : t('已换上', 'Now wearing ') + outfitName[outfit],
        );
        close();
      })}
    >
      <AvatarButtons selected={avatar} choose={choose} />
      <div className="wardrobe-grid">
        {seasons.map((s) => (
          <button
            type="button"
            data-season={s}
            className="outfit"
            key={s}
            aria-pressed={s === (outfit === 'auto' ? season : outfit)}
            onClick={() => set(s)}
          >
            <Hiker avatar={avatar} season={s} />
            <span>{outfitName[s]}</span>
          </button>
        ))}
      </div>
      <label className="checkline">
        <input
          type="checkbox"
          checked={outfit === 'auto'}
          onChange={(e) => set(e.target.checked ? 'auto' : season)}
        />
        {t('跟随季节自动换装', 'Match outfit to season')}
      </label>
      <SaveRow text={t('穿这套', 'Wear this')} />
    </form>
  );
}
export function YearPicker() {
  const { year, date, prefs, close } = usePlan();
  const [y, set] = useState(String(year));
  return (
    <form
      className="stack form"
      onSubmit={stop(() => {
        if (+y >= 1900 && +y <= 2199) {
          prefs({ year: +y });
          close();
        }
      })}
    >
      <Field title={t('计划年份', 'Planning year')}>
        <input
          data-first
          type="number"
          required
          min="1900"
          max="2199"
          value={y}
          onChange={(e) => set(e.target.value)}
        />
      </Field>
      <p className="hint">
        {t(
          '年份用于年度关键词、旅程和年度视图。自动模式在每年 12 月提前开启下一年。',
          'This year applies to your word, Journey and Year views. Auto starts planning for next year in December.',
        )}
      </p>
      <SaveRow
        text={t('选定', 'Apply')}
        extra={
          <button
            type="button"
            className="link"
            onClick={() => {
              prefs({ year: null });
              close();
            }}
          >
            {t(`自动（${planningYear(date)} 年）`, `Auto (${planningYear(date)})`)}
          </button>
        }
      />
    </form>
  );
}
export const statusNames = {
  loading: t('读取中', 'Loading'),

  local: t('已存本机', 'Saved locally'),
  failed: t('保存失败', 'Save failed'),

  blocked: t('无法读取', 'Cannot open'),
};
export function DataSettings() {
  const { vault, session, toast, close } = usePlan();
  const [busy, setBusy] = useState(''),
    [err, setErr] = useState('');
  const [restore, prepare] = useState<Awaited<ReturnType<typeof parseBackup>>>();
  const file = useRef<HTMLInputElement>(null);
  async function run(title: string, fn: () => Promise<void>) {
    setBusy(title);
    setErr('');
    try {
      await fn();
    } catch (e) {
      setErr(
        e instanceof Error
          ? e.message
          : t('操作未成功，请再试一次。', 'Something went wrong. Please try again.'),
      );
    } finally {
      setBusy('');
    }
  }
  const { status, detail, written } = session;
  const message = written
    ? new Date(written).toLocaleString(t('zh-CN', 'en-US'), { hour12: false })
    : t('还没有修改记录', 'No changes yet');
  return (
    <div className="stack">
      <div className="inset stack small-gap">
        <div className="row between">
          <b className="row">
            <HardDrive size={20} />
            {statusNames[status]}
          </b>
        </div>
        <p className="sub">{message}</p>
        <p className="hint">
          {t(
            '数据保存在当前浏览器里。换设备或清理浏览数据前，请先导出备份。',
            'Your data stays in this browser. Export a backup before switching devices or clearing browsing data.',
          )}
        </p>
        {detail && <p className="error">{detail}</p>}
      </div>
      <div className="row between">
        <h3>{t('手帐备份', 'Backups')}</h3>
      </div>
      <p className="hint">
        {t(
          '备份包含所有日期的记录、个人设置和愿景板照片，请妥善保存。',
          'Keep your backup safe. It includes all your entries, settings and vision board photos.',
        )}
      </p>
      <div className="pair">
        <button
          type="button"
          className="primary"
          disabled={!!busy}
          onClick={() => void run(t('正在导出', 'Exporting'), () => vault.backup())}
        >
          <Download size={17} />
          {t('导出备份', 'Export backup')}
        </button>
        <button type="button" className="light" disabled={!!busy} onClick={() => file.current?.click()}>
          <FileUp size={17} />
          {t('导入备份', 'Import backup')}
        </button>
      </div>
      <input
        hidden
        type="file"
        ref={file}
        aria-label={t('选择备份', 'Choose a backup')}
        accept=".json,application/json"
        onChange={(e) => {
          const selected = e.target.files?.[0];
          e.target.value = '';
          prepare(undefined);
          if (selected)
            void run(t('正在检查备份', 'Checking backup'), async () => prepare(await parseBackup(selected)));
        }}
      />
      {restore && (
        <div className="inset stack">
          <b>{t(`${restore.data.prefs.name} 的备份`, `Backup for ${restore.data.prefs.name}`)}</b>
          <p>
            {t(
              `内含 ${restore.data.entries.length} 条安排、${restore.data.habits.length} 个习惯和 ${restore.data.visions.length} 张愿景卡。恢复后将替换当前记录。`,
              `Entries: ${restore.data.entries.length} · Habits: ${restore.data.habits.length} · Vision cards: ${restore.data.visions.length}. Restoring will replace your current data.`,
            )}
          </p>
          <button
            className="danger"
            type="button"
            disabled={!!busy}
            onClick={() =>
              void run(t('正在导入', 'Importing'), async () => {
                await vault.restore(restore);
                toast(t('备份已恢复', 'Backup restored'));
                close();
              })
            }
          >
            {t('确认替换并恢复', 'Replace data and restore')}
          </button>
          <button className="link" type="button" onClick={() => prepare(undefined)}>
            {t('取消导入', 'Cancel import')}
          </button>
        </div>
      )}
      {busy && <p role="status">{busy}…</p>}
      {err && <p className="error">{err}</p>}
    </div>
  );
}
export function Settings() {
  const {
    journal: { prefs: v },
    prefs,
    session,
    open,
    close,
    year,
    outfit,
  } = usePlan();
  const [name, set] = useState(v.name),
    [err, setErr] = useState('');
  async function alerts() {
    if (v.alerts) return prefs({ alerts: false });
    if (!('Notification' in window))
      return setErr(
        t(
          '当前浏览器不支持系统通知，仍可在手帐内接收提醒。',
          'This browser doesn’t support system notifications. Reminders still appear in your dashboard.',
        ),
      );
    try {
      const result = await Notification.requestPermission();
      if (result === 'granted') {
        prefs({ alerts: true });
        setErr('');
      } else
        setErr(
          t(
            '浏览器未允许通知，仍会在手帐内提醒。',
            'Notifications are blocked. Reminders still appear in your dashboard.',
          ),
        );
    } catch {
      setErr(t('请在浏览器的站点设置中允许通知。', 'Allow notifications in your browser’s site settings.'));
    }
  }
  const commit = () => {
    if (name.trim() && name.trim() !== v.name) prefs({ name: name.trim() });
  };
  return (
    <div className="stack settings">
      <form className="inline-form" onSubmit={stop(commit)}>
        <input
          aria-label={t('昵称', 'Nickname')}
          maxLength={24}
          value={name}
          onChange={(e) => set(e.target.value)}
          placeholder={t('怎么称呼你', 'What should we call you?')}
          required
        />
        <button className="primary" disabled={!name.trim() || name.trim() === v.name}>
          {t('修改昵称', 'Edit nickname')}
        </button>
      </form>
      <button className="list-link language-switch" type="button" onClick={switchLanguage}>
        <span>{t('语言', 'Language')}</span>
        <span className="row" lang={t('en', 'zh-CN')}>
          {t('English', '简体中文')}
          <ChevronRight size={16} />
        </span>
      </button>
      <div className="inset">
        <SeasonSwitch />
      </div>
      <div className="row between wrap">
        <b>{t('山间光线', 'Time of day')}</b>
        <Daylight />
      </div>
      <button className="list-link" onClick={() => open(t('换装', 'Wardrobe'), <Wardrobe />)}>
        <span className="row">
          <Shirt size={19} />
          {t('登山装扮', 'Hiker & outfit')}
        </span>
        <span className="row">
          {outfitNames[v.avatar ?? 'female'][outfit]} <ChevronRight size={16} />
        </span>
      </button>
      <button
        className="list-link"
        onClick={() => open(t('选择计划年份', 'Choose planning year'), <YearPicker />)}
      >
        <span>{t('计划年份', 'Planning year')}</span>
        <span className="row">
          {year}
          {!en && ' 年'}
          {!v.year && t(' · 自动', ' · Auto')} <ChevronRight size={16} />
        </span>
      </button>
      <label className="row between">
        {t('每周开始于', 'Week starts on')}
        <select
          className="inline-select"
          value={v.weekStart}
          onChange={(e) => prefs({ weekStart: e.target.value === '0' ? 0 : 1 })}
        >
          <option value="1">{t('星期一', 'Monday')}</option>
          <option value="0">{t('星期日', 'Sunday')}</option>
        </select>
      </label>
      <label className="checkline between">
        {t('景色与登山动画', 'Animate the landscape and hiker')}
        <input type="checkbox" checked={v.motion} onChange={() => prefs({ motion: !v.motion })} />
      </label>
      <label className="checkline between">
        {t('手帐打开时发送浏览器提醒', 'Browser notifications while the dashboard is open')}
        <input type="checkbox" checked={v.alerts} onChange={() => void alerts()} />
      </label>
      {err && <p className="error">{err}</p>}
      <button className="list-link" onClick={() => open(t('数据与备份', 'Data & backups'), <DataSettings />)}>
        <span className="row">
          <HardDrive size={19} />
          {t('数据与备份', 'Data & backups')}
        </span>
        <span className="row">
          {statusNames[session.status]}
          <ChevronRight size={16} />
        </span>
      </button>
      <button
        className="primary"
        onClick={() => {
          commit();
          close();
        }}
      >
        {t('完成', 'Done')}
      </button>
    </div>
  );
}
