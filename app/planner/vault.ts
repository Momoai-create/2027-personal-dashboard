import { t } from './locale';
import { journalSchema, uniquePhotos, type Journal, type Edit } from './schema';
import { id, today } from './dates';
import { initialJournal, storageKey } from './seed';

type Copy = { data: Journal; written: number; token: string };
type Status = 'loading' | 'local' | 'failed' | 'blocked';
export type VaultState = { data: Journal; status: Status; detail: string; written: number; ready: boolean };
const asError = (e: unknown) => (e instanceof Error ? e.message : t('未能保存', 'Could not save changes.'));

const asData = (file: Blob) =>
  new Promise<string>((yes, no) => {
    const r = new FileReader();
    r.onload = () => yes(String(r.result));
    r.onerror = () => no(new Error(t('图片读取失败', 'Could not read the image.')));
    r.readAsDataURL(file);
  });
let dbPromise: Promise<IDBDatabase> | null = null;
async function disk<T>(action: 'get' | 'put' | 'delete', k: string, val?: T) {
  if (!dbPromise)
    dbPromise = new Promise((resolve, reject) => {
      const opening = indexedDB.open('four-seasons-planner-files-v1', 1);
      opening.onupgradeneeded = () => opening.result.createObjectStore('journal');
      opening.onsuccess = () => resolve(opening.result);
      opening.onerror = () =>
        reject(new Error(t('浏览器无法使用本地存储', 'Browser storage is unavailable.')));
    });
  const db = await dbPromise;
  return new Promise<T | undefined>((resolve, reject) => {
    const tx = db.transaction('journal', action === 'get' ? 'readonly' : 'readwrite'),
      store = tx.objectStore('journal');
    const op = action === 'get' ? store.get(k) : action === 'put' ? store.put(val, k) : store.delete(k);
    tx.oncomplete = () => resolve(op.result as T);
    tx.onabort = tx.onerror = () =>
      reject(
        new Error(
          t('本地空间不足，请先导出手帐备份', 'Storage is full. Export a backup before continuing.'),
        ),
      );
  });
}
async function unpackPhoto(url: string) {
  if (typeof url !== 'string' || url.length > 2900000 || !url.startsWith('data:image/jpeg;base64,'))
    throw new Error(t('备份中的照片格式不对', 'The backup contains an unsupported photo.'));
  const bytes = Uint8Array.from(atob(url.slice(23)), (s) => s.charCodeAt(0));
  if (bytes[0] !== 255 || bytes[1] !== 216 || bytes[2] !== 255)
    throw new Error(t('有一张照片无法打开', 'Could not open one of the photos.'));
  const file = new Blob([bytes], { type: 'image/jpeg' });
  const image = await createImageBitmap(file);
  image.close();
  return file;
}
export async function optimizePhoto(file: File) {
  if (file.size > 30000000) throw new Error(t('请选择小于 30 兆的照片', 'Choose a photo under 30 MB.'));
  let img: ImageBitmap;
  try {
    img = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error(
      t('照片无法读取，请换一张常用格式的图片', 'Cannot open this photo. Try a JPEG or PNG.'),
    );
  }
  const s = Math.min(1, 1500 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * s));
  c.height = Math.max(1, Math.round(img.height * s));
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  const encode = (quality: number) =>
    new Promise<Blob>((ok, fail) =>
      c.toBlob(
        (b) => (b ? ok(b) : fail(new Error(t('照片处理失败', 'Could not process the photo.')))),
        'image/jpeg',
        quality,
      ),
    );
  let blob = await encode(0.88);
  if (blob.size > 2000000) blob = await encode(0.72);
  if (blob.size > 2000000) throw new Error(t('请选择尺寸小一点的照片', 'Choose a smaller photo.'));
  return blob;
}
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 45000);
}
const maxBackupBytes = 190_000_000;
export async function parseBackup(file: File) {
  if (file.size > maxBackupBytes)
    throw new Error(
      t('备份太大，无法在当前浏览器展开', 'This backup is too large to open in your browser.'),
    );
  let raw;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    throw new Error(
      t('无法读取，请使用从四季手帐导出的备份文件', 'Choose a JSON backup exported from the dashboard.'),
    );
  }
  const result = journalSchema.safeParse(raw?.data);
  if (!result.success || raw?.app !== 'four-seasons')
    throw new Error(
      t('备份格式不正确，原来的手帐没有改动', 'Invalid backup. Your existing records are unchanged.'),
    );
  const data = result.data,
    photos = new Map<string, Blob>();
  const portrait = data.prefs.portrait;
  for (const url of [portrait?.image, portrait?.cutout]) {
    if (!url) continue;
    try {
      const bytes = Uint8Array.from(atob(url.split(',')[1]), (s) => s.charCodeAt(0));
      const header = new DataView(bytes.buffer);
      if (header.getUint32(16) > 512 || header.getUint32(20) > 512) throw Error();
      const decoded = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
      decoded.close();
    } catch {
      throw new Error(
        t(
          '备份中的角色图片无法打开，已保留当前记录。',
          'Invalid character image. Your current records are unchanged.',
        ),
      );
    }
  }
  for (const photo of uniquePhotos(data)) {
    const next = id();
    photos.set(next, await unpackPhoto(raw.photos?.[photo]));
    data.visions.forEach((v) => {
      if (v.photo === photo) v.photo = next;
    });
  }
  return { data, photos };
}

