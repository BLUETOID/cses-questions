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

export function countSolved(taskIds: string[]): number {
  let solved = 0;
  for (const id of taskIds) {
    if (getStatus(id) === 'full') solved++;
  }
  return solved;
}

export function renderListView(dataset: CsesDataset): HTMLElement {
  document.title = 'CSES - CSES Problem Set - Tasks';
  document.body.className = 'with-sidebar norm-width';

  const allTaskIds = dataset.categories.flatMap((c) => c.taskIds);

  const skeleton = document.createElement('div');
  skeleton.className = 'skeleton';

  // Navigation / Title block
  const navigation = document.createElement('div');
  navigation.className = 'navigation';

  const titleBlock = document.createElement('div');
  titleBlock.className = 'title-block';

  const h1 = document.createElement('h1');
  h1.className = 'title-heading';
  const h1Text = document.createElement('span');
  h1Text.textContent = 'CSES Problem Set';
  const totalCountSpan = document.createElement('span');
  totalCountSpan.className = 'section-count';
  totalCountSpan.dataset.role = 'total-solved';
  h1.appendChild(h1Text);
  h1.appendChild(totalCountSpan);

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
  sideH4.className = 'sidebar-heading';
  const sideH4Text = document.createElement('span');
  sideH4Text.textContent = 'Categories';
  const sideTotalSpan = document.createElement('span');
  sideTotalSpan.className = 'section-count';
  sideH4.appendChild(sideH4Text);
  sideH4.appendChild(sideTotalSpan);
  sidebar.appendChild(sideH4);

  const refreshTotal = (): void => {
    const label = `${countSolved(allTaskIds)} / ${allTaskIds.length}`;
    totalCountSpan.textContent = label;
    sideTotalSpan.textContent = label;
  };
  refreshTotal();

  for (const cat of dataset.categories) {
    const h2 = document.createElement('h2');
    h2.id = `cat-${cat.id}`;
    h2.className = 'section-heading';

    const h2Title = document.createElement('span');
    h2Title.textContent = cat.name;

    const h2Count = document.createElement('span');
    h2Count.className = 'section-count';
    h2Count.dataset.categoryCount = cat.id;

    h2.appendChild(h2Title);
    h2.appendChild(h2Count);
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
    sideLink.appendChild(sideTitle);
    sideLink.appendChild(sideCount);
    sidebar.appendChild(sideLink);

    const refreshCategoryCount = (): void => {
      const label = `${countSolved(cat.taskIds)} / ${cat.taskIds.length}`;
      h2Count.textContent = label;
      sideCount.textContent = label;
    };
    refreshCategoryCount();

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
        refreshCategoryCount();
        refreshTotal();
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
