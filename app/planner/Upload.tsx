import { useRef, useState, type ReactNode } from 'react';
import { ImagePlus, LoaderCircle } from 'lucide-react';
import { t } from './locale';
import { preparePortrait } from './portraitImage';
import type { Portrait } from './schema';

export function Upload({
  onLoad,
  setBusy,
  busy,
  children,
}: {
  onLoad: (p: Portrait) => void;
  setBusy: (busy: boolean) => void;
  busy: boolean;
  children?: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, report] = useState('');
  const read = async (file: File) => {
    report('');
    setBusy(true);
    try {
      const { original, cutout, colors } = await preparePortrait(file);
      onLoad({
        image: original,
        cutout: cutout || undefined,
        colors,
        active: true,
        transparent: !!cutout,
        round: false,
        size: 100,
      });
    } catch (e) {
      report(
        e instanceof Error
          ? e.message
          : t('图片读取失败，请换一张。', 'Could not open the image. Try another.'),
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="portrait-upload">
      <input
        hidden
        ref={input}
        type="file"
        aria-label={t('选择角色图片', 'Choose a character image')}
        accept="image/png,image/jpeg,image/webp"
        disabled={busy}
        onChange={(e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (file) void read(file);
        }}
      />
      <button className="light" type="button" onClick={() => input.current?.click()} disabled={busy}>
        {busy ? <LoaderCircle size={17} className="spin" /> : <ImagePlus size={17} />}
        {busy ? t('正在取色…', 'Matching colors…') : children || t('上传角色', 'Upload character')}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
