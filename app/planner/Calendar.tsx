import { en, t } from './locale';
import { useState, type CSSProperties, type ReactNode } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  ChevronDown,
  Flag,
  Clapperboard,
  Wallet,
  Heart,
  ArrowUpRight,
  Star,
  Dumbbell,
  RefreshCcw,
} from 'lucide-react';
import { Heading, Card, Caption, IconButton, Add, Empty, DayChooser, usePlan } from './ui';
import { EntryLine, EntryForm, HabitForm, HabitLine, PriorityLine, PriorityForm } from './Entries';
import { GoalForm, PostForm, StepLine, StepForm } from './Projects';
import { TransactionForm, TransactionLine, categoryName } from './Life';
import {
  pretty,
  monthName,
  addMonth,
  addDay,
  isDate,
  firstOfWeek,
  rangeDays,
  calendarDays,
  short,
  weekName,
  weekDay,
  money,
} from './dates';
import { daily, dayNames, achieved, stages } from './logic';

const filters = {
  event: [t('日程', 'Event'), '#a34463', '#f3c2cf'],
  reminder: [t('提醒', 'Alert'), '#c05f22', '#ffe0bc'],
  task: [t('待办', 'To-do'), '#246478', '#c2e5ee'],
  habit: [t('习惯', 'Habit'), '#396242', '#cee2b9'],
  goal: [t('目标', 'Goal'), '#744977', '#e8ccee'],
  post: [t('创作', 'Post'), '#584b90', '#d8d1fa'],
  money: [t('收支', 'Money'), '#32675d', '#c4e2d9'],
  workout: [t('运动', 'Workout'), '#885b23', '#f1dea2'],
} as const;
type Filter = keyof typeof filters;
const keys = Object.keys(filters) as Filter[];
const colors = (k: Filter) => ({ '--dot': filters[k][1], '--wash': filters[k][2] }) as CSSProperties;
const views = { month: t('月', 'Month'), week: t('周', 'Week'), day: t('日', 'Day') } as const;
type View = keyof typeof views;

