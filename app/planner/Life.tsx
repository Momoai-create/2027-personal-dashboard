import { en, t } from './locale';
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
// Keep preset keys stable across languages so changing the UI never splits a budget category.
const categoryLabels = new Map(
  Object.entries({
    餐饮: 'Food',
    交通: 'Transport',
    居家: 'Home',
    购物: 'Shopping',
    学习: 'Education',
    旅行: 'Travel',
    娱乐: 'Entertainment',
    医疗: 'Healthcare',
    人情: 'Gifts',
    其他: 'Other',
    工资: 'Salary',
    副业: 'Side income',
    理财: 'Investments',
    礼金: 'Gifts received',
  }),
);
export const categoryName = (key: string) => (en ? (categoryLabels.get(key) ?? key) : key);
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
  const [category, setCategory] = useState(categoryName(record?.category || categories[type][0])),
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
                category:
                  record && type === record.type && categoryName(record.category) === category.trim()
                    ? record.category
                    : (categories[type].find((key) => categoryName(key) === category.trim()) ??
                      category.trim()),
                note: note.trim(),
                amount: cents(amount),
              }),
            record
              ? t('账目已更新', 'Transaction updated')
              : type === 'expense'
                ? t('已记下这笔支出', 'Expense added')
                : t('已记下这笔收入', 'Income added'),
            true,
          )
        )
          close();
      })}
    >
      <div className="segment">
        {(['expense', 'income'] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={type === option}
            onClick={() => {
              if (option !== type) {
                setType(option);
                setCategory(categoryName(categories[option][0]));
              }
            }}
          >
            {option === 'expense' ? t('支出', 'Expense') : t('收入', 'Income')}
          </button>
        ))}
      </div>
      <div className="pair">
        <Field title={t('金额（元）', 'Amount (CNY)')}>
          <input
            {...amountProps}
            data-first
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
        </Field>
        <Field title={t('日期', 'Date')}>
          <DateInput date={date} change={setDate} />
        </Field>
      </div>
      <div className="stack small-gap">
        <Field title={t('分类', 'Category')}>
          <input
            placeholder={t('选择或输入分类', 'Choose or enter a category')}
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
              aria-pressed={category === categoryName(c)}
              onClick={() => setCategory(categoryName(c))}
            >
              {categoryName(c)}
            </button>
          ))}
        </div>
      </div>
      <Field title={t('备注', 'Note')} sub={t('选填', 'Optional')}>
        <input
          maxLength={180}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t('给这笔钱写个备注', 'What was this for?')}
        />
      </Field>
      <SaveRow
        text={record ? t('保存', 'Save') : t('记账', 'Add transaction')}
        disabled={!category.trim()}
        onRemove={
          record
            ? () => {
                edit(
                  (j) => {
                    j.money = j.money.filter((t) => t.id !== record.id);
                  },
                  t('已删除这笔账目', 'Transaction deleted'),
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
            t('预算已保存', 'Budget saved'),
            true,
          )
        )
          close();
      })}
    >
      <Field title={monthName(month) + t('支出预算（元）', ' budget (CNY)')}>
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
                  t('预算已移除', 'Budget removed'),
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
      onClick={() => open(t('编辑账目', 'Edit transaction'), <TransactionForm day={r.date} record={r} />)}
    >
      <span className="row">
        <span className="flow">
          <Icon size={19} />
        </span>
        <span>
          {categoryName(r.category)}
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
    t('日期,类型,分类,金额（元）,备注', 'Date,Type,Category,Amount (CNY),Note'),
    ...list.map((r) =>
      [
        r.date,
        r.type === 'expense' ? t('支出', 'Expense') : t('收入', 'Income'),
        cell(categoryName(r.category)),
        (r.amount / 100).toFixed(2),
        cell(r.note),
      ].join(','),
    ),
  ].join('\r\n');
  download(
    new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }),
    month + t('-收支明细.csv', '-transactions.csv'),
  );
}
export function Money() {
  const { journal, date, setDate, now, open } = usePlan();
  const m = date.slice(0, 7);
  const { budget, expense, income, balance, list, groupsSorted } = finances(journal, m);
  const [filter, set] = useState('all'),
    [cat, category] = useState('');
  const shown = list.filter((r) => (filter === 'all' || r.type === filter) && (!cat || r.category === cat));
  const editBudget = () => open(t('每月预算', 'Monthly budget'), <BudgetForm month={m} />);
  const setMonth = (next: string) => {
    setDate(now.startsWith(next) ? now : next + '-01');
    category('');
  };
  return (
    <>
      <Heading
        sub={t('记下钱花在哪儿，看看这个月还剩多少。', 'Track spending and see what’s left this month.')}
      >
        <Add primary onClick={() => open(t('记一笔', 'Add transaction'), <TransactionForm day={date} />)}>
          {t('记一笔', 'Add transaction')}
        </Add>
      </Heading>
      <div className="stack">
        <Card cls="ledger">
          <div className="row between wrap">
            <MonthMover value={m} set={setMonth} />
            {m !== now.slice(0, 7) && (
              <button className="chip" onClick={() => setMonth(now.slice(0, 7))}>
                {t('本月', 'This month')}
              </button>
            )}
          </div>
          <div className="money-summary">
            <div>
              <p>{t('结余', 'Balance')}</p>
              <strong>{money(balance)}</strong>
            </div>
            <button
              onClick={() =>
                open(t('记一笔收入', 'Add income'), <TransactionForm kind="income" day={date} />)
              }
            >
              <span>
                {t('收入', 'Income')} <Plus size={14} />
              </span>
              <b>{money(income)}</b>
            </button>
            <button onClick={() => open(t('记一笔支出', 'Add expense'), <TransactionForm day={date} />)}>
              <span>
                {t('支出', 'Expenses')} <Plus size={14} />
              </span>
              <b>{money(expense)}</b>
            </button>
          </div>
        </Card>
        <div className="duo">
          <Card cls="stack">
            <Caption title={t('本月预算', 'Budget')}>
              <button className="link" onClick={editBudget}>
                <Pencil size={15} />
                {budget ? t('修改', 'Edit') : t('设置预算', 'Set budget')}
              </button>
            </Caption>
            {budget ? (
              <div className="stack">
                <div>
                  <p className="sub">
                    {expense <= budget ? t('还能花', 'Left to spend') : t('超出预算', 'Over budget')}
                  </p>
                  <strong className={'total' + (expense > budget ? ' error' : '')}>
                    {money(Math.abs(budget - expense))}
                  </strong>
                </div>
                <Bars value={(expense / budget) * 100} label={t('已用预算', 'Budget used')} />
                <div className="row between hint">
                  <span>
                    {t('花了', 'Spent')} {number((expense / budget) * 100)}%
                  </span>
                  <span>
                    {t('预算', 'Budget')} {money(budget)}
                  </span>
                </div>
              </div>
            ) : (
              <Empty icon={Wallet}>
                {t('设置支出上限，随时了解剩余预算。', 'Set a spending limit to see how much you have left.')}
              </Empty>
            )}
          </Card>
          <Card cls="stack">
            <Caption title={t('支出去向', 'Spending')}>
              <span className="hint">{t('按分类查看', 'By category')}</span>
            </Caption>
            {!groupsSorted.length ? (
              <Empty icon={Coins}>
                {t(
                  '记下第一笔支出后，这里会按分类汇总。',
                  'Log an expense to see your spending by category.',
                )}
              </Empty>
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
                      <b>{categoryName(c)}</b>
                      <span>
                        {money(n)} · {Math.round((n / expense) * 100)}%
                      </span>
                    </span>
                    <Bars value={(n / expense) * 100} label={categoryName(c)} />
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
        <Card>
          <Caption title={t('收支明细', 'Transactions')}>
            <button className="link" disabled={!shown.length} onClick={() => exportRecords(m, shown)}>
              <Download size={16} />
              {t('导出明细', 'Export CSV')}
            </button>
          </Caption>
          <div className="row between wrap filter-row">
            <div className="segment">
              {[
                ['all', t('全部', 'All')],
                ['expense', t('支出', 'Expenses')],
                ['income', t('收入', 'Income')],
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
                {categoryName(cat)} ×
              </button>
            ) : (
              <small>
                {en ? `${shown.length} ${shown.length === 1 ? 'entry' : 'entries'}` : `${shown.length} 笔`}
              </small>
            )}
          </div>
          <div className="list">
            {shown.length ? (
              shown.map((r) => <TransactionLine key={r.id} record={r} />)
            ) : (
              <p className="empty">{t('没有符合条件的账目。', 'No matching transactions.')}</p>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}

const feelings = [
  [t('低落', 'Low'), Frown],
  [t('烦闷', 'Upset'), Annoyed],
  [t('平静', 'Calm'), Meh],
  [t('愉快', 'Good'), Smile],
  [t('很开心', 'Great'), Laugh],
] as const;
const measures = [
  ['sleep', t('睡眠', 'Sleep'), t('小时', 'hr'), Moon, 24, 0.1],
  ['steps', t('步数', 'Steps'), t('步', 'steps'), Footprints, 200000, 1],
  ['weight', t('体重', 'Weight'), t('公斤', 'kg'), Scale, 600, 0.01],
] as const;
function HealthForm({ day }: { day: string }) {
  const { journal, edit, close, confirm } = usePlan();
  const [v, set] = useState<Measurement>(journal.health[day] || defaultHealth());
  const [target, change] = useState(String(journal.prefs.waterGoal));
  const remove = () =>
    confirm(
      t('清除当天记录', 'Clear this day?'),
      t(
        '当天的饮水、心情、身体数据和随笔会一起删除。运动安排会保留。',
        'This deletes water, mood, measurements and notes for this day. Your workouts will stay.',
      ),
      () =>
        edit(
          (j) => {
            delete j.health[day];
          },
          t('当天记录已清除', 'Health log cleared'),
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
            t('健康记录已保存', 'Health log saved'),
            true,
          )
        )
          close();
      })}
    >
      <div className="pair">
        <Field title={t('喝了几杯水', 'Glasses of water')}>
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
        <Field title={t('每天的目标（杯）', 'Daily goal (glasses)')}>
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
          <Field key={key} title={label} sub={en && key === 'steps' ? undefined : unit}>
            <input
              aria-label={label}
              type="number"
              min={key === 'weight' ? 0.01 : 0}
              max={max}
              step={step}
              inputMode={step === 1 ? 'numeric' : 'decimal'}
              placeholder={t('未填', '—')}
              value={v[key] ?? ''}
              onChange={(e) => set({ ...v, [key]: e.target.value === '' ? null : +e.target.value })}
            />
          </Field>
        ))}
      </div>
      <Field title={t('写给今天的自己', 'A note to yourself')}>
        <textarea
          rows={4}
          placeholder={t('记下今天的感受', 'How are you feeling today?')}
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
      <Caption title={t('最近七天', 'Last 7 days')}>
        <select
          className="inline-select"
          aria-label={t('趋势项目', 'Health metric')}
          value={metric}
          onChange={(e) => choose(e.target.value as typeof metric)}
        >
          <option value="water">{t('饮水（杯）', 'Water')}</option>
          {measures.map(([key, label, unit]) => (
            <option value={key} key={key}>
              {en ? (key === 'steps' ? label : `${label} (${unit})`) : `${label}（${unit}）`}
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
            aria-label={short(d) + (n === null ? t(' 未记录', ' not logged') : ' ' + number(n))}
          >
            <span className="stick">
              <b>{n === null ? '—' : number(n)}</b>
              <i style={{ height: (n === null ? 0 : Math.max(n ? 4 : 0, (n / ceiling) * 100)) + '%' }} />
            </span>
            <span>
              {!en && '周'}
              {dayNames[weekDay(d)]}
              <small>{short(d)}</small>
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}

const glasses = (n: number) => (en ? `${n} ${n === 1 ? 'glass' : 'glasses'}` : `${n} 杯`);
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
  const details = () => open(t('记录身体状态 · ', 'Health log · ') + short(date), <HealthForm day={date} />);
  const workout = () => open(t('添加运动', 'Add workout'), <EntryForm day={date} kind="workout" />);
  return (
    <>
      <Heading sub={t('身体感觉如何？给自己留两分钟。', 'Take a moment to check in with your body.')}>
        <button className="primary" onClick={details}>
          <NotebookPen size={17} />
          {t('记录状态', 'Log health')}
        </button>
      </Heading>
      <div className="stack health-page">
        <Card cls="body-log">
          <div className="row between wrap">
            <DayNav />
            <IconButton title={t('编辑身体状态', 'Edit health log')} onClick={details} icon={Pencil} />
          </div>
          <div className="trio">
            {measures.map(([key, label, unit, Icon]) => (
              <button key={key} onClick={details}>
                <span>
                  <Icon size={19} />
                  {label}
                </span>
                <span>
                  <b>{m[key] === null ? '—' : number(m[key])}</b>{' '}
                  {(!en || key !== 'steps') && <small>{unit}</small>}
                </span>
              </button>
            ))}
          </div>
          {m.note && <p className="copy inset">{m.note}</p>}
        </Card>
        <div className="duo">
          <Card cls="stack water">
            <Caption title={t('喝水', 'Water')}>
              <button className="link" onClick={details}>
                {en ? `Goal ${glasses(goal)}` : `目标 ${goal} 杯`} <Pencil size={14} />
              </button>
            </Caption>
            <div className="row between">
              <IconButton
                icon={Minus}
                onClick={() => change({ water: m.water - 1 })}
                disabled={m.water === 0}
                title={t('少一杯', 'Remove one glass')}
              />
              <span>
                <b className="total">{m.water}</b> / {glasses(goal)}
              </span>
              <IconButton
                icon={Plus}
                onClick={() => change({ water: m.water + 1 })}
                disabled={m.water >= 80}
                title={t('喝了一杯', 'Add one glass')}
              />
            </div>
            {goal <= 12 ? (
              <div className="water-cups">
                {enumerate(goal, 1).map((i) => (
                  <button
                    key={i}
                    title={t('设为 ', 'Set to ') + glasses(i)}
                    aria-label={t('设为 ', 'Set to ') + glasses(i)}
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
            <Caption title={t('心情', 'Mood')}>
              <button className="link" onClick={details}>
                {t('写点感受', 'Write a note')} <Pencil size={14} />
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
          <Caption title={t('运动', 'Workouts')}>
            <Add onClick={workout}>{t('添加运动', 'Add workout')}</Add>
          </Caption>
          {!workouts.length ? (
            <Empty icon={Dumbbell}>
              {t('还没安排运动，散步也算。', 'No workouts planned yet. A walk counts, too.')}
            </Empty>
          ) : (
            <>
              <p className="sub">{en ? `${minutes} min completed` : `已运动 ${minutes} 分钟`}</p>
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
