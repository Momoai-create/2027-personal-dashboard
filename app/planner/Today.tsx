import { UsageCard } from './UsageWidget';
import { studioDemo } from './seed';
import { en, t } from './locale';
import { useState } from 'react';
import {
  Pencil,
  Plus,
  ChevronLeft,
  ChevronRight,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Settings2,
} from 'lucide-react';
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
  monthLabel,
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
          edit(
            (j) => {
              j.words[year] = word.trim();
            },
            t('年度关键词已保存', 'Word of the year saved'),
          )
        )
          close();
      })}
    >
      <Field title={t(`${year} 年，你最想记住的词`, `What’s your word for ${year}?`)}>
        <input
          data-first
          value={word}
          maxLength={20}
          placeholder={t('写下你的年度关键词', 'Your word of the year')}
          onChange={(e) => set(e.target.value)}
        />
      </Field>
      <div className="row wrap tight">
        {[
          t('从容', 'Calm'),
          t('好奇', 'Curious'),
          t('勇气', 'Brave'),
          t('专注', 'Focused'),
          t('乐观', 'Optimistic'),
        ].map((w) => (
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
      title={journal.words[year] || t('写下年度关键词', 'Choose your word of the year')}
      onClick={() => open(t('年度关键词', 'Word of the year'), <WordForm />)}
    >
      <span>
        {t(`我的 ${year} 年关键词`, journal.words[year] ? `My word for ${year} is` : `My word for ${year}`)}
      </span>{' '}
      <em>{journal.words[year] || t('写一个词', 'Choose a word')}</em>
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
    <div className="glass light-modes" role="group" aria-label={t('一天中的光线', 'Time of day')}>
      <button
        aria-pressed={mode === 'auto'}
        title={t('跟随当地时间', 'Use local time')}
        onClick={() => prefs({ period: 'auto' })}
      >
        {t('自动', 'Auto')}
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
        title={t('前一天', 'Previous day')}
        onClick={() => setDate(addDay(date, -1))}
        disabled={date <= MIN_DAY}
      />
      <button
        className="date-txt"
        title={t('选择日期', 'Choose date')}
        onClick={() => open(t('查看哪一天', 'Choose a date'), <DayChooser />)}
      >
        {en ? (
          <>
            <span>{weekName(date)},</span> {pretty(date)}
          </>
        ) : (
          <>
            {pretty(date)} <span>{weekName(date)}</span>
          </>
        )}
      </button>
      <IconButton
        icon={ChevronRight}
        title={t('后一天', 'Next day')}
        onClick={() => setDate(addDay(date, 1))}
        disabled={date >= MAX_DAY}
      />
      {date !== now && (
        <button type="button" className="return" onClick={() => setDate(now)}>
          {t('今天', 'Today')}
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
            aria-label={t('修改昵称，当前为', 'Edit nickname, currently ') + name}
            title={t('修改昵称', 'Edit nickname')}
            onClick={() => open(t('修改昵称', 'Edit nickname'), <Nickname />)}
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
            <b>
              {top
                ? t('已登顶', 'Summit reached')
                : !n
                  ? t('还没安排', 'No plans yet')
                  : t(`已完成 ${done} / ${n}`, `${done} of ${n} done`)}
            </b>
            <small>
              {top
                ? t('计划都完成了', 'Everything is done!')
                : n
                  ? t(`再完成 ${n - done} 项就到山顶`, `${n - done} more to the top.`)
                  : t('先定一件小事吧', 'Start with one small task.')}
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
      <h2>
        {date === now ? t('今天的头等大事', 'Today’s priority') : t('当天的头等大事', 'Top priority')}
      </h2>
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
            aria-label={t('头等大事', 'Top priority')}
            placeholder={t('最想完成的一件事', 'The one thing that matters most')}
            required
            maxLength={150}
            value={title}
            onChange={(e) => set(e.target.value)}
          />
          <button type="submit" className="primary">
            {t('设定', 'Set')}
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
      <h2>{t('快速添加', 'Quick add')}</h2>
      <form
        className="inline-form quick"
        onSubmit={stop(() => {
          if (!name.trim()) return;
          if (when === 'other') {
            open(
              t('添加待办', 'Add a to-do'),
              <EntryForm kind="task" day={date} initialTitle={name.trim()} />,
            );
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
              toast(
                t(`已加入${displayDate(target)}的待办`, `To-do added · ${displayDate(target)}`),
                () => go('today', target),
                t('查看', 'View'),
              );
            else toast(t('已加入待办', 'To-do added'));
          }
        })}
      >
        <input
          value={name}
          required
          aria-label={t('新增待办', 'New to-do')}
          maxLength={150}
          placeholder={t('添加待办', 'Add a to-do')}
          onChange={(e) => set(e.target.value)}
        />
        <select
          aria-label={t('待办日期', 'To-do date')}
          value={when}
          onChange={(e) => setWhen(e.target.value)}
        >
          <option value="same">{displayDate(date)}</option>
          {date < MAX_DAY && <option value="next">{displayDate(addDay(date, 1))}</option>}
          <option value="other">{t('选日期', 'Pick a date')}</option>
        </select>
        <button className="primary">{t('添加', 'Add')}</button>
      </form>
    </Card>
  );
}
export const suggested = [
  t('喝 8 杯水', 'Drink 8 glasses of water'),
  t('散步 20 分钟', 'Walk for 20 minutes'),
  t('读 10 页书', 'Read 10 pages'),
  t('晚上 11 点前睡觉', 'Go to bed by 11 PM'),
  t('做拉伸', 'Stretch'),
];
function HabitList() {
  const { journal, date, edit, open } = usePlan(),
    { habits } = daily(journal, date);
  const custom = () => open(t('添加习惯', 'Add habit'), <HabitForm day={date} />);
  return (
    <Card cls="habits">
      <Caption title={t('习惯', 'Habits')}>
        <div className="row tight">
          {!!habits.length && (
            <small>
              {habits.filter((h) => h.done.includes(date)).length} / {habits.length} {t('已完成', 'done')}
            </small>
          )}
          {!!journal.habits.length && (
            <IconButton
              icon={Settings2}
              title={t('管理习惯', 'Manage habits')}
              onClick={() => open(t('管理习惯', 'Manage habits'), <HabitManager day={date} />)}
            />
          )}
          {!!habits.length && (
            <IconButton icon={Plus} title={t('添加习惯', 'Add habit')} onClick={custom} />
          )}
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
              ? t(
                  '这天还没安排习惯。可以调整原来的习惯，或再加一个。',
                  'No habits scheduled for this day. Edit a habit or add a new one.',
                )
              : t(
                  '选几件想坚持的小事。每次打卡，都能往山顶走一步。',
                  'Pick a few habits to practice. Each check-in brings you closer to the summit.',
                )}
          </p>
          <div className="row wrap options">
            {suggested
              .filter(
                (label) => !journal.habits.some((h) => h.title === label && (!h.end || h.end >= date)),
              )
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
                      t('已添加每日习惯', 'Daily habit added'),
                      true,
                    )
                  }
                >
                  {label}
                </Add>
              ))}
            <Add primary onClick={custom}>
              {t('自己写', 'Custom habit')}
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
  const nextMonth = addMonth(date, 1);
  const from = en ? monthLabel(date) : Number(date.slice(5, 7));
  const to = en ? monthLabel(nextMonth) : Number(nextMonth.slice(5, 7));
  const addTask = () => open(t('添加待办', 'Add a to-do'), <EntryForm kind="task" day={date} />);
  const addEvent = () => open(t('添加安排', 'Add a plan'), <EntryForm day={date} />);
  return (
    <>
      <Hero />
      <div className="stack cards" id="plan" key={date}>
        <UsageCard />
        {studioDemo && (
          <div className="glass row between wrap demo-note">
            <span>
              {t('角色体验版 · 示例与个人记录分开保存', 'Character demo · Saved separately from your planner')}
            </span>
            <a href={t('?lang=zh', '?lang=en')}>{t('打开我的看板', 'Open my dashboard')} →</a>
          </div>
        )}
        <Card cls="row between recap-start">
          <div>
            <h2>{t(`${from} 月回顾`, `My ${from} review`)}</h2>
            <p className="sub">
              {review?.finished
                ? t('这份回顾已写好，随时可以回来看看。', 'Your review is ready to revisit anytime.')
                : t(`回顾这个月，也给 ${to} 月留个计划。`, `Look back on the month and plan ${to}.`)}
            </p>
          </div>
          <button className="primary" onClick={() => go('reset')}>
            {review?.finished ? t('查看', 'View') : review ? t('继续', 'Continue') : t('开始', 'Begin')}
          </button>
        </Card>
        <div className="duo focus-cards">
          <Priority />
          <Quick />
        </div>
        <HabitList />
        <div className="duo">
          <Card>
            <Caption title={t('待办', 'To-dos')}>
              <IconButton icon={Plus} title={t('添加待办', 'Add a to-do')} onClick={addTask} />
            </Caption>
            {!tasks.length ? (
              <p className="sub">
                {t('还没有待办，可以在上方快速添加。', 'No to-dos yet. Use Quick add above to create one.')}
              </p>
            ) : (
              <div className="list">
                {tasks.map((e) => (
                  <EntryLine key={e.id} entry={e} day={date} />
                ))}
              </div>
            )}
          </Card>
          <Card>
            <Caption
              title={date === now ? t('今天的安排', 'Today’s schedule') : t('当天的安排', 'Schedule')}
            >
              <IconButton icon={Plus} title={t('添加安排', 'Add a plan')} onClick={addEvent} />
            </Caption>
            {!events.length && !content.length && !goals.length && !steps.length ? (
              <p className="sub">
                {t('这天没有日程、提醒或运动。', 'No events, reminders or workouts scheduled.')}
              </p>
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
                    {t('目标到期', 'Goal due')} · {g.title}
                    <ChevronRight size={17} />
                  </button>
                ))}
                {content.map((c) => (
                  <button
                    className="list-link"
                    key={c.id}
                    onClick={() => open(t('编辑内容', 'Edit post'), <PostForm post={c} />, true)}
                  >
                    {t('计划发布', 'Scheduled post')} · {c.title}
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
