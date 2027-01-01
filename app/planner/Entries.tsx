import { en, t } from './locale';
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
    if (!value.title.trim()) return error(t('请先写下内容。', 'Enter a title first.'));
    if (
      value.repeat === 'workdays' &&
      value.until &&
      [0, 6].includes(new Date(value.date + 'T12:00:00').getDay()) &&
      value.until < addDay(value.date, new Date(value.date + 'T12:00:00').getDay() === 6 ? 2 : 1)
    )
      return error(
        t(
          '这段日期里没有工作日，请调整开始或结束日期。',
          'Choose a date range that includes at least one weekday.',
        ),
      );
    if (willRepeat && value.until && value.until < value.date)
      return error(t('结束日期不能早于开始日期。', 'The end date must be on or after the start date.'));
    if (value.kind === 'reminder' && !value.time)
      return error(t('请选一个提醒时间。', 'Choose a reminder time.'));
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
          kinds[next.kind] + t('已保存', ' saved'),
          true,
        )
      )
        close();
    };
    if (isSeries && source && (next.done.length < source.done.length || !willRepeat))
      return confirm(
        t('更新整组安排', 'Update series'),
        t(
          '新的重复规则会移除不再适用的打卡记录。',
          'This will remove check-ins that no longer match the new schedule.',
        ),
        apply,
        t('确认更新', 'Update series'),
      );
    apply();
  }
  const remove = () => {
    if (!source) return;
    if (isRecurring)
      open(t('删除重复安排', 'Delete recurring item'), <DeleteRepeat entry={source} day={day} />);
    else
      confirm(
        t('删除', 'Delete ') + kinds[source.kind],
        t('确定删除「' + source.title + '」吗？', `Delete “${source.title}”?`),
        () =>
          edit(
            (j) => {
              j.entries = j.entries.filter((e) => e.id !== source.id);
            },
            t('已删除', 'Deleted'),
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
      <Field title={kinds[value.kind] + t('名称', ' title')}>
        <input
          data-first
          required
          maxLength={180}
          placeholder={
            value.kind === 'workout'
              ? t('比如，傍晚慢跑', 'Evening run')
              : t('写下要做的事', 'What do you have planned?')
          }
          value={value.title}
          onChange={(e) => change({ title: e.target.value })}
        />
      </Field>
      <div className="pair">
        <Field title={willRepeat ? t('开始日期', 'Start date') : t('日期', 'Date')}>
          <DateInput date={value.date} change={(date) => change({ date })} />
        </Field>
        <Field
          title={t('时间', 'Time')}
          sub={value.kind === 'reminder' ? t('页面打开时提醒', 'While app is open') : t('可选', 'Optional')}
        >
          <input
            type="time"
            required={value.kind === 'reminder'}
            aria-label={t('时间', 'Time')}
            value={value.time}
            onChange={(e) => change({ time: e.target.value })}
          />
        </Field>
      </div>
      {value.kind === 'workout' && (
        <Field title={t('运动时长（分钟）', 'Duration (minutes)')}>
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
          <Field title={t('重复', 'Repeat')}>
            <select
              value={value.repeat}
              onChange={(e) => change({ repeat: e.target.value as Entry['repeat'] })}
            >
              {Object.entries(repeats).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          {willRepeat && (
            <Field title={t('结束日期', 'End date')} sub={t('可留空', 'Optional')}>
              <DateInput
                label={t('结束日期', 'End date')}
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
        <p className="hint">
          {t(
            '选的日期是周末，将从下一个周一开始。',
            'That’s a weekend. Your first date will be next Monday.',
          )}
        </p>
      )}
      {isRecurring && single && (
        <p className="hint">
          {t('这里只改这一天。', 'Changes apply to this date only. ')}
          <button
            type="button"
            className="link"
            onClick={() => open(t('编辑重复安排', 'Edit series'), <EntryForm source={source} day={day} />)}
          >
            {t('编辑整组', 'Edit series')}
          </button>
        </p>
      )}
      {isRecurring && !single && (
        <p className="hint">
          {t('这里的修改适用于整组安排。只想改这一天？', 'Changes apply to the whole series. ')}
          <button
            type="button"
            className="link"
            onClick={() =>
              open(t('只改这一天', 'Edit this date only'), <EntryForm source={source} day={day} single />)
            }
          >
            {t('单独编辑', 'Edit just this date')}
          </button>
        </p>
      )}
      {value.repeat === 'monthly' && Number(value.date.slice(-2)) >= 29 && (
        <p className="hint">
          {t(
            '如果当月没有这一天，会安排在当月最后一天。',
            'In shorter months, this will fall on the last day of the month.',
          )}
        </p>
      )}
      <Field title={t('备注', 'Notes')} sub={t('可选', 'Optional')}>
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
          {t('标记为已完成', 'Mark as done')}
          {willRepeat ? t('（首次）', ' (first occurrence)') : ''}
        </label>
      )}
      {value.kind === 'reminder' && (
        <p className="hint">
          {t(
            '到点会在手帐内提醒。可在设置中开启浏览器通知，关闭页面后不发送。',
            'You’ll get reminders here while the dashboard is open. You can also enable browser notifications in Settings. Closing the page stops both.',
          )}
        </p>
      )}
      {err && <p className="error">{err}</p>}
      <SaveRow
        onRemove={source ? remove : undefined}
        text={source ? t('保存修改', 'Save changes') : t('添加', 'Add')}
      />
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
        t('安排已更新', 'Schedule updated'),
        true,
      );
      close();
    };
    if (mode === 'all')
      confirm(
        t('删除整组安排', 'Delete entire series'),
        t(
          '包括以往的记录，确定删除「' + entry.title + '」吗？',
          `Delete “${entry.title}” and all its past check-ins?`,
        ),
        apply,
      );
    else apply();
  }
  return (
    <div className="stack">
      <p>
        {pretty(day)} · {entry.title}
      </p>
      <button className="light" onClick={() => remove('one')}>
        {t('只删除这一天', 'Delete this date only')}
      </button>
      <button className="light" onClick={() => remove('after')}>
        {t('删除这天及之后的安排', 'Delete this and future dates')}
      </button>
      <button className="text-danger" onClick={() => remove('all')}>
        {t('删除整组安排', 'Delete entire series')}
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
  const detail = [
    showDate ? short(day) : '',
    e.time,
    e.kind === 'workout' ? e.minutes + t(' 分钟', ' min') : '',
    e.note,
  ]
    .filter(Boolean)
    .join(' · ');
  const show = () =>
    open(t('编辑', 'Edit ') + kinds[e.kind], <EntryForm source={e} day={day} single={e.repeat !== 'none'} />);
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
      <button className="item-info" onClick={show} aria-label={t('编辑', 'Edit ') + e.title}>
        <span>
          {e.kind !== 'task' && <Icon size={16} className="inline-icon" />}
          {e.title}
          {e.repeat !== 'none' && <Repeat2 size={14} className="inline-icon repeat" />}
        </span>
        {detail && <small>{detail}</small>}
      </button>
      {e.repeat !== 'none' && (
        <IconButton
          title={t('编辑重复安排', 'Edit series')}
          icon={Repeat2}
          size={16}
          onClick={() => open(t('编辑重复安排', 'Edit series'), <EntryForm source={e} day={day} />)}
        />
      )}
      <IconButton title={t('修改', 'Update ') + e.title} icon={Pencil} size={16} onClick={show} />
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
    if (!name.trim()) return setErr(t('给习惯取个名字。', 'Name your habit.'));
    if (!week.length) return setErr(t('至少选一天。', 'Choose at least one day.'));
    if (end && from > end) return setErr(t('请检查起止日期。', 'Check the start and end dates.'));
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
        habit ? t('习惯已更新', 'Habit updated') : t('已添加习惯', 'Habit added'),
        true,
      )
    )
      close();
  }
  function remove() {
    if (habit)
      confirm(
        t('删除习惯', 'Delete habit'),
        t(
          '「' + habit.title + '」和所有打卡记录将被删除。想保留过往记录，可以改用结束日期。',
          `This deletes “${habit.title}” and all its check-ins. To keep your history, set an end date instead.`,
        ),
        () =>
          edit(
            (j) => {
              j.habits = j.habits.filter((h) => h.id !== habit.id);
            },
            t('已删除习惯', 'Habit deleted'),
            true,
          ),
      );
  }
  return (
    <form className="stack form" onSubmit={stop(save)}>
      <Field title={t('习惯名称', 'Habit name')}>
        <input
          data-first
          value={name}
          required
          maxLength={80}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('例如，早起写 10 分钟', 'Write for 10 minutes each morning')}
        />
      </Field>
      <div>
        <div className="row between">
          <b>{t('每周哪几天', 'Repeat')}</b>
          <div className="row">
            <button className="link" type="button" onClick={() => setWeek(allWeek)}>
              {t('每天', 'Daily')}
            </button>
            <button className="link" type="button" onClick={() => setWeek([1, 2, 3, 4, 5])}>
              {t('周一至周五', 'Weekdays')}
            </button>
          </div>
        </div>
        <div className="week-selector">
          {allWeek.map((w) => (
            <button
              type="button"
              aria-label={en ? dayNames[w] : undefined}
              aria-pressed={week.includes(w)}
              key={w}
              onClick={() => setWeek(week.includes(w) ? week.filter((x) => x !== w) : [...week, w])}
            >
              {en ? dayNames[w].slice(0, 1) : dayNames[w]}
            </button>
          ))}
        </div>
      </div>
      <div className="pair">
        <Field title={t('开始日期', 'Start date')}>
          <DateInput label={t('开始日期', 'Start date')} date={from} change={setFrom} />
        </Field>
        <Field title={t('结束日期', 'End date')} sub={t('可留空', 'Optional')}>
          <DateInput label={t('结束日期', 'End date')} date={end} change={setEnd} optional min={from} />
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
                t('已更新这一天的习惯', 'Habit updated for this date'),
                true,
              );
              close();
            }}
          >
            {habit.skipped.includes(day) ? t('恢复', 'Restore ') : t('跳过', 'Skip ')}
            {short(day)}
          </button>
          {(!habit.end || habit.end > day) && day >= from && (
            <button type="button" className="chip" onClick={() => setEnd(day)}>
              {t('这天之后结束', 'End after this date')}
            </button>
          )}
        </div>
      )}
      {err && <p className="error">{err}</p>}
      <SaveRow
        onRemove={habit ? remove : undefined}
        text={habit ? t('保存修改', 'Save changes') : t('添加习惯', 'Add habit')}
      />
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
            <button
              className="item-info"
              onClick={() => open(t('编辑习惯', 'Edit habit'), <HabitForm day={day} habit={h} />)}
            >
              <span>{h.title}</span>
              <small>
                {habitFrequency(h)} ·{' '}
                {h.end && h.end < day
                  ? t('已结束', 'Ended')
                  : h.start > day
                    ? en
                      ? `Starts ${short(h.start)}`
                      : short(h.start) + '开始'
                    : h.skipped.includes(day)
                      ? t('这天已跳过', 'Skipped on this date')
                      : en
                        ? `${h.done.length} ${h.done.length === 1 ? 'check-in' : 'check-ins'}`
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
              title={t('编辑', 'Edit ') + h.title}
              icon={Pencil}
              onClick={() => open(t('编辑习惯', 'Edit habit'), <HabitForm day={day} habit={h} />)}
            />
          </div>
        ))}
      </div>
      <button className="primary" onClick={() => open(t('添加习惯', 'Add habit'), <HabitForm day={day} />)}>
        {t('添加习惯', 'Add habit')}
      </button>
    </div>
  );
}
export function HabitLine({ h, day }: { h: Habit; day: string }) {
  const { open, edit } = usePlan(),
    done = h.done.includes(day);
  const change = () => open(t('编辑习惯', 'Edit habit'), <HabitForm day={day} habit={h} />);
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
      <IconButton title={t('编辑', 'Edit ') + h.title} icon={Pencil} size={16} onClick={change} />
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
            t('头等大事已更新', 'Priority updated'),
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
export function PriorityLine({ day }: { day: string }) {
  const { journal, edit, open } = usePlan(),
    priority = journal.priorities[day];
  const change = () => open(t('编辑头等大事', 'Edit priority'), <PriorityForm day={day} />);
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
      <IconButton title={t('编辑头等大事', 'Edit priority')} icon={Pencil} onClick={change} size={16} />
    </div>
  );
}
