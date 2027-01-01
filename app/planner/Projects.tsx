import { en, t } from './locale';
import { useState } from 'react';
import {
  BookOpen,
  Footprints,
  PiggyBank,
  Palette,
  Check,
  CalendarDays,
  ChevronDown,
  Flag,
  Pencil,
  Plus,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';
import {
  usePlan,
  Heading,
  Card,
  Caption,
  Add,
  IconButton,
  Field,
  DateInput,
  SaveRow,
  stop,
  CheckButton,
  Bars,
  Reorder,
  Handle,
} from './ui';
import { type Goal, type Step, type Post, type Status, replaceById, move } from './schema';
import { number, pretty, short, id, clampDay } from './dates';
import { achieved, quantity, goalFinished, stageList, stages, safeURL } from './logic';

const suggestions = [
  { title: t('读完 24 本书', 'Read 24 books'), unit: t('本', 'books'), target: 24, icon: BookOpen },
  { title: t('跑完 10 公里', 'Run 10 km'), unit: t('公里', 'km'), target: 10, icon: Footprints },
  {
    title: t('存下三个月的生活费', 'Save three months’ expenses'),
    unit: t('个月', 'months'),
    target: 3,
    icon: PiggyBank,
  },
  { title: t('学会一项新技能', 'Learn a new skill'), unit: t('项', 'skill'), target: 1, icon: Palette },
];
export function GoalForm({
  goal,
  template,
  due,
}: {
  goal?: Goal;
  template?: (typeof suggestions)[number];
  due?: string;
}) {
  const { edit, year, close, confirm } = usePlan();
  const [title, setTitle] = useState(goal?.title || template?.title || '');
  const [target, setTarget] = useState(String(goal?.target || template?.target || 1));
  const [unit, setUnit] = useState(goal?.unit ?? template?.unit ?? t('次', ''));
  const [day, setDay] = useState(goal?.due || due || clampDay(year + '-12-31'));
  const [note, setNote] = useState(goal?.note || '');
  const remove = goal
    ? () =>
        confirm(
          t('删除目标', 'Delete goal'),
          t(
            `“${goal.title}”和它的进度记录会一起删除。关联的愿景会保留。`,
            `Delete “${goal.title}” and its progress? Linked vision cards will stay on your board.`,
          ),
          () =>
            edit(
              (j) => {
                j.goals = j.goals.filter((g) => g.id !== goal.id);
                j.visions.forEach((v) => {
                  if (v.goal === goal.id) v.goal = '';
                });
              },
              t('目标已删除', 'Goal deleted'),
              true,
            ),
        )
    : undefined;
  return (
    <form
      className="stack"
      onSubmit={stop(() => {
        if (!title.trim()) return;
        if (
          edit(
            (j) =>
              replaceById(j.goals, {
                id: goal?.id || id(),
                title: title.trim(),
                note,
                unit: unit.trim(),
                target: +target,
                due: day,
                steps: j.goals.find((g) => g.id === goal?.id)?.steps || [],
              }),
            goal ? t('目标已更新', 'Goal updated') : t('目标已添加', 'Goal added'),
            true,
          )
        )
          close();
      })}
    >
      <Field title={t('想做到什么', 'What’s your goal?')}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t('比如，每月读两本书', 'Read two books a month')}
          data-first
          maxLength={180}
          required
        />
      </Field>
      <div className="pair">
        <Field title={t('目标数量', 'Target')}>
          <input
            type="number"
            min=".01"
            step=".01"
            max="1000000000"
            inputMode="decimal"
            required
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          />
        </Field>
        <Field title={t('单位', 'Unit')}>
          <input
            placeholder={t('本、公里、次', 'books, km, times')}
            value={unit}
            maxLength={12}
            onChange={(e) => setUnit(e.target.value)}
          />
        </Field>
      </div>
      <Field title={t('计划完成日期', 'Target date')}>
        <DateInput date={day} change={setDay} label={t('计划完成日期', 'Target date')} />
      </Field>
      <Field title={t('备注', 'Notes')} sub={t('选填', 'Optional')}>
        <textarea
          rows={3}
          maxLength={24000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t('为什么想做这件事？', 'Why does this matter to you?')}
        />
      </Field>
      <SaveRow
        onRemove={remove}
        text={goal ? t('保存', 'Save') : t('添加目标', 'Add goal')}
        disabled={!title.trim()}
      />
    </form>
  );
}

