import { usePicture } from './PortraitTint';
import { en, t } from './locale';
import { useEffect, useRef, useState } from 'react';
import { Copy, Download, Share } from 'lucide-react';
import { usePlan } from './ui';
import { daily } from './logic';
import { pretty, weekName } from './dates';
import { HikerArtwork } from './Hiker';
import { portraitPoint, PortraitLandscape, PortraitTrail } from './PortraitScene';
import { Storybook } from './Storybook';
import { download } from './vault';

// Rasterize this small, dedicated illustration only. No planner content is captured.
async function renderCard(svg: SVGSVGElement) {
  const style = getComputedStyle(svg);
  const markup = new XMLSerializer()
    .serializeToString(svg)
    .replace(
      /class="trail-dot"/g,
      'class="trail-dot" stroke="#523129" stroke-opacity=".34" stroke-width="1"',
    )
    .replace(/var\((--[\w-]+)\)/g, (_, key) => style.getPropertyValue(key).trim());
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1170;
    canvas.height = 1968;
    const context = canvas.getContext('2d');
    if (!context) throw Error(t('无法创建图片', 'Couldn’t create the image.'));
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(Error(t('无法保存图片', 'Couldn’t save the image.')))),
        'image/png',
      ),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function ShareDay() {
  const { journal, date, season, period, outfit, session } = usePlan();
  const { percent, done, n, top } = daily(journal, date);
  const { x, y, left } = portraitPoint(percent / 100);
  const poster = useRef<SVGSVGElement>(null);
  const [rendered, setRendered] = useState<{ key: string; file: File }>();
  const avatar = journal.prefs.avatar ?? 'female';
  const photo = journal.prefs.portrait?.active ? journal.prefs.portrait : undefined;
  const img = usePicture(photo, season);
  const side = photo ? (65 * photo.size) / 100 : 62;
  const book = journal.prefs.appearance?.art === 'storybook';
  const key = [date, season, period, avatar, outfit, percent, n, done, session.written].join('/');
  const file = rendered?.key === key ? rendered.file : undefined;
  const [message, say] = useState('');
  const label = en ? `${weekName(date)}, ${pretty(date)}` : pretty(date) + '  ' + weekName(date);
  const caption = n
    ? t(`完成 ${done} / ${n} 项${top ? '  ·  已登顶' : ''}`, `${done} of ${n} done`)
    : t('从山脚出发', 'At base camp');
  const summary = t(
    `${label}，我的登山进度 ${percent}%，${caption}。`,
    `${label} · ${percent}% · ${caption}${top ? ' · Summit reached!' : ''}`,
  );
  useEffect(() => {
    let current = true;
    if (poster.current && (!photo || img))
      renderCard(poster.current)
        .then((blob) => {
          if (current)
            setRendered({
              key,
              file: new File([blob], t('四季手帐-', 'personal-dashboard-') + date + '.png', {
                type: 'image/png',
              }),
            });
        })
        .catch(() => {
          if (current)
            say(t('图片生成失败，可以截屏保存。', 'Couldn’t create the image. Try taking a screenshot.'));
        });
    return () => {
      current = false;
    };
  }, [date, key, img, !!photo]);
  const native = file && !!navigator.share && navigator.canShare?.({ files: [file] });
  const share = async () => {
    try {
      if (native) await navigator.share({ files: [file] });
      else {
        await navigator.clipboard.writeText(summary);
        say(t('已复制进度', 'Progress copied'));
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError')
        say(
          native
            ? t('分享未完成，可以先保存图片。', 'Couldn’t share the image. Try saving it instead.')
            : summary,
        );
    }
  };
  return (
    <div className="share-day stack">
      <svg
        ref={poster}
        viewBox="0 0 390 656"
        width="1170"
        height="1968"
        role="img"
        aria-label={summary}
        xmlns="http://www.w3.org/2000/svg"
        textAnchor="middle"
        fontFamily={t(
          'PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif',
          'Avenir Next, Arial, sans-serif',
        )}
        fill="var(--p-ink)"
      >
        <rect width="390" height="656" fill="var(--p-sky)" />
        <g transform="translate(0 116)">
          {book ? (
            <Storybook phone season={season} period={period} uid="card-book-" />
          ) : (
            <PortraitLandscape season={season} period={period} uid="card-" />
          )}
          <PortraitTrail value={percent / 100} />
          <g transform={'translate(' + (x - (top ? 10 : 0)) + ' ' + y + ')'}>
            {photo ? (
              <g>
                {photo.round && (
                  <clipPath id="card-portrait">
                    <circle cy={-side / 2} r={side / 2} />
                  </clipPath>
                )}
                <image
                  href={img}
                  x={-side / 2}
                  y={-side}
                  width={side}
                  height={side}
                  clipPath={photo.round ? 'url(#card-portrait)' : undefined}
                  preserveAspectRatio={photo.round ? 'xMidYMid slice' : 'xMidYMax meet'}
                />
              </g>
            ) : (
              <g transform={left && !top ? 'scale(-.35 .35)' : 'scale(.35)'}>
                <HikerArtwork avatar={avatar} season={outfit} celebrate={top} />
              </g>
            )}
            <rect x="-26" y={-side - 29} width="52" height="23" rx="11.5" fill="#fff" />
            <text y={-side - 13} fontSize="14" fontWeight="700" fill="#27252b">
              {percent}%
            </text>
          </g>
        </g>
        <text x="195" y="43" fontSize="16" fontWeight="500">
          {label}
        </text>
        <text
          x="195"
          y="87"
          fontSize="30"
          fontFamily={t('Songti SC, SimSun, serif', 'Georgia, serif')}
          fontWeight="600"
        >
          {top ? t('今天，登顶了！', 'Summit reached!') : t('我的四季手帐', 'My climb')}
        </text>
        <rect
          x="107"
          width="176"
          y="595"
          height="40"
          rx="20"
          stroke="#fff"
          fill="#fffef5"
          fillOpacity=".74"
        />
        <text x="195" y="621" fontSize="16" fontWeight="600" fill="#28232f">
          {caption}
        </text>
      </svg>
      <p aria-live="polite">
        {message ||
          (photo
            ? t(
                '图片含当前角色、日期和进度，不含具体任务。',
                'The image includes your character, date and progress. Tasks stay private.',
              )
            : t(
                '只分享日期和进度，任务内容仅自己可见。',
                'Only the date and progress are shared. Your plans stay private.',
              ))}
      </p>
      <div className="phone-options">
        <button className="light" disabled={!file} onClick={() => file && download(file, file.name)}>
          <Download size={17} />
          {t('保存图片', 'Save image')}
        </button>
        <button className="primary" disabled={!file && !message} onClick={share}>
          {!file && !message ? (
            t('正在生成…', 'Creating…')
          ) : native ? (
            <>
              <Share size={17} />
              {t('分享图片', 'Share image')}
            </>
          ) : (
            <>
              <Copy size={17} />
              {t('复制进度', 'Copy progress')}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
