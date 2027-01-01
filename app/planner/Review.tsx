import { en, t } from './locale';
import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Pencil, Flag, PenLine } from 'lucide-react';
import { usePlan, Heading, Card, Caption, MonthMover, IconButton, Add, Field, SaveRow, stop } from './ui';
import { type Review } from './schema';
import {
  enumerate,
  monthLabel,
  monthName,
  pretty,
  short,
  pad,
  addMonth,
  calendarDays,
  weekDay,
  money,
} from './dates';
import { dayNames, monthly, finances, goalFinished } from './logic';
import { Motto } from './Today';
import { EntryForm } from './Entries';
import { WinForm } from './Journey';
import { YearPicker } from './Settings';

const prompts = [
  [
    'best',
    t('想记住哪些时刻？', 'What do you want to remember?'),
    t(
      '一段散步，一次见面，或是一件终于做完的小事。',
      'A walk, a visit with a friend or something you finally finished.',
    ),
  ],
  [
    'change',
    t('有哪些事想换个做法？', 'What would you do differently?'),
    t('什么让你觉得累？下次可以怎么做？', 'What wore you out? What could you try next time?'),
  ],
  [
    'next',
    t('下个月最想做什么？', 'What matters most next month?'),
    t('选一件重要的事，想一想从哪里开始。', 'Pick one thing and decide where to start.'),
  ],
] as const;
export function Reset() {
  const { journal, stats, session, open, go, edit, now, date, setDate, confirm } = usePlan();
  const month = date.slice(0, 7),
    next = addMonth(month, 1);
  const r: Review = journal.reviews[month] || { best: '', change: '', next: '', date: now, finished: false };
  const data = useMemo(() => monthly(journal, stats, month), [journal, stats, month]);
  const { expense, balance } = finances(journal, month);
  const wins = journal.wins
    .filter((w) => w.date.startsWith(month))
    .sort((a, b) => a.date.localeCompare(b.date));
  const goals = journal.goals.filter((g) => goalFinished(g).startsWith(month));
  const sections = [
    [t('打卡天数', 'Active days'), data.active + t(' 天', '')],
    [t('登顶', 'Summits'), data.summits + t(' 次', '')],
    [t('达成目标', 'Goals reached'), data.goals + t(' 个', '')],
    [t('发布内容', 'Posts published'), data.posts + t(' 篇', '')],
    [t('运动', 'Exercise'), data.minutes + t(' 分钟', ' min')],
    [t('获得积分', 'Points earned'), data.points + t(' 分', '')],
  ];
  const [unlocked, unlock] = useState('');
  const editable = !r.finished || unlocked === month;
  const notes = prompts.some(([key]) => r[key].trim());
  const changeMonth = (m: string) => {
    unlock('');
    setDate(now.startsWith(m) ? now : m + '-01');
  };
  const change = (obj: Partial<Review>) =>
    edit((j) => {
      j.reviews[month] = { ...(j.reviews[month] || r), ...obj };
    });
  const finish = () => {
    if (!notes) return;
    edit(
      (j) => {
        j.reviews[month] = { ...r, finished: true, date: r.finished ? r.date : now };
      },
      r.finished
        ? t('修改已保存', 'Changes saved')
        : t('回顾已完成，获得 50 积分', 'Review complete. You earned 50 points!'),
      true,
    );
    unlock('');
  };
  const remove = () =>
    confirm(
      t('删除这份回顾', 'Delete this review?'),
      t(
        `只会删除 ${monthName(month)} 的回顾文字和完成记录，其他计划不受影响。`,
        `This will remove your notes and completion record for ${monthName(month)}. Your other plans will stay in place.`,
      ),
      () => {
        edit(
          (j) => {
            delete j.reviews[month];
          },
          t('已删除回顾', 'Review deleted'),
          true,
        );
        unlock('');
      },
    );
  return (
    <>
      <Heading
        sub={t(
          '翻翻这一个月的记录，再想想下个月要做的事。',
          'Look back on your month and plan for the next one.',
        )}
      />
      <div className="stack">
        <Card cls="stack">
          <div className="row between wrap">
            <MonthMover value={month} set={changeMonth} />
            {r.finished ? (
              <span className="tag achieved">
                <Check size={15} />
                {t('已完成', 'Complete')}
              </span>
            ) : (
              <button className="link" onClick={() => go('calendar')}>
                {t('查看日历', 'View calendar')} <ArrowUpRight size={16} />
              </button>
            )}
          </div>
          <div className="mini-stats">
            {sections.map(([label, value]) => (
              <div key={label}>
                <strong>{value}</strong>
                <small>{label}</small>
              </div>
            ))}
          </div>
          {journal.money.some((entry) => entry.date.startsWith(month)) && (
            <button className="list-link" onClick={() => go('money')}>
              <span>
                {t(
                  `本月支出 ${money(expense)}，结余 ${money(balance)}`,
                  `Spent ${money(expense)} · Balance ${money(balance)}`,
                )}
              </span>
              <ChevronRight size={16} />
            </button>
          )}
        </Card>
        <Card>
          <Caption title={t('值得记住的小事', 'Little wins')}>
            <Add onClick={() => open(t('记一件小事', 'Add a win'), <WinForm />)}>
              {t('记一件', 'Add win')}
            </Add>
          </Caption>
          {!wins.length && !goals.length ? (
            <p className="sub">
              {t(
                '「旅程」里的小事和当月达成的目标都会出现在这里。',
                'See your wins from Journey and the goals you reached this month.',
              )}
            </p>
          ) : (
            <div className="list">
              {goals.map((g) => (
                <button className="list-link" key={g.id} onClick={() => go('goals')}>
                  <span>
                    <Flag className="inline-icon" size={17} />
                    {t('达成目标 · ', 'Goal reached · ')}
                    {g.title}
                  </span>
                  <small>{short(goalFinished(g))}</small>
                </button>
              ))}
              {wins.map((w) => (
                <button
                  className="list-link"
                  key={w.id}
                  onClick={() => open(t('编辑记录', 'Edit win'), <WinForm win={w} />)}
                >
                  <span>{w.title}</span>
                  <small>{short(w.date)}</small>
                </button>
              ))}
            </div>
          )}
        </Card>
        <Card cls="stack review-sheet">
          <Caption title={t(`${Number(month.slice(5))} 月手记`, `${monthLabel(month)} notes`)}>
            {editable ? (
              <small>
                {!journal.reviews[month]
                  ? t('边写边保存', 'Autosaves')
                  : session.status === 'local'
                    ? t('已保存', 'Saved')
                    : t('请查看保存状态', 'Check save status')}
              </small>
            ) : (
              <button className="link" onClick={() => unlock(month)}>
                <Pencil size={16} />
                {t('编辑回顾', 'Edit review')}
              </button>
            )}
          </Caption>
          {prompts.map(([key, title, placeholder]) =>
            editable ? (
              <Field title={title} key={key}>
                <textarea
                  rows={3}
                  maxLength={24000}
                  placeholder={placeholder}
                  value={r[key]}
                  onChange={(e) => change({ [key]: e.target.value })}
                />
              </Field>
            ) : r[key].trim() ? (
              <div key={key} className="inset stack small-gap">
                <h3>{title}</h3>
                <p className="copy">{r[key]}</p>
              </div>
            ) : null,
          )}
          <div className="row wrap between">
            {journal.reviews[month] ? (
              <button className="text-danger" onClick={remove}>
                {t('删除回顾', 'Delete review')}
              </button>
            ) : (
              <small>{t('写下其中一项就能完成回顾。', 'Answer one question to finish your review.')}</small>
            )}
            {editable ? (
              <button className="primary push" disabled={!notes} onClick={finish}>
                <Check size={16} />
                {r.finished ? t('完成修改', 'Save changes') : t('完成回顾', 'Finish review')}
              </button>
            ) : (
              <button className="primary" onClick={() => go('today', now)}>
                {t('回到今天', 'Back to today')}
              </button>
            )}
          </div>
        </Card>
        {r.next.trim() && next <= '2199-12' && (
          <Card cls="row between wrap">
            <div>
              <h2>{t('从一件事开始', 'Start with one task')}</h2>
              <p className="sub">
                {t(
                  `把计划放进 ${Number(next.slice(5))} 月的日历。`,
                  `Add this to your calendar for ${monthName(next)}.`,
                )}
              </p>
            </div>
            <Add
              primary
              onClick={() =>
                open(
                  t('安排下个月的待办', 'Plan a task for next month'),
                  <EntryForm
                    day={next + '-01'}
                    kind="task"
                    initialTitle={r.next.trim().split('\n')[0].slice(0, 180)}
                  />,
                )
              }
            >
              {t('添加待办', 'Add task')}
            </Add>
          </Card>
        )}
        {Object.keys(journal.reviews).some((m) => m !== month) && (
          <Card>
            <Caption title={t('过往回顾', 'Past reviews')} />
            <div className="list">
              {Object.keys(journal.reviews)
                .filter((m) => m !== month)
                .sort()
                .reverse()
                .map((m) => (
                  <button
                    className="list-link"
                    key={m}
                    onClick={() => {
                      changeMonth(m);
                      window.scrollTo(0, 0);
                    }}
                  >
                    <span>{monthName(m)}</span>
                    <small>
                      {journal.reviews[m].finished ? t('已完成', 'Complete') : t('草稿', 'Draft')}
                    </small>
                  </button>
                ))}
            </div>
          </Card>
        )}
      </div>
    </>
  );
}

