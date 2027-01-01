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
import { TransactionForm, TransactionLine } from './Life';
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
  event: ['日程', '#a34463', '#f3c2cf'],
  reminder: ['提醒', '#c05f22', '#ffe0bc'],
  task: ['待办', '#246478', '#c2e5ee'],
  habit: ['习惯', '#396242', '#cee2b9'],
  goal: ['目标', '#744977', '#e8ccee'],
  post: ['创作', '#584b90', '#d8d1fa'],
  money: ['收支', '#32675d', '#c4e2d9'],
  workout: ['运动', '#885b23', '#f1dea2'],
} as const;
type Filter = keyof typeof filters;
const keys = Object.keys(filters) as Filter[];
const colors = (k: Filter) => ({ '--dot': filters[k][1], '--wash': filters[k][2] }) as CSSProperties;
const views = { month: '月', week: '周', day: '日' } as const;
type View = keyof typeof views;

export function MorePlans({ day }: { day: string }) {
  const { open, journal } = usePlan();
  return (
    <div className="stack">
      <div className="pair add-menu">
        <button className="light" onClick={() => open('头等大事', <PriorityForm day={day} />)}>
          <Star size={18} />
          头等大事
        </button>
        <button className="light" onClick={() => open('添加习惯', <HabitForm day={day} />)}>
          <Heart size={18} />
          添加习惯
        </button>
        <button className="light" onClick={() => open('添加目标', <GoalForm due={day} />)}>
          <Flag size={18} />
          添加目标
        </button>
        <button className="light" onClick={() => open('添加内容', <PostForm day={day} />, true)}>
          <Clapperboard size={18} />
          添加内容
        </button>
        <button className="light" onClick={() => open('记一笔', <TransactionForm day={day} />)}>
          <Wallet size={18} />
          记一笔
        </button>
        <button className="light" onClick={() => open('添加运动', <EntryForm kind="workout" day={day} />)}>
          <Dumbbell size={18} />
          添加运动
        </button>
      </div>
      {journal.goals.some((g) => !achieved(g)) && (
        <div className="list">
          <h3>给目标安排下一步</h3>
          {journal.goals
            .filter((g) => !achieved(g))
            .map((g) => (
              <button
                className="list-link"
                key={g.id}
                onClick={() => open('计划下一步', <StepForm day={day} goal={g} planned />)}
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
  const add = () => open('添加安排', <EntryForm day={date} />);
  const more = () => open('添加到 ' + short(date), <MorePlans day={date} />);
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
            <button className="list-link" onClick={() => open('编辑目标', <GoalForm goal={g} />)}>
              <span>{g.title}</span>
              <small>{achieved(g) ? '已达成' : '到期'}</small>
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
            <button className="list-link" onClick={() => open('编辑内容', <PostForm post={p} />, true)}>
              <span>{p.title}</span>
              <small>{stages[p.status]}</small>
            </button>
          ),
        );
    for (const r of journal.money)
      if (r.date === day)
        addItem(
          'money',
          r.category + ' ' + (r.type === 'income' ? '+' : '−') + money(r.amount),
          false,
          details && <TransactionLine record={r} />,
        );
    return items;
  }
  const selected = records(date, true);
  return (
    <>
      <Heading sub="按月、按周或按天，看看接下来有什么安排。">
        <Add primary onClick={add}>
          添加日程
        </Add>
      </Heading>
      <div className="stack calendar-page">
        <Card cls="stack calendar-card">
          <div className="row between wrap cal-controls">
            <div className="row tight">
              <IconButton
                icon={ChevronLeft}
                title="往前翻"
                disabled={!isDate(previous(-1))}
                onClick={() => setDate(previous(-1))}
              />
              <button className="date-label" onClick={() => open('选择日期', <DayChooser />)}>
                {title}
                <ChevronDown size={14} />
              </button>
              <IconButton
                icon={ChevronRight}
                title="往后翻"
                disabled={!isDate(previous(1))}
                onClick={() => setDate(previous(1))}
              />
            </div>
            <button className="chip" onClick={() => setDate(now)}>
              今天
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
              更多记录
            </button>
          </div>
          <div className="row wrap filters" aria-label="显示分类">
            {keys.map((k) => (
              <button
                key={k}
                style={colors(k)}
                aria-pressed={!hidden.includes(k)}
                onClick={() => setHidden(hidden.includes(k) ? hidden.filter((t) => t !== k) : [...hidden, k])}
              >
                <i />
                {filters[k][0]}
              </button>
            ))}
            {hidden.length > 0 && (
              <button className="clear-filter" onClick={() => setHidden([])}>
                <RefreshCcw size={13} />
                全选
              </button>
            )}
          </div>
          {view !== 'day' && (
            <div className={'calendar-grid v-' + view}>
              {days.slice(0, 7).map((day) => (
                <div className="weekday" key={'w' + day}>
                  周{dayNames[weekDay(day)]}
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
                    aria-label={pretty(day) + ' ' + list.length + ' 条记录'}
                    disabled={!isDate(day)}
                    onClick={() => pick(day)}
                  >
                    <span className="day-number">
                      <small>周{dayNames[weekDay(day)]}</small>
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
                打开当天 <ArrowUpRight size={15} />
              </button>
              <IconButton title="添加当天安排" onClick={add} icon={Plus} />
            </div>
          </Caption>
          {!selected.length ? (
            <Empty
              icon={CalendarDays}
              action={
                hidden.length ? (
                  <button className="chip" onClick={() => setHidden([])}>
                    显示全部分类
                  </button>
                ) : (
                  <Add onClick={add}>添加安排</Add>
                )
              }
            >
              {hidden.length ? '这些分类下还没有记录。' : '这一天还没有安排。'}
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
