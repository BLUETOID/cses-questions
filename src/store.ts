import type { TaskStatus, ThemeMode } from './types';

const THEME_KEY = 'cses_theme';
const STATUS_KEY = 'cses_status_v1';
const NOTE_PREFIX = 'cses_note_';

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / private mode errors cleanly
  }
}

function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export function getTheme(): ThemeMode {
  const saved = safeGetItem(THEME_KEY);
  return saved === 'dark' ? 'dark' : 'light';
}

export function applyTheme(theme: ThemeMode): void {
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.getElementById('theme-color');
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#181818' : '#ffffff');
  }
}

export function setTheme(theme: ThemeMode): void {
  safeSetItem(THEME_KEY, theme);
  applyTheme(theme);
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode = getTheme() === 'dark' ? 'light' : 'dark';
  setTheme(next);
  return next;
}

function readStatusMap(): Record<string, TaskStatus> {
  const raw = safeGetItem(STATUS_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, TaskStatus>;
    }
  } catch {
    // Corrupted JSON fallback
  }
  return {};
}

export function getStatus(taskId: string): TaskStatus {
  const map = readStatusMap();
  const val = map[taskId];
  if (val === 'full' || val === 'zero') return val;
  return 'none';
}

export function setStatus(taskId: string, status: TaskStatus): void {
  const map = readStatusMap();
  if (status === 'none') {
    delete map[taskId];
  } else {
    map[taskId] = status;
  }
  safeSetItem(STATUS_KEY, JSON.stringify(map));
}

export function cycleStatus(taskId: string): TaskStatus {
  const current = getStatus(taskId);
  const next: TaskStatus =
    current === 'none' ? 'full' : current === 'full' ? 'zero' : 'none';
  setStatus(taskId, next);
  return next;
}

export function getNote(taskId: string): string {
  return safeGetItem(`${NOTE_PREFIX}${taskId}`) ?? '';
}

export function setNote(taskId: string, text: string): void {
  if (text.length === 0) {
    safeRemoveItem(`${NOTE_PREFIX}${taskId}`);
  } else {
    safeSetItem(`${NOTE_PREFIX}${taskId}`, text);
  }
}

export function hasNote(taskId: string): boolean {
  const val = safeGetItem(`${NOTE_PREFIX}${taskId}`);
  return Boolean(val && val.trim().length > 0);
}
