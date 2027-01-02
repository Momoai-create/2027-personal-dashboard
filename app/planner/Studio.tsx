import { usePicture, PortraitTint } from './PortraitTint';
import { useState, type CSSProperties } from 'react';
import {
  Check,
  ImagePlus,
  Palette as Paint,
  PencilLine,
  RotateCcw,
  Shirt,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Appearance, Avatar, Palette, Portrait, Preferences } from './schema';
import { t } from './locale';
import { usePlan, SaveRow, stop } from './ui';
import { seasons, type Season } from './dates';
import { Hiker, outfitNames } from './Hiker';
import { PortraitLandscape, PortraitTrail, usePortrait } from './PortraitScene';
import { Storybook } from './Storybook';
import { originalLook, portraitLook, paint, picture, paletteFor, themes } from './palette';
import { Upload } from './Upload';

const labels = {
  apricot: t('杏仁奶茶', 'Almond tea'),
  mint: t('雨后薄荷', 'Fresh mint'),
  rose: t('蜜桃花园', 'Peach garden'),
  iris: t('蓝莓暮色', 'Blueberry'),
};
const colorFields = [t('天空', 'Sky'), t('山峰', 'Peaks'), t('山野', 'Ground'), t('点缀', 'Accent')];
function Dots({ colors }: { colors: string[] }) {
  return (
    <span className="color-dots" aria-hidden="true">
      {colors.map((c, i) => (
        <i key={i} style={{ background: c }} />
      ))}
    </span>
  );
}
function PaintPanel({
  look,
  change,
  photo,
}: {
  look: Appearance;
  change: (a: Appearance) => void;
  photo?: Portrait;
}) {
  const { season } = usePlan();
  const colors = paletteFor(look, season, photo);
  const manual = (i: number, c: string) => {
    const next: Palette = [...colors];
    next[i] = c;
    change({ ...look, mode: 'manual', manual: next });
  };
  const sample = look.mode === 'sample';
  return (
    <div className="studio-pane color-pane">
      <div className="studio-row">
        <b>{t('画风', 'Artwork')}</b>
        <div className="segment">
          <button
            type="button"
            aria-pressed={look.art === 'classic'}
            onClick={() => change({ ...look, art: 'classic' })}
          >
            {t('几何山谷', 'Geometric')}
          </button>
          <button
            type="button"
            aria-pressed={look.art === 'storybook'}
            onClick={() => change({ ...look, art: 'storybook' })}
          >
            {t('手绘绘本', 'Storybook')}
          </button>
        </div>
      </div>
      {photo && (
        <div className="from-photo">
          <button
            type="button"
            aria-pressed={sample}
            onClick={() => change({ ...look, mode: 'sample', variation: 0 })}
          >
            <Dots colors={photo.colors} />
            <span>{t('图片取色', 'From image')}</span>
            {sample && <Check size={15} />}
          </button>
          <button
            type="button"
            onClick={() =>
              change({ ...look, mode: 'sample', variation: sample ? (look.variation + 1) % 3 : 0 })
            }
          >
            <Sparkles size={15} />
            {t(sample ? '再配一组' : '帮我搭配', sample ? 'Remix' : 'Match')}
          </button>
        </div>
      )}
      <div className="studio-row">
        <b>{t('推荐配色', 'Palettes')}</b>
        <button
          type="button"
          className="studio-reset"
          onClick={() => change({ ...look, mode: 'season' })}
          aria-pressed={look.mode === 'season'}
        >
          {look.mode === 'season' ? <Check size={14} /> : <RotateCcw size={14} />}
          {t('四季原色', 'Seasonal colors')}
        </button>
      </div>
      <div className="curated">
        {(Object.keys(themes) as (keyof typeof themes)[]).map((k) => (
          <button
            type="button"
            key={k}
            aria-pressed={look.mode === k}
            onClick={() => change({ ...look, mode: k })}
          >
            <Dots colors={themes[k]} />
            {labels[k]}
          </button>
        ))}
      </div>
      <b>{t('自选颜色', 'Custom colors')}</b>
      <div className="custom-palette">
        {colors.map((c, i) => (
          <label key={i}>
            <span style={{ background: c }}>
              <PencilLine size={13} />
              <input
                aria-label={colorFields[i]}
                type="color"
                value={c}
                onChange={(e) => manual(i, e.currentTarget.value)}
              />
            </span>
            {colorFields[i]}
          </label>
        ))}
      </div>
    </div>
  );
}

