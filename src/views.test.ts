import { beforeEach, describe, expect, it } from 'vitest';
import rawDataset from '../public/data/problems.json';
import type { CsesDataset } from './types';
import { renderHeader } from './views/header';
import { renderIntroView } from './views/introView';
import { renderListView } from './views/listView';
import { renderTaskView } from './views/taskView';

const dataset = rawDataset as unknown as CsesDataset;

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

describe('CSES views integration (real 400-task dataset)', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'localStorage', {
      value: createMemoryStorage(),
      configurable: true,
      writable: true,
    });
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-theme');
  });

  it('renders all 18 categories and 400 tasks in list view and cycles status badges', () => {
    const el = renderListView(dataset);
    document.body.appendChild(el);

    expect(dataset.categories.length).toBe(18);
    expect(Object.keys(dataset.tasks).length).toBe(400);

    const taskRows = el.querySelectorAll('li.task');
    expect(taskRows.length).toBe(400);

    const introCount = el.querySelector('[data-category-count="introductory-problems"]') as HTMLElement;
    const totalCount = el.querySelector('[data-role="total-solved"]') as HTMLElement;
    expect(introCount.textContent).toBe('0 / 24');
    expect(totalCount.textContent).toBe('0 / 400');

    const firstScoreBtn = taskRows[0].querySelector('button.task-score') as HTMLButtonElement;
    expect(firstScoreBtn).toBeTruthy();
    expect(firstScoreBtn.classList.contains('full')).toBe(false);

    firstScoreBtn.click();
    expect(firstScoreBtn.classList.contains('full')).toBe(true);
    expect(introCount.textContent).toBe('1 / 24');
    expect(totalCount.textContent).toBe('1 / 400');

    firstScoreBtn.click();
    expect(firstScoreBtn.classList.contains('zero')).toBe(true);
    expect(introCount.textContent).toBe('0 / 24');
    expect(totalCount.textContent).toBe('0 / 400');

    firstScoreBtn.click();
    expect(firstScoreBtn.classList.contains('full')).toBe(false);
    expect(firstScoreBtn.classList.contains('zero')).toBe(false);
  });

  it('renders Number Spiral (#1071) with KaTeX math, local PNG diagram, and persistent notes', () => {
    const el = renderTaskView(dataset, '1071');
    document.body.appendChild(el);

    expect(el.querySelector('h1')?.textContent).toBe('Number Spiral');
    expect(el.querySelector('.task-constraints')?.textContent).toContain('1.00 s');
    expect(el.querySelector('.task-constraints')?.textContent).toContain('512 MB');

    // KaTeX math elements rendered
    const katexEls = el.querySelectorAll('.katex');
    expect(katexEls.length).toBeGreaterThan(0);

    // Local PNG diagram with dark-mode invertible class
    const img = el.querySelector('.md img') as HTMLImageElement;
    expect(img).toBeTruthy();
    expect(img.classList.contains('invertible')).toBe(true);
    const src = img.getAttribute('src') ?? '';
    expect(src).toMatch(/^files\/[a-f0-9]+\.png$/);

    // Notes scratchpad persists across view re-renders
    const textarea = el.querySelector('textarea.notes-textarea') as HTMLTextAreaElement;
    textarea.value = 'Layer = max(x, y), parity flips direction.';
    textarea.dispatchEvent(new Event('blur'));

    const rerendered = renderTaskView(dataset, '1071');
    const textareaAfter = rerendered.querySelector('textarea.notes-textarea') as HTMLTextAreaElement;
    expect(textareaAfter.value).toBe('Layer = max(x, y), parity flips direction.');
  });

  it('renders header dark-mode toggle and intro view cleanly', () => {
    const header = renderHeader(true);
    document.body.appendChild(header);

    const darkBtn = header.querySelector('button[aria-label="Toggle dark mode"]') as HTMLButtonElement;
    expect(darkBtn).toBeTruthy();
    darkBtn.click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    const intro = renderIntroView(dataset);
    expect(intro.querySelector('h1')?.textContent).toBe('Introduction');
    expect(intro.querySelector('.md')?.textContent).toContain('CSES Problem Set');
  });
});
