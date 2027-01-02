import { useEffect, useState } from 'react';
import type { Portrait } from './schema';
import type { Season } from './dates';
import { picture } from './palette';
import { seasonalDyes, tintPixels, type Tint } from './tint';
import { t } from './locale';

export function usePicture(photo: Portrait | undefined, season: Season) {
  const src = photo ? picture(photo) : undefined;
  const tint = photo?.tint;
  const [result, set] = useState<{ src: string; tint: Tint; season: Season; url: string }>();
  useEffect(() => {
    if (!src || !tint) {
      set(undefined);
      return;
    }
    let current = true;
    const image = new Image();
    image.src = src;
    image
      .decode()
      .then(() => {
        if (!current) return;
        const canvas = document.createElement('canvas');
        if (image.naturalWidth > 512 || image.naturalHeight > 512) throw Error();
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw Error();
        ctx.drawImage(image, 0, 0);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
        tintPixels(pixels.data, tint, season);
        ctx.putImageData(pixels, 0, 0);
        set({ src, tint, season, url: canvas.toDataURL('image/png') });
      })
      .catch(() => {
        if (current) set({ src, tint, season, url: src });
      });
    return () => {
      current = false;
    };
  }, [src, tint, season]);
  if (!tint || !src) return src;
  return result && result.src === src && result.tint === tint && result.season === season
    ? result.url
    : undefined;
}

export function PortraitTint({
  photo,
  season,
  patch,
}: {
  photo: Portrait;
  season: Season;
  patch: (delta: Partial<Portrait>) => void;
}) {
  const tint = photo.tint;
  const change = (delta: Partial<Tint>) =>
    patch({
      tint: {
        source: photo.colors[0],
        target: seasonalDyes[season],
        seasonal: true,
        range: 50,
        ...tint,
        ...delta,
      },
    });
  return (
    <div className="tint-controls">
      <div className="studio-row">
        <b>{t('角色换色', 'Recolor')}</b>
        <div className="segment">
          <button type="button" aria-pressed={!tint} onClick={() => patch({ tint: undefined })}>
            {t('原色', 'Original')}
          </button>
          <button type="button" aria-pressed={!!tint?.seasonal} onClick={() => change({ seasonal: true })}>
            {t('随四季', 'Seasonal')}
          </button>
          <button
            type="button"
            aria-pressed={!!tint && !tint.seasonal}
            onClick={() => change({ seasonal: false })}
          >
            {t('自选', 'Custom')}
          </button>
        </div>
      </div>
      {tint && (
        <>
          <div className="studio-row">
            <span>{t('替换', 'Replace')}</span>
            <div className="dye-swatches">
              {photo.colors.map((color, i) => (
                <button
                  type="button"
                  key={i}
                  aria-label={t('选取 ', 'Select ') + color}
                  style={{ background: color }}
                  aria-pressed={tint.source === color}
                  onClick={() => change({ source: color })}
                />
              ))}
            </div>
            <span>→</span>
            <label
              className="dye-target"
              style={{ background: tint.seasonal ? seasonalDyes[season] : tint.target }}
            >
              <input
                type="color"
                value={tint.seasonal ? seasonalDyes[season] : tint.target}
                aria-label={t('替换色', 'New color')}
                onChange={(e) => change({ target: e.currentTarget.value, seasonal: false })}
              />
            </label>
          </div>
          <label className="studio-scale">
            <span>{t('取色范围', 'Tolerance')}</span>
            <input
              type="range"
              min="10"
              max="110"
              value={tint.range}
              onChange={(e) => change({ range: e.currentTarget.valueAsNumber })}
            />
            <span>{tint.range}</span>
          </label>
          <small>
            {t(
              '点选图中的主色。所有相近颜色会一起变化，缩小范围可保留更多原色。',
              'Select a swatch to replace similar colors. Lower the tolerance to keep more of the original.',
            )}
          </small>
        </>
      )}
    </div>
  );
}
