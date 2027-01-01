import { useState } from 'react';
import { Pencil, Plus, ChevronLeft, ChevronRight, Sunrise, Sun, Sunset, Moon, Settings2 } from 'lucide-react';
import {
  Add,
  Caption,
  Card,
  IconButton,
  DayChooser,
  Ring,
  StatStrip,
  stop,
  usePlan,
  Field,
  SaveRow,
} from './ui';
import { EntryForm, EntryLine, HabitForm, HabitLine, HabitManager, PriorityLine } from './Entries';
import {
  addDay,
  addMonth,
  pretty,
  weekName,
  displayDate,
  periodNames,
  greeting,
  MIN_DAY,
  MAX_DAY,
  id,
} from './dates';
import { daily, allWeek, makeEntry, achieved } from './logic';
import { StepLine, PostForm } from './Projects';
import { Nickname } from './Profile';
import { usePortrait } from './PortraitScene';

export function WordForm() {
  const { year, journal, edit, close } = usePlan();
  const [word, set] = useState(journal.words[year] || '');
  return (
    <form
      className="stack form"
      onSubmit={stop(() => {
        if (
          edit((j) => {
            j.words[year] = word.trim();
          }, '年度关键词已保存')
        )
          close();
      })}
    >
      <Field title={year + ' 年，你最想记住的词'}>
        <input
          data-first
          value={word}
          maxLength={20}
          placeholder="写下你的年度关键词"
          onChange={(e) => set(e.target.value)}
        />
      </Field>
      <div className="row wrap tight">
        {['从容', '好奇', '勇气', '专注', '乐观'].map((w) => (
          <button type="button" key={w} className="chip" onClick={() => set(w)}>
            {w}
          </button>
        ))}
      </div>
      <SaveRow />
    </form>
  );
}
export function Motto() {
  const { year, journal, open } = usePlan();
  return (
    <button
      className="motto"
      title={journal.words[year] || '写下年度关键词'}
      onClick={() => open('年度关键词', <WordForm />)}
    >
      <span>我的 {year} 年关键词</span> <em>{journal.words[year] || '写一个词'}</em>
      <Pencil size={15} />
    </button>
  );
}
const times = [
  ['morning', Sunrise],
  ['day', Sun],
  ['evening', Sunset],
  ['night', Moon],
] as const;
export function Daylight() {
  const { journal, prefs } = usePlan(),
    mode = journal.prefs.period;
  return (
    <div className="glass light-modes" role="group" aria-label="一天中的光线">
      <button aria-pressed={mode === 'auto'} title="跟随当地时间" onClick={() => prefs({ period: 'auto' })}>
        自动
      </button>
      {times.map(([v, Icon]) => (
        <button
          key={v}
          aria-pressed={mode === v}
          title={periodNames[v]}
          aria-label={periodNames[v]}
          onClick={() => prefs({ period: v })}
        >
          <Icon size={19} />
        </button>
      ))}
    </div>
  );
}
export function DayNav() {
  const { date, now, setDate, open } = usePlan();
  return (
    <div className="daynav row">
      <IconButton
        icon={ChevronLeft}
        title="前一天"
        onClick={() => setDate(addDay(date, -1))}
        disabled={date <= MIN_DAY}
      />
      <button className="date-txt" title="选择日期" onClick={() => open('查看哪一天', <DayChooser />)}>
        {pretty(date)} <span>{weekName(date)}</span>
      </button>
      <IconButton
        icon={ChevronRight}
        title="后一天"
        onClick={() => setDate(addDay(date, 1))}
        disabled={date >= MAX_DAY}
      />
      {date !== now && (
        <button type="button" className="return" onClick={() => setDate(now)}>
          今天
        </button>
      )}
    </div>
  );
}
export function Hero() {
  const { journal, date, hour, period, open } = usePlan();
  const atHour =
    journal.prefs.period === 'auto' ? hour : period === 'morning' ? 8 : period === 'day' ? 14 : 18;
  const { percent, n, done, top } = daily(journal, date);
  const name = journal.prefs.name;
  const phone = usePortrait();
  return (
    <header className="hero">
      <div className="intro">
        <DayNav />
        <h1 lang="en" className={phone && name.length > 8 ? 'wide-name' : undefined}>
          <i
            className={
              atHour >= 12 && atHour < 17
                ? 'greeting-long'
                : atHour >= 5 && atHour < 12
                  ? 'greeting-mid'
                  : undefined
            }
          >
            {greeting(atHour)}
          </i>
          {phone ? ' ' : <br />}
          <button
            type="button"
            className="name"
            aria-label={'修改昵称，当前为' + name}
            title="修改昵称"
            onClick={() => open('修改昵称', <Nickname />)}
            style={
              name.length > 12 ? { fontSize: '.6em' } : name.length > 9 ? { fontSize: '.8em' } : undefined
            }
          >
            {name}
          </button>
        </h1>
        <Motto />
      </div>
      <div className="stats">
        <StatStrip />
        <button
          className="glass progress-card"
          onClick={() =>
            document
              .getElementById('plan')
              ?.scrollIntoView({ block: 'start', behavior: journal.prefs.motion ? 'smooth' : 'instant' })
          }
        >
          <Ring value={percent}>{percent}%</Ring>
          <span>
            <b>{top ? '已登顶' : !n ? '还没安排' : '已完成 ' + done + ' / ' + n}</b>
            <small>
              {top ? '计划都完成了' : n ? '再完成 ' + (n - done) + ' 项就到山顶' : '先定一件小事吧'}
            </small>
          </span>
        </button>
        {!phone && <Daylight />}
      </div>
    </header>
  );
}
function Priority() {
  const { journal, date, now, edit } = usePlan(),
    priority = journal.priorities[date];
  const [title, set] = useState('');
  return (
    <Card cls="compact">
      <h2>{date === now ? '今天' : '当天'}的头等大事</h2>
      {priority ? (
        <PriorityLine day={date} />
      ) : (
        <form
          className="inline-form"
          onSubmit={stop(() => {
            if (
              title.trim() &&
              edit((j) => {
                j.priorities[date] = { title: title.trim(), done: false };
              })
            )
              set('');
          })}
        >
          <input
            aria-label="头等大事"
            placeholder="最想完成的一件事"
            required
            maxLength={150}
            value={title}
            onChange={(e) => set(e.target.value)}
          />
          <button type="submit" className="primary">
            设定
          </button>
        </form>
      )}
    </Card>
  );
}
function Quick() {
  const { date, edit, open, go, toast } = usePlan();
  const [name, set] = useState(''),
    [when, setWhen] = useState('same');
  const target = when === 'same' ? date : addDay(date, 1);
  return (
    <Card cls="compact">
      <h2>快速添加</h2>
      <form
        className="inline-form quick"
        onSubmit={stop(() => {
          if (!name.trim()) return;
          if (when === 'other') {
            open('添加待办', <EntryForm kind="task" day={date} initialTitle={name.trim()} />);
            set('');
            setWhen('same');
            return;
          }
          if (
            edit((j) => {
              j.entries.push(makeEntry('task', target, name.trim()));
            })
          ) {
            set('');
            if (when !== 'same')
              toast('已加入' + displayDate(target) + '的待办', () => go('today', target), '查看');
            else toast('已加入待办');
          }
        })}
      >
        <input
          value={name}
          required
          aria-label="新增待办"
          maxLength={150}
          placeholder="添加待办"
          onChange={(e) => set(e.target.value)}
        />
        <select aria-label="待办日期" value={when} onChange={(e) => setWhen(e.target.value)}>
          <option value="same">{displayDate(date)}</option>
          {date < MAX_DAY && <option value="next">{displayDate(addDay(date, 1))}</option>}
          <option value="other">选日期</option>
        </select>
        <button className="primary">添加</button>
      </form>
    </Card>
  );
}
export const suggested = ['喝 8 杯水', '散步 20 分钟', '读 10 页书', '晚上 11 点前睡觉', '做拉伸'];
function HabitList() {
  const { journal, date, edit, open } = usePlan(),
    { habits } = daily(journal, date);
  const custom = () => open('添加习惯', <HabitForm day={date} />);
  return (
    <Card cls="habits">
      <Caption title="习惯">
        <div className="row tight">
          {!!habits.length && (
            <small>
              {habits.filter((h) => h.done.includes(date)).length} / {habits.length} 已完成
            </small>
          )}
          {!!journal.habits.length && (
            <IconButton
              icon={Settings2}
              title="管理习惯"
              onClick={() => open('管理习惯', <HabitManager day={date} />)}
            />
          )}
          {!!habits.length && <IconButton icon={Plus} title="添加习惯" onClick={custom} />}
        </div>
      </Caption>
      {habits.length ? (
        <div className="list">
          {habits.map((h) => (
            <HabitLine key={h.id} h={h} day={date} />
          ))}
        </div>
      ) : (
        <>
          <p className="sub">
            {journal.habits.length
              ? '这天还没安排习惯。可以调整原来的习惯，或再加一个。'
              : '选几件想坚持的小事。每次打卡，都能往山顶走一步。'}
          </p>
          <div className="row wrap options">
            {suggested
              .filter((label) => !journal.habits.some((h) => h.title === label && (!h.end || h.end >= date)))
              .map((label) => (
                <Add
                  key={label}
                  onClick={() =>
                    edit(
                      (j) => {
                        j.habits.push({
                          id: id(),
                          title: label,
                          start: date,
                          end: '',
                          week: allWeek,
                          skipped: [],
                          done: [],
                        });
                      },
                      '已添加每日习惯',
                      true,
                    )
                  }
                >
                  {label}
                </Add>
              ))}
            <Add primary onClick={custom}>
              自己写
            </Add>
          </div>
        </>
      )}
    </Card>
  );
}
export default function Today() {
  const { journal, date, now, go, open } = usePlan(),
    month = date.slice(0, 7),
    review = journal.reviews[month];
  const { events, tasks } = daily(journal, date);
  const goals = journal.goals.filter((g) => g.due === date && !achieved(g));
  const steps = journal.goals.flatMap((goal) =>
    goal.steps
      .filter((step) => step.date === date && (!step.done || step.title))
      .map((step) => ({ goal, step })),
  );
  const content = journal.posts.filter((p) => p.date === date && p.status !== 'published');
  const from = Number(date.slice(5, 7)),
    to = Number(addMonth(date, 1).slice(5, 7));
  const addTask = () => open('添加待办', <EntryForm kind="task" day={date} />);
  const addEvent = () => open('添加安排', <EntryForm day={date} />);
  return (
    <>
      <Hero />
      <div className="stack cards" id="plan" key={date}>
        <Card cls="row between recap-start">
          <div>
            <h2>{from} 月回顾</h2>
            <p className="sub">
              {review?.finished
                ? '这份回顾已写好，随时可以回来看看。'
                : '回顾这个月，也给 ' + to + ' 月留个计划。'}
            </p>
          </div>
          <button className="primary" onClick={() => go('reset')}>
            {review?.finished ? '查看' : review ? '继续' : '开始'}
          </button>
        </Card>
        <div className="duo focus-cards">
          <Priority />
          <Quick />
        </div>
        <HabitList />
        <div className="duo">
          <Card>
            <Caption title="待办">
              <IconButton icon={Plus} title="添加待办" onClick={addTask} />
            </Caption>
            {!tasks.length ? (
              <p className="sub">还没有待办，可以在上方快速添加。</p>
            ) : (
              <div className="list">
                {tasks.map((e) => (
                  <EntryLine key={e.id} entry={e} day={date} />
                ))}
              </div>
            )}
          </Card>
          <Card>
            <Caption title={(date === now ? '今天' : '当天') + '的安排'}>
              <IconButton icon={Plus} title="添加安排" onClick={addEvent} />
            </Caption>
            {!events.length && !content.length && !goals.length && !steps.length ? (
              <p className="sub">这天没有日程、提醒或运动。</p>
            ) : (
              <div className="list">
                {events.map((e) => (
                  <EntryLine key={e.id} entry={e} day={date} />
                ))}
                {steps.map(({ goal, step }) => (
                  <StepLine key={step.id} goal={goal} step={step} context />
                ))}
                {goals.map((g) => (
                  <button className="list-link" key={g.id} onClick={() => go('goals')}>
                    目标到期 · {g.title}
                    <ChevronRight size={17} />
                  </button>
                ))}
                {content.map((c) => (
                  <button
                    className="list-link"
                    key={c.id}
                    onClick={() => open('编辑内容', <PostForm post={c} />, true)}
                  >
                    计划发布 · {c.title}
                    <ChevronRight size={17} />
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