function Preview({
  photo,
  avatar,
  look,
  outfit,
}: {
  photo?: Portrait;
  avatar: Avatar;
  look: Appearance;
  outfit: Season;
}) {
  const { season, period } = usePlan();
  const book = look.art === 'storybook';
  const wide = usePortrait() && book;
  const image = usePicture(photo, season);
  return (
    <div
      aria-hidden="true"
      className="studio-preview planner"
      data-season={season}
      data-period={period}
      style={paint(look, season, period, photo)}
    >
      {wide ? (
        <svg
          className="studio-landscape studio-wide"
          viewBox="0 20 3024 1200"
          preserveAspectRatio="xMidYMax slice"
        >
          <Storybook season={season} period={period} phone={false} uid="studio-wide-" />
        </svg>
      ) : (
        <svg className="studio-landscape" viewBox="0 0 390 540" preserveAspectRatio="xMidYMid slice">
          {book ? (
            <Storybook season={season} period={period} phone uid="studio-" />
          ) : (
            <PortraitLandscape season={season} period={period} uid="studio-" />
          )}
          <PortraitTrail value={0.4} />
        </svg>
      )}
      <div className="studio-subject">
        {photo?.active ? (
          <img
            className={photo.round ? 'round-pic' : ''}
            alt=""
            src={image || picture(photo)}
            style={{ '--size': photo.size / 100 } as CSSProperties}
          />
        ) : (
          <Hiker avatar={avatar} season={outfit} />
        )}
      </div>
    </div>
  );
}

