import { Injectable, computed, effect, signal } from '@angular/core';
import { Task } from './task.model';

const STORAGE_KEY = 'taskflow.tasks';

function loadTasks(): Task[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Task[]) : [];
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

  add(title: string): void {
    const task: Task = { id: crypto.randomUUID(), title: title.trim(), done: false, createdAt: Date.now() };
    this._tasks.update((list) => [...list, task]);
  }

  toggle(id: string): void {
    this._tasks.update((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  remove(id: string): void {
    this._tasks.update((list) => list.filter((t) => t.id !== id));
  }
}
