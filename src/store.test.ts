import { beforeEach, describe, expect, it } from 'vitest';
import {
  cycleStatus,
  getNote,
  getStatus,
  getTheme,
  hasNote,
  setNote,
  setStatus,
  setTheme,
  toggleTheme,
} from './store';

function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(key: string) {
      return data.has(key) ? data.get(key)! : null;
    },
    key(index: number) {
      return Array.from(data.keys())[index] ?? null;
    },
    removeItem(key: string) {
      data.delete(key);
    },
    setItem(key: string, value: string) {
      data.set(key, String(value));
    },
  };
}

describe('store', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'localStorage', {
      value: createMemoryStorage(),
      configurable: true,
      writable: true,
    });
    document.documentElement.removeAttribute('data-theme');
  });

  it('persists and toggles theme mode', () => {
    expect(getTheme()).toBe('light');
    expect(toggleTheme()).toBe('dark');
    expect(getTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    setTheme('light');
    expect(getTheme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('cycles and persists task status', () => {
    expect(getStatus('1068')).toBe('none');
    expect(cycleStatus('1068')).toBe('full');
    expect(getStatus('1068')).toBe('full');
    expect(cycleStatus('1068')).toBe('zero');
    expect(getStatus('1068')).toBe('zero');
    expect(cycleStatus('1068')).toBe('none');
    expect(getStatus('1068')).toBe('none');

    setStatus('1071', 'full');
    expect(getStatus('1071')).toBe('full');
  });

  it('saves, reads, detects, and clears per-task notes', () => {
    expect(getNote('1068')).toBe('');
    expect(hasNote('1068')).toBe(false);

    setNote('1068', 'Simulate n -> n/2 or 3n+1 using 64-bit integer');
    expect(getNote('1068')).toBe('Simulate n -> n/2 or 3n+1 using 64-bit integer');
    expect(hasNote('1068')).toBe(true);

    setNote('1068', '   ');
    expect(hasNote('1068')).toBe(false);

    setNote('1068', '');
    expect(getNote('1068')).toBe('');
    expect(hasNote('1068')).toBe(false);
  });
});
