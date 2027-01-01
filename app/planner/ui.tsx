import { en, t } from './locale';
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type FormEvent,
  type CSSProperties,
} from 'react';
import {
  Sun,
  Mountain,
  Flag,
  Clapperboard,
  Wallet,
  HeartPulse,
  NotebookTabs,
  CalendarDays,
  LayoutGrid,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Check,
  Trash2,
  Pencil,
  LoaderCircle,
  GripVertical,
  Flame,
  Calendar,
  ChevronDown,
  ListChecks,
  Bell,
  Dumbbell,
  type LucideIcon,
} from 'lucide-react';
import type { Journal, Edit, Preferences, Kind } from './schema';
import { type Stats } from './logic';
import { type Vault, type VaultState } from './vault';
import { addMonth, pretty, monthName, MAX_DAY, MIN_DAY, today, type Season, type Period } from './dates';

export const pages = {
  today: [t('今天', 'Today'), Sun],
  journey: [t('旅程', 'Journey'), Mountain],
  goals: [t('目标', 'Goals'), Flag],
  content: [t('创作', 'Content'), Clapperboard],
  money: [t('收支', 'Money'), Wallet],
  health: [t('健康', 'Health'), HeartPulse],
  reset: [t('月度回顾', 'Review'), NotebookTabs],
  calendar: [t('日历', 'Calendar'), CalendarDays],
  year: [t('年度', 'Year'), LayoutGrid],
  vision: [t('愿景板', 'Vision'), ImageIcon],
} as const;
export type Page = keyof typeof pages;
export const navItems = Object.keys(pages) as Page[];
export const kindIcon: Record<Kind, LucideIcon> = {
  event: Calendar,
  task: ListChecks,
  reminder: Bell,
  workout: Dumbbell,
};
type Action = () => void;
export type Sheet = { title: string; body: ReactNode; wide?: boolean; key: number };
type State = {
  journal: Journal;
  vault: Vault;
  session: VaultState;
  stats: Stats;
  year: number;
  season: Season;
  outfit: Season;
  period: Period;
  date: string;
  now: string;
  hour: number;
  page: Page;
  go: (p: Page, d?: string) => void;
  setDate: (d: string) => void;
  edit: (fn: Edit, message?: string, undo?: boolean) => boolean;
  prefs: (v: Partial<Preferences>, message?: string) => void;
  open: (title: string, content: ReactNode, wide?: boolean) => void;
  close: Action;
  confirm: (title: string, message: string, action: Action, verb?: string) => void;
  toast: (message: string, action?: Action, verb?: string) => void;
};
export const PlannerContext = createContext<State | null>(null);
export const usePlan = () => useContext(PlannerContext)!;

