import type { PromptHistoryItem, PromptSnapshot, PromptStore, TextMetrics } from '../types/prompt';

const STORAGE_KEY = 'promptvault_state_v1';

export const EMPTY_STORE: PromptStore = {
  defaultPrompt: null,
  activePrompt: null,
  history: [],
  tokenHash: null,
};

function isValidSnapshot(value: unknown): value is PromptSnapshot {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  const validNote =
    candidate.usageNote === undefined || typeof candidate.usageNote === 'string';
  return (
    typeof candidate.title === 'string' &&
    typeof candidate.content === 'string' &&
    typeof candidate.savedAt === 'string' &&
    validNote
  );
}

function isValidHistoryItem(value: unknown): value is PromptHistoryItem {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  const validKinds = ['default', 'new', 'edit', 'reset', 'replace-default'];
  const validNote =
    candidate.usageNote === undefined || typeof candidate.usageNote === 'string';
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.content === 'string' &&
    typeof candidate.savedAt === 'string' &&
    typeof candidate.kind === 'string' &&
    validKinds.includes(candidate.kind) &&
    validNote
  );
}

export function loadPromptStore(): PromptStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STORE;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const defaultPrompt = isValidSnapshot(parsed.defaultPrompt) ? parsed.defaultPrompt : null;
    const activePrompt = isValidSnapshot(parsed.activePrompt)
      ? parsed.activePrompt
      : defaultPrompt;
    const history = Array.isArray(parsed.history)
      ? parsed.history.filter(isValidHistoryItem)
      : [];
    const tokenHash =
      typeof parsed.tokenHash === 'string' && parsed.tokenHash.length > 0
        ? parsed.tokenHash
        : null;

    return {
      defaultPrompt,
      activePrompt,
      history,
      tokenHash,
    };
  } catch {
    // Simpan salinan data rusak agar tidak tertimpa saat penyimpanan berikutnya
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) window.localStorage.setItem(`${STORAGE_KEY}_rusak`, raw);
    } catch {
      // penyimpanan tidak dapat diakses
    }
    return EMPTY_STORE;
  }
}

export function savePromptStore(store: PromptStore): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function clearPromptStore(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted frames
  }
}

export function createHistoryEntry(
  snapshot: PromptSnapshot,
  kind: PromptHistoryItem['kind']
): PromptHistoryItem {
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  return {
    id: `hist_${Date.now()}_${randomSuffix}`,
    title: snapshot.title,
    content: snapshot.content,
    usageNote: snapshot.usageNote,
    savedAt: snapshot.savedAt,
    kind,
  };
}

export function computeMetrics(text: string): TextMetrics {
  const characters = text.length;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const lines = text.length === 0 ? 0 : text.split('\n').length;
  return { characters, words, lines };
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDelta(current: number, baseline: number, unit: string): string {
  const diff = current - baseline;
  if (diff === 0) return `0 ${unit}`;
  const sign = diff > 0 ? '+' : '';
  return `${sign}${diff} ${unit}`;
}

export async function hashToken(token: string): Promise<string> {
  const normalized = token.trim();
  if (window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(`promptvault:${normalized}`);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic digest when SubtleCrypto is unavailable
  let h1 = 0xdeadbeef ^ normalized.length;
  let h2 = 0x41c6ce57 ^ normalized.length;
  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export async function verifyToken(token: string, expectedHash: string): Promise<boolean> {
  const computed = await hashToken(token);
  return computed === expectedHash;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(helper);
    return ok;
  } catch {
    return false;
  }
}

export async function downloadBackup(store: PromptStore): Promise<void> {
  // Token sengaja tidak ikut diekspor
  const data = { app: 'MafazaPrompt', version: 1, defaultPrompt: store.defaultPrompt, history: store.history };
  const text = JSON.stringify(data, null, 2);
  const filename = `cadangan-mafazaprompt-${new Date().toISOString().slice(0, 10)}.json`;
  const host = (window as { claude?: { use?: (name: string) => Promise<any> } }).claude;
  if (host?.use) {
    const downloads = await host.use('downloads');
    if (!downloads) throw new Error('Unduhan tidak tersedia.');
    await downloads.save({ filename, data: text });
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 15_000);
}

/** Menggabungkan cadangan: hanya menambah, tidak menimpa data yang sudah ada. */
export function mergeBackup(store: PromptStore, text: string): { store: PromptStore; added: number } {
  const data = JSON.parse(text) as Record<string, unknown> | null;
  if (data?.app !== 'MafazaPrompt' || !Array.isArray(data.history)) {
    throw new Error('Format cadangan tidak dikenali.');
  }
  const known = new Set(store.history.map((item) => item.id));
  const incoming = data.history.filter(isValidHistoryItem).filter((item) => {
    if (known.has(item.id)) return false;
    known.add(item.id);
    return true;
  });
  const imported = isValidSnapshot(data.defaultPrompt) ? data.defaultPrompt : null;
  return {
    added: incoming.length,
    store: {
      ...store,
      defaultPrompt: store.defaultPrompt ?? imported,
      activePrompt: store.activePrompt ?? imported,
      history: [...store.history, ...incoming].sort((a, b) => b.savedAt.localeCompare(a.savedAt)),
    },
  };
}