export function MorePlans({ day }: { day: string }) {
  const { open, journal } = usePlan();
  return (
    <div className="stack">
      <div className="pair add-menu">
        <button
          className="light"
          onClick={() => open(t('头等大事', 'Top priority'), <PriorityForm day={day} />)}
        >
          <Star size={18} />
          {t('头等大事', 'Top priority')}
        </button>
        <button className="light" onClick={() => open(t('添加习惯', 'Add habit'), <HabitForm day={day} />)}>
          <Heart size={18} />
          {t('添加习惯', 'Add habit')}
        </button>
        <button className="light" onClick={() => open(t('添加目标', 'Add goal'), <GoalForm due={day} />)}>
          <Flag size={18} />
          {t('添加目标', 'Add goal')}
        </button>
        <button
          className="light"
          onClick={() => open(t('添加内容', 'Add content'), <PostForm day={day} />, true)}
        >
          <Clapperboard size={18} />
          {t('添加内容', 'Add content')}
        </button>
        <button
          className="light"
          onClick={() => open(t('记一笔', 'Add transaction'), <TransactionForm day={day} />)}
        >
          <Wallet size={18} />
          {t('记一笔', 'Add transaction')}
        </button>
        <button
          className="light"
          onClick={() => open(t('添加运动', 'Add workout'), <EntryForm kind="workout" day={day} />)}
        >
          <Dumbbell size={18} />
          {t('添加运动', 'Add workout')}
        </button>
      </div>
      {journal.goals.some((g) => !achieved(g)) && (
        <div className="list">
          <h3>{t('给目标安排下一步', 'Plan your next step')}</h3>
          {journal.goals
            .filter((g) => !achieved(g))
            .map((g) => (
              <button
                className="list-link"
                key={g.id}
                onClick={() =>
                  open(t('计划下一步', 'Plan next step'), <StepForm day={day} goal={g} planned />)
                }
              >
                <span>{g.title}</span>
                <Plus size={17} />
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

type RecordItem = { kind: Filter; title: string; done: boolean; row: ReactNode };
export default function Calendar() {
  const { journal, date, now, setDate, go, open } = usePlan();
  const [view, setView] = useState<View>('month');
  const [hidden, setHidden] = useState<Filter[]>([]);
  const month = date.slice(0, 7),
    offset = journal.prefs.weekStart;
  const days =
    view === 'day'
      ? [date]
      : view === 'week'
        ? rangeDays(firstOfWeek(date, offset), 7)
        : calendarDays(date, offset);
  const previous = (dir: number) =>
    view === 'month' ? addMonth(date, dir) : addDay(date, view === 'week' ? dir * 7 : dir);
  const title =
    view === 'month'
      ? monthName(month)
      : view === 'week'
        ? short(days[0]) + ' – ' + short(days[6])
        : pretty(date);
  const add = () => open(t('添加安排', 'Add item'), <EntryForm day={date} />);
  const more = () => open(t('添加到 ', 'Add to ') + short(date), <MorePlans day={date} />);
  const pick = (d: string) => {
    if (d === date && view !== 'day') {
      setView('day');
      return;
    }
    if (isDate(d)) {
      setDate(d);
      if (matchMedia('(max-width:610px)').matches) {
        requestAnimationFrame(() =>
          document
            .querySelector('.agenda')
            ?.scrollIntoView({ block: 'nearest', behavior: journal.prefs.motion ? 'smooth' : 'instant' }),
        );
      }
    }
  };
  function records(day: string, details = false) {
    const items: RecordItem[] = [];
    function addItem(kind: Filter, title: string, done: boolean, row: ReactNode) {
      if (!hidden.includes(kind)) items.push({ kind, title, done, row });
    }
    if (!isDate(day)) return items;
    const { priority, entries, habits } = daily(journal, day);
    if (priority)
      addItem('task', '★ ' + priority.title, priority.done, details && <PriorityLine day={day} />);
    for (const e of entries)
      addItem(
        e.kind,
        (e.time ? e.time + ' ' : '') + e.title,
        e.done.includes(day),
        details && <EntryLine entry={e} day={day} />,
      );
    for (const h of habits)
      addItem('habit', h.title, h.done.includes(day), details && <HabitLine h={h} day={day} />);
    for (const g of journal.goals) {
      if (g.due === day)
        addItem(
          'goal',
          g.title,
          achieved(g),
          details && (
            <button
              className="list-link"
              onClick={() => open(t('编辑目标', 'Edit goal'), <GoalForm goal={g} />)}
            >
              <span>{g.title}</span>
              <small>{achieved(g) ? t('已达成', 'Achieved') : t('到期', 'Due')}</small>
            </button>
          ),
        );
      for (const s of g.steps)
        if (s.date === day)
          addItem('goal', s.title || g.title, s.done, details && <StepLine step={s} goal={g} context />);
    }
    for (const p of journal.posts)
      if (p.date === day)
        addItem(
          'post',
          p.title,
          p.status === 'published',
          details && (
            <button
              className="list-link"
              onClick={() => open(t('编辑内容', 'Edit content'), <PostForm post={p} />, true)}
            >
              <span>{p.title}</span>
              <small>{stages[p.status]}</small>
            </button>
          ),
        );
    for (const r of journal.money)
      if (r.date === day)
        addItem(
          'money',
          categoryName(r.category) + ' ' + (r.type === 'income' ? '+' : '−') + money(r.amount),
          false,
          details && <TransactionLine record={r} />,
        );
    return items;
  }
  const selected = records(date, true);
  return (
    <>
      <Heading sub={t('按月、按周或按天，看看接下来有什么安排。', 'See your plans by month, week or day.')}>
        <Add primary onClick={add}>
          {t('添加日程', 'Add event')}
        </Add>
      </Heading>
      <div className="stack calendar-page">
        <Card cls="stack calendar-card">
          <div className="row between wrap cal-controls">
            <div className="row tight">
              <IconButton
                icon={ChevronLeft}
                title={t('往前翻', 'Previous')}
                disabled={!isDate(previous(-1))}
                onClick={() => setDate(previous(-1))}
              />
              <button
                className="date-label"
                onClick={() => open(t('选择日期', 'Choose date'), <DayChooser />)}
              >
                {title}
                <ChevronDown size={14} />
              </button>
              <IconButton
                icon={ChevronRight}
                title={t('往后翻', 'Next')}
                disabled={!isDate(previous(1))}
                onClick={() => setDate(previous(1))}
              />
            </div>
            <button className="chip" onClick={() => setDate(now)}>
              {t('今天', 'Today')}
            </button>
            <div className="segment push">
              {(Object.keys(views) as View[]).map((k) => (
                <button key={k} aria-pressed={view === k} onClick={() => setView(k)}>
                  {views[k]}
                </button>
              ))}
            </div>
            <button className="light" onClick={more}>
              <Plus size={17} />
              {t('更多记录', 'More')}
            </button>
          </div>
          <div className="row wrap filters" aria-label={t('显示分类', 'Show categories')}>
            {keys.map((k) => (
              <button
                key={k}
                style={colors(k)}
                aria-pressed={!hidden.includes(k)}
                onClick={() =>
                  setHidden(hidden.includes(k) ? hidden.filter((key) => key !== k) : [...hidden, k])
                }
              >
                <i />
                {filters[k][0]}
              </button>
            ))}
            {hidden.length > 0 && (
              <button className="clear-filter" onClick={() => setHidden([])}>
                <RefreshCcw size={13} />
                {t('全选', 'Show all')}
              </button>
            )}
          </div>
          {view !== 'day' && (
            <div className={'calendar-grid v-' + view}>
              {days.slice(0, 7).map((day) => (
                <div className="weekday" key={'w' + day}>
                  {!en && '周'}
                  {dayNames[weekDay(day)]}
                </div>
              ))}
              {days.map((day) => {
                const list = records(day),
                  cap = view === 'week' ? 12 : 3;
                return (
                  <button
                    type="button"
                    key={day}
                    className={'cal-cell' + (day.startsWith(month) ? '' : ' outside')}
                    aria-current={day === now ? 'date' : undefined}
                    aria-pressed={day === date}
                    aria-label={
                      en
                        ? `${pretty(day)}, ${list.length} ${list.length === 1 ? 'entry' : 'entries'}`
                        : pretty(day) + ' ' + list.length + ' 条记录'
                    }
                    disabled={!isDate(day)}
                    onClick={() => pick(day)}
                  >
                    <span className="day-number">
                      <small>
                        {!en && '周'}
                        {dayNames[weekDay(day)]}
                      </small>
                      <b>{Number(day.slice(-2))}</b>
                    </span>
                    <span className="cal-records">
                      {list.slice(0, cap).map(({ kind, title, done }, i) => (
                        <span
                          key={i}
                          title={title}
                          style={colors(kind)}
                          className={'cal-record' + (done ? ' finished' : '')}
                        >
                          {title}
                        </span>
                      ))}
                      {list.length > cap && <small className="more-items">+{list.length - cap}</small>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </Card>
        <Card cls="agenda">
          <Caption title={short(date) + ' · ' + weekName(date)}>
            <div className="row tight">
              <button className="link" onClick={() => go('today', date)}>
                {t('打开当天', 'Open day')} <ArrowUpRight size={15} />
              </button>
              <IconButton title={t('添加当天安排', 'Add to this day')} onClick={add} icon={Plus} />
            </div>
          </Caption>
          {!selected.length ? (
            <Empty
              icon={CalendarDays}
              action={
                hidden.length ? (
                  <button className="chip" onClick={() => setHidden([])}>
                    {t('显示全部分类', 'Show all categories')}
                  </button>
                ) : (
                  <Add onClick={add}>{t('添加安排', 'Add item')}</Add>
                )
              }
            >
              {hidden.length
                ? t('这些分类下还没有记录。', 'No entries in these categories.')
                : t('这一天还没有安排。', 'Nothing planned for this day yet.')}
            </Empty>
          ) : (
            <div className="list">
              {selected.map((r, i) => (
                <div key={i} className="agenda-row">
                  <span className="tag" style={colors(r.kind)}>
                    {filters[r.kind][0]}
                  </span>
                  {r.row}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
