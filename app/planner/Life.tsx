import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Minus,
  GlassWater,
  Dumbbell,
  Footprints,
  Smile,
  Meh,
  Frown,
  Annoyed,
  Laugh,
  Moon,
  Scale,
  Pencil,
  Download,
  Coins,
  Wallet,
  NotebookPen,
} from 'lucide-react';
import {
  Heading,
  Card,
  Caption,
  Field,
  IconButton,
  SaveRow,
  MonthMover,
  DateInput,
  Add,
  Empty,
  Bars,
  stop,
  usePlan,
} from './ui';
import { monthName, money, number, short, id, addDay, rangeDays, weekDay, enumerate } from './dates';
import { defaultHealth, type Measurement, type Transaction, replaceById } from './schema';
import { finances, daily, dayNames } from './logic';
import { download } from './vault';
import { DayNav } from './Today';
import { EntryForm, EntryLine } from './Entries';

const categories = {
  expense: ['餐饮', '交通', '居家', '购物', '学习', '旅行', '娱乐', '医疗', '人情', '其他'],
  income: ['工资', '副业', '理财', '礼金', '其他'],
};
const cents = (value: string) => Math.round(Number(value) * 100);
const amountProps = {
  type: 'number',
  min: 0.01,
  step: 0.01,
  max: 999999999.99,
  inputMode: 'decimal',
  required: true,
} as const;
export function TransactionForm({
  day,
  record,
  kind = 'expense',
}: {
  day: string;
  record?: Transaction;
  kind?: Transaction['type'];
}) {
  const { edit, close, journal } = usePlan();
  const [amount, setAmount] = useState(record ? (record.amount / 100).toFixed(2) : '');
  const [type, setType] = useState(record?.type || kind),
    [date, setDate] = useState(record?.date || day);
  const [category, setCategory] = useState(record?.category || categories[type][0]),
    [note, setNote] = useState(record?.note || '');
  const common = Array.from(
    new Set([
      ...categories[type],
      ...journal.money
        .filter((x) => x.type === type)
        .slice()
        .reverse()
        .map((x) => x.category),
    ]),
  ).slice(0, 15);
  return (
    <form
      className="stack"
      onSubmit={stop(() => {
        if (
          edit(
            (j) =>
              replaceById(j.money, {
                id: record?.id || id(),
                date,
                type,
                category: category.trim(),
                note: note.trim(),
                amount: cents(amount),
              }),
            record ? '账目已更新' : '已记下这笔' + (type === 'expense' ? '支出' : '收入'),
            true,
          )
        )
          close();
      })}
    >
      <div className="segment">
        {(['expense', 'income'] as const).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={type === t}
            onClick={() => {
              if (t !== type) {
                setType(t);
                setCategory(categories[t][0]);
              }
            }}
          >
            {t === 'expense' ? '支出' : '收入'}
          </button>
        ))}
      </div>
      <div className="pair">
        <Field title="金额（元）">
          <input
            {...amountProps}
            data-first
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
        </Field>
        <Field title="日期">
          <DateInput date={date} change={setDate} />
        </Field>
      </div>
      <div className="stack small-gap">
        <Field title="分类">
          <input
            placeholder="选择或输入分类"
            value={category}
            required
            maxLength={32}
            onChange={(e) => setCategory(e.target.value)}
          />
        </Field>
        <div className="row wrap category-options">
          {common.map((c) => (
            <button
              type="button"
              className="chip"
              key={c}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <Field title="备注" sub="选填">
        <input
          maxLength={180}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="给这笔钱写个备注"
        />
      </Field>
      <SaveRow
        text={record ? '保存' : '记账'}
        disabled={!category.trim()}
        onRemove={
          record
            ? () => {
                edit(
                  (j) => {
                    j.money = j.money.filter((t) => t.id !== record.id);
                  },
                  '已删除这笔账目',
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
function BudgetForm({ month }: { month: string }) {
  const { journal, edit, close } = usePlan();
  const budget = journal.budgets[month];
  const [value, set] = useState(budget ? (budget / 100).toFixed(2) : '');
  return (
    <form
      className="stack"
      onSubmit={stop(() => {
        if (
          edit(
            (j) => {
              j.budgets[month] = cents(value);
            },
            '预算已保存',
            true,
          )
        )
          close();
      })}
    >
      <Field title={monthName(month) + '支出预算（元）'}>
        <input
          data-first
          {...amountProps}
          value={value}
          onChange={(e) => set(e.target.value)}
          placeholder="0.00"
        />
      </Field>
      <SaveRow
        onRemove={
          budget
            ? () => {
                edit(
                  (j) => {
                    delete j.budgets[month];
                  },
                  '预算已移除',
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
export function TransactionLine({ record: r }: { record: Transaction }) {
  const { open } = usePlan();
  const income = r.type === 'income',
    Icon = income ? ArrowDownLeft : ArrowUpRight;
  return (
    <button
      className={'transaction list-link ' + r.type}
      onClick={() => open('编辑账目', <TransactionForm day={r.date} record={r} />)}
    >
      <span className="row">
        <span className="flow">
          <Icon size={19} />
        </span>
        <span>
          {r.category}
          <small>
            {short(r.date)}
            {r.note ? ' · ' + r.note : ''}
          </small>
        </span>
      </span>
      <b>
        {income ? '+' : '−'}
        {money(r.amount)}
      </b>
    </button>
  );
}
function exportRecords(month: string, list: Transaction[]) {
  const cell = (v: string) => '"' + (/^[\s]*[=+@\-\t\r]/.test(v) ? "'" : '') + v.replaceAll('"', '""') + '"';
  const csv = [
    '日期,类型,分类,金额（元）,备注',
    ...list.map((r) =>
      [
        r.date,
        r.type === 'expense' ? '支出' : '收入',
        cell(r.category),
        (r.amount / 100).toFixed(2),
        cell(r.note),
      ].join(','),
    ),
  ].join('\r\n');
  download(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }), month + '-收支明细.csv');
}
export function Money() {
  const { journal, date, setDate, now, open } = usePlan();
  const m = date.slice(0, 7);
  const { budget, expense, income, balance, list, groupsSorted } = finances(journal, m);
  const [filter, set] = useState('all'),
    [cat, category] = useState('');
  const shown = list.filter((r) => (filter === 'all' || r.type === filter) && (!cat || r.category === cat));
  const editBudget = () => open('每月预算', <BudgetForm month={m} />);
  const setMonth = (next: string) => {
    setDate(now.startsWith(next) ? now : next + '-01');
    category('');
  };
  return (
    <>
      <Heading sub="记下钱花在哪儿，看看这个月还剩多少。">
        <Add primary onClick={() => open('记一笔', <TransactionForm day={date} />)}>
          记一笔
        </Add>
      </Heading>
      <div className="stack">
        <Card cls="ledger">
          <div className="row between wrap">
            <MonthMover value={m} set={setMonth} />
            {m !== now.slice(0, 7) && (
              <button className="chip" onClick={() => setMonth(now.slice(0, 7))}>
                本月
              </button>
            )}
          </div>
          <div className="money-summary">
            <div>
              <p>结余</p>
              <strong>{money(balance)}</strong>
            </div>
            <button onClick={() => open('记一笔收入', <TransactionForm kind="income" day={date} />)}>
              <span>
                收入 <Plus size={14} />
              </span>
              <b>{money(income)}</b>
            </button>
            <button onClick={() => open('记一笔支出', <TransactionForm day={date} />)}>
              <span>
                支出 <Plus size={14} />
              </span>
              <b>{money(expense)}</b>
            </button>
          </div>
        </Card>
        <div className="duo">
          <Card cls="stack">
            <Caption title="本月预算">
              <button className="link" onClick={editBudget}>
                <Pencil size={15} />
                {budget ? '修改' : '设置预算'}
              </button>
            </Caption>
            {budget ? (
              <div className="stack">
                <div>
                  <p className="sub">{expense <= budget ? '还能花' : '超出预算'}</p>
                  <strong className={'total' + (expense > budget ? ' error' : '')}>
                    {money(Math.abs(budget - expense))}
                  </strong>
                </div>
                <Bars value={(expense / budget) * 100} label="已用预算" />
                <div className="row between hint">
                  <span>花了 {number((expense / budget) * 100)}%</span>
                  <span>预算 {money(budget)}</span>
                </div>
              </div>
            ) : (
              <Empty icon={Wallet}>设置支出上限，随时了解剩余预算。</Empty>
            )}
          </Card>
          <Card cls="stack">
            <Caption title="支出去向">
              <span className="hint">按分类查看</span>
            </Caption>
            {!groupsSorted.length ? (
              <Empty icon={Coins}>记下第一笔支出后，这里会按分类汇总。</Empty>
            ) : (
              <div className="stack small-gap">
                {groupsSorted.map(([c, n]) => (
                  <button
                    key={c}
                    className="spend-group"
                    aria-pressed={cat === c}
                    onClick={() => {
                      category(cat === c ? '' : c);
                      set(cat === c ? 'all' : 'expense');
                    }}
                  >
                    <span className="row between">
                      <b>{c}</b>
                      <span>
                        {money(n)} · {Math.round((n / expense) * 100)}%
                      </span>
                    </span>
                    <Bars value={(n / expense) * 100} label={c} />
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
        <Card>
          <Caption title="收支明细">
            <button className="link" disabled={!shown.length} onClick={() => exportRecords(m, shown)}>
              <Download size={16} />
              导出明细
            </button>
          </Caption>
          <div className="row between wrap filter-row">
            <div className="segment">
              {[
                ['all', '全部'],
                ['expense', '支出'],
                ['income', '收入'],
              ].map(([v, k]) => (
                <button
                  key={v}
                  aria-pressed={filter === v}
                  onClick={() => {
                    set(v);
                    category('');
                  }}
                >
                  {k}
                </button>
              ))}
            </div>
            {cat ? (
              <button className="chip" onClick={() => category('')}>
                {cat} ×
              </button>
            ) : (
              <small>{shown.length} 笔</small>
            )}
          </div>
          <div className="list">
            {shown.length ? (
              shown.map((r) => <TransactionLine key={r.id} record={r} />)
            ) : (
              <p className="empty">没有符合条件的账目。</p>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}

const feelings = [
  ['低落', Frown],
  ['烦闷', Annoyed],
  ['平静', Meh],
  ['愉快', Smile],
  ['很开心', Laugh],
] as const;
const measures = [
  ['sleep', '睡眠', '小时', Moon, 24, 0.1],
  ['steps', '步数', '步', Footprints, 200000, 1],
  ['weight', '体重', '公斤', Scale, 600, 0.01],
] as const;
function HealthForm({ day }: { day: string }) {
  const { journal, edit, close, confirm } = usePlan();
  const [v, set] = useState<Measurement>(journal.health[day] || defaultHealth());
  const [target, change] = useState(String(journal.prefs.waterGoal));
  const remove = () =>
    confirm('清除当天记录', '当天的饮水、心情、身体数据和随笔会一起删除。运动安排会保留。', () =>
      edit(
        (j) => {
          delete j.health[day];
        },
        '当天记录已清除',
        true,
      ),
    );
  return (
    <form
      className="stack"
      onSubmit={stop(() => {
        if (
          edit(
            (j) => {
              j.health[day] = v;
              j.prefs.waterGoal = Number(target);
            },
            '健康记录已保存',
            true,
          )
        )
          close();
      })}
    >
      <div className="pair">
        <Field title="喝了几杯水">
          <input
            type="number"
            min="0"
            max="80"
            inputMode="numeric"
            required
            value={v.water}
            onChange={(e) => set({ ...v, water: +e.target.value })}
          />
        </Field>
        <Field title="每天的目标（杯）">
          <input
            type="number"
            min="1"
            max="40"
            inputMode="numeric"
            required
            value={target}
            onChange={(e) => change(e.target.value)}
          />
        </Field>
      </div>
      <div className="trio">
        {measures.map(([key, label, unit, , max, step]) => (
          <Field key={key} title={label} sub={unit}>
            <input
              aria-label={label}
              type="number"
              min={key === 'weight' ? 0.01 : 0}
              max={max}
              step={step}
              inputMode={step === 1 ? 'numeric' : 'decimal'}
              placeholder="未填"
              value={v[key] ?? ''}
              onChange={(e) => set({ ...v, [key]: e.target.value === '' ? null : +e.target.value })}
            />
          </Field>
        ))}
      </div>
      <Field title="写给今天的自己">
        <textarea
          rows={4}
          placeholder="记下今天的感受"
          value={v.note}
          onChange={(e) => set({ ...v, note: e.target.value })}
          maxLength={1200}
        />
      </Field>
      <SaveRow onRemove={journal.health[day] ? remove : undefined} />
    </form>
  );
}
function WeekGraph() {
  const { journal, date, setDate } = usePlan();
  const [metric, choose] = useState<keyof Omit<Measurement, 'note'>>('water');
  const data = rangeDays(addDay(date, -6), 7).map((d) => ({ d, n: journal.health[d]?.[metric] ?? null }));
  const ceiling = Math.max(metric === 'water' ? journal.prefs.waterGoal : 1, ...data.map((i) => i.n ?? 0));
  return (
    <Card>
      <Caption title="最近七天">
        <select
          className="inline-select"
          aria-label="趋势项目"
          value={metric}
          onChange={(e) => choose(e.target.value as typeof metric)}
        >
          <option value="water">饮水（杯）</option>
          {measures.map(([key, label, unit]) => (
            <option value={key} key={key}>
              {label}（{unit}）
            </option>
          ))}
        </select>
      </Caption>
      <div className="week-graph">
        {data.map(({ n, d }) => (
          <button
            key={d}
            onClick={() => setDate(d)}
            aria-pressed={date === d}
            aria-label={short(d) + (n === null ? ' 未记录' : ' ' + number(n))}
          >
            <span className="stick">
              <b>{n === null ? '—' : number(n)}</b>
              <i style={{ height: (n === null ? 0 : Math.max(n ? 4 : 0, (n / ceiling) * 100)) + '%' }} />
            </span>
            <span>
              周{dayNames[weekDay(d)]}
              <small>{short(d)}</small>
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}

export function Health() {
  const { journal, date, open, edit } = usePlan();
  const m = journal.health[date] || defaultHealth(),
    goal = journal.prefs.waterGoal;
  const change = (patch: Partial<Measurement>) =>
    edit((j) => {
      j.health[date] = { ...m, ...patch };
    });
  const workouts = daily(journal, date).entries.filter((e) => e.kind === 'workout');
  const minutes = workouts.filter((e) => e.done.includes(date)).reduce((n, e) => n + e.minutes, 0);
  const details = () => open('记录身体状态 · ' + short(date), <HealthForm day={date} />);
  const workout = () => open('添加运动', <EntryForm day={date} kind="workout" />);
  return (
    <>
      <Heading sub="身体感觉如何？给自己留两分钟。">
        <button className="primary" onClick={details}>
          <NotebookPen size={17} />
          记录状态
        </button>
      </Heading>
      <div className="stack health-page">
        <Card cls="body-log">
          <div className="row between wrap">
            <DayNav />
            <IconButton title="编辑身体状态" onClick={details} icon={Pencil} />
          </div>
          <div className="trio">
            {measures.map(([key, label, unit, Icon]) => (
              <button key={key} onClick={details}>
                <span>
                  <Icon size={19} />
                  {label}
                </span>
                <span>
                  <b>{m[key] === null ? '—' : number(m[key])}</b> <small>{unit}</small>
                </span>
              </button>
            ))}
          </div>
          {m.note && <p className="copy inset">{m.note}</p>}
        </Card>
        <div className="duo">
          <Card cls="stack water">
            <Caption title="喝水">
              <button className="link" onClick={details}>
                目标 {goal} 杯 <Pencil size={14} />
              </button>
            </Caption>
            <div className="row between">
              <IconButton
                icon={Minus}
                onClick={() => change({ water: m.water - 1 })}
                disabled={m.water === 0}
                title="少一杯"
              />
              <span>
                <b className="total">{m.water}</b> / {goal} 杯
              </span>
              <IconButton
                icon={Plus}
                onClick={() => change({ water: m.water + 1 })}
                disabled={m.water >= 80}
                title="喝了一杯"
              />
            </div>
            {goal <= 12 ? (
              <div className="water-cups">
                {enumerate(goal, 1).map((i) => (
                  <button
                    key={i}
                    title={'设为 ' + i + ' 杯'}
                    aria-label={'设为 ' + i + ' 杯'}
                    aria-pressed={m.water >= i}
                    onClick={() => change({ water: m.water === i ? i - 1 : i })}
                  >
                    <GlassWater size={25} />
                  </button>
                ))}
              </div>
            ) : (
              <Bars value={(m.water / goal) * 100} />
            )}
          </Card>
          <Card cls="stack mood-card">
            <Caption title="心情">
              <button className="link" onClick={details}>
                写点感受 <Pencil size={14} />
              </button>
            </Caption>
            <div className="moods">
              {feelings.map(([name, Icon], i) => (
                <button
                  key={name}
                  aria-pressed={m.mood === i + 1}
                  onClick={() => change({ mood: m.mood === i + 1 ? 0 : i + 1 })}
                >
                  <Icon size={32} />
                  {name}
                </button>
              ))}
            </div>
          </Card>
        </div>
        <Card>
          <Caption title="运动">
            <Add onClick={workout}>添加运动</Add>
          </Caption>
          {!workouts.length ? (
            <Empty icon={Dumbbell}>还没安排运动，散步也算。</Empty>
          ) : (
            <>
              <p className="sub">已运动 {minutes} 分钟</p>
              <div className="list">
                {workouts.map((e) => (
                  <EntryLine key={e.id} entry={e} day={date} />
                ))}
              </div>
            </>
          )}
        </Card>
        <WeekGraph />
      </div>
    </>
  );
}
