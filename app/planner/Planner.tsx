import { studioDemo } from './seed';
import { dashboardTitle, en, t } from './locale';
('use client');
import {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  ChevronDown,
  Palette,
  CircleCheck,
  Menu,
  MessagesSquare,
  Search,
  Settings2,
  Plus,
  X,
  AlertCircle,
} from 'lucide-react';
import { originalLook, paint } from './palette';
import { Scene, Garden } from './Scene';
import { Welcome } from './Profile';
import { PhoneNavigation } from './PhoneNavigation';
import { usePortrait } from './PortraitScene';
import { due, overview, daily } from './logic';
import { today, clampDay, periodAt, planningYear, seasonAt, timeNow, seasonNames, isDate } from './dates';
import { type Edit, type Preferences } from './schema';
import {
  PlannerContext,
  Confirm,
  Dialog,
  usePlan,
  IconButton,
  navItems,
  pages,
  type Sheet,
  type Page,
} from './ui';
import { Vault } from './vault';
import {
  SeasonSwitch,
  Settings,
  YearPicker,
  DataSettings,
  seasonGlyph,
  statusNames,
  Wardrobe,
} from './Settings';
import Today from './Today';
import { OtherPage, Assistant } from './Views';
import { EntryForm } from './Entries';

const digits = [
  '01110 10001 10011 10101 11001 10001 01110',
  '00100 01100 00100 00100 00100 00100 01110',
  '01110 10001 00001 00110 01000 10000 11111',
  '11110 00001 00001 01110 00001 00001 11110',
  '00010 00110 01010 10010 11111 00010 00010',
  '11111 10000 10000 11110 00001 00001 11110',
  '01110 10000 10000 11110 10001 10001 01110',
  '11111 00001 00010 00010 00100 01000 01000',
  '01110 10001 10001 01110 10001 10001 01110',
  '01110 10001 10001 01111 00001 00001 01110',
];
digits[0] = '00100 01010 10001 10001 10001 01010 00100';
function YearLogo() {
  const { year, open } = usePlan();
  const d = String(year)
    .split('')
    .map((n, i) =>
      digits[+n]
        .split(' ')
        .map((row, y) =>
          row
            .split('')
            .map((v, x) => (v === '1' ? 'M' + (i * 42 + x * 7.2) + ' ' + y * 7.2 + 'h5.7v5.7h-5.7Z' : ''))
            .join(''),
        )
        .join(''),
    )
    .join('');
  return (
    <button
      className="year-logo"
      aria-label={t(`${year} 年，选择计划年份`, `${year}, choose planning year`)}
      title={t('选择计划年份', 'Choose planning year')}
      onClick={() => open(t('选择计划年份', 'Choose planning year'), <YearPicker />)}
    >
      <svg viewBox="0 0 162 50" aria-hidden="true">
        <path d={d} fill="currentColor" />
      </svg>
    </button>
  );
}

