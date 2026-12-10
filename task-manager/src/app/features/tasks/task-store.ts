import { Injectable, computed, effect, signal } from '@angular/core';
import { Task, TaskDraft } from './task.model';

const STORAGE_KEY = 'taskflow.tasks';

function loadTasks(): Task[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const list = saved ? (JSON.parse(saved) as Partial<Task>[]) : [];
    return list.map((t) => ({ notes: '', ...t }) as Task); // tasks saved before notes existed

  } catch {
    return []; // broken data must not break the app
  }
}

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly _tasks = signal<Task[]>(loadTasks());

  readonly tasks = this._tasks.asReadonly();
  readonly total = computed(() => this._tasks().length);
  readonly doneCount = computed(() => this._tasks().filter((t) => t.done).length);
  readonly openCount = computed(() => this.total() - this.doneCount());

  constructor() {
    effect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(this._tasks())));
  }

  add(title: string, notes = ''): void {
    const task: Task = { id: crypto.randomUUID(), title: title.trim(), notes: notes.trim(), done: false, createdAt: Date.now() };
    this._tasks.update((list) => [...list, task]);
  }

  toggle(id: string): void {
    this._tasks.update((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  update(id: string, draft: TaskDraft): void {
    this._tasks.update((list) =>
      list.map((t) => (t.id === id ? { ...t, title: draft.title.trim(), notes: draft.notes.trim() } : t)),
    );
  }

  /** True when another task already has this title (case and spaces ignored). */
  hasTitle(title: string, exceptId?: string): boolean {
    const wanted = title.trim().toLowerCase();
    return this._tasks().some((t) => t.id !== exceptId && t.title.toLowerCase() === wanted);
  }

  remove(id: string): void {
    this._tasks.update((list) => list.filter((t) => t.id !== id));
  }
}
