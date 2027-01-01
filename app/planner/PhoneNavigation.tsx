import { useEffect, useRef, type ReactNode } from 'react';
import {
  ChevronLeft,
  Ellipsis,
  Share,
  SquarePlay,
  JapaneseYen,
  CalendarPlus,
  Settings2,
  Shirt,
  NotebookTabs,
  CalendarDays,
  Images,
  Grid2x2,
  type LucideIcon,
} from 'lucide-react';
import { usePlan, navItems, pages, type Page } from './ui';
import { today } from './dates';
import { Daylight } from './Today';
import { SeasonSwitch, Settings, Wardrobe } from './Settings';
import { EntryForm } from './Entries';
import { Assistant } from './Views';
import { ShareDay } from './ShareDay';

const phoneIcons: Partial<Record<Page, LucideIcon>> = {
  content: SquarePlay,
  money: JapaneseYen,
  calendar: CalendarDays,
  reset: NotebookTabs,
  year: Grid2x2,
  vision: Images,
};
function MountainFlag() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="m2 21 8.3-14 4.2 7 2.2-3.4L23 21Zm5.5-9 2.2 1.4 2.6-2.3M10.3 7V1.8l5 1.5-5 1.8" />
    </svg>
  );
}
function Conversation() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M16.8 7.2A7.6 7.6 0 0 0 3.3 14l-1.7 4.2 5.2-.4 2 .6" />
      <path d="M22.2 16.7a5.9 5.9 0 1 0-4.6 5.1l5 .4-1.4-2.7a5.7 5.7 0 0 0 1-2.8Z" />
    </svg>
  );
}
function PhoneMenu({ status, yearLogo }: { status: ReactNode; yearLogo: ReactNode }) {
  const { open, date, go } = usePlan();
  return (
    <div className="stack phone-menu">
      <div className="phone-shortcuts">
        {navItems.slice(6).map((p) => {
          const Icon = phoneIcons[p] || pages[p][1];
          return (
            <button key={p} onClick={() => go(p)}>
              <Icon size={21} />
              {pages[p][0]}
            </button>
          );
        })}
      </div>
      <div className="inset phone-weather">
        <SeasonSwitch />
        <div className="row between phone-modes">
          <strong>光线</strong>
          <Daylight />
        </div>
      </div>
      <div className="phone-options">
        <button className="light" onClick={() => open('添加安排', <EntryForm day={date} kind="task" />)}>
          <CalendarPlus size={18} />
          添加安排
        </button>
        <button className="light" onClick={() => open('换装', <Wardrobe />)}>
          <Shirt size={18} />
          角色换装
        </button>
      </div>
      <div className="row between phone-settings">
        {yearLogo}
        {status}
        <button className="chip" onClick={() => open('手帐设置', <Settings />)}>
          <Settings2 size={17} />
          手帐设置
        </button>
      </div>
    </div>
  );
}

function PhoneDock() {
  const { page, go } = usePlan();
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = bar.current;
    if (!node) return;
    const reveal = () => {
      const index = navItems.indexOf(page);
      const target = index < 6 ? 0 : node.scrollWidth - node.clientWidth;
      if (Math.abs(target - node.scrollLeft) > 1) node.scrollTo({ left: target, behavior: 'instant' });
    };
    reveal();
    window.addEventListener('resize', reveal);
    return () => window.removeEventListener('resize', reveal);
  }, [page]);
  return (
    <nav className="phone-dock" aria-label="快捷导航，可横向滑动" ref={bar}>
      {navItems.map((p) => {
        const Icon = phoneIcons[p] || pages[p][1];
        return (
          <button
            key={p}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => {
              if (p === page && bar.current)
                bar.current.scrollLeft = navItems.indexOf(p) < 6 ? 0 : bar.current.scrollWidth;
              go(p, p === 'today' ? today() : undefined);
            }}
          >
            {p === 'journey' ? <MountainFlag /> : <Icon size={21} strokeWidth={1.9} />}
            <span>{pages[p][0]}</span>
          </button>
        );
      })}
    </nav>
  );
}
export function PhoneNavigation({
  status,
  yearLogo,
  all,
}: {
  status: ReactNode;
  yearLogo: ReactNode;
  all: () => void;
}) {
  const { open, page, date, now, setDate, go, season, period } = usePlan();
  useEffect(() => {
    const surface = document.querySelector(page === 'today' ? '.world-frame' : '.planner');
    if (!surface) return;
    const style = getComputedStyle(surface);
    const theme = document.createElement('meta');
    theme.name = 'theme-color';
    theme.content = page === 'today' ? style.backgroundColor : style.getPropertyValue('--sky-top').trim();
    document.head.appendChild(theme);
    return () => {
      theme.remove();
    };
  }, [page, season, period]);
  const back = typeof window !== 'undefined' && !!window.history.state?.fromJournal;
  const label = back ? '返回上一页' : page !== 'today' || date !== now ? '回到今天' : '手帐目录';
  const moveBack = () => {
    if (back) {
      history.back();
      return;
    }
    if (page !== 'today') {
      go('today', today());
      return;
    }
    if (date !== now) {
      setDate(now);
      return;
    }
    all();
  };
  return (
    <>
      <div className="phone-tools">
        <button aria-label={label} title={label} className="phone-back" onClick={moveBack}>
          <ChevronLeft size={26} strokeWidth={2} />
        </button>
        <div className="phone-capsule">
          <button aria-label="搜索手帐" title="手帐助手" onClick={() => open('手帐助手', <Assistant />)}>
            <Conversation />
          </button>
          <button
            aria-label="分享登山进度"
            title="分享登山进度"
            onClick={() => open('分享登山进度', <ShareDay />)}
          >
            <Share size={21} strokeWidth={1.7} />
          </button>
          <button
            aria-label="全部"
            title="全部页面、四季与设置"
            onClick={() => open('我的手帐', <PhoneMenu status={status} yearLogo={yearLogo} />)}
          >
            <Ellipsis size={23} />
          </button>
        </div>
      </div>
      <PhoneDock />
    </>
  );
}
