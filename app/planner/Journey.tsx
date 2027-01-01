import { en, t } from './locale';
import { useState } from 'react';
import { ChevronRight, Pencil } from 'lucide-react';
import { usePlan, Heading, Card, Caption, Ring, PointDetails, SaveRow, stop, Field, DateInput } from './ui';
import { monthName, enumerate, endOfMonth, pretty, id, pad } from './dates';
import { replaceById, type Win } from './schema';
import { prices } from './logic';

const ruleRows = [
  [t('习惯或待办', 'Habit or to-do'), prices.habit],
  [t('一次运动', 'Workout'), prices.workout],
  [t('头等大事', 'Top priority'), prices.priority],
  [t('当天登顶', 'Daily summit'), prices.summit],
  [t('目标前进一步', 'Goal step'), prices.step],
  [t('发布一篇内容', 'Publish a post'), prices.publish],
  [t('完成月度回顾', 'Monthly review'), prices.review],
  [t('达成目标', 'Reach a goal'), prices.goal],
];
function activeDays(n: number) {
  return en ? `${n} active ${n === 1 ? 'day' : 'days'}` : '打卡 ' + n + ' 天';
}
function Range() {
  const { year, stats, date, go } = usePlan();
  const [picked, choose] = useState('');
  const months = enumerate(13).map((i) => (i === 0 ? year - 1 + '-12' : year + '-' + pad(i)));
  const active = months.includes(picked)
    ? picked
    : months.includes(date.slice(0, 7))
      ? date.slice(0, 7)
      : months[1];
  return (
    <Card cls="range-card">
      <Caption title={en ? 'Peaks of ' + year : year + ' 年的山脉'}>
        <span className="sub">
          {t('每打卡一天，山峰就高一点。', 'Each active day makes the peak a little higher.')}
        </span>
      </Caption>
      <div className="peaks" role="group" aria-label={t('每月打卡天数', 'Active days by month')}>
        {months.map((month, i) => {
          const n = stats.months[month] || 0,
            on = month === active;
          return (
            <button
              type="button"
              key={month}
              className="peak"
              aria-pressed={on}
              aria-label={monthName(month) + (en ? ', ' : '') + activeDays(n)}
              title={monthName(month) + ' · ' + (en ? activeDays(n) : n + ' 天')}
              onClick={() => choose(month)}
            >
              <span
                className="slope"
                style={{ height: 22 + (61 * n) / Number(endOfMonth(month).slice(-2)) + '%' }}
              >
                {on && (
                  <svg className="summit-flag" viewBox="0 0 24 32">
                    <path d="M2 32V3" stroke="currentColor" strokeWidth="2.4" />
                    <path d="M3 3 23 9 3 16Z" fill="var(--marker)" />
                  </svg>
                )}
                <svg preserveAspectRatio="none" viewBox="0 0 110 50">
                  <path fill="var(--peak-light)" d="M55 0 110 50H0Z" />
                  <path fill="var(--peak-dark)" d="M55 0 110 50H61L63 19Z" />
                  {n >= 6 && <path d="M38 15 55 0 74 17 61 13 56 20 51 11Z" fill="var(--snow)" />}
                </svg>
              </span>
              <span className="mount-label">
                {en ? (
                  monthName(month)[0]
                ) : i === 0 ? (
                  <>
                    <span>{String(year - 1).slice(2)}年</span>12月
                  </>
                ) : (
                  i + '月'
                )}
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" className="range-link" onClick={() => go('calendar', active + '-01')}>
        {monthName(active)} · {activeDays(stats.months[active] || 0)} <ChevronRight size={15} />
      </button>
    </Card>
  );
}
export function WinForm({ win }: { win?: Win }) {
  const { date, edit, close } = usePlan();
  const [day, setDay] = useState(win?.date || date),
    [title, setTitle] = useState(win?.title || '');
  return (
    <form
      className="stack"
      onSubmit={stop(() => {
        if (
          edit(
            (j) => replaceById(j.wins, { id: win?.id || id(), title, date: day }),
            t('已记下这件小事', 'Small win saved'),
            true,
          )
        )
          close();
      })}
    >
      <Field title={t('发生了什么', 'What happened?')}>
        <textarea
          rows={3}
          required
          data-first
          value={title}
          maxLength={180}
          onChange={(e) => setTitle(e.target.value)}
        />
      </Field>
      <Field title={t('日期', 'Date')}>
        <DateInput date={day} change={setDay} />
      </Field>
      <SaveRow
        disabled={!title.trim()}
        onRemove={
          win
            ? () => {
                edit(
                  (j) => {
                    j.wins = j.wins.filter((w) => w.id !== win.id);
                  },
                  t('已移除', 'Removed'),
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
export default function Journey() {
  const { journal, date, stats, edit, open } = usePlan();
  const [text, set] = useState('');
  const { level, levelProgress, left, streak, longest, summits, markers } = stats;
  return (
    <>
      <Heading sub={t('看看走过的路，和下一座要翻过的山。', 'See how far you’ve come and what’s ahead.')} />
      <div className="stack">
        <div className="duo journey-top">
          <Card cls="level-card">
            <button onClick={() => open(t('积分明细', 'Point history'), <PointDetails />)}>
              <Ring value={levelProgress * 100} large>
                {level}
              </Ring>
              <span className="stack small-gap">
                <strong>{en ? `Level ${level}` : `第 ${level} 级`}</strong>
                <span>
                  {en
                    ? `${left} ${left === 1 ? 'point' : 'points'} to level ${level + 1}`
                    : `再得 ${left} 分就到第 ${level + 1} 级`}
                </span>
                <span className="row wrap tiny-stats">
                  <span>
                    {en ? (
                      <>
                        <b>{streak}</b>-day streak
                      </>
                    ) : (
                      <>
                        连续 <b>{streak}</b> 天
                      </>
                    )}
                  </span>
                  <span>
                    {en ? (
                      <>
                        Best <b>{longest}</b> {longest === 1 ? 'day' : 'days'}
                      </>
                    ) : (
                      <>
                        最长 <b>{longest}</b> 天
                      </>
                    )}
                  </span>
                  <span>
                    {en ? (
                      <>
                        <b>{summits}</b> {summits === 1 ? 'summit' : 'summits'}
                      </>
                    ) : (
                      <>
                        登顶 <b>{summits}</b> 次
                      </>
                    )}
                  </span>
                </span>
              </span>
            </button>
          </Card>
          <Card>
            <Caption title={t('积分规则', 'Earning points')}>
              <button className="link" onClick={() => open(t('积分明细', 'Point history'), <PointDetails />)}>
                {t('查看明细', 'History')}
              </button>
            </Caption>
            <div className="rules">
              {ruleRows.map(([k, v]) => (
                <div className="row between" key={k}>
                  <span>{k}</span>
                  <b>{v}</b>
                </div>
              ))}
            </div>
          </Card>
        </div>
        <Range />
        <Card>
          <Caption title={t('里程碑', 'Milestones')}>
            <span>
              {markers.filter(([, a, b]) => a >= b).length} / {markers.length}
            </span>
          </Caption>
          <div className="markers">
            {markers.map(([name, actual, total]) => {
              const done = actual >= total;
              return (
                <div className={'row marker' + (done ? ' reached' : '')} key={name}>
                  <svg viewBox="0 0 27 40" width="28" height="40" aria-hidden="true">
                    <path
                      d="M3 3 25 10 3 19Z"
                      fill={done ? 'var(--marker)' : '#fff8'}
                      stroke={done ? 'var(--marker)' : '#51434c5c'}
                    />
                    <path d="M3 37V2" stroke="#50414b" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                  <div>
                    <b>{name}</b>
                    <small>{done ? t('已达成', 'Achieved') : actual + ' / ' + total}</small>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
        <Card cls="stack small-gap">
          <h2>{t('值得记住的小事', 'Small wins')}</h2>
          <form
            className="inline-form"
            onSubmit={stop(() => {
              if (
                text.trim() &&
                edit(
                  (j) => {
                    j.wins.push({ id: id(), date, title: text.trim() });
                  },
                  t('已记下', 'Saved'),
                  true,
                )
              )
                set('');
            })}
          >
            <input
              required
              value={text}
              maxLength={180}
              aria-label={t('值得记住的小事', 'Small wins')}
              onChange={(e) => set(e.target.value)}
              placeholder={t('哪件小事让你觉得自己做得不错？', 'A small win today?')}
            />
            <button className="primary">{t('记下', 'Save')}</button>
          </form>
          {journal.wins.length === 0 ? (
            <p className="hint">
              {t(
                '写下开心的事，等低落时再来读一读。',
                'Keep the good moments here for days when you need a lift.',
              )}
            </p>
          ) : (
            <div className="list">
              {[...journal.wins]
                .reverse()
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((w) => (
                  <button
                    className="list-link"
                    key={w.id}
                    onClick={() => open(t('编辑记录', 'Edit win'), <WinForm win={w} />)}
                  >
                    <span className="stack small-gap">
                      <small>{pretty(w.date)}</small>
                      {w.title}
                    </span>
                    <Pencil size={16} />
                  </button>
                ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
