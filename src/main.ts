import 'katex/dist/katex.min.css';
import './styles/cses.css';

import { registerSW } from 'virtual:pwa-register';
import { parseHash } from './router';
import { applyTheme, getTheme } from './store';
import type { CsesDataset } from './types';
import { renderHeader } from './views/header';
import { renderIntroView } from './views/introView';
import { renderListView } from './views/listView';
import { renderTaskView } from './views/taskView';

let dataset: CsesDataset | null = null;
let savedListScrollY = 0;
let lastView: 'list' | 'task' | 'intro' | null = null;

function renderCurrentRoute(): void {
  const root = document.getElementById('app');
  if (!root || !dataset) return;

  if (lastView === 'list') {
    savedListScrollY = window.scrollY;
  }

  document.body.classList.remove('menu-open');
  const route = parseHash(window.location.hash);

  root.innerHTML = '';
  const hasSidebar = route.view === 'list' || route.view === 'task';
  root.appendChild(renderHeader(hasSidebar));

  if (route.view === 'list') {
    root.appendChild(renderListView(dataset));
    window.scrollTo(0, savedListScrollY);
  } else if (route.view === 'task') {
    root.appendChild(renderTaskView(dataset, route.taskId));
    window.scrollTo(0, 0);
  } else {
    root.appendChild(renderIntroView(dataset));
    window.scrollTo(0, 0);
  }

  lastView = route.view;
}

async function init(): Promise<void> {
  applyTheme(getTheme());

  const root = document.getElementById('app');
  if (root) {
    root.appendChild(renderHeader(false));
    const loading = document.createElement('div');
    loading.className = 'skeleton';
    loading.innerHTML = '<div class="loading-state">Loading CSES Problem Set...</div>';
    root.appendChild(loading);
  }

  try {
    const resp = await fetch('./data/problems.json');
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    dataset = (await resp.json()) as CsesDataset;
    window.addEventListener('hashchange', renderCurrentRoute);
    renderCurrentRoute();
  } catch (err) {
    if (root) {
      root.innerHTML = '';
      root.appendChild(renderHeader(false));
      const box = document.createElement('div');
      box.className = 'skeleton';
      box.innerHTML = `<div class="error-state">Failed to load problem set data (${String(err)}). Run <code>npm run sync</code> to populate <code>public/data/problems.json</code>.</div>`;
      root.appendChild(box);
    }
  }

  registerSW({ immediate: true });
}

void init();
