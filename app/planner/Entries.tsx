import { useState } from 'react';
import { Repeat2, Pencil } from 'lucide-react';
import { addDay, id, short, pretty } from './dates';
import { due, habitFrequency, kinds, repeats, allWeek, dayNames, makeEntry } from './logic';
import { move, replaceById, toggle, type Habit, type Kind, type Entry } from './schema';
import { usePlan, kindIcon, Field, DateInput, SaveRow, stop, CheckButton, IconButton, Reorder } from './ui';

export function EntryForm({
  source,
  day,
  kind = 'event',
  single = false,
  initialTitle = '',
}: {
  source?: Entry;
  day: string;
  kind?: Kind;
  single?: boolean;
  initialTitle?: string;
}) {
  const { edit, open, close, confirm } = usePlan();
  const [value, set] = useState<Entry>(() =>
    source
      ? single
        ? {
            ...source,
            id: id(),
            date: day,
            repeat: 'none',
            until: '',
            skipped: [],
            done: source.done.includes(day) ? [day] : [],
          }
        : source
      : makeEntry(kind, day, initialTitle),
  );
  const [done, check] = useState(!!source?.done.includes(day));
  const [err, error] = useState('');
  function change(patch: Partial<Entry>) {
    set((current) => ({ ...current, ...patch }));
    error('');
  }
  const isRecurring = !!source && source.repeat !== 'none';
  const willRepeat = value.repeat !== 'none';
  function save() {
    if (!value.title.trim()) return error('请先写下内容。');
    if (
      value.repeat === 'workdays' &&
      value.until &&
      [0, 6].includes(new Date(value.date + 'T12:00:00').getDay()) &&
      value.until < addDay(value.date, new Date(value.date + 'T12:00:00').getDay() === 6 ? 2 : 1)
    )
      return error('这段日期里没有工作日，请调整开始或结束日期。');
    if (willRepeat && value.until && value.until < value.date) return error('结束日期不能早于开始日期。');
    if (value.kind === 'reminder' && !value.time) return error('请选一个提醒时间。');
    const next = {
      ...value,
      title: value.title.trim(),
      until: willRepeat ? value.until : '',
      minutes: value.kind === 'workout' ? value.minutes : 0,
    };
    const isSeries = isRecurring && !single;
    if (!willRepeat) {
      next.done = done ? [next.date] : [];
      next.skipped = [];
    } else if (isSeries) {
      next.done = next.done.filter((d) => due(next, d));
      next.skipped = next.skipped.filter((d) => d >= next.date && (!next.until || d <= next.until));
    } else if (done && due(next, next.date)) next.done = [next.date];
    const apply = () => {
      if (
        edit(
          (j) => {
            if (single && source) {
              const old = j.entries.find((e) => e.id === source.id);
              if (old) {
                if (!old.skipped.includes(day)) old.skipped.push(day);
                old.done = old.done.filter((d) => d !== day);
              }
            }
            replaceById(j.entries, next);
          },
          kinds[next.kind] + '已保存',
          true,
        )
      )
        close();
    };
    if (isSeries && source && (next.done.length < source.done.length || !willRepeat))
      return confirm('更新整组安排', '新的重复规则会移除不再适用的打卡记录。', apply, '确认更新');
    apply();
  }
  const remove = () => {
    if (!source) return;
    if (isRecurring) open('删除重复安排', <DeleteRepeat entry={source} day={day} />);
    else
      confirm('删除' + kinds[source.kind], '确定删除「' + source.title + '」吗？', () =>
        edit(
          (j) => {
            j.entries = j.entries.filter((e) => e.id !== source.id);
          },
          '已删除',
          true,
        ),
      );
  };
  return (
    <form className="stack form" onSubmit={stop(save)}>
      <div className="segment tabs">
        {(Object.keys(kinds) as Kind[]).map((k) => (
          <button
            type="button"
            key={k}
            aria-pressed={value.kind === k}
            onClick={() => change({ kind: k, minutes: k === 'workout' ? value.minutes || 30 : 0 })}
          >
            {kinds[k]}
          </button>
        ))}
      </div>
      <Field title={kinds[value.kind] + '名称'}>
        <input
          data-first
          required
          maxLength={180}
          placeholder={value.kind === 'workout' ? '比如，傍晚慢跑' : '写下要做的事'}
          value={value.title}
          onChange={(e) => change({ title: e.target.value })}
        />
      </Field>
      <div className="pair">
        <Field title={willRepeat ? '开始日期' : '日期'}>
          <DateInput date={value.date} change={(date) => change({ date })} />
        </Field>
        <Field title="时间" sub={value.kind === 'reminder' ? '页面打开时提醒' : '可选'}>
          <input
            type="time"
            required={value.kind === 'reminder'}
            aria-label="时间"
            value={value.time}
            onChange={(e) => change({ time: e.target.value })}
          />
        </Field>
      </div>
      {value.kind === 'workout' && (
        <Field title="运动时长（分钟）">
          <input
            type="number"
            min={1}
            max={1440}
            value={value.minutes || ''}
            required
            onChange={(e) => change({ minutes: +e.target.value })}
          />
        </Field>
      )}
      {!single && (
        <div className={willRepeat ? 'pair' : ''}>
          <Field title="重复">
            <select
              value={value.repeat}
              onChange={(e) => change({ repeat: e.target.value as Entry['repeat'] })}
            >
              {Object.entries(repeats).map(([k, t]) => (
                <option key={k} value={k}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          {willRepeat && (
            <Field title="结束日期" sub="可留空">
              <DateInput
                label="结束日期"
                date={value.until}
                change={(until) => change({ until })}
                optional
                min={value.date}
              />
            </Field>
          )}
        </div>
      )}
      {value.repeat === 'workdays' && [0, 6].includes(new Date(value.date + 'T12:00:00').getDay()) && (
        <p className="hint">选的日期是周末，将从下一个周一开始。</p>
      )}
      {isRecurring && single && (
        <p className="hint">
          这里只改这一天。
          <button
            type="button"
            className="link"
            onClick={() => open('编辑重复安排', <EntryForm source={source} day={day} />)}
          >
            编辑整组
          </button>
        </p>
      )}
      {isRecurring && !single && (
        <p className="hint">
          这里的修改适用于整组安排。只想改这一天？
          <button
            type="button"
            className="link"
            onClick={() => open('只改这一天', <EntryForm source={source} day={day} single />)}
          >
            单独编辑
          </button>
        </p>
      )}
      {value.repeat === 'monthly' && Number(value.date.slice(-2)) >= 29 && (
        <p className="hint">如果当月没有这一天，会安排在当月最后一天。</p>
      )}
      <Field title="备注" sub="可选">
        <textarea
          rows={2}
          maxLength={24000}
          value={value.note}
          onChange={(e) => change({ note: e.target.value })}
        />
      </Field>
      {(!willRepeat || !isRecurring) && (
        <label className="checkline">
          <input type="checkbox" checked={done} onChange={(e) => check(e.target.checked)} />
          标记为已完成{willRepeat ? '（首次）' : ''}
        </label>
      )}
      {value.kind === 'reminder' && (
        <p className="hint">到点会在手帐内提醒。可在设置中开启浏览器通知，关闭页面后不发送。</p>
      )}
      {err && <p className="error">{err}</p>}
      <SaveRow onRemove={source ? remove : undefined} text={source ? '保存修改' : '添加'} />
    </form>
  );
}
function DeleteRepeat({ entry, day }: { entry: Entry; day: string }) {
  const { edit, close, confirm } = usePlan();
  function remove(mode: 'one' | 'after' | 'all') {
    const apply = () => {
      edit(
        (j) => {
          const item = j.entries.find((e) => e.id === entry.id);
          if (!item) return;
          if (mode === 'one') {
            item.skipped.push(day);
            item.done = item.done.filter((d) => d !== day);
          } else if (mode === 'after' && day > entry.date) {
            item.until = addDay(day, -1);
            item.done = item.done.filter((d) => d < day);
          } else j.entries = j.entries.filter((e) => e.id !== entry.id);
        },
        '安排已更新',
        true,
      );
      close();
    };
    if (mode === 'all') confirm('删除整组安排', '包括以往的记录，确定删除「' + entry.title + '」吗？', apply);
    else apply();
  }
  return (
    <div className="stack">
      <p>
        {pretty(day)} · {entry.title}
      </p>
      <button className="light" onClick={() => remove('one')}>
        只删除这一天
      </button>
      <button className="light" onClick={() => remove('after')}>
        删除这天及之后的安排
      </button>
      <button className="text-danger" onClick={() => remove('all')}>
        删除整组安排
      </button>
    </div>
  );
}
export function EntryLine({
  entry: e,
  day,
  showDate = false,
}: {
  entry: Entry;
  day: string;
  showDate?: boolean;
}) {
  const { open, edit } = usePlan(),
    checked = e.done.includes(day),
    Icon = kindIcon[e.kind];
  const detail = [showDate ? short(day) : '', e.time, e.kind === 'workout' ? e.minutes + ' 分钟' : '', e.note]
    .filter(Boolean)
    .join(' · ');
  const show = () =>
    open('编辑' + kinds[e.kind], <EntryForm source={e} day={day} single={e.repeat !== 'none'} />);
  return (
    <div className={'item' + (checked ? ' checked' : '')}>
      <CheckButton
        title={e.title}
        done={checked}
        onClick={() =>
          edit((j) => {
            const record = j.entries.find((x) => x.id === e.id);
            if (record) toggle(record.done, day);
          })
        }
      />
      <button className="item-info" onClick={show} aria-label={'编辑' + e.title}>
        <span>
          {e.kind !== 'task' && <Icon size={16} className="inline-icon" />}
          {e.title}
          {e.repeat !== 'none' && <Repeat2 size={14} className="inline-icon repeat" />}
        </span>
        {detail && <small>{detail}</small>}
      </button>
      {e.repeat !== 'none' && (
        <IconButton
          title="编辑重复安排"
          icon={Repeat2}
          size={16}
          onClick={() => open('编辑重复安排', <EntryForm source={e} day={day} />)}
        />
      )}
      <IconButton title={'修改' + e.title} icon={Pencil} size={16} onClick={show} />
    </div>
  );
}
export function HabitForm({ habit, day }: { habit?: Habit; day: string }) {
  const { edit, close, confirm } = usePlan();
  const [name, setName] = useState(habit?.title || ''),
    [week, setWeek] = useState(habit?.week || allWeek);
  const [from, setFrom] = useState(habit?.start || day),
    [end, setEnd] = useState(habit?.end || '');
  const [err, setErr] = useState('');
  function save() {
    if (!name.trim()) return setErr('给习惯取个名字。');
    if (!week.length) return setErr('至少选一天。');
    if (end && from > end) return setErr('请检查起止日期。');
    if (
      edit(
        (j) =>
          replaceById(j.habits, {
            id: habit?.id || id(),
            title: name.trim(),
            week,
            start: from,
            end,
            done: habit?.done || [],
            skipped: habit?.skipped || [],
          }),
        habit ? '习惯已更新' : '已添加习惯',
        true,
      )
    )
      close();
  }
  function remove() {
    if (habit)
      confirm(
        '删除习惯',
        '「' + habit.title + '」和所有打卡记录将被删除。想保留过往记录，可以改用结束日期。',
        () =>
          edit(
            (j) => {
              j.habits = j.habits.filter((h) => h.id !== habit.id);
            },
            '已删除习惯',
            true,
          ),
      );
  }
  return (
    <form className="stack form" onSubmit={stop(save)}>
      <Field title="习惯名称">
        <input
          data-first
          value={name}
          required
          maxLength={80}
          onChange={(e) => setName(e.target.value)}
          placeholder="例如，早起写 10 分钟"
        />
      </Field>
      <div>
        <div className="row between">
          <b>每周哪几天</b>
          <div className="row">
            <button className="link" type="button" onClick={() => setWeek(allWeek)}>
              每天
            </button>
            <button className="link" type="button" onClick={() => setWeek([1, 2, 3, 4, 5])}>
              周一至周五
            </button>
          </div>
        </div>
        <div className="week-selector">
          {allWeek.map((w) => (
            <button
              type="button"
              aria-pressed={week.includes(w)}
              key={w}
              onClick={() => setWeek(week.includes(w) ? week.filter((x) => x !== w) : [...week, w])}
            >
              {dayNames[w]}
            </button>
          ))}
        </div>
      </div>
      <div className="pair">
        <Field title="开始日期">
          <DateInput label="开始日期" date={from} change={setFrom} />
        </Field>
        <Field title="结束日期" sub="可留空">
          <DateInput label="结束日期" date={end} change={setEnd} optional min={from} />
        </Field>
      </div>
      {habit && (
        <div className="row wrap">
          <button
            type="button"
            className="chip"
            onClick={() => {
              edit(
                (j) => {
                  const h = j.habits.find((x) => x.id === habit.id)!;
                  toggle(h.skipped, day);
                  h.done = h.done.filter((d) => d !== day);
                },
                '已更新这一天的习惯',
                true,
              );
              close();
            }}
          >
            {habit.skipped.includes(day) ? '恢复' : '跳过'}
            {short(day)}
          </button>
          {(!habit.end || habit.end > day) && day >= from && (
            <button type="button" className="chip" onClick={() => setEnd(day)}>
              这天之后结束
            </button>
          )}
        </div>
      )}
      {err && <p className="error">{err}</p>}
      <SaveRow onRemove={habit ? remove : undefined} text={habit ? '保存修改' : '添加习惯'} />
    </form>
  );
}
export function HabitManager({ day }: { day: string }) {
  const { journal, edit, open } = usePlan();
  return (
    <div className="stack">
      <div className="list">
        {journal.habits.map((h, i) => (
          <div key={h.id} className="item">
            <button className="item-info" onClick={() => open('编辑习惯', <HabitForm day={day} habit={h} />)}>
              <span>{h.title}</span>
              <small>
                {habitFrequency(h)} ·{' '}
                {h.end && h.end < day
                  ? '已结束'
                  : h.start > day
                    ? short(h.start) + '开始'
                    : h.skipped.includes(day)
                      ? '这天已跳过'
                      : '已打卡 ' + h.done.length + ' 次'}
              </small>
            </button>
            <Reorder
              label={h.title}
              index={i}
              size={journal.habits.length}
              move={(idx) => edit((j) => move(j.habits, h.id, j.habits[idx].id))}
            />
            <IconButton
              title={'编辑' + h.title}
              icon={Pencil}
              onClick={() => open('编辑习惯', <HabitForm day={day} habit={h} />)}
            />
          </div>
        ))}
      </div>
      <button className="primary" onClick={() => open('添加习惯', <HabitForm day={day} />)}>
        添加习惯
      </button>
    </div>
  );
}
export function HabitLine({ h, day }: { h: Habit; day: string }) {
  const { open, edit } = usePlan(),
    done = h.done.includes(day);
  const change = () => open('编辑习惯', <HabitForm day={day} habit={h} />);
  return (
    <div className={'item' + (done ? ' checked' : '')}>
      <CheckButton
        title={h.title}
        done={done}
        onClick={() => edit((j) => toggle(j.habits.find((x) => x.id === h.id)!.done, day))}
      />
      <button className="item-info" onClick={change}>
        <span>{h.title}</span>
      </button>
      <small className="habit-freq">{habitFrequency(h)}</small>
      <IconButton title={'编辑' + h.title} icon={Pencil} size={16} onClick={change} />
    </div>
  );
}
export function PriorityForm({ day }: { day: string }) {
  const { journal, edit, close } = usePlan();
  const [name, set] = useState(journal.priorities[day]?.title || '');
  return (
    <form
      className="stack"
      onSubmit={stop(() => {
        if (
          name.trim() &&
          edit(
            (j) => {
              j.priorities[day] = { title: name.trim(), done: !!j.priorities[day]?.done };
            },
            '头等大事已更新',
            true,
          )
        )
          close();
      })}
    >
      <Field title={pretty(day)}>
        <input data-first value={name} required onChange={(e) => set(e.target.value)} maxLength={180} />
      </Field>
      <SaveRow
        disabled={!name.trim()}
        onRemove={
          journal.priorities[day]
            ? () => {
                edit(
                  (j) => {
                    delete j.priorities[day];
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
export function PriorityLine({ day }: { day: string }) {
  const { journal, edit, open } = usePlan(),
    priority = journal.priorities[day];
  const change = () => open('编辑头等大事', <PriorityForm day={day} />);
  if (!priority) return null;
  return (
    <div className={'item priority' + (priority.done ? ' checked' : '')}>
      <CheckButton
        title={priority.title}
        done={priority.done}
        onClick={() =>
          edit((j) => {
            j.priorities[day].done = !j.priorities[day].done;
          })
        }
      />
      <button className="item-info" onClick={change}>
        <span>{priority.title}</span>
      </button>
      <IconButton title="编辑头等大事" icon={Pencil} onClick={change} size={16} />
    </div>
  );
}
