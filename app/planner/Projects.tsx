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
  { title: '读完 24 本书', unit: '本', target: 24, icon: BookOpen },
  { title: '跑完 10 公里', unit: '公里', target: 10, icon: Footprints },
  { title: '存下三个月的生活费', unit: '个月', target: 3, icon: PiggyBank },
  { title: '学会一项新技能', unit: '项', target: 1, icon: Palette },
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
  const [unit, setUnit] = useState(goal?.unit ?? template?.unit ?? '次');
  const [day, setDay] = useState(goal?.due || due || clampDay(year + '-12-31'));
  const [note, setNote] = useState(goal?.note || '');
  const remove = goal
    ? () =>
        confirm('删除目标', '“' + goal.title + '”和它的进度记录会一起删除。关联的愿景会保留。', () =>
          edit(
            (j) => {
              j.goals = j.goals.filter((g) => g.id !== goal.id);
              j.visions.forEach((v) => {
                if (v.goal === goal.id) v.goal = '';
              });
            },
            '目标已删除',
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
            goal ? '目标已更新' : '目标已添加',
            true,
          )
        )
          close();
      })}
    >
      <Field title="想做到什么">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="比如，每月读两本书"
          data-first
          maxLength={180}
          required
        />
      </Field>
      <div className="pair">
        <Field title="目标数量">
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
        <Field title="单位">
          <input
            placeholder="本、公里、次"
            value={unit}
            maxLength={12}
            onChange={(e) => setUnit(e.target.value)}
          />
        </Field>
      </div>
      <Field title="计划完成日期">
        <DateInput date={day} change={setDay} label="计划完成日期" />
      </Field>
      <Field title="备注" sub="选填">
        <textarea
          rows={3}
          maxLength={24000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="为什么想做这件事？"
        />
      </Field>
      <SaveRow onRemove={remove} text={goal ? '保存' : '添加目标'} disabled={!title.trim()} />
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
              if (!g) throw new Error('目标已经删除');
              replaceById(g.steps, {
                id: step?.id || id(),
                date: when,
                title: title.trim(),
                amount: +amount,
                done,
              });
            },
            done ? '进度已记录' : '已添加到日历',
            true,
          )
        )
          close();
      })}
    >
      <div className="inset stack small-gap">
        <b>{goal.title}</b>
        <p className="sub">
          已完成 {number(quantity(goal))} / {number(goal.target)} {goal.unit}
        </p>
      </div>
      <Field title={done ? '做了什么' : '打算做什么'} sub="选填">
        <input
          data-first
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={180}
          placeholder="给这一步起个名字"
        />
      </Field>
      <div className="pair">
        <Field title={'本次数量' + (goal.unit ? '（' + goal.unit + '）' : '')}>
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
        <Field title="日期">
          <DateInput date={when} change={setWhen} />
        </Field>
      </div>
      <label className="checkline">
        <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} />
        这一步已完成
      </label>
      <SaveRow
        text={step ? '保存' : done ? '记下进度' : '添加计划'}
        onRemove={
          step
            ? () => {
                edit(
                  (j) => {
                    const g = j.goals.find((g) => g.id === goal.id)!;
                    g.steps = g.steps.filter((s) => s.id !== step.id);
                  },
                  '已删除这条进度',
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
            step.done ? '已取消完成' : '目标又近了一步',
            true,
          )
        }
      />
      <button className="item-info" onClick={() => open('编辑进度', <StepForm goal={goal} step={step} />)}>
        <span>
          {context ? goal.title + (step.title ? ' · ' + step.title : '') : step.title || '记录进度'}
        </span>
        <small>
          {pretty(step.date)} · {number(step.amount)} {goal.unit}
        </small>
      </button>
      <IconButton
        title={'编辑' + label + '进度'}
        icon={Pencil}
        size={16}
        onClick={() => open('编辑进度', <StepForm goal={goal} step={step} />)}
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
          {finished ? '已达成' : goal.due < now ? '已过期' : '进行中'}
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
            title={'编辑' + goal.title}
            onClick={() => open('编辑目标', <GoalForm goal={goal} />)}
          />
        </div>
      </div>
      <div className="stack small-gap">
        <h2>{goal.title}</h2>
        {goal.note && <p className="copy goal-note">{goal.note}</p>}
        <button className="link self-start" onClick={() => go('calendar', finished || goal.due)}>
          <CalendarDays size={15} />
          {pretty(finished || goal.due)}
          {finished ? ' 达成' : ' 前完成'}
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
        <Add primary onClick={() => open('记录进度', <StepForm goal={goal} />)}>
          记录进度
        </Add>
        <button className="light" onClick={() => open('计划下一步', <StepForm planned goal={goal} />)}>
          计划下一步
        </button>
      </div>
      {steps.length > 0 && (
        <div className="list">
          {steps.slice(0, expanded ? steps.length : 3).map((step) => (
            <StepLine key={step.id} goal={goal} step={step} />
          ))}
          {steps.length > 3 && (
            <button className="link" onClick={() => set(!expanded)}>
              {expanded ? '收起' : '查看全部 ' + steps.length + ' 条'}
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
      <Heading sub="每次做一点，把想做的事慢慢变成现实。">
        <Add primary onClick={() => open('添加目标', <GoalForm />)}>
          添加目标
        </Add>
      </Heading>
      {!journal.goals.length ? (
        <Card cls="first-goal stack">
          <h2>先挑一个目标吧</h2>
          <p>选两三件今年最想做的事。可以从下面挑一个，再改成自己的计划。</p>
          <div className="row wrap">
            {suggestions.map((t) => (
              <button
                className="chip"
                key={t.title}
                onClick={() => open('添加目标', <GoalForm template={t} />)}
              >
                <t.icon size={16} />
                {t.title}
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
          report('请填写以 https 或 http 开头的完整网址。');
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
            post ? '内容已保存' : '已放进「' + stages[stage] + '」',
            true,
          )
        )
          close();
      })}
    >
      <Field title="标题">
        <input
          value={title}
          data-first
          onChange={(e) => setTitle(e.target.value)}
          placeholder="记下刚冒出来的想法"
          required
          maxLength={180}
        />
      </Field>
      <div className="pair">
        <Field title="进度">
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
        <Field title="平台">
          <input
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            placeholder="公众号、小红书…"
            maxLength={48}
          />
        </Field>
      </div>
      <Field title="正文与笔记" sub={note.length + ' 字'}>
        <textarea
          rows={7}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={24000}
          placeholder="提纲、素材、初稿都可以写在这里。"
        />
      </Field>
      <div className="pair">
        <Field title={stage === 'published' ? '发布日期' : '计划发布'}>
          <DateInput date={publish} change={setPublish} label="发布日期" optional={stage !== 'published'} />
        </Field>
        <Field title="相关链接" sub="选填">
          <input
            value={url}
            type="url"
            onChange={(e) => {
              setUrl(e.target.value);
              report('');
            }}
            maxLength={2048}
            placeholder="粘贴网址"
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
        text={post ? '保存' : '添加内容'}
        onRemove={
          post
            ? () => {
                edit(
                  (j) => {
                    j.posts = j.posts.filter((p) => p.id !== post.id);
                  },
                  '内容已删除',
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
  const edit = () => open('编辑内容', <PostForm post={post} />, true);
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
              aria-label={'打开' + post.title + '的链接'}
            >
              <ExternalLink size={15} />
            </a>
          )}
          <IconButton icon={Pencil} title={'编辑' + post.title} size={15} onClick={edit} />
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
          aria-label={'移动' + post.title}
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
            title={'移至' + stages[next]}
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
  idea: '随时记下新灵感。',
  draft: '正在打磨的初稿。',
  ready: '写好了，等一个发布时间。',
  published: '发布后，来这里回看。',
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
      source.status === stage ? '已调整顺序' : '已移至「' + stages[stage] + '」',
      true,
    );
  };
  const add = (s: Status) => open('添加内容', <PostForm status={s} />, true);
  return (
    <>
      <Heading sub="从一个念头，到按下发布。">
        <Add primary onClick={() => add('idea')}>
          添加内容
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
                aria-label={stage === 'idea' ? '添加灵感' : '添加到' + stages[stage]}
              >
                <Plus size={17} />
                添加{stage === 'idea' ? '灵感' : ''}
              </button>
            </section>
          );
        })}
      </div>
    </>
  );
}
