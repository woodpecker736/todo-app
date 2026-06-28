// EXPORTS: loadTasks, saveTasks, STORAGE_KEY

import type { ITask } from '@/types/todo';

export const STORAGE_KEY = '__app_todo_tasks';

export function loadTasks(): ITask[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as ITask[];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: ITask[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // 静默失败，localStorage 满或不可用时不影响使用
  }
}
