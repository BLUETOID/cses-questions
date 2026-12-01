import { renderMathInContainer } from '../math';
import { buildListHash, buildTaskHash } from '../router';
import { cycleStatus, getNote, getStatus, setNote } from '../store';
import type { CsesDataset, CsesTask } from '../types';
import { applyStatusBadge, countSolved, statusIcon } from './listView';

export function renderTaskView(dataset: CsesDataset, taskId: string): HTMLElement {
  const task: CsesTask | undefined = dataset.tasks[taskId];

  const skeleton = document.createElement('div');
  skeleton.className = 'skeleton';

  if (!task) {
    document.title = 'CSES - Task not found';
    document.body.className = 'norm-width';
    const err = document.createElement('div');
    err.className = 'error-state';
    err.innerHTML = `<p>Task <code>${taskId}</code> was not found.</p><p><a href="${buildListHash()}">Return to CSES Problem Set</a></p>`;
    skeleton.appendChild(err);
    return skeleton;
  }

  document.title = `CSES - ${task.title}`;
  document.body.className = 'with-sidebar norm-width';

  const category = dataset.categories.find((c) => c.id === task.categoryId);

  // Navigation / Title block
  const navigation = document.createElement('div');
  navigation.className = 'navigation';

  const titleBlock = document.createElement('div');
  titleBlock.className = 'title-block';

  const h3 = document.createElement('h3');
  const backLink = document.createElement('a');
  backLink.href = buildListHash();
  backLink.textContent = 'CSES Problem Set';
  h3.appendChild(backLink);

  const h1 = document.createElement('h1');
  h1.textContent = task.title;

  const navList = document.createElement('ul');
  navList.className = 'nav';

  const liTask = document.createElement('li');
  const aTask = document.createElement('a');
  aTask.href = buildTaskHash(task.id);
  aTask.className = 'current';
  aTask.textContent = 'Task';
  liTask.appendChild(aTask);

  const liNotes = document.createElement('li');
  const aNotes = document.createElement('a');
  aNotes.href = '#notes-section';
  aNotes.textContent = 'Notes';
  aNotes.addEventListener('click', (e) => {
    e.preventDefault();
    const notesEl = document.getElementById('notes-section');
    notesEl?.scrollIntoView({ behavior: 'auto', block: 'start' });
    const textarea = notesEl?.querySelector('textarea');
    textarea?.focus();
  });
  liNotes.appendChild(aNotes);

  const liOrig = document.createElement('li');
  const aOrig = document.createElement('a');
  aOrig.href = `https://cses.fi/problemset/task/${task.id}`;
  aOrig.target = '_blank';
  aOrig.rel = 'noopener noreferrer';
  aOrig.textContent = 'Open on CSES';
  liOrig.appendChild(aOrig);

  navList.appendChild(liTask);
  navList.appendChild(liNotes);
  navList.appendChild(liOrig);

  titleBlock.appendChild(h3);
  titleBlock.appendChild(h1);
  titleBlock.appendChild(navList);
  navigation.appendChild(titleBlock);
  skeleton.appendChild(navigation);

  // Content wrapper
  const wrapper = document.createElement('div');
  wrapper.className = 'content-wrapper';

  const content = document.createElement('div');
  content.className = 'content';

  // Constraints bar
  if (task.timeLimit || task.memoryLimit) {
    const constraints = document.createElement('ul');
    constraints.className = 'task-constraints';
    if (task.timeLimit) {
      const li = document.createElement('li');
      li.innerHTML = `<b>Time limit:</b> ${task.timeLimit}`;
      constraints.appendChild(li);
    }
    if (task.memoryLimit) {
      const li = document.createElement('li');
      li.innerHTML = `<b>Memory limit:</b> ${task.memoryLimit}`;
      constraints.appendChild(li);
    }
    content.appendChild(constraints);
  }

  // Problem Statement
  const md = document.createElement('div');
  md.className = 'md';
  md.innerHTML = task.html;
  renderMathInContainer(md);
  content.appendChild(md);

  // Plain local scratchpad / notes section
  const notesSection = document.createElement('div');
  notesSection.className = 'notes-section';
  notesSection.id = 'notes-section';

  const notesHeader = document.createElement('div');
  notesHeader.className = 'notes-header';

  const notesTitle = document.createElement('h2');
  notesTitle.textContent = 'Notes';

  const notesStatus = document.createElement('span');
  notesStatus.className = 'notes-status';
  const initialNote = getNote(task.id);
  notesStatus.textContent = initialNote.trim().length > 0 ? 'Saved locally' : '';

  notesHeader.appendChild(notesTitle);
  notesHeader.appendChild(notesStatus);

  const textarea = document.createElement('textarea');
  textarea.className = 'notes-textarea';
  textarea.placeholder = 'Write ideas, observations, or complexity notes here (saved offline on this device)...';
  textarea.value = initialNote;

  let saveTimer: number | undefined;
  textarea.addEventListener('input', () => {
    notesStatus.textContent = 'Saving...';
    if (saveTimer !== undefined) {
      window.clearTimeout(saveTimer);
    }
    saveTimer = window.setTimeout(() => {
      setNote(task.id, textarea.value);
      notesStatus.textContent = textarea.value.trim().length > 0 ? 'Saved locally' : '';
    }, 250);
  });

  textarea.addEventListener('blur', () => {
    if (saveTimer !== undefined) {
      window.clearTimeout(saveTimer);
      saveTimer = undefined;
    }
    setNote(task.id, textarea.value);
    notesStatus.textContent = textarea.value.trim().length > 0 ? 'Saved locally' : '';
  });

  notesSection.appendChild(notesHeader);
  notesSection.appendChild(textarea);
  content.appendChild(notesSection);

  // Right Sidebar (Category tasks + status toggle + Prev/Next)
  const sidebar = document.createElement('div');
  sidebar.className = 'nav sidebar';

  let categoryCountSpan: HTMLSpanElement | null = null;

  if (category) {
    const h4 = document.createElement('h4');
    h4.className = 'sidebar-heading';
    const h4Title = document.createElement('span');
    h4Title.textContent = category.name;
    categoryCountSpan = document.createElement('span');
    categoryCountSpan.className = 'section-count';
    categoryCountSpan.textContent = `${countSolved(category.taskIds)} / ${category.taskIds.length}`;
    h4.appendChild(h4Title);
    h4.appendChild(categoryCountSpan);
    sidebar.appendChild(h4);

    // Show windowed list around current task on desktop? Showing all in category (max 37) is super clean and lets you jump anywhere in the category!
    for (const cid of category.taskIds) {
      const sibling = dataset.tasks[cid];
      if (!sibling) continue;

      const link = document.createElement('a');
      link.href = buildTaskHash(sibling.id);
      if (sibling.id === task.id) {
        link.className = 'current';
      }
      link.addEventListener('click', () => {
        document.body.classList.remove('menu-open');
      });

      const spanTitle = document.createElement('span');
      spanTitle.className = 'sidebar-task-title';
      spanTitle.textContent = sibling.title;

      const badge = document.createElement('span');
      const st = getStatus(sibling.id);
      badge.className = `task-score icon${st === 'full' ? ' full' : st === 'zero' ? ' zero' : ''}`;
      badge.innerHTML = statusIcon(st);

      link.appendChild(spanTitle);
      link.appendChild(badge);
      sidebar.appendChild(link);
    }

    const idx = category.taskIds.indexOf(task.id);
    const prevId = idx > 0 ? category.taskIds[idx - 1] : null;
    const nextId = idx >= 0 && idx + 1 < category.taskIds.length ? category.taskIds[idx + 1] : null;

    if (prevId || nextId) {
      sidebar.appendChild(document.createElement('hr'));
      const navRow = document.createElement('div');
      navRow.className = 'sidebar-nav-row';

      if (prevId) {
        const prevA = document.createElement('a');
        prevA.href = buildTaskHash(prevId);
        prevA.textContent = 'Previous';
        prevA.addEventListener('click', () => document.body.classList.remove('menu-open'));
        navRow.appendChild(prevA);
      } else {
        navRow.appendChild(document.createElement('span'));
      }

      if (nextId) {
        const nextA = document.createElement('a');
        nextA.href = buildTaskHash(nextId);
        nextA.textContent = 'Next';
        nextA.addEventListener('click', () => document.body.classList.remove('menu-open'));
        navRow.appendChild(nextA);
      }

      sidebar.appendChild(navRow);
    }
  }

  // Local status toggle in sidebar (matches CSES sidebar's bottom section cleanly)
  sidebar.appendChild(document.createElement('hr'));
  const statusHeading = document.createElement('h4');
  statusHeading.textContent = 'Status';
  sidebar.appendChild(statusHeading);

  const statusBtn = document.createElement('button');
  statusBtn.type = 'button';
  statusBtn.className = 'task-score icon';
  statusBtn.style.marginLeft = '0';
  statusBtn.style.height = '26px';
  applyStatusBadge(statusBtn, getStatus(task.id));
  statusBtn.addEventListener('click', () => {
    const next = cycleStatus(task.id);
    applyStatusBadge(statusBtn, next);
    const currentSidebarBadge = sidebar.querySelector('a.current > .task-score') as HTMLElement | null;
    if (currentSidebarBadge) {
      applyStatusBadge(currentSidebarBadge, next);
    }
    if (category && categoryCountSpan) {
      categoryCountSpan.textContent = `${countSolved(category.taskIds)} / ${category.taskIds.length}`;
    }
  });
  sidebar.appendChild(statusBtn);

  wrapper.appendChild(content);
  wrapper.appendChild(sidebar);
  skeleton.appendChild(wrapper);

  return skeleton;
}