export function Dialog({ sheet, close }: { sheet: Sheet; close: Action }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const prev = document.activeElement;
    el.showModal();
    const focus = el.querySelector<HTMLElement>('[data-first]');
    if (focus && !matchMedia('(max-width:720px)').matches) {
      focus.focus();
      if (focus instanceof HTMLInputElement && focus.type === 'text') focus.select();
    }
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      el.close();
      if (prev instanceof HTMLElement && prev.isConnected) prev.focus({ preventScroll: true });
    };
  }, []);
  const start = useRef(false);
  return (
    <dialog
      ref={ref}
      aria-labelledby="sheet-heading"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      className={sheet.wide ? 'wide' : ''}
      onPointerDown={(e) => {
        start.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && start.current) close();
      }}
    >
      <div className="sheet">
        <header className="row between">
          <h2 id="sheet-heading">{sheet.title}</h2>
          <IconButton title={t('关闭', 'Close')} icon={X} onClick={close} />
        </header>
        <div className="sheet-body">{sheet.body}</div>
      </div>
    </dialog>
  );
}
export function Confirm({ message, action, verb }: { message: string; action: Action; verb: string }) {
  const { close } = usePlan();
  return (
    <>
      <p className="copy">{message}</p>
      <div className="row end">
        <button className="light" onClick={close}>
          {t('取消', 'Cancel')}
        </button>
        <button
          className="danger"
          onClick={() => {
            close();
            action();
          }}
        >
          {verb}
        </button>
      </div>
    </>
  );
}
export function IconButton({
  icon: Icon,
  title,
  onClick,
  cls = '',
  disabled = false,
  size = 18,
}: {
  icon: LucideIcon;
  title: string;
  onClick: Action;
  cls?: string;
  disabled?: boolean;
  size?: number;
}) {
  return (
    <button
      type="button"
      className={'icon ' + cls}
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon size={size} />
    </button>
  );
}
export function Add({
  children,
  onClick,
  primary = false,
  cls = '',
}: {
  children: ReactNode;
  onClick: Action;
  primary?: boolean;
  cls?: string;
}) {
  return (
    <button type="button" className={(primary ? 'primary' : 'chip') + ' ' + cls} onClick={onClick}>
      <Plus size={17} />
      {children}
    </button>
  );
}
export function CheckButton({ title, done, onClick }: { title: string; done: boolean; onClick: Action }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      className="checker"
      aria-label={title}
      title={done ? t('取消完成', 'Mark incomplete') : t('标为完成', 'Mark complete')}
      onClick={onClick}
    >
      <span>{done && <Check size={15} strokeWidth={2.7} />}</span>
    </button>
  );
}
export function EntryButtons({
  label,
  onEdit,
  onRemove,
}: {
  label: string;
  onEdit: Action;
  onRemove: Action;
}) {
  return (
    <div className="row tight tools">
      <IconButton icon={Pencil} title={t('编辑', 'Edit ') + label} onClick={onEdit} size={16} />
      <IconButton icon={Trash2} title={t('删除', 'Delete ') + label} onClick={onRemove} size={16} />
    </div>
  );
}
export function SaveRow({
  text = t('保存', 'Save'),
  onRemove,
  deleting = t('删除', 'Delete'),
  extra,
  busy = false,
  disabled = false,
}: {
  text?: string;
  onRemove?: Action;
  deleting?: string;
  extra?: ReactNode;
  busy?: boolean;
  disabled?: boolean;
}) {
  const { close } = usePlan();
  return (
    <div className="row form-actions">
      {onRemove && (
        <button type="button" className="text-danger" onClick={onRemove}>
          <Trash2 size={16} />
          {deleting}
        </button>
      )}
      {extra}
      <div className="row end push">
        <button type="button" className="light" onClick={close}>
          {t('取消', 'Cancel')}
        </button>
        <button type="submit" className="primary" disabled={busy || disabled}>
          {busy ? <LoaderCircle className="spin" size={19} /> : text}
        </button>
      </div>
    </div>
  );
}
export function Field({ children, title, sub }: { children: ReactNode; title: string; sub?: string }) {
  return (
    <label className="field">
      <span>
        {title}
        {sub && <small>{sub}</small>}
      </span>
      {children}
    </label>
  );
}
export function DateInput({
  date,
  change,
  label = t('日期', 'Date'),
  min = MIN_DAY,
  max = MAX_DAY,
  optional = false,
}: {
  date: string;
  change: (d: string) => void;
  label?: string;
  min?: string;
  max?: string;
  optional?: boolean;
}) {
  return (
    <input
      type="date"
      value={date}
      aria-label={label}
      required={!optional}
      min={min}
      max={max}
      onChange={(e) => change(e.target.value)}
    />
  );
}
export function Caption({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="row between caption">
      <h2>{title}</h2>
      {children}
    </div>
  );
}
export function Card({ children, cls = '', id }: { children: ReactNode; cls?: string; id?: string }) {
  return (
    <article className={'glass card ' + cls} id={id}>
      {children}
    </article>
  );
}
export function StatStrip() {
  const { stats, go, open, page } = usePlan();
  const compact = stats.streak >= 100 || stats.points >= 10000 || stats.level >= 100;
  const handle = () =>
    page === 'journey' ? open(t('旅程记录', 'Points history'), <PointDetails />) : go('journey');
  return (
    <button
      type="button"
      aria-label={t(
        `连续 ${stats.streak} 天，${stats.points} 积分，等级 ${stats.level}。查看旅程`,
        `${stats.streak}-day streak, ${stats.points} points, level ${stats.level}. View journey`,
      )}
      className={'stat-strip' + (compact ? ' crowded' : '')}
      onClick={handle}
    >
      <span className="glass">
        <Flame size={17} fill="#f8a642" color="#de6f37" strokeWidth={1.4} />
        {en ? (
          <>
            <b>{stats.streak}</b> {compact ? 'days' : 'day streak'}
          </>
        ) : (
          <>
            <i className="streak-text">连续</i>
            <b>{stats.streak}</b> 天
          </>
        )}
      </span>
      <span className="glass">
        <b>{stats.points}</b> {t('积分', compact ? 'pts' : 'points')}
      </span>
      <span className="glass">
        {en ? (
          <>
            {compact ? 'Lv.' : 'Level'} <b>{stats.level}</b>
          </>
        ) : (
          <>
            <b>{stats.level}</b> 级
          </>
        )}
      </span>
    </button>
  );
}
export function PointDetails() {
  const { stats, go } = usePlan();
  const days = Object.entries(stats.days).sort(([a], [b]) => b.localeCompare(a));
  return (
    <div className="stack">
      <p className="sub">
        {t('每天的积分随打卡记录一起更新。', 'Your points update as you check things off.')}
      </p>
      {days.length ? (
        days.map(([day, record]) => (
          <button key={day} className="list-link" onClick={() => go('today', day)}>
            <span>
              {pretty(day)}
              {record.top ? t(' · 登顶', ' · Summit') : ''}
            </span>
            <b>
              {record.points} {t('分', 'pts')}
            </b>
          </button>
        ))
      ) : (
        <button className="primary" onClick={() => go('today')}>
          {t('去完成第一项计划', 'Get started')}
        </button>
      )}
    </div>
  );
}
export function Heading({ sub, children, label }: { sub: string; children?: ReactNode; label?: string }) {
  const { page } = usePlan();
  return (
    <header className="page-heading">
      <div>
        <h1>{label || pages[page][0]}</h1>
        <p>{sub}</p>
      </div>
      <div className="stack head-right">
        <StatStrip />
        {children}
      </div>
    </header>
  );
}
export function MonthMover({ value, set }: { value: string; set: (m: string) => void }) {
  return (
    <div className="row tight mover">
      <IconButton
        title={t('上个月', 'Previous month')}
        icon={ChevronLeft}
        onClick={() => set(addMonth(value, -1))}
        disabled={value <= '1900-01'}
      />
      <label className="month-label">
        {monthName(value)}
        <input
          type="month"
          min="1900-01"
          max="2199-12"
          aria-label={t('切换月份', 'Choose month')}
          value={value}
          onClick={(e) => {
            try {
              e.currentTarget.showPicker();
            } catch {}
          }}
          onChange={(e) => {
            const m = e.target.value;
            if (m && e.target.validity.valid) set(m);
          }}
        />
      </label>
      <IconButton
        title={t('下个月', 'Next month')}
        icon={ChevronRight}
        onClick={() => set(addMonth(value, 1))}
        disabled={value >= '2199-12'}
      />
    </div>
  );
}
export function DayChooser() {
  const { date, setDate, close } = usePlan();
  const [day, set] = useState(date);
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        setDate(day);
        close();
      }}
    >
      <Field title={t('选择日期', 'Choose date')}>
        <DateInput date={day} change={set} />
      </Field>
      <SaveRow
        extra={
          <button
            type="button"
            className="link"
            onClick={() => {
              setDate(today());
              close();
            }}
          >
            {t('回到今天', 'Back to today')}
          </button>
        }
        text={t('查看', 'View')}
      />
    </form>
  );
}
export function Bars({ value, label }: { value: number; label?: string }) {
  const percent = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div
      className="bar"
      role="progressbar"
      aria-label={label || t('完成进度', 'Progress')}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <i style={{ width: percent + '%' }} />
    </div>
  );
}
export function Ring({
  value,
  children,
  large = false,
}: {
  value: number;
  children: ReactNode;
  large?: boolean;
}) {
  return (
    <span
      className={'ring' + (large ? ' big' : '')}
      style={{ '--progress': Math.round(value) + '%' } as CSSProperties}
    >
      <b>{children}</b>
    </span>
  );
}
export function Empty({
  children,
  icon: Icon,
  action,
}: {
  children: ReactNode;
  icon: LucideIcon;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <Icon size={27} />
      <p>{children}</p>
      {action}
    </div>
  );
}
export const stop = (fn: () => void) => (event: FormEvent) => {
  event.preventDefault();
  fn();
};
export function Reorder({
  label,
  index,
  size,
  move,
}: {
  label: string;
  index: number;
  size: number;
  move: (i: number) => void;
}) {
  return (
    <div className="row tight reorder">
      <IconButton
        icon={ChevronDown}
        title={t('前移', 'Move up ') + label}
        onClick={() => move(index - 1)}
        disabled={index === 0}
        cls="flip"
        size={16}
      />
      <IconButton
        icon={ChevronDown}
        title={t('后移', 'Move down ') + label}
        onClick={() => move(index + 1)}
        disabled={index === size - 1}
        size={16}
      />
    </div>
  );
}
export const Handle = () => (
  <span className="handle" title={t('拖动排序', 'Drag to reorder')}>
    <GripVertical size={16} />
  </span>
);
