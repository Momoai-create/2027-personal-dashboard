import { useState } from 'react';
import {
  ChevronRight,
  Search,
  CalendarPlus,
  Wallet,
  Lightbulb,
  Plus,
  BookOpen,
  HardDriveDownload,
  Shirt,
  CalendarCheck,
} from 'lucide-react';
import { usePortrait } from './PortraitScene';
import { pages, navItems, type Page, usePlan } from './ui';
import { daily, kinds, stages, due, activeHabit } from './logic';
import { money, pretty, short, isDate, monthName } from './dates';
import { EntryForm, PriorityForm, HabitForm } from './Entries';
import { DataSettings, Wardrobe } from './Settings';
import { Year, Reset, LetterForm } from './Review';
import { Goals, Content, GoalForm, PostForm, StepForm } from './Projects';
import { Health, Money, TransactionForm } from './Life';
import VisionBoard, { VisionForm } from './Vision';
import Journey, { WinForm } from './Journey';
import Calendar, { MorePlans } from './Calendar';

const components = {
  journey: Journey,
  goals: Goals,
  content: Content,
  money: Money,
  health: Health,
  reset: Reset,
  year: Year,
  calendar: Calendar,
  vision: VisionBoard,
};
export function OtherPage({ page }: { page: Page }) {
  if (page === 'today') return null;
  const Component = components[page];
  return <Component />;
}
function Guide() {
  const { open, go } = usePlan();
  const portrait = usePortrait();
  return (
    <div className="stack guide">
      <section>
        <h3>每天怎样登顶？</h3>
        <p>
          在「今天」设好头等大事、待办、习惯或运动。每完成一项，登山角色就会往山顶走一段。做完当天的全部计划就能登顶。日程和提醒不计入登顶进度。
        </p>
      </section>
      <section>
        <h3>积分从哪里来？</h3>
        <p>
          打卡、完成目标、发布内容和月度回顾都会获得积分。取消完成会扣回相应积分。连续天数根据每天的实际打卡更新。
        </p>
        <button className="link" onClick={() => go('journey')}>
          查看旅程
          <ChevronRight size={15} />
        </button>
      </section>
      <section>
        <h3>怎么换季或换装？</h3>
        <p>
          {portrait
            ? '点右上角的「…」，可以选季节和光线。选「自动」后，季节随手帐日期变化，光线跟着当地时间变。点山上的人物可切换角色和服装。'
            : '四季默认跟随手帐日期。点选季节可以固定风景，点山上的人物可切换角色和服装。右上角的太阳和月亮能切换光线。'}
        </p>
        <button className="link" onClick={() => open('换装', <Wardrobe />)}>
          打开衣柜
          <ChevronRight size={15} />
        </button>
      </section>
      <section>
        <h3>怎样找到一条记录？</h3>
        <p>
          点搜索图标，输入名称、备注或日期。电脑上也能按住 ⌘ 或控制键，再按 K 打开搜索。日历支持按类型筛选。
        </p>
      </section>
      <section>
        <h3>在哪儿备份？</h3>
        <p>点保存状态或打开设置，可以导出包含照片的手帐。换设备前，建议留一份备份。</p>
        <button className="link" onClick={() => open('数据与备份', <DataSettings />)}>
          数据与备份
          <ChevronRight size={15} />
        </button>
      </section>
    </div>
  );
}
export function Assistant() {
  const [text, set] = useState('');
  const { journal: j, go, open, date, now } = usePlan();
  const q = text.trim().toLowerCase();
  type Hit = { title: string; detail: string; show: () => void };
  const hits: Hit[] = [];
  const add = (title: string, detail: string, show: () => void, extra = '') => {
    if ((title + ' ' + detail + ' ' + extra).toLowerCase().includes(q)) hits.push({ title, detail, show });
  };
  if (q) {
    const normalized = q
      .replace(/[/.年]/g, '-')
      .replace('月', '-')
      .replace('日', '')
      .replace(/-(\d)(?=-|$)/g, '-0$1');
    if (isDate(normalized)) add(text, '打开日历 · ' + pretty(normalized), () => go('calendar', normalized));
    for (const p of navItems) add(pages[p][0], '手帐页面', () => go(p));
    for (const e of j.entries) {
      const day = due(e, date) ? date : e.date;
      add(
        e.title,
        kinds[e.kind] + ' · ' + pretty(day),
        () => open('编辑' + kinds[e.kind], <EntryForm source={e} day={day} />),
        e.note + e.date,
      );
    }
    for (const [day, p] of Object.entries(j.priorities))
      add(p.title, '头等大事 · ' + pretty(day), () => open('编辑头等大事', <PriorityForm day={day} />), day);
    for (const h of j.habits)
      add(h.title, '习惯 · ' + pretty(h.start) + ' 开始', () =>
        open('编辑习惯', <HabitForm habit={h} day={activeHabit(h, date) ? date : h.start} />),
      );
    for (const g of j.goals) {
      add(g.title, '目标 · ' + pretty(g.due), () => open('编辑目标', <GoalForm goal={g} />), g.note + g.due);
      for (const s of g.steps)
        add(
          s.title || g.title,
          '目标进度 · ' + pretty(s.date),
          () => open('编辑进度', <StepForm goal={g} step={s} />),
          s.date,
        );
    }
    for (const p of j.posts)
      add(
        p.title,
        '创作 · ' + stages[p.status] + (p.channel ? ' · ' + p.channel : ''),
        () => open('编辑内容', <PostForm post={p} />, true),
        p.note + p.date,
      );
    for (const t of j.money)
      add(
        t.category + ' ' + money(t.amount) + (t.note ? ' · ' + t.note : ''),
        '收支 · ' + pretty(t.date),
        () => open('编辑账目', <TransactionForm day={t.date} record={t} />),
        t.date,
      );
    for (const [day, v] of Object.entries(j.health))
      if (v.note) add(v.note, '健康 · ' + pretty(day), () => go('health', day), day);
    for (const [m, r] of Object.entries(j.reviews))
      add(
        monthName(m) + ' 回顾',
        r.finished ? '已完成' : '草稿',
        () => go('reset', m + '-01'),
        r.best + r.change + r.next + m,
      );
    for (const [y, t] of Object.entries(j.letters))
      add(y + ' 年的信', '年度', () => open('给自己的一封信', <LetterForm year={+y} />, true), t);
    for (const w of j.wins)
      add(w.title, '旅程 · ' + pretty(w.date), () => open('编辑记录', <WinForm win={w} />), w.date);
    for (const v of j.visions)
      add(v.title, '愿景板', () => open('编辑愿景', <VisionForm vision={v} />, true), v.note);
  }
  const { done, n } = daily(j, now);
  return (
    <div className="stack search-pane">
      <div className="inline-form">
        <Search size={20} />
        <input
          type="search"
          data-first
          aria-label="搜索手帐记录"
          placeholder="搜索名称、备注、日期或页面"
          value={text}
          maxLength={180}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      {q ? (
        <>
          <p className="hint">
            {hits.length
              ? '找到 ' + hits.length + ' 条结果' + (hits.length > 80 ? '，显示前 80 条。' : '')
              : '没有找到这条记录。'}
          </p>
          <div className="list search-results">
            {hits.slice(0, 80).map((v, i) => (
              <button className="list-link" key={i} onClick={v.show}>
                <span>
                  <b>{v.title}</b>
                  <small>{v.detail}</small>
                </span>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
          <button
            className="primary"
            onClick={() => open('添加待办', <EntryForm kind="task" day={date} initialTitle={text.trim()} />)}
          >
            <Plus size={16} />
            把这句话记为待办
          </button>
        </>
      ) : (
        <>
          <button className="list-link" onClick={() => go('today', now)}>
            <span>
              <CalendarCheck className="inline-icon" size={18} />
              {n ? '今天完成了 ' + done + ' / ' + n + ' 项' : '今天还没有计划'}
            </span>
            <ChevronRight size={17} />
          </button>
          <div className="pair add-menu">
            <button className="light" onClick={() => open('添加安排', <EntryForm day={date} />)}>
              <CalendarPlus size={17} />
              添加安排
            </button>
            <button className="light" onClick={() => open('记一笔', <TransactionForm day={date} />)}>
              <Wallet size={17} />
              记一笔
            </button>
            <button className="light" onClick={() => open('添加内容', <PostForm />, true)}>
              <Lightbulb size={17} />
              记下灵感
            </button>
            <button className="light" onClick={() => open('添加到 ' + short(date), <MorePlans day={date} />)}>
              <Plus size={17} />
              更多记录
            </button>
          </div>
          <div className="list">
            <button className="list-link" onClick={() => open('换装', <Wardrobe />)}>
              <span>
                <Shirt size={17} className="inline-icon" />
                角色换装
              </span>
              <ChevronRight size={17} />
            </button>
            <button className="list-link" onClick={() => open('数据与备份', <DataSettings />)}>
              <span>
                <HardDriveDownload size={17} className="inline-icon" />
                数据与备份
              </span>
              <ChevronRight size={17} />
            </button>
            <button className="list-link" onClick={() => open('四季手帐怎么用', <Guide />)}>
              <span>
                <BookOpen size={17} className="inline-icon" />
                使用说明
              </span>
              <ChevronRight size={17} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
