import { t } from './locale';
import { useState, useEffect, useId, useRef } from 'react';
import { ChevronRight, ArrowUpRight, Flag, ImagePlus, Pencil, Plus } from 'lucide-react';
import { Heading, Card, Add, Reorder, Handle, Field, IconButton, SaveRow, Bars, usePlan } from './ui';
import { id, number, enumerate } from './dates';
import { type Vision, move, replaceById } from './schema';
import { quantity } from './logic';
import { optimizePhoto } from './vault';

const artNames = {
  peaks: t('远山', 'Mountains'),
  sea: t('去看海', 'Seaside'),
  garden: t('花园', 'Garden'),
  moon: t('月夜', 'Moonlight'),
  sun: t('日出', 'Sunrise'),
  paper: t('一封信', 'Letter'),
};
type Art = Vision['art'];
const arts = Object.keys(artNames) as Art[];

function MiniArt({ art }: { art: Art }) {
  const uid = useId().replaceAll(':', '');
  const palettes = {
    peaks: ['#d291ad', '#f8d6b8', '#ffd886', '#a78bab', '#655678', '#938aaa', '#52576e'],
    sea: ['#9bcdd4', '#ffe6c8', '#fff4c0', '#76b8c1', '#326d84', '#4e9ba1', '#234e64'],
    moon: ['#232749', '#826499', '#ffefb8', '#705485', '#48385e', '#362d57', '#181d3d'],
    garden: ['#eab4bc', '#ffd6ae', '#fff1d5', '#7b8946', '#375742', '#e1726c', '#ae3d61'],
    sun: ['#e78b68', '#ffdfaf', '#fff0ab', '#d4814b', '#9d4346', '#882f41', '#4f2d44'],
    paper: ['#ded7b3', '#efe6cc', '#fff6de', '#7d8953', '#364831', '#ebae99', '#bf6362'],
  };
  const [top, base, sun, far, near, mid, dark] = palettes[art];
  return (
    <svg viewBox="0 0 360 238" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="mini-art">
      <defs>
        <linearGradient id={uid + 'sky'} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={top} />
          <stop offset="1" stopColor={base} />
        </linearGradient>
      </defs>
      <rect width="360" height="238" fill={'url(#' + uid + 'sky)'} />
      {art === 'sea' ? (
        <>
          <circle cx="231" cy="94" r="48" fill={sun} />
          <path d="M0 123H360V238H0Z" fill={far} />
          <path d="M0 141Q115 158 221 146T360 150V238H0Z" fill={mid} />
          <path d="M0 201Q154 224 360 167V238H0Z" fill={near} />
          <path
            d="M221 128h24m-45 7h61m-45 9h22m-12 8h27m-66 7h42m-11 12h32m-78 9h29M18 181h45m-30-10h37m212-9h48"
            stroke={sun}
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".83"
          />
          <path d="M113 97 73 154H113Z" fill="#fffbee" />
          <path d="M118 116 144 154H118Z" fill="#ffd4a1" />
          <path d="M69 157H147L137 166H83Z" fill={dark} />
          <path
            d="M46 50q12-2 19 6 6-12 19-12M93 69q8 0 14 5 4-8 13-10"
            stroke={dark}
            strokeWidth="3"
            fill="none"
          />
        </>
      ) : art === 'garden' ? (
        <>
          <circle cx="159" cy="125" r="105" fill={sun} opacity=".65" />
          {enumerate(7).map((i) => (
            <g
              transform={
                'translate(' +
                (i * 61 - 12) +
                ' ' +
                (i % 2 === 0 ? 120 - i * 4 : 145 - i * 3) +
                ') rotate(' +
                (i % 2 ? 8 : -11) +
                ')'
              }
              key={i}
            >
              <path d="M0 200Q-8 65 0 0" stroke={near} fill="none" strokeWidth="5" />
              <path
                d="M-4 92Q-39 81-47 49Q-9 51-4 92M-3 122Q41 111 39 70Q1 85-3 122"
                fill={i % 2 ? near : far}
              />
              {enumerate(7).map((k) => (
                <ellipse
                  key={k}
                  rx="13"
                  ry="23"
                  cy="-21"
                  fill={i % 3 === 0 ? dark : i % 3 === 1 ? '#ffefc7' : mid}
                  transform={'rotate(' + (k * 360) / 7 + ')'}
                />
              ))}
              <circle r="13" fill={i % 2 ? '#d9943c' : '#8b4034'} />
            </g>
          ))}
        </>
      ) : art === 'paper' ? (
        <>
          <g transform="translate(180 130) rotate(-9)">
            <rect x="-107" y="-78" width="214" height="151" rx="7" fill="#c2946b" />
            <path d="M-107-78 0 8 107-78Z" fill="#bf8659" />
            <rect x="-92" y="-98" width="184" height="137" fill={sun} rx="4" />
            <path d="M-107 73V-72L0 4 107-72V73Z" fill="#e1ad7a" />
            <path d="M-107 73 0-7 107 73Z" fill="#f5c88e" />
            <path
              d="M-64-73h71M-64-56H62M-64-39H42"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              stroke="#ba956c"
            />
            <circle r="15" cy="3" fill={dark} />
            <circle r="10" cy="3" fill="none" stroke={mid} strokeWidth="2" />
          </g>
          <path
            d="M12 214Q20 150 62 73 48 178 12 214M35 158Q13 150 10 113 41 132 35 158M18 197Q55 165 77 173 57 195 18 197"
            fill={far}
          />
        </>
      ) : (
        <>
          {art === 'moon' ? (
            <>
              <path d="M190 30A51 51 0 1 0 246 96A52 52 0 0 1 190 30Z" fill={sun} />
              {enumerate(22).map((i) => (
                <circle
                  key={i}
                  cx={(i * 61) % 360}
                  cy={(i * 27) % 122}
                  r={i % 3 === 1 ? 2 : 1.1}
                  fill={sun}
                />
              ))}
            </>
          ) : (
            <circle
              cx={art === 'sun' ? 180 : 229}
              cy={art === 'sun' ? 129 : 78}
              r={art === 'sun' ? 84 : 44}
              fill={sun}
            />
          )}
          {art === 'peaks' ? (
            <>
              <path d="M0 159 74 74 140 157 229 109 271 127 306 75 360 143V238H0Z" fill={far} />
              <path d="M0 223 155 42 324 233H0Z" fill={mid} />
              <path d="M155 42 314 221 174 221 192 181 144 140 163 118Z" fill={near} />
              <path d="M104 102 155 42 207 101 173 91 160 107 144 85 133 100 124 92Z" fill="#fff8fa" />
            </>
          ) : (
            <>
              <path d="M0 120Q60 109 170 153T360 119V238H0Z" fill={far} />
              <path d="M0 163Q98 193 176 164T360 160V238H0Z" fill={near} />
              <path d="M0 196Q119 154 246 197T360 200V238H0Z" fill={mid} />
            </>
          )}
          <path d="M0 182Q140 239 360 184V238H0Z" fill={dark} />
          {[15, 49, 67, 240, 258, 299, 333, 355].map((x, i) => (
            <path
              key={x}
              transform={
                'translate(' + x + ' ' + (183 + (x % 5) * 6) + ') scale(' + (0.6 + ((i * 7) % 9) / 11) + ')'
              }
              d="M-3 12V0H-17L-8-16H-13L0-47 13-16H8L17 0H3V12Z"
              fill={dark}
            />
          ))}
        </>
      )}
    </svg>
  );
}
function VisionMedia({
  photo,
  art,
  preview,
  alt,
}: {
  photo: string;
  art: Art;
  preview?: Blob | null;
  alt: string;
}) {
  const { vault } = usePlan();
  const [src, set] = useState(''),
    [failed, showError] = useState(false);
  useEffect(() => {
    let live = true,
      url = '';
    set('');
    showError(false);
    if (!preview && !photo) return;
    (preview ? Promise.resolve(preview) : vault.photo(photo))
      .then((blob) => {
        if (live) {
          url = URL.createObjectURL(blob);
          set(url);
        }
      })
      .catch(() => {
        if (live) showError(true);
      });
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [photo, preview, vault]);
  return (
    <div className="vision-media">
      {preview || photo ? (
        src ? (
          <img src={src} alt={alt} />
        ) : failed ? (
          <span>{t('照片暂时无法显示', 'Photo unavailable')}</span>
        ) : (
          <span>{t('正在打开照片…', 'Loading photo…')}</span>
        )
      ) : (
        <MiniArt art={art} />
      )}
    </div>
  );
}
export function VisionForm({ vision }: { vision?: Vision }) {
  const { vault, journal, edit, close, confirm } = usePlan();
  const [title, setTitle] = useState(vision?.title || ''),
    [note, setNote] = useState(vision?.note || ''),
    [goal, setGoal] = useState(vision?.goal || '');
  const [art, setArt] = useState<Art>(vision?.art || 'peaks'),
    [photo, setPhoto] = useState(vision?.photo || ''),
    [preview, display] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false),
    [error, report] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  async function select(file?: File) {
    if (!file) return;
    setBusy(true);
    report('');
    try {
      display(await optimizePhoto(file));
      setPhoto('');
    } catch (e) {
      report(e instanceof Error ? e.message : t('无法打开照片', 'Couldn’t open this photo'));
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  }
  async function submit() {
    if (!title.trim() || busy) return;
    setBusy(true);
    try {
      const key = preview ? await vault.addPhoto(preview) : photo;
      if (
        edit(
          (j) =>
            replaceById(j.visions, {
              id: vision?.id || id(),
              title: title.trim(),
              note,
              photo: key,
              art,
              goal,
            }),
          vision ? t('愿景已更新', 'Vision updated') : t('已放上愿景板', 'Added to your vision board'),
          true,
        )
      )
        close();
    } catch (e) {
      report(e instanceof Error ? e.message : t('照片保存失败', 'Couldn’t save this photo'));
    } finally {
      setBusy(false);
    }
  }
  const remove = vision
    ? () =>
        confirm(
          t('删除愿景', 'Delete vision'),
          t(
            `“${vision.title}”和这张配图会从愿景板移除。关联的目标不会被删除。`,
            `Remove “${vision.title}” and its image from your vision board? Any linked goal will stay in Goals.`,
          ),
          () =>
            edit(
              (j) => {
                j.visions = j.visions.filter((v) => v.id !== vision.id);
              },
              t('愿景已删除', 'Vision deleted'),
              true,
            ),
        )
    : undefined;
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div className="vision-builder">
        <div className="stack small-gap">
          <VisionMedia photo={photo} preview={preview} art={art} alt={title} />
          <input
            type="file"
            aria-label={t('选择照片', 'Choose photo')}
            hidden
            ref={ref}
            accept="image/*"
            onChange={(e) => void select(e.target.files?.[0])}
          />
          <button className="light" type="button" disabled={busy} onClick={() => ref.current?.click()}>
            <ImagePlus size={17} />
            {photo || preview ? t('换张照片', 'Change photo') : t('用自己的照片', 'Upload photo')}
          </button>
          <div className="art-picker">
            {arts.map((k) => (
              <button
                key={k}
                type="button"
                title={artNames[k]}
                aria-label={artNames[k]}
                aria-pressed={!preview && !photo && k === art}
                onClick={() => {
                  setArt(k);
                  setPhoto('');
                  display(null);
                  report('');
                }}
              >
                <MiniArt art={k} />
              </button>
            ))}
          </div>
        </div>
        <div className="stack">
          <Field title={t('我的愿景', 'My vision')}>
            <input
              data-first
              value={title}
              required
              maxLength={180}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('比如，去海边住一个月', 'Spend a month by the sea')}
            />
          </Field>
          <Field title={t('想对自己说的话', 'Note to myself')} sub={t('选填', 'Optional')}>
            <textarea
              rows={4}
              value={note}
              maxLength={24000}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('那会是怎样的一天？', 'What would a day there look like?')}
            />
          </Field>
          <Field title={t('关联目标', 'Link a goal')}>
            <select value={goal} onChange={(e) => setGoal(e.target.value)}>
              <option value="">{t('不关联', 'No linked goal')}</option>
              {journal.goals.map((g) => (
                <option value={g.id} key={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <SaveRow
        text={vision ? t('保存', 'Save') : t('添加愿景', 'Add vision')}
        busy={busy}
        onRemove={remove}
        disabled={!title.trim()}
      />
    </form>
  );
}
function Detail({ card }: { card: Vision }) {
  const { open, go, journal } = usePlan();
  const goal = journal.goals.find((g) => g.id === card.goal);
  return (
    <div className="stack vision-detail">
      <VisionMedia photo={card.photo} art={card.art} alt={card.title} />
      {card.note && <p className="copy">{card.note}</p>}
      {goal && (
        <button className="inset list-link" onClick={() => go('goals')}>
          <span>
            <Flag size={16} className="inline-icon" />
            {goal.title}
          </span>
          <b>
            {number(quantity(goal))} / {number(goal.target)} {goal.unit}
          </b>
          <ChevronRight size={16} />
        </button>
      )}
      <button
        className="primary"
        onClick={() => open(t('编辑愿景', 'Edit vision'), <VisionForm vision={card} />, true)}
      >
        <Pencil size={16} />
        {t('编辑愿景', 'Edit vision')}
      </button>
    </div>
  );
}
export default function VisionBoard() {
  const { open, journal, edit, go } = usePlan();
  const create = () => open(t('添加愿景', 'Add vision'), <VisionForm />, true);
  const rearrange = (key: string, to: string) => {
    if (key && key !== to) edit((j) => move(j.visions, key, to), t('顺序已调整', 'Order updated'), true);
  };
  return (
    <>
      <Heading
        sub={t(
          '把想去的地方、想过的日子，贴在这里。',
          'Collect images of places to visit and days you’d love to live.',
        )}
      >
        <Add primary onClick={create}>
          {t('添加愿景', 'Add vision')}
        </Add>
      </Heading>
      {!journal.visions.length ? (
        <Card cls="vision-welcome">
          <div className="art-fan">
            {(['garden', 'sea', 'peaks'] as Art[]).map((a) => (
              <div key={a}>
                <MiniArt art={a} />
              </div>
            ))}
          </div>
          <h2>{t('你想把哪一幕变成现实？', 'What would you love to make happen?')}</h2>
          <p className="sub">
            {t(
              '选一张照片或插画，写下心愿，再把它和目标连起来。',
              'Choose a photo or illustration, describe your vision and link it to a goal.',
            )}
          </p>
          <Add primary onClick={create}>
            {t('放上第一张图', 'Add your first image')}
          </Add>
        </Card>
      ) : (
        <div className="trio vision-grid">
          {journal.visions.map((card, i) => {
            const target = journal.goals.find((g) => g.id === card.goal);
            const show = () => open(card.title, <Detail card={card} />, true);
            return (
              <article
                className="glass vision-tile"
                key={card.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/x-vision', card.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  if (e.dataTransfer.types.includes('application/x-vision')) e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  rearrange(e.dataTransfer.getData('application/x-vision'), card.id);
                }}
              >
                <button className="vision-button" onClick={show}>
                  <VisionMedia photo={card.photo} art={card.art} alt={card.title} />
                  <h2>{card.title}</h2>
                  {card.note && <p className="hint">{card.note}</p>}
                </button>
                {target && (
                  <button className="goal-attached" onClick={() => go('goals')}>
                    <span>
                      <Flag size={14} />
                      {target.title}
                      <ArrowUpRight size={15} />
                    </span>
                    <Bars value={(100 * quantity(target)) / target.target} />
                  </button>
                )}
                <div className="row between">
                  <div className="row tight">
                    {journal.visions.length > 1 && (
                      <>
                        <Handle />
                        <Reorder
                          label={card.title}
                          index={i}
                          size={journal.visions.length}
                          move={(k) => rearrange(card.id, journal.visions[k].id)}
                        />
                      </>
                    )}
                  </div>
                  <IconButton
                    title={t('编辑', 'Edit ') + card.title}
                    icon={Pencil}
                    size={16}
                    onClick={() => open(t('编辑愿景', 'Edit vision'), <VisionForm vision={card} />, true)}
                  />
                </div>
              </article>
            );
          })}
          <button className="add-vision" onClick={create}>
            <Plus size={26} />
            {t('添加愿景', 'Add vision')}
          </button>
        </div>
      )}
    </>
  );
}