const empty: VaultState = {
  data: initialJournal(),
  status: 'loading',
  detail: '',
  written: 0,
  ready: false,
};
export class Vault {
  private key = storageKey;
  private copy: Copy = { data: initialJournal(), written: 0, token: '' };
  private state = empty;
  private initialized = false;
  private stopped = false;
  private notify = new Set<() => void>();
  private localWrites = Promise.resolve();
  subscribe = (listener: () => void) => {
    this.notify.add(listener);
    return () => {
      this.notify.delete(listener);
    };
  };
  snapshot = () => this.state;
  initial = () => empty;
  private update(status: Status, detail = '', ready = this.state.ready) {
    this.state = { status, detail, ready, data: this.copy.data, written: this.copy.written };
    this.notify.forEach((f) => f());
  }
  private async fromDisk() {
    let a: Copy | undefined, b: Copy | undefined;
    try {
      a = JSON.parse(localStorage.getItem(this.key) || 'null') || undefined;
    } catch {}
    try {
      b = await disk<Copy>('get', this.key);
    } catch {}
    const copy = a && b ? (a.written >= b.written ? a : b) : a || b;
    if (copy) {
      const parsed = journalSchema.safeParse(copy.data);
      if (!parsed.success)
        throw new Error(
          t('本机记录无法读取，已停止自动写入', 'Could not read local data. Autosave has paused.'),
        );
      return { ...copy, data: parsed.data };
    }
  }
  private persist() {
    const value = this.copy;
    const previousPhotos = uniquePhotos(this.state.data);
    const photos = new Set(uniquePhotos(value.data));
    for (const key of previousPhotos) if (!photos.has(key)) this.releaseAfterUndo(key);
    let cached = false;
    try {
      localStorage.setItem(this.key, JSON.stringify(value));
      cached = true;
    } catch {
      /* IndexedDB is still available in many storage-restricted contexts. */
    }
    this.localWrites = this.localWrites.then(async () => {
      try {
        await disk('put', this.key, value);
      } catch {
        if (!cached && value === this.copy)
          this.update(
            'failed',
            t('浏览器无法写入本地数据，请导出备份。', 'This browser cannot save changes. Export a backup.'),
          );
      }
    });
  }
  // Preserve a local image through the undo window. Re-check the shared copy before releasing it.
  private releaseAfterUndo(key: string) {
    setTimeout(async () => {
      if (this.stopped || uniquePhotos(this.copy.data).includes(key)) return;
      try {
        const latest = await this.fromDisk();
        if (latest && !uniquePhotos(latest.data).includes(key)) await disk('delete', this.key + key);
      } catch {
        /* Keep the image if the latest journal cannot be read. */
      }
    }, 60000);
  }
  private otherTab = (e: StorageEvent) => {
    if (e.key !== this.key || !e.newValue) return;
    try {
      const newer: Copy = JSON.parse(e.newValue);
      if (newer.token === this.copy.token || newer.written < this.copy.written) return;
      const valid = journalSchema.safeParse(newer.data);
      if (!valid.success) return;

      this.copy = { ...newer, data: valid.data };
      this.update('local', '', true);
    } catch {
      /* Ignore an invalid write from another tab. */
    }
  };
  start() {
    this.stopped = false;
    window.addEventListener('storage', this.otherTab);
    if (!this.initialized) void this.read();
    return () => {
      this.stopped = true;
      window.removeEventListener('storage', this.otherTab);
    };
  }
  private async read() {
    let cached;
    try {
      cached = await this.fromDisk();
    } catch (e) {
      this.update('blocked', asError(e));
      return;
    }
    if (this.initialized || this.stopped) return;
    this.initialized = true;

    if (cached && cached.written >= this.copy.written) this.copy = cached;
    this.update('local', '', true);
  }
  edit = (fn: Edit) => {
    if (!this.state.ready)
      throw new Error(t('正在打开手帐，请稍后再试', 'The dashboard is loading. Try again in a moment.'));
    const draft = structuredClone(this.copy.data);
    fn(draft);
    const checked = journalSchema.safeParse(draft);
    if (!checked.success)
      throw new Error(
        t('有一项内容超出范围，请检查后再保存', 'Check your entries for an invalid value before saving.'),
      );

    this.copy = { data: checked.data, token: id(), written: Math.max(Date.now(), this.copy.written + 1) };
    this.persist();
    this.update('local');
  };
  async photo(key: string) {
    const cached = await disk<Blob>('get', this.key + key);
    if (!cached) throw new Error(t('找不到照片', 'Photo not found.'));
    return cached;
  }
  async addPhoto(blob: Blob, key = id() as string) {
    await disk('put', this.key + key, blob);
    return key;
  }

  async backup() {
    const copy = this.copy;
    const photos: Record<string, string> = {};
    for (const key of uniquePhotos(copy.data)) photos[key] = await asData(await this.photo(key));
    const file = { app: 'four-seasons', exported: new Date().toISOString(), data: copy.data, photos };
    const output = new Blob([JSON.stringify(file)], { type: 'application/json' });
    if (output.size > maxBackupBytes) {
      throw new Error(
        t(
          '备份超过 190 MB。请先另存愿景照片，再减少照片数量后导出。',
          'Your backup exceeds 190 MB. Save copies of your vision board photos, then remove some photos and try again.',
        ),
      );
    }
    download(output, t('四季手帐-', 'dashboard-') + today() + '.json');
  }
  async restore(parsed: Awaited<ReturnType<typeof parseBackup>>) {
    for (const [key, blob] of parsed.photos) await this.addPhoto(blob, key);
    this.edit((d) => Object.assign(d, parsed.data));
  }
}
