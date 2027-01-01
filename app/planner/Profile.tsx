import { useEffect, useRef, useState } from 'react';
import type { Avatar } from './schema';
import { Hiker } from './Hiker';
import { Field, SaveRow, stop, usePlan } from './ui';

const roles = [
  ['female', '女生'],
  ['male', '男生'],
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
    <div className={preview ? 'avatar-options' : 'segment avatar-switch'} role="group" aria-label="选择角色">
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
    <Field title="昵称">
      <input
        data-first={select ? '' : undefined}
        aria-label="昵称"
        maxLength={24}
        placeholder="怎么称呼你"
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
          edit((j) => {
            j.prefs.name = name.trim();
          }, '昵称已修改')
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
          if (!avatar || !name.trim()) return;
          if (
            !edit((j) => {
              j.prefs.name = name.trim();
              j.prefs.avatar = avatar;
            })
          )
            setError(true);
        })}
      >
        <header>
          <h2 id="avatar-heading" tabIndex={-1} autoFocus>
            选个角色，一起登山
          </h2>
          <p className="sub">以后点山上的人物，就能换角色和衣服。</p>
        </header>
        <AvatarButtons selected={avatar} choose={choose} preview />
        <NameField value={name} change={change} />
        {error && (
          <p className="error" role="alert">
            暂时无法保存，请检查浏览器的存储权限。
          </p>
        )}
        <button type="submit" className="primary" disabled={!avatar || !name.trim()}>
          进入手帐
        </button>
      </form>
    </dialog>
  );
}
