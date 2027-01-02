export type Reading = {
  provider: 'codex' | 'claude';
  updatedAt: number;
  windows: {
    minutes?: number;
    kind?: 'session' | 'daily' | 'weekly' | 'billing';
    usedPercent: number;
    resetsAt?: number;
  }[];
};

type QuotaWindow = Reading['windows'][number];

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function percentage(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= 100;
}

function seconds(value: unknown): number | undefined {
  // Reject milliseconds masquerading as seconds and local dates without a time zone.
  if (typeof value === 'number')
    return Number.isSafeInteger(value) && value > 0 && value <= 253402300799 ? value : undefined;
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value)
  )
    return;
  const day = Date.parse(value.slice(0, 10));
  if (!Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== value.slice(0, 10)) return;
  const result = Math.floor(Date.parse(value) / 1000);
  if (result > 0) return result;
}

function parseWindow(row: unknown, monitor: boolean): QuotaWindow | undefined {
  if (!object(row)) return;
  const resetsAt = seconds(row.resetsAt);
  if (row.resetsAt != null && resetsAt === undefined) return;
  let used = row.usedPercent;
  if (monitor && used == null && percentage(row.remainingPercent))
    used = Number((100 - row.remainingPercent).toFixed(8));
  if (!percentage(used)) return;
  const item: QuotaWindow = { usedPercent: used };
  if (resetsAt !== undefined) item.resetsAt = resetsAt;
  if (monitor) {
    const kind = row.kind;
    if (kind !== 'session' && kind !== 'daily' && kind !== 'weekly' && kind !== 'billing') return;
    item.kind = kind;
  } else {
    const minutes = row.minutes;
    if (typeof minutes !== 'number' || !Number.isSafeInteger(minutes) || minutes <= 0) return;
    item.minutes = minutes;
  }
  return item;
}

// Never spread an input object into the result. A Token Monitor export can
// contain identities, project paths and transcripts outside the quota fields.
export function readUsage(raw: string): Reading[] {
  const invalid = new Error('Invalid or empty quota snapshot');
  let data: unknown;
  try {
    data = JSON.parse(raw.replace(/^\uFEFF/, ''));
  } catch {
    throw invalid;
  }
  if (!object(data)) throw invalid;
  const results = new Map<Reading['provider'], Reading>();
  function collect(source: unknown, entry: unknown, monitor: boolean, fallback?: unknown) {
    if ((source !== 'codex' && source !== 'claude') || !object(entry) || !Array.isArray(entry.windows))
      return;
    if (monitor && entry.status !== 'ok') return;
    const updatedAt = seconds(entry.updatedAt ?? fallback);
    if (!updatedAt || (results.get(source)?.updatedAt ?? 0) >= updatedAt) return;
    const windows: QuotaWindow[] = [];
    for (const row of entry.windows) {
      const parsed = parseWindow(row, monitor);
      if (parsed) windows.push(parsed);
    }
    if (windows.length) results.set(source, { provider: source, updatedAt, windows });
  }
  if (data.format === 'dashboard-usage-v1' && object(data.providers)) {
    for (const source of ['codex', 'claude']) collect(source, data.providers[source], false);
  } else {
    const limits = data.limits ?? data;
    if (object(limits) && Array.isArray(limits.providers)) {
      for (const entry of limits.providers)
        if (object(entry)) collect(entry.provider, entry, true, limits.updatedAt);
    }
  }
  if (!results.size) throw invalid;
  return Array.from(results.values());
}