export function StepForm({
  goal,
  step,
  day,
  planned = false,
}: {
  goal: Goal;
  step?: Step;
  day?: string;
  planned?: boolean;
}) {
  const { edit, close, date } = usePlan();
  const [title, setTitle] = useState(step?.title || ''),
    [done, setDone] = useState(step?.done ?? !planned);
  const [amount, setAmount] = useState(
    String(
      step?.amount ??
        (achieved(goal) ? 1 : Math.min(1, Math.max(0.01, +(goal.target - quantity(goal)).toFixed(2)))),
    ),
  );
  const [when, setWhen] = useState(step?.date || day || date);
  return (
    <form
      className="stack"
      onSubmit={stop(() => {
        if (
          edit(
            (j) => {
              const g = j.goals.find((g) => g.id === goal.id);
              if (!g) throw new Error(t('目标已经删除', 'This goal has been deleted'));
              replaceById(g.steps, {
                id: step?.id || id(),
                date: when,
                title: title.trim(),
                amount: +amount,
                done,
              });
            },
            done ? t('进度已记录', 'Progress saved') : t('已添加到日历', 'Added to calendar'),
            true,
          )
        )
          close();
      })}
    >
      <div className="inset stack small-gap">
        <b>{goal.title}</b>
        <p className="sub">
          {t('已完成', 'Progress')} {number(quantity(goal))} / {number(goal.target)} {goal.unit}
        </p>
      </div>
      <Field
        title={done ? t('做了什么', 'What did you do?') : t('打算做什么', 'What’s your plan?')}
        sub={t('选填', 'Optional')}
      >
        <input
          data-first
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={180}
          placeholder={t('给这一步起个名字', 'Name this step')}
        />
      </Field>
      <div className="pair">
        <Field title={t('本次数量', 'Amount') + (goal.unit ? t(`（${goal.unit}）`, ` (${goal.unit})`) : '')}>
          <input
            type="number"
            min=".01"
            step=".01"
            max="1000000000"
            required
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </Field>
        <Field title={t('日期', 'Date')}>
          <DateInput date={when} change={setWhen} />
        </Field>
      </div>
      <label className="checkline">
        <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} />
        {t('这一步已完成', 'Step completed')}
      </label>
      <SaveRow
        text={step ? t('保存', 'Save') : done ? t('记下进度', 'Log progress') : t('添加计划', 'Add step')}
        onRemove={
          step
            ? () => {
                edit(
                  (j) => {
                    const g = j.goals.find((g) => g.id === goal.id)!;
                    g.steps = g.steps.filter((s) => s.id !== step.id);
                  },
                  t('已删除这条进度', 'Step deleted'),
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
// A preset goal can span several books or months, even when a single step covers just one.
function stepUnit(amount: number, unit: string) {
  return en && amount === 1 && ['books', 'months', 'times'].includes(unit) ? unit.slice(0, -1) : unit;
}
export function StepLine({ goal, step, context = false }: { goal: Goal; step: Step; context?: boolean }) {
  const { open, edit } = usePlan();
  const label = step.title || goal.title;
  return (
    <div className={'item' + (step.done ? ' checked' : '')}>
      <CheckButton
        title={label}
        done={step.done}
        onClick={() =>
          edit(
            (j) => {
              const item = j.goals.find((g) => g.id === goal.id)!.steps.find((s) => s.id === step.id)!;
              item.done = !item.done;
            },
            step.done
              ? t('已取消完成', 'Marked incomplete')
              : t('目标又近了一步', 'One step closer to your goal'),
            true,
          )
        }
      />
      <button
        className="item-info"
        onClick={() => open(t('编辑进度', 'Edit progress'), <StepForm goal={goal} step={step} />)}
      >
        <span>
          {context
            ? goal.title + (step.title ? ' · ' + step.title : '')
            : step.title || t('记录进度', 'Log progress')}
        </span>
        <small>
          {pretty(step.date)} · {number(step.amount)} {stepUnit(step.amount, goal.unit)}
        </small>
      </button>
      <IconButton
        title={t(`编辑${label}进度`, `Edit progress for ${label}`)}
        icon={Pencil}
        size={16}
        onClick={() => open(t('编辑进度', 'Edit progress'), <StepForm goal={goal} step={step} />)}
      />
    </div>
  );
}
function GoalCard({ goal, index }: { goal: Goal; index: number }) {
  const { journal, open, edit, now, go } = usePlan();
  const [expanded, set] = useState(false);
  const n = quantity(goal),
    finished = goalFinished(goal),
    progress = achieved(goal) ? 100 : Math.min(99, Math.round((n * 100) / goal.target));
  const steps = goal.steps
    .slice()
    .reverse()
    .sort(
      (a, b) =>
        Number(a.done) - Number(b.done) ||
        (a.done ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)),
    );
  return (
    <Card cls="goal-card stack">
      <div className="row between">
        <span className={'tag' + (finished ? ' achieved' : '')}>
          <Flag size={14} />
          {finished
            ? t('已达成', 'Reached')
            : goal.due < now
              ? t('已过期', 'Overdue')
              : t('进行中', 'In progress')}
        </span>
        <div className="row tight">
          {journal.goals.length > 1 && (
            <Reorder
              label={goal.title}
              index={index}
              size={journal.goals.length}
              move={(i) => edit((j) => move(j.goals, goal.id, journal.goals[i].id))}
            />
          )}
          <IconButton
            icon={Pencil}
            size={17}
            title={t('编辑', 'Edit ') + goal.title}
            onClick={() => open(t('编辑目标', 'Edit goal'), <GoalForm goal={goal} />)}
          />
        </div>
      </div>
      <div className="stack small-gap">
        <h2>{goal.title}</h2>
        {goal.note && <p className="copy goal-note">{goal.note}</p>}
        <button className="link self-start" onClick={() => go('calendar', finished || goal.due)}>
          <CalendarDays size={15} />
          {finished
            ? t(`${pretty(finished)} 达成`, `Reached ${pretty(finished)}`)
            : t(`${pretty(goal.due)} 前完成`, `Due ${pretty(goal.due)}`)}
        </button>
      </div>
      <div className="stack small-gap">
        <div className="row between">
          <span>
            <b>{number(n)}</b> / {number(goal.target)} {goal.unit}
          </span>
          <b>{progress}%</b>
        </div>
        <Bars value={progress} label={goal.title} />
      </div>
      <div className="row wrap">
        <Add primary onClick={() => open(t('记录进度', 'Log progress'), <StepForm goal={goal} />)}>
          {t('记录进度', 'Log progress')}
        </Add>
        <button
          className="light"
          onClick={() => open(t('计划下一步', 'Plan next step'), <StepForm planned goal={goal} />)}
        >
          {t('计划下一步', 'Plan next step')}
        </button>
      </div>
      {steps.length > 0 && (
        <div className="list">
          {steps.slice(0, expanded ? steps.length : 3).map((step) => (
            <StepLine key={step.id} goal={goal} step={step} />
          ))}
          {steps.length > 3 && (
            <button className="link" onClick={() => set(!expanded)}>
              {expanded
                ? t('收起', 'Show less')
                : t(`查看全部 ${steps.length} 条`, `See all ${steps.length} steps`)}
              <ChevronDown className={expanded ? 'flip' : ''} size={14} />
            </button>
          )}
        </div>
      )}
    </Card>
  );
}
export function Goals() {
  const { journal, open } = usePlan();
  return (
    <>
      <Heading sub={t('每次做一点，把想做的事慢慢变成现实。', 'Take one small step toward a goal today.')}>
        <Add primary onClick={() => open(t('添加目标', 'Add goal'), <GoalForm />)}>
          {t('添加目标', 'Add goal')}
        </Add>
      </Heading>
      {!journal.goals.length ? (
        <Card cls="first-goal stack">
          <h2>{t('先挑一个目标吧', 'Choose your first goal')}</h2>
          <p>
            {t(
              '选两三件今年最想做的事。可以从下面挑一个，再改成自己的计划。',
              'What would you like to do this year? Pick an idea below and make it your own.',
            )}
          </p>
          <div className="row wrap">
            {suggestions.map((suggestion) => (
              <button
                className="chip"
                key={suggestion.title}
                onClick={() => open(t('添加目标', 'Add goal'), <GoalForm template={suggestion} />)}
              >
                <suggestion.icon size={16} />
                {suggestion.title}
              </button>
            ))}
          </div>
        </Card>
      ) : (
        <div className="duo goal-grid">
          {journal.goals.map((g, i) => (
            <GoalCard key={g.id} goal={g} index={i} />
          ))}
        </div>
      )}
    </>
  );
}

export function PostForm({
  post,
  status = 'idea',
  day = '',
  initialTitle = '',
}: {
  post?: Post;
  status?: Status;
  day?: string;
  initialTitle?: string;
}) {
  const { edit, close, date } = usePlan();
  const [title, setTitle] = useState(post?.title || initialTitle),
    [note, setNote] = useState(post?.note || '');
  const [channel, setChannel] = useState(post?.channel || ''),
    [url, setUrl] = useState(post?.url || '');
  const [stage, setStage] = useState(post?.status || status),
    [publish, setPublish] = useState(post?.date || day || (status === 'published' ? date : ''));
  const [error, report] = useState('');
  return (
    <form
      className="stack"
      onSubmit={stop(() => {
        const link = safeURL(url.trim());
        if (url.trim() && (!link || link.length > 2048)) {
          report(
            t(
              '请填写以 https 或 http 开头的完整网址。',
              'Enter a full URL starting with https:// or http://.',
            ),
          );
          return;
        }
        if (
          edit(
            (j) =>
              replaceById(j.posts, {
                id: post?.id || id(),
                title: title.trim(),
                channel: channel.trim(),
                note,
                status: stage,
                date: publish || (stage === 'published' ? date : ''),
                url: link,
              }),
            post
              ? t('内容已保存', 'Post saved')
              : t(`已放进「${stages[stage]}」`, `Added to ${stages[stage]}`),
            true,
          )
        )
          close();
      })}
    >
      <Field title={t('标题', 'Title')}>
        <input
          value={title}
          data-first
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t('记下刚冒出来的想法', 'Jot down an idea')}
          required
          maxLength={180}
        />
      </Field>
      <div className="pair">
        <Field title={t('进度', 'Status')}>
          <select
            value={stage}
            onChange={(e) => {
              const s = e.target.value as Status;
              setStage(s);
              if (s === 'published' && !publish) setPublish(date);
            }}
          >
            {stageList.map((s) => (
              <option key={s} value={s}>
                {stages[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field title={t('平台', 'Platform')}>
          <input
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            placeholder={t('公众号、小红书…', 'Blog, Instagram…')}
            maxLength={48}
          />
        </Field>
      </div>
      <Field
        title={t('正文与笔记', 'Draft and notes')}
        sub={t(`${note.length} 字`, `${note.length} ${note.length === 1 ? 'character' : 'characters'}`)}
      >
        <textarea
          rows={7}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={24000}
          placeholder={t(
            '提纲、素材、初稿都可以写在这里。',
            'Write an outline, collect ideas or start a draft.',
          )}
        />
      </Field>
      <div className="pair">
        <Field title={stage === 'published' ? t('发布日期', 'Publish date') : t('计划发布', 'Planned date')}>
          <DateInput
            date={publish}
            change={setPublish}
            label={t('发布日期', 'Publish date')}
            optional={stage !== 'published'}
          />
        </Field>
        <Field title={t('相关链接', 'Link')} sub={t('选填', 'Optional')}>
          <input
            value={url}
            type="url"
            onChange={(e) => {
              setUrl(e.target.value);
              report('');
            }}
            maxLength={2048}
            placeholder={t('粘贴网址', 'Paste a URL')}
          />
        </Field>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <SaveRow
        disabled={!title.trim()}
        text={post ? t('保存', 'Save') : t('添加内容', 'Add post')}
        onRemove={
          post
            ? () => {
                edit(
                  (j) => {
                    j.posts = j.posts.filter((p) => p.id !== post.id);
                  },
                  t('内容已删除', 'Post deleted'),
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

export function PostTile({
  post,
  update,
}: {
  post: Post;
  update: (id: string, stage: Status, before?: string) => void;
}) {
  const { open } = usePlan();
  const next = stageList[stageList.indexOf(post.status) + 1];
  const edit = () => open(t('编辑内容', 'Edit post'), <PostForm post={post} />, true);
  return (
    <div
      className="post stack small-gap"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('application/x-four-seasons-post', post.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDrop={(e) => {
        const key = e.dataTransfer.getData('application/x-four-seasons-post');
        if (key) {
          e.preventDefault();
          e.stopPropagation();
          update(key, post.status, post.id);
        }
      }}
    >
      <div className="row between">
        <Handle />
        <div className="row tight">
          {post.url && safeURL(post.url) && (
            <a
              className="icon"
              href={safeURL(post.url)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t(`打开${post.title}的链接`, `Open link for ${post.title}`)}
            >
              <ExternalLink size={15} />
            </a>
          )}
          <IconButton icon={Pencil} title={t('编辑', 'Edit ') + post.title} size={15} onClick={edit} />
        </div>
      </div>
      <button className="post-content" onClick={edit}>
        <b>{post.title}</b>
        {post.note && <span>{post.note}</span>}
      </button>
      {(post.channel || post.date) && (
        <div className="row wrap post-meta">
          {post.channel && <span className="tag">{post.channel}</span>}
          {post.date && (
            <small className="row tight">
              <CalendarDays size={13} />
              {short(post.date)}
            </small>
          )}
        </div>
      )}
      <div className="row between tight">
        <select
          aria-label={t('移动', 'Move ') + post.title}
          className="move-select"
          value={post.status}
          onChange={(e) => update(post.id, e.target.value as Status)}
        >
          {stageList.map((s) => (
            <option value={s} key={s}>
              {stages[s]}
            </option>
          ))}
        </select>
        {next ? (
          <IconButton
            icon={ArrowRight}
            size={17}
            title={t('移至', 'Move to ') + stages[next]}
            onClick={() => update(post.id, next)}
          />
        ) : (
          <Check size={18} />
        )}
      </div>
    </div>
  );
}
const hints = {
  idea: t('随时记下新灵感。', 'Capture a new idea.'),
  draft: t('正在打磨的初稿。', 'Keep drafts here as you work.'),
  ready: t('写好了，等一个发布时间。', 'Posts ready to publish go here.'),
  published: t('发布后，来这里回看。', 'Find your published posts here.'),
};
export function Content() {
  const { journal, open, edit, now } = usePlan();
  const [over, setOver] = useState<Status | null>(null);
  const update = (key: string, stage: Status, before?: string) => {
    setOver(null);
    const source = journal.posts.find((p) => p.id === key);
    if (!source || key === before || (!before && source.status === stage)) return;
    edit(
      (j) => {
        const p = j.posts.find((p) => p.id === key)!;
        if (p.status !== 'published' && stage === 'published') p.date = now;
        p.status = stage;
        if (before) move(j.posts, key, before);
      },
      source.status === stage
        ? t('已调整顺序', 'Order updated')
        : t(`已移至「${stages[stage]}」`, `Moved to ${stages[stage]}`),
      true,
    );
  };
  const add = (s: Status) => open(t('添加内容', 'Add post'), <PostForm status={s} />, true);
  return (
    <>
      <Heading sub={t('从一个念头，到按下发布。', 'Track each post from idea to publication.')}>
        <Add primary onClick={() => add('idea')}>
          {t('添加内容', 'Add post')}
        </Add>
      </Heading>
      <div className="post-board" onDragEnd={() => setOver(null)}>
        {stageList.map((stage) => {
          const posts = journal.posts.filter((p) => p.status === stage);
          return (
            <section
              key={stage}
              className={'glass column' + (stage === over ? ' is-over' : '')}
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes('application/x-four-seasons-post')) {
                  e.preventDefault();
                  setOver(stage);
                }
              }}
              onDragLeave={(e) => {
                if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget))
                  setOver(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                update(e.dataTransfer.getData('application/x-four-seasons-post'), stage);
              }}
            >
              <Caption title={stages[stage]}>
                <span className="count">{posts.length}</span>
              </Caption>
              {posts.map((p) => (
                <PostTile key={p.id} post={p} update={update} />
              ))}
              {stage !== 'idea' && !posts.length && <p className="hint">{hints[stage]}</p>}
              <button
                className={'dash-add' + (posts.length === 0 && stage !== 'idea' ? ' quiet' : '')}
                onClick={() => add(stage)}
                aria-label={
                  stage === 'idea' ? t('添加灵感', 'Add idea') : t('添加到', 'Add to ') + stages[stage]
                }
              >
                <Plus size={17} />
                {stage === 'idea' ? t('添加灵感', 'Add idea') : t('添加', 'Add')}
              </button>
            </section>
          );
        })}
      </div>
    </>
  );
}
