import {
  ICON_DOC,
  ICON_INFO,
  ICON_LINK,
  ICON_STATUS_FULL,
  ICON_STATUS_NONE,
  ICON_STATUS_ZERO,
} from '../icons';
import { buildIntroHash, buildListHash, buildTaskHash } from '../router';
import { cycleStatus, getStatus, hasNote } from '../store';
import type { CsesDataset, TaskStatus } from '../types';

export function statusIcon(status: TaskStatus): string {
  if (status === 'full') return ICON_STATUS_FULL;
  if (status === 'zero') return ICON_STATUS_ZERO;
  return ICON_STATUS_NONE;
}

export function statusLabel(status: TaskStatus): string {
  if (status === 'full') return 'Solved (click to change)';
  if (status === 'zero') return 'Attempted (click to change)';
  return 'Unsolved (click to mark solved)';
}

export function applyStatusBadge(el: HTMLElement, status: TaskStatus): void {
  el.classList.remove('full', 'zero');
  if (status === 'full') el.classList.add('full');
  if (status === 'zero') el.classList.add('zero');
  el.innerHTML = statusIcon(status);
  el.title = statusLabel(status);
  el.setAttribute('aria-label', statusLabel(status));
}

export function renderListView(dataset: CsesDataset): HTMLElement {
  document.title = 'CSES - CSES Problem Set - Tasks';
  document.body.className = 'with-sidebar norm-width';

  const skeleton = document.createElement('div');
  skeleton.className = 'skeleton';

  // Navigation / Title block
  const navigation = document.createElement('div');
  navigation.className = 'navigation';

  const titleBlock = document.createElement('div');
  titleBlock.className = 'title-block';

  const h1 = document.createElement('h1');
  h1.textContent = 'CSES Problem Set';

  const navList = document.createElement('ul');
  navList.className = 'nav';

  const liTasks = document.createElement('li');
  const aTasks = document.createElement('a');
  aTasks.href = buildListHash();
  aTasks.className = 'current';
  aTasks.textContent = 'Tasks';
  liTasks.appendChild(aTasks);

  const liStats = document.createElement('li');
  const aStats = document.createElement('a');
  aStats.href = 'https://cses.fi/problemset/stats/';
  aStats.target = '_blank';
  aStats.rel = 'noopener noreferrer';
  aStats.textContent = 'Statistics';
  liStats.appendChild(aStats);

  navList.appendChild(liTasks);
  navList.appendChild(liStats);
  titleBlock.appendChild(h1);
  titleBlock.appendChild(navList);
  navigation.appendChild(titleBlock);
  skeleton.appendChild(navigation);

  // Content wrapper (Main list + Category jump sidebar)
  const wrapper = document.createElement('div');
  wrapper.className = 'content-wrapper';

  const content = document.createElement('div');
  content.className = 'content';

  // General section (matches cses.fi/problemset/)
  const genH2 = document.createElement('h2');
  genH2.textContent = 'General';
  content.appendChild(genH2);

  const genUl = document.createElement('ul');
  genUl.className = 'task-list';

  const introLi = document.createElement('li');
  introLi.className = 'text';
  introLi.innerHTML = `<span class="row-icon">${ICON_INFO}</span>`;
  const introLink = document.createElement('a');
  introLink.href = buildIntroHash();
  introLink.textContent = 'Introduction';
  introLi.appendChild(introLink);
  genUl.appendChild(introLi);

  const origLi = document.createElement('li');
  origLi.className = 'link';
  origLi.innerHTML = `<span class="row-icon">${ICON_LINK}</span>`;
  const origLink = document.createElement('a');
  origLink.href = 'https://cses.fi/problemset/';
  origLink.target = '_blank';
  origLink.rel = 'noopener noreferrer';
  origLink.textContent = 'CSES Online (cses.fi)';
  origLi.appendChild(origLink);
  genUl.appendChild(origLi);

  content.appendChild(genUl);

  // Category sidebar for fast jumping (especially helpful on mobile menu)
  const sidebar = document.createElement('div');
  sidebar.className = 'nav sidebar';

  const sideH4 = document.createElement('h4');
  sideH4.textContent = 'Categories';
  sidebar.appendChild(sideH4);

  for (const cat of dataset.categories) {
    const h2 = document.createElement('h2');
    h2.id = `cat-${cat.id}`;
    h2.textContent = cat.name;
    content.appendChild(h2);

    const sideLink = document.createElement('a');
    sideLink.href = `#cat-${cat.id}`;
    sideLink.addEventListener('click', (e) => {
      e.preventDefault();
      document.body.classList.remove('menu-open');
      h2.scrollIntoView({ behavior: 'auto', block: 'start' });
    });
    const sideTitle = document.createElement('span');
    sideTitle.className = 'sidebar-task-title';
    sideTitle.textContent = cat.name;
    const sideCount = document.createElement('span');
    sideCount.className = 'detail';
    sideCount.textContent = String(cat.taskIds.length);
    sideLink.appendChild(sideTitle);
    sideLink.appendChild(sideCount);
    sidebar.appendChild(sideLink);

    const ul = document.createElement('ul');
    ul.className = 'task-list';

    for (const taskId of cat.taskIds) {
      const task = dataset.tasks[taskId];
      if (!task) continue;

      const li = document.createElement('li');
      li.className = 'task';

      const iconSpan = document.createElement('span');
      iconSpan.className = 'row-icon';
      iconSpan.innerHTML = ICON_DOC;

      const a = document.createElement('a');
      a.href = buildTaskHash(task.id);
      a.textContent = task.title;

      if (hasNote(task.id)) {
        const noteTag = document.createElement('span');
        noteTag.className = 'note-marker';
        noteTag.textContent = '[note]';
        a.appendChild(noteTag);
      }

      const detail = document.createElement('span');
      detail.className = 'detail';
      detail.textContent = task.detail;

      const scoreBtn = document.createElement('button');
      scoreBtn.type = 'button';
      scoreBtn.className = 'task-score icon';
      applyStatusBadge(scoreBtn, getStatus(task.id));
      scoreBtn.addEventListener('click', () => {
        const next = cycleStatus(task.id);
        applyStatusBadge(scoreBtn, next);
      });

      li.appendChild(iconSpan);
      li.appendChild(a);
      li.appendChild(detail);
      li.appendChild(scoreBtn);
      ul.appendChild(li);
    }

    content.appendChild(ul);
  }

  wrapper.appendChild(content);
  wrapper.appendChild(sidebar);
  skeleton.appendChild(wrapper);

  return skeleton;
}
