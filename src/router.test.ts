import { describe, expect, it } from 'vitest';
import { buildIntroHash, buildListHash, buildTaskHash, parseHash } from './router';

describe('router', () => {
  it('parses root and list hashes', () => {
    expect(parseHash('')).toEqual({ view: 'list' });
    expect(parseHash('#')).toEqual({ view: 'list' });
    expect(parseHash('#/')).toEqual({ view: 'list' });
    expect(parseHash('#/list')).toEqual({ view: 'list' });
    expect(parseHash('#/problemset/list')).toEqual({ view: 'list' });
  });

  it('parses task routes cleanly', () => {
    expect(parseHash('#/task/1068')).toEqual({ view: 'task', taskId: '1068' });
    expect(parseHash('#/task/1071/')).toEqual({ view: 'task', taskId: '1071' });
    expect(parseHash('#/problemset/task/1624')).toEqual({ view: 'task', taskId: '1624' });
  });

  it('parses intro route and falls back to list for unknown routes', () => {
    expect(parseHash('#/intro')).toEqual({ view: 'intro' });
    expect(parseHash('#/text/2433')).toEqual({ view: 'intro' });
    expect(parseHash('#/task/not-a-number')).toEqual({ view: 'list' });
    expect(parseHash('#/something-else')).toEqual({ view: 'list' });
  });

  it('builds consistent hash strings', () => {
    expect(buildListHash()).toBe('#/');
    expect(buildIntroHash()).toBe('#/intro');
    expect(buildTaskHash('1068')).toBe('#/task/1068');
  });
});
