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
        <span>四季</span>
        <button
          className={'auto-season' + (automatic ? ' on' : '')}
          title="按所选日期自动切换季节"
          aria-pressed={automatic}
          onClick={() =>
            prefs({ season: automatic ? season : 'auto' }, automatic ? '已固定当前季节' : '季节跟随日期变化')
          }
        >
          <CalendarDays size={13} />
          {automatic ? '随日期' : '自动'}
        </button>
      </div>
      <div className="season-options" role="group" aria-label="切换季节">
        {seasons.map((s) => {
          const Glyph = seasonGlyph[s];
          return (
            <button
              key={s}
              aria-pressed={season === s}
              aria-label={seasonNames[s] + '季'}
              title={'切换到' + seasonNames[s] + '季'}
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
          outfit === 'auto' ? '服装已随季节切换' : '已换上' + outfitName[outfit],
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
        跟随季节自动换装
      </label>
      <SaveRow text="穿这套" />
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
      <Field title="计划年份">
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
      <p className="hint">年份用于年度关键词、旅程和年度视图。自动模式在每年 12 月提前开启下一年。</p>
      <SaveRow
        text="选定"
        extra={
          <button
            type="button"
            className="link"
            onClick={() => {
              prefs({ year: null });
              close();
            }}
          >
            自动（{planningYear(date)} 年）
          </button>
        }
      />
    </form>
  );
}
export const statusNames = {
  loading: '读取中',

  local: '已存本机',
  failed: '保存失败',

  blocked: '无法读取',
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
      setErr(e instanceof Error ? e.message : '操作未成功，请再试一次。');
    } finally {
      setBusy('');
    }
  }
  const { status, detail, written } = session;
  const message = written ? new Date(written).toLocaleString('zh-CN', { hour12: false }) : '还没有修改记录';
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
        <p className="hint">数据保存在当前浏览器里。换设备或清理浏览数据前，请先导出备份。</p>
        {detail && <p className="error">{detail}</p>}
      </div>
      <div className="row between">
        <h3>手帐备份</h3>
      </div>
      <p className="hint">备份包含所有日期的记录、个人设置和愿景板照片，请妥善保存。</p>
      <div className="pair">
        <button
          type="button"
          className="primary"
          disabled={!!busy}
          onClick={() => void run('正在导出', () => vault.backup())}
        >
          <Download size={17} />
          导出备份
        </button>
        <button type="button" className="light" disabled={!!busy} onClick={() => file.current?.click()}>
          <FileUp size={17} />
          导入备份
        </button>
      </div>
      <input
        hidden
        type="file"
        ref={file}
        aria-label="选择备份"
        accept=".json,application/json"
        onChange={(e) => {
          const selected = e.target.files?.[0];
          e.target.value = '';
          prepare(undefined);
          if (selected) void run('正在检查备份', async () => prepare(await parseBackup(selected)));
        }}
      />
      {restore && (
        <div className="inset stack">
          <b>{restore.data.prefs.name} 的备份</b>
          <p>
            内含 {restore.data.entries.length} 条安排、{restore.data.habits.length} 个习惯和{' '}
            {restore.data.visions.length} 张愿景卡。恢复后将替换当前记录。
          </p>
          <button
            className="danger"
            type="button"
            disabled={!!busy}
            onClick={() =>
              void run('正在导入', async () => {
                await vault.restore(restore);
                toast('备份已恢复');
                close();
              })
            }
          >
            确认替换并恢复
          </button>
          <button className="link" type="button" onClick={() => prepare(undefined)}>
            取消导入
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
    if (!('Notification' in window)) return setErr('当前浏览器不支持系统通知，仍可在手帐内接收提醒。');
    try {
      const result = await Notification.requestPermission();
      if (result === 'granted') {
        prefs({ alerts: true });
        setErr('');
      } else setErr('浏览器未允许通知，仍会在手帐内提醒。');
    } catch {
      setErr('请在浏览器的站点设置中允许通知。');
    }
  }
  const commit = () => {
    if (name.trim() && name.trim() !== v.name) prefs({ name: name.trim() });
  };
  return (
    <div className="stack settings">
      <form className="inline-form" onSubmit={stop(commit)}>
        <input
          aria-label="昵称"
          maxLength={24}
          value={name}
          onChange={(e) => set(e.target.value)}
          placeholder="怎么称呼你"
          required
        />
        <button className="primary" disabled={!name.trim() || name.trim() === v.name}>
          修改昵称
        </button>
      </form>
      <div className="inset">
        <SeasonSwitch />
      </div>
      <div className="row between wrap">
        <b>山间光线</b>
        <Daylight />
      </div>
      <button className="list-link" onClick={() => open('换装', <Wardrobe />)}>
        <span className="row">
          <Shirt size={19} />
          登山装扮
        </span>
        <span className="row">
          {outfitNames[v.avatar ?? 'female'][outfit]} <ChevronRight size={16} />
        </span>
      </button>
      <button className="list-link" onClick={() => open('选择计划年份', <YearPicker />)}>
        <span>计划年份</span>
        <span className="row">
          {year} 年{v.year ? '' : ' · 自动'} <ChevronRight size={16} />
        </span>
      </button>
      <label className="row between">
        每周开始于
        <select
          className="inline-select"
          value={v.weekStart}
          onChange={(e) => prefs({ weekStart: e.target.value === '0' ? 0 : 1 })}
        >
          <option value="1">星期一</option>
          <option value="0">星期日</option>
        </select>
      </label>
      <label className="checkline between">
        景色与登山动画
        <input type="checkbox" checked={v.motion} onChange={() => prefs({ motion: !v.motion })} />
      </label>
      <label className="checkline between">
        手帐打开时发送浏览器提醒
        <input type="checkbox" checked={v.alerts} onChange={() => void alerts()} />
      </label>
      {err && <p className="error">{err}</p>}
      <button className="list-link" onClick={() => open('数据与备份', <DataSettings />)}>
        <span className="row">
          <HardDrive size={19} />
          数据与备份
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
        完成
      </button>
    </div>
  );
}