export function Wardrobe({ startUpload = false }: { startUpload?: boolean }) {
  const {
    journal: { prefs: v },
    season,
    edit,
    close,
  } = usePlan();
  const [paintTab, tab] = useState(false);
  const [avatar, choose] = useState<Avatar>(v.avatar || 'female');
  const [choices, stage] = useState({ female: v.outfit, male: v.maleOutfit });
  const [photo, setPhoto] = useState(v.portrait);
  const image = usePicture(photo, season);
  const [look, change] = useState(v.appearance || originalLook);
  const [busy, setBusy] = useState(false);
  const [error, failed] = useState(false);
  const [uploadTab, setUploadTab] = useState(startUpload || !!photo?.active);
  const using = !!photo?.active && uploadTab;
  const outfit = choices[avatar];
  const set = (choice: Preferences['outfit']) => stage((prev) => ({ ...prev, [avatar]: choice }));
  const patch = (delta: Partial<Portrait>) => setPhoto((p) => (p ? { ...p, ...delta } : p));
  const remove = () => {
    setPhoto(undefined);
    setUploadTab(false);
    if (look.mode === 'sample') change(originalLook);
  };
  const load = (p: Portrait) => {
    setPhoto(p);
    setUploadTab(true);
    change(portraitLook);
  };
  const showPaint = () => {
    if (!photo) setUploadTab(false);
    tab(true);
  };
  const apply = () => {
    if (busy || (uploadTab && !photo)) return;
    const ok = edit(
      (j) => {
        Object.assign(j.prefs, {
          avatar,
          outfit: choices.female,
          maleOutfit: choices.male,
          appearance: look,
        });
        if (photo) j.prefs.portrait = { ...photo, active: using };
        else delete j.prefs.portrait;
      },
      t('已更新角色和山景', 'Character and scenery updated'),
      true,
    );
    if (ok) close();
    else failed(true);
  };
  const saveLabel =
    using || paintTab || look.mode !== 'season' || look.art !== 'classic' || !!v.portrait
      ? t('应用', 'Apply')
      : t('穿这套', 'Wear this');
  return (
    <form className="studio" onSubmit={stop(apply)}>
      <Preview look={look} photo={photo} avatar={avatar} outfit={outfit === 'auto' ? season : outfit} />
      <div className="studio-controls">
        <div className="studio-tabs">
          <button type="button" aria-pressed={!paintTab} onClick={() => tab(false)}>
            <Shirt size={17} />
            {t('角色换装', 'Character')}
          </button>
          <button type="button" aria-pressed={paintTab} onClick={showPaint}>
            <Paint size={17} />
            {t('画风与配色', 'Art & colors')}
          </button>
        </div>
        {paintTab ? (
          <PaintPanel look={look} change={change} photo={photo} />
        ) : (
          <div className="studio-pane">
            <div className="segment avatar-switch">
              {(['female', 'male'] as const).map((role) => (
                <button
                  type="button"
                  key={role}
                  disabled={busy}
                  aria-pressed={!uploadTab && avatar === role}
                  onClick={() => {
                    choose(role);
                    setUploadTab(false);
                    patch({ active: false });
                  }}
                >
                  {role === 'female' ? t('女生', 'Female') : t('男生', 'Male')}
                </button>
              ))}
              <button
                type="button"
                disabled={busy}
                aria-pressed={uploadTab}
                onClick={() => {
                  setUploadTab(true);
                  patch({ active: true });
                }}
              >
                <ImagePlus size={15} />
                {photo ? t('我的角色', 'My image') : t('上传角色', 'Upload')}
              </button>
            </div>
            {uploadTab ? (
              <div className="studio-upload">
                {photo ? (
                  <>
                    <div className="portrait-tools">
                      <img src={image || picture(photo)} alt={t('角色预览', 'Character preview')} />
                      <Upload onLoad={load} busy={busy} setBusy={setBusy}>
                        {t('更换图片', 'Replace image')}
                      </Upload>
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={t('移除图片', 'Remove image')}
                        onClick={remove}
                        className="text-danger"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                    <label className="studio-scale">
                      <span>{t('大小', 'Size')}</span>
                      <input
                        type="range"
                        min="75"
                        max="135"
                        step="5"
                        value={photo.size}
                        onChange={(e) => patch({ size: e.currentTarget.valueAsNumber })}
                      />
                      <span>{photo.size}%</span>
                    </label>
                    <div className="studio-row">
                      {photo.cutout && (
                        <label className="checkline">
                          <input
                            type="checkbox"
                            checked={photo.transparent}
                            onChange={(e) => patch({ transparent: e.currentTarget.checked })}
                          />
                          {t('去掉底色', 'Cut out')}
                        </label>
                      )}
                      <label className="checkline">
                        <input
                          type="checkbox"
                          checked={photo.round}
                          onChange={(e) => patch({ round: e.currentTarget.checked })}
                        />
                        {t('圆形裁剪', 'Circle crop')}
                      </label>
                    </div>
                    <PortraitTint photo={photo} season={season} patch={patch} />
                    <button type="button" className="palette-link" onClick={showPaint}>
                      <Dots colors={photo.colors} />
                      <span>{t('调整配色与画风', 'Edit colors & art')}</span>
                      <Paint size={16} />
                    </button>
                  </>
                ) : (
                  <div className="upload-box">
                    <ImagePlus size={35} strokeWidth={1.4} />
                    <b>{t('让喜欢的角色陪你登山', 'Bring your own character')}</b>
                    <p className="hint">
                      {t(
                        '透明图或纯色背景效果最好。图片会在本机处理，自动提取配色。',
                        'Transparent or plain backgrounds work best. Color matching runs on your device.',
                      )}
                    </p>
                    <Upload onLoad={load} busy={busy} setBusy={setBusy}>
                      {t('选择图片', 'Choose image')}
                    </Upload>
                    <small>PNG · JPG · WebP　≤ 20 MB</small>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="wardrobe-grid">
                  {seasons.map((s) => (
                    <button
                      type="button"
                      data-season={s}
                      className="outfit"
                      key={s}
                      aria-pressed={s === (outfit === 'auto' ? season : outfit)}
                      onClick={() => set(s)}
                    >
                      <Hiker avatar={avatar} season={s} />
                      <span>{outfitNames[avatar][s]}</span>
                    </button>
                  ))}
                </div>
                <label className="checkline">
                  <input
                    type="checkbox"
                    checked={outfit === 'auto'}
                    onChange={(e) => set(e.target.checked ? 'auto' : season)}
                  />
                  {t('跟随季节自动换装', 'Match outfit to season')}
                </label>
              </>
            )}
          </div>
        )}
        {error && (
          <p className="error" role="alert">
            {t('暂时无法保存，请重试。', 'Could not save. Please try again.')}
          </p>
        )}
        <SaveRow
          text={saveLabel}
          busy={busy}
          disabled={uploadTab && !photo}
          extra={
            <button
              type="button"
              className="studio-reset"
              disabled={busy}
              onClick={() => {
                change(originalLook);
                patch({ active: false });
                setUploadTab(false);
                stage({ female: 'auto', male: 'auto' });
              }}
            >
              <RotateCcw size={14} />
              {t('恢复默认', 'Reset')}
            </button>
          }
        />
      </div>
    </form>
  );
}
