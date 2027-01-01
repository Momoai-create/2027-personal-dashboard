import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Pencil, Flag, PenLine } from 'lucide-react';
import { usePlan, Heading, Card, Caption, MonthMover, IconButton, Add, Field, SaveRow, stop } from './ui';
import { type Review } from './schema';
import { enumerate, monthName, pretty, short, pad, addMonth, calendarDays, weekDay, money } from './dates';
import { dayNames, monthly, finances, goalFinished } from './logic';
import { Motto } from './Today';
import { EntryForm } from './Entries';
import { WinForm } from './Journey';
import { YearPicker } from './Settings';

const prompts = [
  ['best', '想记住哪些时刻？', '一段散步，一次见面，或是一件终于做完的小事。'],
  ['change', '有哪些事想换个做法？', '什么让你觉得累？下次可以怎么做？'],
  ['next', '下个月最想做什么？', '选一件重要的事，想一想从哪里开始。'],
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
    ['打卡天数', data.active + ' 天'],
    ['登顶', data.summits + ' 次'],
    ['达成目标', data.goals + ' 个'],
    ['发布内容', data.posts + ' 篇'],
    ['运动', data.minutes + ' 分钟'],
    ['获得积分', data.points + ' 分'],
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
      r.finished ? '修改已保存' : '回顾已完成，获得 50 积分',
      true,
    );
    unlock('');
  };
  const remove = () =>
    confirm(
      '删除这份回顾',
      '只会删除 ' + monthName(month) + ' 的回顾文字和完成记录，其他计划不受影响。',
      () => {
        edit(
          (j) => {
            delete j.reviews[month];
          },
          '已删除回顾',
          true,
        );
        unlock('');
      },
    );
  return (
    <>
      <Heading sub="翻翻这一个月的记录，再想想下个月要做的事。" />
      <div className="stack">
        <Card cls="stack">
          <div className="row between wrap">
            <MonthMover value={month} set={changeMonth} />
            {r.finished ? (
              <span className="tag achieved">
                <Check size={15} />
                已完成
              </span>
            ) : (
              <button className="link" onClick={() => go('calendar')}>
                查看日历 <ArrowUpRight size={16} />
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
          {journal.money.some((t) => t.date.startsWith(month)) && (
            <button className="list-link" onClick={() => go('money')}>
              <span>
                本月支出 {money(expense)}，结余 {money(balance)}
              </span>
              <ChevronRight size={16} />
            </button>
          )}
        </Card>
        <Card>
          <Caption title="值得记住的小事">
            <Add onClick={() => open('记一件小事', <WinForm />)}>记一件</Add>
          </Caption>
          {!wins.length && !goals.length ? (
            <p className="sub">「旅程」里的小事和当月达成的目标都会出现在这里。</p>
          ) : (
            <div className="list">
              {goals.map((g) => (
                <button className="list-link" key={g.id} onClick={() => go('goals')}>
                  <span>
                    <Flag className="inline-icon" size={17} />
                    达成目标 · {g.title}
                  </span>
                  <small>{short(goalFinished(g))}</small>
                </button>
              ))}
              {wins.map((w) => (
                <button
                  className="list-link"
                  key={w.id}
                  onClick={() => open('编辑记录', <WinForm win={w} />)}
                >
                  <span>{w.title}</span>
                  <small>{short(w.date)}</small>
                </button>
              ))}
            </div>
          )}
        </Card>
        <Card cls="stack review-sheet">
          <Caption title={Number(month.slice(5)) + ' 月手记'}>
            {editable ? (
              <small>
                {!journal.reviews[month]
                  ? '边写边保存'
                  : session.status === 'local'
                    ? '已保存'
                    : '请查看保存状态'}
              </small>
            ) : (
              <button className="link" onClick={() => unlock(month)}>
                <Pencil size={16} />
                编辑回顾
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
                删除回顾
              </button>
            ) : (
              <small>写下其中一项就能完成回顾。</small>
            )}
            {editable ? (
              <button className="primary push" disabled={!notes} onClick={finish}>
                <Check size={16} />
                {r.finished ? '完成修改' : '完成回顾'}
              </button>
            ) : (
              <button className="primary" onClick={() => go('today', now)}>
                回到今天
              </button>
            )}
          </div>
        </Card>
        {r.next.trim() && next <= '2199-12' && (
          <Card cls="row between wrap">
            <div>
              <h2>从一件事开始</h2>
              <p className="sub">把计划放进 {Number(next.slice(5))} 月的日历。</p>
            </div>
            <Add
              primary
              onClick={() =>
                open(
                  '安排下个月的待办',
                  <EntryForm
                    day={next + '-01'}
                    kind="task"
                    initialTitle={r.next.trim().split('\n')[0].slice(0, 180)}
                  />,
                )
              }
            >
              添加待办
            </Add>
          </Card>
        )}
        {Object.keys(journal.reviews).some((m) => m !== month) && (
          <Card>
            <Caption title="过往回顾" />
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
                    <small>{journal.reviews[m].finished ? '已完成' : '草稿'}</small>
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
            '年度信件已保存',
            true,
          )
        )
          close();
      })}
    >
      <Field title={'写给 ' + year + ' 年的自己'}>
        <textarea
          data-first
          value={letter}
          maxLength={24000}
          rows={11}
          placeholder="这一年，想过怎样的生活？"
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
                  '信件已删除',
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
          {Number(month.slice(5))} 月 <ChevronRight size={15} />
        </button>
        <small>打卡 {n} 天</small>
      </div>
      <div className="month-grid">
        {dates.slice(0, 7).map((day) => (
          <span key={day}>{dayNames[weekDay(day)]}</span>
        ))}
        {dates.map((day) => {
          if (!day.startsWith(month)) return <span key={day} />;
          const s = stats.days[day],
            level = !s?.checks ? 0 : s.top ? 3 : s.checks >= 3 ? 2 : 1;
          const label = pretty(day) + (s ? ' · ' + s.checks + ' 次打卡' + (s.top ? ' · 已登顶' : '') : '');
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
            查看回顾
          </>
        ) : review ? (
          '继续回顾'
        ) : (
          '写月度回顾'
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
  const newLetter = () => open('给自己的一封信', <LetterForm year={year} />, true);
  return (
    <>
      <Heading sub="点开任意一天，回到当时的计划和记录。" />
      <div className="stack">
        <Card cls="stack year-head">
          <div className="row between wrap">
            <div className="row tight">
              <IconButton
                icon={ChevronLeft}
                title="上一年"
                onClick={() => prefs({ year: year - 1 })}
                disabled={year <= 1900}
              />
              <button className="big-year" onClick={() => open('选择计划年份', <YearPicker />)}>
                {year} 年
              </button>
              <IconButton
                icon={ChevronRight}
                title="下一年"
                onClick={() => prefs({ year: year + 1 })}
                disabled={year >= 2199}
              />
            </div>
            <Motto />
          </div>
          <div className="mini-stats">
            <div>
              <strong>{n} 天</strong>
              <small>有打卡</small>
            </div>
            <div>
              <strong>{days.filter((d) => d.top).length} 次</strong>
              <small>登顶</small>
            </div>
            <div>
              <strong>{points} 分</strong>
              <small>年度积分</small>
            </div>
            <div>
              <strong>
                {journal.goals.filter((g) => goalFinished(g).startsWith(String(year))).length} 个
              </strong>
              <small>达成目标</small>
            </div>
            <div>
              <strong>
                {
                  journal.posts.filter((p) => p.status === 'published' && p.date.startsWith(String(year)))
                    .length
                }{' '}
                篇
              </strong>
              <small>发布内容</small>
            </div>
            <div>
              <strong>{months.filter((m) => journal.reviews[m]?.finished).length} 份</strong>
              <small>完成回顾</small>
            </div>
          </div>
          <div className="legend row wrap">
            <small>打卡次数</small>
            {['无', '1–2 次', '3 次以上', '登顶'].map((k, i) => (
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
          <Caption title="给自己的一封信">
            <button className="link" onClick={newLetter}>
              <PenLine size={16} />
              {letter ? '编辑' : '写信'}
            </button>
          </Caption>
          {letter ? (
            <p className="copy">{letter}</p>
          ) : (
            <p className="sub">等这一年结束时，再回来读读现在的心愿。</p>
          )}
        </Card>
      </div>
    </>
  );
}
