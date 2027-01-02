import { useRef, useSyncExternalStore } from 'react';
import { Activity, ChevronRight, FileUp, FolderOpen } from 'lucide-react';
import { Card, usePlan } from './ui';
import { t, en } from './locale';
import { readUsage, type Reading } from './usage';

type Picker = (options: {
  types: { description: string; accept: Record<string, string[]> }[];
  multiple: false;
}) => Promise<FileSystemFileHandle[]>;
const picker =
  typeof window === 'undefined'
    ? undefined
    : (window as Window & { showOpenFilePicker?: Picker }).showOpenFilePicker;
const title = t('AI 额度', 'AI usage');
const guide =
  'https://github.com/Momoai-create/2027-personal-dashboard/blob/main/docs/ai-usage' +
  (en ? '.en' : '') +
  '.md';
const pref =
  'dashboard-ai-usage.v1' +
  (typeof location !== 'undefined' && new URLSearchParams(location.search).get('demo') === 'studio'
    ? '.demo'
    : '');
function preference() {
  try {
    return localStorage.getItem(pref) === 'on';
  } catch {
    return false;
  }
}
type State = { enabled: boolean; readings: Reading[]; error: string; live: boolean; now: number };
const initial: State = { enabled: false, readings: [], error: '', live: false, now: 0 };
let state = { ...initial, enabled: preference() };
let handle: FileSystemFileHandle | undefined;
let timer: number | undefined;
let generation = 0;
const subscriptions = new Set<() => void>();
const snapshot = () => state;
const subscribe = (callback: () => void) => {
  subscriptions.add(callback);
  schedule();
  return () => {
    subscriptions.delete(callback);
    schedule();
  };
};
const useUsage = () => useSyncExternalStore(subscribe, snapshot, () => initial);
function update(patch: Partial<State>) {
  state = { ...state, ...patch, now: Math.floor(Date.now() / 1000) };
  subscriptions.forEach((refresh) => refresh());
  schedule();
}
function schedule() {
  if (typeof document === 'undefined') return;
  const active = subscriptions.size > 0 && state.enabled && (handle || state.readings.length > 0);
  if (!active) {
    window.clearInterval(timer);
    timer = undefined;
    document.removeEventListener('visibilitychange', tick);
  } else if (timer === undefined) {
    timer = window.setInterval(tick, 10000);
    document.addEventListener('visibilitychange', tick);
  }
}
function toggle(enabled: boolean) {
  ++generation;
  handle = undefined;
  try {
    if (enabled) localStorage.setItem(pref, 'on');
    else localStorage.removeItem(pref);
  } catch {
    /* Session only */
  }
  update({ ...initial, enabled });
}
function tick() {
  if (document.hidden || !state.enabled) return;
  if (handle) void load(handle);
  else update({});
}
async function load(source: FileSystemFileHandle | File) {
  const token = ++generation;
  handle = 'getFile' in source ? source : undefined;
  try {
    const file = 'getFile' in source ? await source.getFile() : source;
    if (!/\.json$/i.test(file.name) || file.size > 4 * 1024 * 1024) throw Error();
    const readings = readUsage(await file.text());
    if (token === generation && state.enabled) update({ readings, live: !!handle, error: '' });
  } catch {
    if (token !== generation || !state.enabled) return;
    update({
      readings: [],
      live: false,
      error: t(
        '无法读取额度。请选择助手生成的 JSON 或 Token Monitor 导出文件（4 MB 以内）。',
        'Choose a valid helper or Token Monitor JSON file under 4 MB.',
      ),
    });
  }
}
async function connect() {
  if (!picker) return;
  const version = generation;
  try {
    const [file] = await picker.call(window, {
      multiple: false,
      types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }],
    });
    if (file && state.enabled) await load(file);
  } catch (error) {
    if ((error as Error)?.name !== 'AbortError' && generation === version)
      update({
        error: t('无法连接文件，可以改用导入快照。', 'Connection unavailable. Try importing a snapshot.'),
      });
  }
}
const time = (sec: number) =>
  new Date(sec * 1000).toLocaleString(en ? 'en-US' : 'zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
function label({ minutes, kind }: Reading['windows'][number]) {
  if (minutes === 10080 || kind === 'weekly') return t('每周', 'Weekly');
  if (minutes === 1440 || kind === 'daily') return t('每天', 'Daily');
  if (minutes && minutes % 60 === 0) return minutes / 60 + t(' 小时', 'h');
  if (minutes) return minutes + t(' 分钟', 'min');
  return kind === 'billing' ? t('账期', 'Billing cycle') : t('当前时段', 'Session');
}
function Report({ s }: { s: State }) {
  if (s.error)
    return (
      <p className="error" role="alert">
        {s.error}
      </p>
    );
  if (!s.readings.length)
    return (
      <p className="sub">
        {t(
          '尚未连接额度文件。刷新或重新打开页面后需要重新选择。',
          'Select a usage file for this tab. Reconnect after reloading.',
        )}
      </p>
    );
  return (
    <div className="usage-report">
      {s.readings.map((r) => {
        const stale = s.now - r.updatedAt > 180;
        return (
          <section key={r.provider}>
            <div className="row between wrap">
              <strong>{r.provider === 'claude' ? 'Claude Code' : 'Codex'}</strong>
              <small>
                {!s.live
                  ? t('快照', 'Snapshot')
                  : stale
                    ? t('暂无新数据', 'Last known')
                    : t('已连接', 'Connected')}{' '}
                · {time(r.updatedAt)}
              </small>
            </div>
            {r.windows.map((w, i) => {
              const expired = !!w.resetsAt && w.resetsAt <= s.now;
              const used = Number(w.usedPercent.toFixed(1));
              return (
                <div key={i} className="quota-window">
                  <div className="row between wrap">
                    <b>{label(w)}</b>
                    <span>
                      {expired
                        ? t('已到重置时间，等待读数', 'Reset due · awaiting update')
                        : t('已用 ', 'Used ') +
                          used +
                          '% · ' +
                          t('剩余 ', 'Left ') +
                          Number((100 - used).toFixed(1)) +
                          '%'}
                    </span>
                  </div>
                  {!expired && (
                    <>
                      <progress
                        max="100"
                        value={used}
                        aria-label={label(w)}
                        className={used >= 85 ? 'quota-high' : ''}
                      />
                      {w.resetsAt && (
                        <small>
                          {t('重置时间 ', 'Resets ')}
                          {time(w.resetsAt)}
                        </small>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
function UsagePanel() {
  const s = useUsage();
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="stack usage-panel">
      <label className="checkline between">
        {t('在今天显示 AI 额度', 'Show AI usage on Today')}
        <input type="checkbox" checked={s.enabled} onChange={(e) => toggle(e.target.checked)} />
      </label>
      <p className="sub">
        {t(
          '用本机助手获取 Codex 或 Claude Code 的额度，再选取 dashboard-usage.json。只在本页读取文件，不需要填写密钥。',
          'Use the local helper for Codex or Claude Code, then choose dashboard-usage.json. Read in this tab only. No keys required.',
        )}
      </p>
      <a href={guide} target="_blank" rel="noreferrer">
        {t('查看配置步骤与下载助手', 'Set up and download the helper')} ↗
      </a>
      {s.enabled && (
        <>
          <div className="row wrap">
            {picker && (
              <button type="button" className="primary" onClick={() => void connect()}>
                <FolderOpen size={16} />
                {t('连接文件', 'Connect file')}
              </button>
            )}
            <button type="button" className="light" onClick={() => input.current?.click()}>
              <FileUp size={16} />
              {t('导入快照', 'Import snapshot')}
            </button>
            <input
              hidden
              ref={input}
              type="file"
              accept=".json,application/json"
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                e.currentTarget.value = '';
                if (f) void load(f);
              }}
            />
          </div>
          <p className="sub">
            {picker
              ? t(
                  '连接后，页面在前台时每 10 秒检查一次文件。导入快照只读一次。',
                  'A connected file is checked every 10 seconds while visible. Snapshots are read once.',
                )
              : t(
                  '当前浏览器支持一次性快照。自动更新请用电脑端 Chrome 或 Edge。',
                  'Snapshots only in this browser. For updates, use Chrome or Edge on desktop.',
                )}
          </p>
          <Report s={s} />
        </>
      )}
    </div>
  );
}
function usePanel() {
  const { open } = usePlan();
  return () => open(title, <UsagePanel />);
}
export function UsageSettings() {
  const show = usePanel();
  const s = useUsage();
  return (
    <button type="button" className="list-link" onClick={show}>
      <span className="row">
        <Activity size={19} />
        {title}
      </span>
      <span className="row">
        {s.enabled ? t('开启', 'On') : t('关闭', 'Off')} <ChevronRight size={16} />
      </span>
    </button>
  );
}
export function UsageCard() {
  const s = useUsage();
  const show = usePanel();
  if (!s.enabled) return null;
  return (
    <Card cls="usage-card">
      <div className="row between">
        <h2 className="row">
          <Activity size={19} />
          {title}
        </h2>
        <button type="button" className="chip" onClick={show}>
          {s.readings.length ? t('管理', 'Manage') : t('选择文件', 'Choose file')}
          <ChevronRight size={15} />
        </button>
      </div>
      <Report s={s} />
    </Card>
  );
}