function Nav({ mobile = false }: { mobile?: boolean }) {
  const { go, page } = usePlan();
  return (
    <nav className={'nav' + (mobile ? ' popnav' : '')} aria-label={t('手帐页面', 'Dashboard pages')}>
      {navItems.map((p) => {
        const [title, Icon] = pages[p];
        return (
          <a
            key={p}
            href={'#' + p}
            aria-current={page === p ? 'page' : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              go(p, p === 'today' ? today() : undefined);
            }}
          >
            <Icon size={19} />
            <span>{title}</span>
          </a>
        );
      })}
    </nav>
  );
}
function SaveStatus() {
  const { session, open } = usePlan();
  const ok = session.status === 'local';
  return (
    <button
      className={'save-state ' + (!ok ? 'caution' : '')}
      onClick={() => open(t('数据与备份', 'Data & backups'), <DataSettings />)}
    >
      {!ok && <AlertCircle size={16} />}
      {statusNames[session.status]}
    </button>
  );
}
function NavPanel() {
  const { open } = usePlan();
  return (
    <div className="stack">
      <Nav mobile />
      <div className="inset">
        <SeasonSwitch />
      </div>
      <div className="row between">
        <SaveStatus />
        <button className="chip" onClick={() => open(t('手帐设置', 'Settings'), <Settings />)}>
          <Settings2 size={17} />
          {t('设置', 'Settings')}
        </button>
      </div>
    </div>
  );
}
function Navigation() {
  const { open, season, page, go, date } = usePlan();
  const showSettings = () => open(t('手帐设置', 'Settings'), <Settings />);
  const showAll = () => open(t('我的手帐', 'My dashboard'), <NavPanel />);
  const Glyph = seasonGlyph[season];
  const portrait = usePortrait();
  if (portrait) return <PhoneNavigation status={<SaveStatus />} yearLogo={<YearLogo />} all={showAll} />;
  return (
    <>
      <aside className="glass sidebar">
        <YearLogo />
        <Nav />
        <div className="sidebottom">
          <SeasonSwitch mini />
          <div className="row between sidefoot">
            <SaveStatus />
            <IconButton
              title={t('角色与配色', 'Character & colors')}
              icon={Palette}
              onClick={() => open(t('角色与配色', 'Character & colors'), <Wardrobe />)}
            />
            <IconButton title={t('手帐设置', 'Settings')} icon={Settings2} onClick={showSettings} />
          </div>
        </div>
      </aside>
      <div className="mobile-bar">
        <YearLogo />
        <div className="row tight">
          <button
            className="mini-season"
            onClick={() =>
              open(
                t('四季与换装', 'Seasons & outfits'),
                <div className="stack">
                  <SeasonSwitch />
                  <button
                    className="light"
                    onClick={() => open(t('角色与配色', 'Character & colors'), <Wardrobe />)}
                  >
                    {t('角色与配色', 'Character & colors')}
                  </button>
                  <button className="chip" onClick={showSettings}>
                    {t('手帐设置', 'Settings')}
                  </button>
                </div>,
              )
            }
          >
            <Glyph size={16} />
            {seasonNames[season]}
            {!en && '季'}
            <ChevronDown size={14} />
          </button>
          <IconButton
            title={t('搜索手帐', 'Search')}
            icon={Search}
            onClick={() => open(t('手帐助手', 'Dashboard assistant'), <Assistant />)}
          />
          <IconButton icon={Settings2} title={t('手帐设置', 'Settings')} onClick={showSettings} />
        </div>
      </div>
      <nav className="mobile-dock" aria-label={t('快捷导航', 'Quick navigation')}>
        {(['today', 'journey', 'add', 'calendar', 'menu'] as const).map((n) => {
          const [label, Icon] =
            n === 'add'
              ? ([t('添加', 'Add'), Plus] as const)
              : n === 'menu'
                ? ([t('全部', 'More'), Menu] as const)
                : pages[n];
          const active = n === page || (n === 'menu' && !['today', 'journey', 'calendar'].includes(page));
          return (
            <button
              key={n}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              onClick={() =>
                n === 'menu'
                  ? showAll()
                  : n === 'add'
                    ? open(t('添加安排', 'Add a plan'), <EntryForm day={date} kind="task" />)
                    : go(n, n === 'today' ? today() : undefined)
              }
            >
              <Icon size={22} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
const locationFromURL = () => {
  const [p, d] = location.hash.slice(1).split('/');
  return {
    page: navItems.includes(p as Page) ? (p as Page) : ('today' as Page),
    date: d && isDate(d) ? d : today(),
  };
};
type Toast = { message: string; action?: () => void; verb?: string };
function ReminderWatcher() {
  const { journal, toast, go } = usePlan();
  const delivered = useRef(new Set<string>());
  const lastCheck = useRef({ day: today(), time: timeNow() });
  useEffect(() => {
    function tick() {
      const now = today(),
        time = timeNow();
      const since = lastCheck.current.day === now ? lastCheck.current.time : '00:00';
      lastCheck.current = { day: now, time };
      const dueNow = journal.entries.filter(
        (e) =>
          e.kind === 'reminder' &&
          !!e.time &&
          (e.time === time || (e.time > since && e.time <= time)) &&
          due(e, now) &&
          !e.done.includes(now) &&
          !delivered.current.has(e.id + now + e.time),
      );
      if (!dueNow.length) return;
      const text = dueNow.map((s) => s.title).join(t('、', ', '));
      dueNow.forEach((e) => delivered.current.add(e.id + now + e.time));
      toast(t('提醒 · ', 'Reminder · ') + text, () => go('today', now), t('查看', 'View'));
      if (journal.prefs.alerts && 'Notification' in window && Notification.permission === 'granted') {
        try {
          const n = new Notification(dashboardTitle + ' · ' + time, {
            body: text,
            tag: 'four-seasons-' + now + time,
          });
          n.onclick = () => {
            window.focus();
            go('today', now);
            n.close();
          };
        } catch {}
      }
    }
    tick();
    const timer = setInterval(tick, 15000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [journal, toast, go]);
  return null;
}

export default function Planner() {
  const vault = useMemo(() => new Vault(), []);
  const session = useSyncExternalStore(vault.subscribe, vault.snapshot, vault.initial);
  const journal = session.data;
  const [mounted, setMounted] = useState(false);
  const [page, setPage] = useState<Page>('today');
  const [date, setDay] = useState(today);
  const [clock, setClock] = useState({ now: '', hour: 18 });
  const now = clock.now,
    hour = clock.hour;
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [notice, setNotice] = useState<Toast | null>(null);
  const [reduce, setReduce] = useState(false);
  const seq = useRef(0);
  const open = useCallback(
    (title: string, body: ReactNode, wide = false) => setSheet({ title, body, wide, key: ++seq.current }),
    [],
  );
  const close = useCallback(() => setSheet(null), []);
  const confirm = useCallback(
    (title: string, msg: string, act: () => void, verb: string = t('删除', 'Delete')) =>
      open(title, <Confirm message={msg} action={act} verb={verb} />),
    [open],
  );
  const toast = useCallback(
    (message: string, action?: () => void, verb?: string) => setNotice({ message, action, verb }),
    [],
  );
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.action ? 6500 : 2350);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    const read = () => {
      const loc = locationFromURL();
      setDay(loc.date);
      setPage(loc.page);
      setSheet(null);
      window.scrollTo(0, 0);
    };
    read();
    if (studioDemo && !location.hash) open(t('角色与配色', 'Character & colors'), <Wardrobe startUpload />);
    setMounted(true);
    const motion = matchMedia('(prefers-reduced-motion: reduce)'),
      readMotion = () => setReduce(motion.matches);
    readMotion();
    motion.addEventListener('change', readMotion);
    let last = today();
    function update() {
      const current = today();
      setClock({ now: current, hour: new Date().getHours() });
      if (last !== current) {
        const old = last;
        setDay((d) => (d === old ? current : d));
        last = current;
      }
    }
    update();
    const timer = setInterval(update, 35000);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('hashchange', read);
    const unsub = vault.start();
    return () => {
      window.removeEventListener('hashchange', read);
      document.removeEventListener('visibilitychange', update);
      motion.removeEventListener('change', readMotion);
      clearInterval(timer);
      unsub();
    };
  }, [vault]);
  const go = useCallback(
    (next: Page, d?: string) => {
      close();
      const day = clampDay(d || date);
      setDay(day);
      setPage(next);
      const url = '#' + next + (day === today() ? '' : '/' + day);
      if (location.hash !== url) history.pushState({ fromJournal: true }, '', url);
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [date, close],
  );
  const setDate = useCallback(
    (d: string) => {
      if (!isDate(d)) return;
      setDay(d);
      history.replaceState(history.state, '', '#' + page + (d === today() ? '' : '/' + d));
    },
    [page],
  );
  const v = journal.prefs;
  const year = v.year || Math.min(2199, planningYear(date));
  const stats = useMemo(() => overview(journal, now), [journal, now]);
  const season = v.season === 'auto' ? seasonAt(date) : v.season;
  const avatar = v.avatar ?? 'female';
  const chosenOutfit = avatar === 'male' ? v.maleOutfit : v.outfit;
  const outfit = chosenOutfit === 'auto' ? season : chosenOutfit;
  const period = v.period === 'auto' ? periodAt(hour) : v.period;
  const look = v.appearance || originalLook;
  const colors = useMemo(() => paint(look, season, period, v.portrait), [look, season, period, v.portrait]);
  const home = page === 'today';
  const motion = v.motion && !reduce;
  const { percent } = daily(journal, date);
  useEffect(() => {
    if (mounted) document.title = (home ? '' : pages[page][0] + ' · ') + dashboardTitle;
  }, [home, page, mounted]);
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (v.avatar && !sheet && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open(t('手帐助手', 'Dashboard assistant'), <Assistant />);
      }
    }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [sheet, open, v.avatar]);
  const edit = useCallback(
    (fn: Edit, message?: string, undo = false) => {
      try {
        const prev = vault.snapshot().data;
        vault.edit(fn);
        const after = vault.snapshot().data;
        if (message) {
          const revert = () => {
            if (vault.snapshot().data !== after) {
              toast(
                t(
                  '之后有新修改，已保留最新记录。',
                  'You made changes after this edit. Your latest version is safe.',
                ),
              );
              return;
            }
            vault.edit((d) => Object.assign(d, prev));
            toast(t('已撤销', 'Undone'));
          };
          toast(message, undo ? revert : undefined, t('撤销', 'Undo'));
        }
        return true;
      } catch (e) {
        toast(e instanceof Error ? e.message : t('请检查输入内容', 'Check your entries and try again.'));
        return false;
      }
    },
    [vault, toast],
  );
  const prefs = useCallback(
    (p: Partial<Preferences>, message?: string) => {
      edit((d) => Object.assign(d.prefs, p), message);
    },
    [edit],
  );

  if (!mounted || !session.ready)
    return (
      <div className="opening">
        <div className="tiny-range" />
        <h2>{dashboardTitle}</h2>
        {session.detail ? (
          <>
            <p>{session.detail}</p>
            <button className="primary" onClick={() => location.reload()}>
              {t('重新打开', 'Try again')}
            </button>
          </>
        ) : (
          <p>{t('正在打开手帐…', 'Opening dashboard…')}</p>
        )}
      </div>
    );
  return (
    <PlannerContext.Provider
      value={{
        vault,
        journal,
        session,
        year,
        stats,
        date,
        now,
        hour,
        season,
        period,
        outfit,
        page,
        go,
        setDate,
        open,
        close,
        confirm,
        edit,
        prefs,
        toast,
      }}
    >
      <div
        className={'planner ' + (home ? 'home' : 'inside') + (motion ? '' : ' still')}
        data-season={season}
        data-period={period}
        data-art={look.art}
        data-palette={look.mode}
        style={colors}
      >
        <Garden home={home} />
        {home && (
          <Scene
            period={period}
            season={season}
            percent={percent}
            avatar={avatar}
            photo={v.portrait?.active ? v.portrait : undefined}
            book={look.art === 'storybook'}
            outfit={outfit}
            motion={motion}
            wardrobe={() => open(t('角色与配色', 'Character & colors'), <Wardrobe />)}
          />
        )}
        <div className="layout">
          <Navigation />
          <main key={page} className="main">
            {home ? <Today /> : <OtherPage page={page} />}
          </main>
        </div>
        <button
          className="assistant"
          aria-label={t('手帐助手', 'Dashboard assistant')}
          title={t('手帐助手', 'Dashboard assistant')}
          onClick={() => open(t('手帐助手', 'Dashboard assistant'), <Assistant />)}
        >
          <MessagesSquare size={22} />
        </button>
        {v.avatar === null ? <Welcome /> : sheet && <Dialog key={sheet.key} sheet={sheet} close={close} />}
        {notice && (
          <div className="toast" role="status">
            <CircleCheck size={18} />
            <span>{notice.message}</span>
            {notice.action && (
              <button
                onClick={() => {
                  setNotice(null);
                  notice.action?.();
                }}
              >
                {notice.verb}
              </button>
            )}
            <IconButton
              icon={X}
              title={t('关闭消息', 'Dismiss')}
              size={15}
              onClick={() => setNotice(null)}
            />
          </div>
        )}
        {session.status === 'failed' && (
          <button
            className="status-alert"
            onClick={() => open(t('数据与备份', 'Data & backups'), <DataSettings />)}
          >
            <AlertCircle size={17} />
            {statusNames[session.status]} · {session.detail}
          </button>
        )}
        <ReminderWatcher />
      </div>
    </PlannerContext.Provider>
  );
}
