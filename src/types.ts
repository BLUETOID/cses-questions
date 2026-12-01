export type TaskStatus = 'none' | 'full' | 'zero';

export type ThemeMode = 'light' | 'dark';

export interface CsesCategory {
  id: string;
  name: string;
  taskIds: string[];
}

export interface CsesTask {
  id: string;
  title: string;
  categoryId: string;
  detail: string;
  timeLimit: string;
  memoryLimit: string;
  html: string;
}

export interface CsesDataset {
  syncedAt: string;
  introHtml: string;
  categories: CsesCategory[];
  tasks: Record<string, CsesTask>;
}

export type Route =
  | { view: 'list' }
  | { view: 'task'; taskId: string }
  | { view: 'intro' };
