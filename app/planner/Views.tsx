import { t } from './locale';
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
import { Health, Money, TransactionForm, categoryName } from './Life';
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
        <h3>{t('每天怎样登顶？', 'How do I reach the summit?')}</h3>
        <p>
          {t(
            '在「今天」设好头等大事、待办、习惯或运动。每完成一项，登山角色就会往山顶走一段。做完当天的全部计划就能登顶。日程和提醒不计入登顶进度。',
            'Set a priority, add to-dos, or schedule habits and workouts on Today. Each check-in moves your hiker up the trail. Complete them all to reach the summit. Events and reminders don’t count toward the climb.',
          )}
        </p>
      </section>
      <section>
        <h3>{t('积分从哪里来？', 'How do I earn points?')}</h3>
        <p>
          {t(
            '打卡、完成目标、发布内容和月度回顾都会获得积分。取消完成会扣回相应积分。连续天数根据每天的实际打卡更新。',
            'Earn points for check-ins, reaching goals, publishing posts and completing monthly reviews. Undoing a check-in removes its points. Your daily check-ins determine your streak.',
          )}
        </p>
        <button className="link" onClick={() => go('journey')}>
          {t('查看旅程', 'View journey')}
          <ChevronRight size={15} />
        </button>
      </section>
      <section>
        <h3>{t('怎么换季、上传角色或改配色？', 'How do I customize my character or scenery?')}</h3>
        <p>
          {portrait
            ? t(
                '点右上角的「…」，可以选季节和光线。选「自动」后，季节随手帐日期变化，光线跟着当地时间变。点山上的人物可换装或上传角色，在「画风与配色」里自选颜色和山景。',
                'Tap the three dots in the top right to choose a season and lighting. In Auto mode, the season follows the selected date and the light follows local time. Tap your hiker to change outfits, upload an image or customize the scenery in Art & colors.',
              )
            : t(
                '四季默认跟随手帐日期。点选季节可以固定风景，点山上的人物可换装或上传角色，在「画风与配色」里自选颜色和山景。右上角的太阳和月亮能切换光线。',
                'The season follows the selected date. Pick a season to keep it in place. Click your hiker to change outfits, upload an image or customize the scenery in Art & colors. Use the sun and moon buttons in the top right to change the light.',
              )}
        </p>
        <button className="link" onClick={() => open(t('角色与配色', 'Character & colors'), <Wardrobe />)}>
          {t('打开衣柜', 'Open wardrobe')}
          <ChevronRight size={15} />
        </button>
      </section>
      <section>
        <h3>{t('怎样找到一条记录？', 'How do I find an entry?')}</h3>
        <p>
          {t(
            '点搜索图标，输入名称、备注或日期。电脑上也能按住 ⌘ 或控制键，再按 K 打开搜索。日历支持按类型筛选。',
            'Use Search to look up a title, note or date. On a computer, press ⌘K or Ctrl+K to open search. You can also filter the calendar by type.',
          )}
        </p>
      </section>
      <section>
        <h3>{t('在哪儿备份？', 'How do I back up my data?')}</h3>
        <p>
          {t(
            '点保存状态或打开设置，可以导出包含照片的手帐。换设备前，建议留一份备份。',
            'Open the save status or Settings to export your dashboard, including photos. Back up before switching devices.',
          )}
        </p>
        <button className="link" onClick={() => open(t('数据与备份', 'Data & backups'), <DataSettings />)}>
          {t('数据与备份', 'Data & backups')}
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
    if (isDate(normalized))
      add(text, t('打开日历 · ', 'Open calendar · ') + pretty(normalized), () =>
        go('calendar', normalized),
      );
    for (const p of navItems) add(pages[p][0], t('手帐页面', 'Dashboard pages'), () => go(p));
    for (const e of j.entries) {
      const day = due(e, date) ? date : e.date;
      add(
        e.title,
        kinds[e.kind] + ' · ' + pretty(day),
        () => open(t('编辑', 'Edit ') + kinds[e.kind], <EntryForm source={e} day={day} />),
        e.note + e.date,
      );
    }
    for (const [day, p] of Object.entries(j.priorities))
      add(
        p.title,
        t('头等大事 · ', 'Priority · ') + pretty(day),
        () => open(t('编辑头等大事', 'Edit priority'), <PriorityForm day={day} />),
        day,
      );
    for (const h of j.habits)
      add(h.title, t(`习惯 · ${pretty(h.start)} 开始`, `Habit · Starts ${pretty(h.start)}`), () =>
        open(
          t('编辑习惯', 'Edit habit'),
          <HabitForm habit={h} day={activeHabit(h, date) ? date : h.start} />,
        ),
      );
    for (const g of j.goals) {
      add(
        g.title,
        t('目标 · ', 'Goal · ') + pretty(g.due),
        () => open(t('编辑目标', 'Edit goal'), <GoalForm goal={g} />),
        g.note + g.due,
      );
      for (const s of g.steps)
        add(
          s.title || g.title,
          t('目标进度 · ', 'Goal progress · ') + pretty(s.date),
          () => open(t('编辑进度', 'Edit progress'), <StepForm goal={g} step={s} />),
          s.date,
        );
    }
    for (const p of j.posts)
      add(
        p.title,
        t('创作 · ', 'Content · ') + stages[p.status] + (p.channel ? ' · ' + p.channel : ''),
        () => open(t('编辑内容', 'Edit post'), <PostForm post={p} />, true),
        p.note + p.date,
      );
    for (const transaction of j.money)
      add(
        categoryName(transaction.category) +
          ' ' +
          money(transaction.amount) +
          (transaction.note ? ' · ' + transaction.note : ''),
        t('收支 · ', 'Money · ') + pretty(transaction.date),
        () =>
          open(
            t('编辑账目', 'Edit transaction'),
            <TransactionForm day={transaction.date} record={transaction} />,
          ),
        transaction.date,
      );
    for (const [day, v] of Object.entries(j.health))
      if (v.note) add(v.note, t('健康 · ', 'Health · ') + pretty(day), () => go('health', day), day);
    for (const [m, r] of Object.entries(j.reviews))
      add(
        monthName(m) + t(' 回顾', ' review'),
        r.finished ? t('已完成', 'Done') : t('草稿', 'Draft'),
        () => go('reset', m + '-01'),
        r.best + r.change + r.next + m,
      );
    for (const [y, letter] of Object.entries(j.letters))
      add(
        t(`${y} 年的信`, `Letter for ${y}`),
        t('年度', 'Year'),
        () => open(t('给自己的一封信', 'Letter to myself'), <LetterForm year={+y} />, true),
        letter,
      );
    for (const w of j.wins)
      add(
        w.title,
        t('旅程 · ', 'Journey · ') + pretty(w.date),
        () => open(t('编辑记录', 'Edit entry'), <WinForm win={w} />),
        w.date,
      );
    for (const v of j.visions)
      add(
        v.title,
        t('愿景板', 'Vision'),
        () => open(t('编辑愿景', 'Edit vision'), <VisionForm vision={v} />, true),
        v.note,
      );
  }
  const { done, n } = daily(j, now);
  return (
    <div className="stack search-pane">
      <div className="inline-form">
        <Search size={20} />
        <input
          type="search"
          data-first
          aria-label={t('搜索手帐记录', 'Search entries')}
          placeholder={t('搜索名称、备注、日期或页面', 'Search titles, notes, dates or pages')}
          value={text}
          maxLength={180}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      {q ? (
        <>
          <p className="hint">
            {hits.length
              ? t(
                  `找到 ${hits.length} 条结果${hits.length > 80 ? '，显示前 80 条。' : ''}`,
                  `${hits.length} ${hits.length === 1 ? 'result' : 'results'}${hits.length > 80 ? ', showing the first 80.' : ''}`,
                )
              : t('没有找到这条记录。', 'No matching entries.')}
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
            onClick={() =>
              open(
                t('添加待办', 'Add a to-do'),
                <EntryForm kind="task" day={date} initialTitle={text.trim()} />,
              )
            }
          >
            <Plus size={16} />
            {t('把这句话记为待办', 'Add this as a to-do')}
          </button>
        </>
      ) : (
        <>
          <button className="list-link" onClick={() => go('today', now)}>
            <span>
              <CalendarCheck className="inline-icon" size={18} />
              {n
                ? t(`今天完成了 ${done} / ${n} 项`, `${done} of ${n} done today`)
                : t('今天还没有计划', 'No plans for today')}
            </span>
            <ChevronRight size={17} />
          </button>
          <div className="pair add-menu">
            <button
              className="light"
              onClick={() => open(t('添加安排', 'Add a plan'), <EntryForm day={date} />)}
            >
              <CalendarPlus size={17} />
              {t('添加安排', 'Add a plan')}
            </button>
            <button
              className="light"
              onClick={() => open(t('记一笔', 'Log transaction'), <TransactionForm day={date} />)}
            >
              <Wallet size={17} />
              {t('记一笔', 'Log transaction')}
            </button>
            <button className="light" onClick={() => open(t('添加内容', 'Add post'), <PostForm />, true)}>
              <Lightbulb size={17} />
              {t('记下灵感', 'Save idea')}
            </button>
            <button
              className="light"
              onClick={() => open(t('添加到 ', 'Add to ') + short(date), <MorePlans day={date} />)}
            >
              <Plus size={17} />
              {t('更多记录', 'More options')}
            </button>
          </div>
          <div className="list">
            <button
              className="list-link"
              onClick={() => open(t('角色与配色', 'Character & colors'), <Wardrobe />)}
            >
              <span>
                <Shirt size={17} className="inline-icon" />
                {t('角色与配色', 'Character & colors')}
              </span>
              <ChevronRight size={17} />
            </button>
            <button
              className="list-link"
              onClick={() => open(t('数据与备份', 'Data & backups'), <DataSettings />)}
            >
              <span>
                <HardDriveDownload size={17} className="inline-icon" />
                {t('数据与备份', 'Data & backups')}
              </span>
              <ChevronRight size={17} />
            </button>
            <button
              className="list-link"
              onClick={() => open(t('四季手帐怎么用', 'Using your dashboard'), <Guide />)}
            >
              <span>
                <BookOpen size={17} className="inline-icon" />
                {t('使用说明', 'How to use')}
              </span>
              <ChevronRight size={17} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
