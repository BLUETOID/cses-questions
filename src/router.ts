import type { Route } from './types';

export function parseHash(hash: string): Route {
  const cleaned = hash.replace(/^#/, '').replace(/^\/+/, '').replace(/\/+$/, '');
  if (!cleaned || cleaned === 'list' || cleaned === 'problemset' || cleaned === 'problemset/list') {
    return { view: 'list' };
  }
  if (cleaned === 'intro' || cleaned === 'text/2433') {
    return { view: 'intro' };
  }
  const taskMatch = cleaned.match(/^(?:problemset\/)?task\/(\d+)$/);
  if (taskMatch) {
    return { view: 'task', taskId: taskMatch[1] };
  }
  return { view: 'list' };
}

export function buildTaskHash(taskId: string): string {
  return `#/task/${taskId}`;
}

export function buildListHash(): string {
  return '#/';
}

export function buildIntroHash(): string {
  return '#/intro';
}
