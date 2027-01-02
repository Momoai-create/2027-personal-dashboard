import { t, switchLanguage } from './locale';
import { useEffect, useRef, useState } from 'react';
import type { Avatar, Portrait } from './schema';
import { Upload } from './Upload';
import { portraitLook, picture } from './palette';
import { Hiker } from './Hiker';
import { Field, SaveRow, stop, usePlan } from './ui';

const roles = [
  ['female', t('女生', 'Female')],
  ['male', t('男生', 'Male')],
] as const;

export function AvatarButtons({
  selected,
  choose,
  preview = false,
}: {
  selected: Avatar | null;
  choose: (value: Avatar) => void;
  preview?: boolean;
}) {
  const { season } = usePlan();
  return (
    <div
      className={preview ? 'avatar-options' : 'segment avatar-switch'}
      role="group"
      aria-label={t('选择角色', 'Select a hiker')}
    >
      {roles.map(([value, label]) => (
        <button type="button" key={value} aria-pressed={selected === value} onClick={() => choose(value)}>
          {preview && (
            <span className="avatar-view">
              <svg
                className="avatar-backdrop"
                aria-hidden="true"
                viewBox="0 0 186 166"
                preserveAspectRatio="none"
              >
                <path d="M0 142V58L43 99 106 13 186 105V142Z" fill="var(--ridge-light)" />
                <path d="M106 13 186 105V142H117Z" fill="var(--ridge-dark)" />
                <path d="M75 55 106 13 139 51 121 45 112 56 99 41 92 53 88 47Z" fill="var(--snow)" />
                <path d="M0 93 29 72 90 133 159 70 186 98V166H0Z" fill="var(--peak-dark)" />
                <path d="M0 127Q61 118 118 132T186 131V166H0Z" fill="var(--far-ground)" />
                <path d="M0 147Q49 155 186 138V166H0Z" fill="var(--field-a)" />
              </svg>
              <Hiker avatar={value} season={season} />
            </span>
          )}
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

function NameField({
  value,
  change,
  select,
}: {
  value: string;
  change: (value: string) => void;
  select?: boolean;
}) {
  return (
    <Field title={t('昵称', 'Nickname')}>
      <input
        data-first={select ? '' : undefined}
        aria-label={t('昵称', 'Nickname')}
        maxLength={24}
        placeholder={t('怎么称呼你', 'What should we call you?')}
        value={value}
        required
        onChange={(e) => change(e.target.value)}
        onFocus={(e) => {
          if (value === 'name') e.target.select();
        }}
      />
    </Field>
  );
}

export function Nickname() {
  const { journal, edit, close } = usePlan();
  const [name, change] = useState(journal.prefs.name);
  return (
    <form
      className="stack form"
      onSubmit={stop(() => {
        if (
          name.trim() &&
          edit(
            (j) => {
              j.prefs.name = name.trim();
            },
            t('昵称已修改', 'Nickname updated'),
          )
        )
          close();
      })}
    >
      <NameField value={name} change={change} select />
      <SaveRow disabled={!name.trim()} />
    </form>
  );
}

export function Welcome() {
  const { journal, edit } = usePlan();
  const [name, change] = useState(journal.prefs.name);
  const [avatar, choose] = useState<Avatar | null>(null);
  const [error, setError] = useState(false);
  const [photo, upload] = useState<Portrait>();
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const saved = document.documentElement.style.overflow;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.documentElement.style.overflow = saved;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="avatar-welcome"
      onCancel={(e) => e.preventDefault()}
      aria-labelledby="avatar-heading"
    >
      <form
        className="sheet form"
        onSubmit={stop(() => {
          if ((!avatar && !photo) || busy || !name.trim()) return;
          if (
            !edit((j) => {
              j.prefs.name = name.trim();
              j.prefs.avatar = avatar || 'female';
              if (photo && !avatar) {
                j.prefs.portrait = photo;
                j.prefs.appearance = portraitLook;
              }
            })
          )
            setError(true);
        })}
      >
        <header>
          <div className="row between wrap">
            <h2 id="avatar-heading" tabIndex={-1} autoFocus>
              {t('选个角色，一起登山', 'Choose your hiker')}
            </h2>
            <button
              type="button"
              className="chip language-switch"
              lang={t('en', 'zh-CN')}
              onClick={switchLanguage}
            >
              {t('English', '简体中文')}
            </button>
          </div>
          <p className="sub">
            {t(
              '点山上的人物，随时换装、上传角色或调整配色。',
              'Tap your hiker to upload a character or change outfits and colors.',
            )}
          </p>
        </header>
        <AvatarButtons selected={avatar} choose={choose} preview />
        <div className="welcome-upload">
          {photo && (
            <button
              type="button"
              className="light uploaded-choice"
              onClick={() => choose(null)}
              aria-pressed={!avatar}
            >
              <img src={picture(photo)} alt="" />
              {t('我的角色', 'My character')}
            </button>
          )}
          <Upload
            busy={busy}
            setBusy={setBusy}
            onLoad={(p) => {
              upload(p);
              choose(null);
            }}
          >
            {photo ? t('更换图片', 'Replace image') : t('上传角色', 'Upload character')}
          </Upload>
        </div>
        <NameField value={name} change={change} />
        {error && (
          <p className="error" role="alert">
            {t(
              '暂时无法保存，请检查浏览器的存储权限。',
              'Couldn’t save. Check your browser’s storage permissions.',
            )}
          </p>
        )}
        <button type="submit" className="primary" disabled={busy || (!avatar && !photo) || !name.trim()}>
          {t('进入手帐', 'Open dashboard')}
        </button>
      </form>
    </dialog>
  );
}
