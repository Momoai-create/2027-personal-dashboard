import { useEffect, useRef, useState } from 'react';
import { Copy, Download, Share } from 'lucide-react';
import { usePlan } from './ui';
import { daily } from './logic';
import { pretty, weekName } from './dates';
import { HikerArtwork } from './Hiker';
import { portraitPoint, PortraitLandscape, PortraitTrail } from './PortraitScene';
import { download } from './vault';

// Rasterize this small, dedicated illustration only. No planner content is captured.
async function renderCard(svg: SVGSVGElement) {
  const style = getComputedStyle(svg);
  const markup = new XMLSerializer()
    .serializeToString(svg)
    .replace(/var\((--p-[\w-]+)\)/g, (_, key) => style.getPropertyValue(key).trim());
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1170;
    canvas.height = 1968;
    const context = canvas.getContext('2d');
    if (!context) throw Error('无法创建图片');
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(Error('无法保存图片'))), 'image/png'),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function ShareDay() {
  const { journal, date, season, period, outfit } = usePlan();
  const { percent, done, n, top } = daily(journal, date);
  const { x, y, left } = portraitPoint(percent / 100);
  const poster = useRef<SVGSVGElement>(null);
  const [rendered, setRendered] = useState<{ key: string; file: File }>();
  const avatar = journal.prefs.avatar ?? 'female';
  const key = [date, season, period, avatar, outfit, percent, n, done].join('/');
  const file = rendered?.key === key ? rendered.file : undefined;
  const [message, say] = useState('');
  const label = pretty(date) + '  ' + weekName(date);
  const caption = n ? '完成 ' + done + ' / ' + n + ' 项' + (top ? '  ·  已登顶' : '') : '从山脚出发';
  const summary = label + '，我的登山进度 ' + percent + '%，' + caption + '。';
  useEffect(() => {
    let current = true;
    if (poster.current)
      renderCard(poster.current)
        .then((blob) => {
          if (current)
            setRendered({ key, file: new File([blob], '四季手帐-' + date + '.png', { type: 'image/png' }) });
        })
        .catch(() => {
          if (current) say('图片生成失败，可以截屏保存。');
        });
    return () => {
      current = false;
    };
  }, [date, key]);
  const native = file && !!navigator.share && navigator.canShare?.({ files: [file] });
  const share = async () => {
    try {
      if (native) await navigator.share({ files: [file] });
      else {
        await navigator.clipboard.writeText(summary);
        say('已复制进度');
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') say(native ? '分享未完成，可以先保存图片。' : summary);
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
        fontFamily="PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
        fill="var(--p-ink)"
      >
        <rect width="390" height="656" fill="var(--p-sky)" />
        <g transform="translate(0 116)">
          <PortraitLandscape season={season} period={period} uid="card-" />
          <PortraitTrail value={percent / 100} />
          <g transform={'translate(' + (x - (top ? 10 : 0)) + ' ' + y + ')'}>
            <g transform={left && !top ? 'scale(-.35 .35)' : 'scale(.35)'}>
              <HikerArtwork avatar={avatar} season={outfit} celebrate={top} />
            </g>
            <rect x="-26" y="-91" width="52" height="23" rx="11.5" fill="#fff" />
            <text y="-75" fontSize="14" fontWeight="700" fill="#27252b">
              {percent}%
            </text>
          </g>
        </g>
        <text x="195" y="43" fontSize="16" fontWeight="500">
          {label}
        </text>
        <text x="195" y="87" fontSize="30" fontFamily="Songti SC, SimSun, serif" fontWeight="600">
          {top ? '今天，登顶了！' : '我的四季手帐'}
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
      <p aria-live="polite">{message || '只分享日期和进度，任务内容仅自己可见。'}</p>
      <div className="phone-options">
        <button className="light" disabled={!file} onClick={() => file && download(file, file.name)}>
          <Download size={17} />
          保存图片
        </button>
        <button className="primary" disabled={!file && !message} onClick={share}>
          {!file && !message ? (
            '正在生成…'
          ) : native ? (
            <>
              <Share size={17} />
              分享图片
            </>
          ) : (
            <>
              <Copy size={17} />
              复制进度
            </>
          )}
        </button>
      </div>
    </div>
  );
}