export function LetterForm({ year }: { year: number }) {
  const { journal, edit, close } = usePlan();
  const [letter, set] = useState(journal.letters[year] || '');
  return (
    <form
      className="stack"
      onSubmit={stop(() => {
        if (
          edit(
            (j) => {
              if (letter.trim()) j.letters[year] = letter.trim();
              else delete j.letters[year];
            },
            t('年度信件已保存', 'Letter saved'),
            true,
          )
        )
          close();
      })}
    >
      <Field title={t(`写给 ${year} 年的自己`, `A letter to myself in ${year}`)}>
        <textarea
          data-first
          value={letter}
          maxLength={24000}
          rows={11}
          placeholder={t('这一年，想过怎样的生活？', 'What do you want your life to look like this year?')}
          onChange={(e) => set(e.target.value)}
        />
      </Field>
      <SaveRow
        onRemove={
          journal.letters[year]
            ? () => {
                edit(
                  (j) => {
                    delete j.letters[year];
                  },
                  t('信件已删除', 'Letter deleted'),
                  true,
                );
                close();
              }
            : undefined
        }
      />
    </form>
  );
}

function MiniMonth({ month }: { month: string }) {
  const { stats, go, journal, now } = usePlan();
  const dates = calendarDays(month, journal.prefs.weekStart),
    n = stats.months[month] || 0;
  const review = journal.reviews[month];
  return (
    <Card cls="mini-month">
      <div className="row between">
        <button
          className="month-title"
          onClick={() => go('calendar', now.startsWith(month) ? now : month + '-01')}
        >
          {t(`${Number(month.slice(5))} 月`, monthLabel(month))} <ChevronRight size={15} />
        </button>
        <small>{t(`打卡 ${n} 天`, `${n} ${n === 1 ? 'day' : 'days'}`)}</small>
      </div>
      <div className="month-grid">
        {dates.slice(0, 7).map((day) => (
          <span key={day} title={dayNames[weekDay(day)]}>
            {dayNames[weekDay(day)][0]}
          </span>
        ))}
        {dates.map((day) => {
          if (!day.startsWith(month)) return <span key={day} />;
          const s = stats.days[day],
            level = !s?.checks ? 0 : s.top ? 3 : s.checks >= 3 ? 2 : 1;
          const label =
            pretty(day) +
            (s
              ? ' · ' +
                t(`${s.checks} 次打卡`, `${s.checks} ${s.checks === 1 ? 'check-in' : 'check-ins'}`) +
                (s.top ? t(' · 已登顶', ' · Summit reached') : '')
              : '');
          return (
            <button
              key={day}
              data-score={level}
              aria-current={day === now ? 'date' : undefined}
              title={label}
              aria-label={label}
              onClick={() => go('today', day)}
            >
              {+day.slice(-2)}
            </button>
          );
        })}
      </div>
      <button className="link" onClick={() => go('reset', month + '-01')}>
        {review?.finished ? (
          <>
            <Check size={14} />
            {t('查看回顾', 'View review')}
          </>
        ) : review ? (
          t('继续回顾', 'Continue review')
        ) : (
          t('写月度回顾', 'Write a review')
        )}
        <ArrowUpRight size={14} />
      </button>
    </Card>
  );
}
export function Year() {
  const { year, prefs, journal, stats, open } = usePlan();
  const months = enumerate(12, 1).map((i) => year + '-' + pad(i));
  const days = Object.entries(stats.days)
    .filter(([key]) => key.startsWith(String(year)))
    .map(([, d]) => d);
  const n = days.filter((d) => d.checks > 0).length;
  const points = days.reduce((total, d) => total + d.points, 0);
  const letter = journal.letters[year];
  const newLetter = () => open(t('给自己的一封信', 'A letter to myself'), <LetterForm year={year} />, true);
  return (
    <>
      <Heading
        sub={t('点开任意一天，回到当时的计划和记录。', 'Choose a day to see your plans and check-ins.')}
      />
      <div className="stack">
        <Card cls="stack year-head">
          <div className="row between wrap">
            <div className="row tight">
              <IconButton
                icon={ChevronLeft}
                title={t('上一年', 'Previous year')}
                onClick={() => prefs({ year: year - 1 })}
                disabled={year <= 1900}
              />
              <button
                className="big-year"
                onClick={() => open(t('选择计划年份', 'Choose a year'), <YearPicker />)}
              >
                {year}
                {!en && ' 年'}
              </button>
              <IconButton
                icon={ChevronRight}
                title={t('下一年', 'Next year')}
                onClick={() => prefs({ year: year + 1 })}
                disabled={year >= 2199}
              />
            </div>
            <Motto />
          </div>
          <div className="mini-stats">
            <div>
              <strong>
                {n}
                {!en && ' 天'}
              </strong>
              <small>{t('有打卡', 'Active days')}</small>
            </div>
            <div>
              <strong>
                {days.filter((d) => d.top).length}
                {!en && ' 次'}
              </strong>
              <small>{t('登顶', 'Summits')}</small>
            </div>
            <div>
              <strong>
                {points}
                {!en && ' 分'}
              </strong>
              <small>{t('年度积分', 'Total points')}</small>
            </div>
            <div>
              <strong>
                {journal.goals.filter((g) => goalFinished(g).startsWith(String(year))).length}
                {!en && ' 个'}
              </strong>
              <small>{t('达成目标', 'Goals reached')}</small>
            </div>
            <div>
              <strong>
                {
                  journal.posts.filter((p) => p.status === 'published' && p.date.startsWith(String(year)))
                    .length
                }
                {!en && ' 篇'}
              </strong>
              <small>{t('发布内容', 'Posts published')}</small>
            </div>
            <div>
              <strong>
                {months.filter((m) => journal.reviews[m]?.finished).length}
                {!en && ' 份'}
              </strong>
              <small>{t('完成回顾', 'Reviews done')}</small>
            </div>
          </div>
          <div className="legend row wrap">
            <small>{t('打卡次数', 'Check-ins')}</small>
            {[t('无', 'None'), t('1–2 次', '1–2'), t('3 次以上', '3+'), t('登顶', 'Summit')].map((k, i) => (
              <span key={k}>
                <i data-score={i} />
                {k}
              </span>
            ))}
          </div>
        </Card>
        <section className="trio months">
          {months.map((m) => (
            <MiniMonth key={m} month={m} />
          ))}
        </section>
        <Card cls="stack">
          <Caption title={t('给自己的一封信', 'A letter to myself')}>
            <button className="link" onClick={newLetter}>
              <PenLine size={16} />
              {letter ? t('编辑', 'Edit') : t('写信', 'Write a letter')}
            </button>
          </Caption>
          {letter ? (
            <p className="copy">{letter}</p>
          ) : (
            <p className="sub">
              {t(
                '等这一年结束时，再回来读读现在的心愿。',
                'Come back at the end of the year to read what you hoped for.',
              )}
            </p>
          )}
        </Card>
      </div>
    </>
  );
}
