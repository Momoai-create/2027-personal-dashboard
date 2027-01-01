import { useState } from 'react';
import { ChevronRight, Pencil } from 'lucide-react';
import { usePlan, Heading, Card, Caption, Ring, PointDetails, SaveRow, stop, Field, DateInput } from './ui';
import { monthName, enumerate, endOfMonth, pretty, id, pad } from './dates';
import { replaceById, type Win } from './schema';
import { prices } from './logic';

const ruleRows = [
  ['习惯或待办', prices.habit],
  ['一次运动', prices.workout],
  ['头等大事', prices.priority],
  ['当天登顶', prices.summit],
  ['目标前进一步', prices.step],
  ['发布一篇内容', prices.publish],
  ['完成月度回顾', prices.review],
  ['达成目标', prices.goal],
];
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
      <Caption title={year + ' 年的山脉'}>
        <span className="sub">每打卡一天，山峰就高一点。</span>
      </Caption>
      <div className="peaks" role="group" aria-label="每月打卡天数">
        {months.map((month, i) => {
          const n = stats.months[month] || 0,
            on = month === active;
          return (
            <button
              type="button"
              key={month}
              className="peak"
              aria-pressed={on}
              aria-label={monthName(month) + '打卡 ' + n + ' 天'}
              title={monthName(month) + ' · ' + n + ' 天'}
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
                {i === 0 ? (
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
        {monthName(active)} · 打卡 {stats.months[active] || 0} 天 <ChevronRight size={15} />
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
          edit((j) => replaceById(j.wins, { id: win?.id || id(), title, date: day }), '已记下这件小事', true)
        )
          close();
      })}
    >
      <Field title="发生了什么">
        <textarea
          rows={3}
          required
          data-first
          value={title}
          maxLength={180}
          onChange={(e) => setTitle(e.target.value)}
        />
      </Field>
      <Field title="日期">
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
                  '已移除',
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
      <Heading sub="看看走过的路，和下一座要翻过的山。" />
      <div className="stack">
        <div className="duo journey-top">
          <Card cls="level-card">
            <button onClick={() => open('积分明细', <PointDetails />)}>
              <Ring value={levelProgress * 100} large>
                {level}
              </Ring>
              <span className="stack small-gap">
                <strong>第 {level} 级</strong>
                <span>
                  再得 {left} 分就到第 {level + 1} 级
                </span>
                <span className="row wrap tiny-stats">
                  <span>
                    连续 <b>{streak}</b> 天
                  </span>
                  <span>
                    最长 <b>{longest}</b> 天
                  </span>
                  <span>
                    登顶 <b>{summits}</b> 次
                  </span>
                </span>
              </span>
            </button>
          </Card>
          <Card>
            <Caption title="积分规则">
              <button className="link" onClick={() => open('积分明细', <PointDetails />)}>
                查看明细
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
          <Caption title="里程碑">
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
                    <small>{done ? '已达成' : actual + ' / ' + total}</small>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
        <Card cls="stack small-gap">
          <h2>值得记住的小事</h2>
          <form
            className="inline-form"
            onSubmit={stop(() => {
              if (
                text.trim() &&
                edit(
                  (j) => {
                    j.wins.push({ id: id(), date, title: text.trim() });
                  },
                  '已记下',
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
              aria-label="值得记住的小事"
              onChange={(e) => set(e.target.value)}
              placeholder="哪件小事让你觉得自己做得不错？"
            />
            <button className="primary">记下</button>
          </form>
          {journal.wins.length === 0 ? (
            <p className="hint">写下开心的事，等低落时再来读一读。</p>
          ) : (
            <div className="list">
              {[...journal.wins]
                .reverse()
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((w) => (
                  <button
                    className="list-link"
                    key={w.id}
                    onClick={() => open('编辑记录', <WinForm win={w} />)}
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
