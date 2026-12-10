import { Component, computed, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TaskStore } from './task-store';
import { TaskItem } from './task-item';

export type TaskFilter = 'all' | 'open' | 'done';
const FILTERS: TaskFilter[] = ['all', 'open', 'done'];

@Component({
  selector: 'app-task-list-page',
  imports: [RouterLink, RouterLinkActive, TaskItem],
  template: `
    <h1 class="text-2xl font-bold">Tasks</h1>
    <p class="mt-1 text-sm text-slate-600" data-testid="counts">
      {{ store.openCount() }} open · {{ store.doneCount() }} done · {{ store.total() }} total
    </p>

    <form class="mt-4 flex gap-2" (submit)="$event.preventDefault(); addFrom(title)">
      <input #title class="flex-1 rounded-md border border-slate-300 px-3 py-2" placeholder="What needs doing?" />
      <button class="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white">Add</button>
    </form>

    <nav class="mt-4 flex gap-2 text-sm" data-testid="filters">
      @for (f of filters; track f) {
        <a routerLink="/tasks" [queryParams]="{ filter: f === 'all' ? null : f }"
           routerLinkActive="bg-indigo-600 text-white" [routerLinkActiveOptions]="{ exact: true }"
           class="rounded-full border border-slate-300 px-3 py-1 capitalize">{{ f }}</a>
      }
    </nav>

    <ul class="mt-4 divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
      @for (task of visible(); track task.id) {
        <li app-task-item [task]="task" (toggled)="store.toggle($event)" (removed)="store.remove($event)"></li>
      } @empty {
        <li class="px-4 py-6 text-center text-slate-500">{{ emptyText() }}</li>
      }
    </ul>
  `,
})
export default class TaskListPage {
  protected readonly store = inject(TaskStore);
  protected readonly filters = FILTERS;

  /** Bound from ?filter= by withComponentInputBinding(). */
  readonly filter = input<string | undefined>();

  protected readonly active = computed<TaskFilter>(() => {
    const f = this.filter();
    return FILTERS.includes(f as TaskFilter) ? (f as TaskFilter) : 'all';
  });

  protected readonly visible = computed(() => {
    const tasks = this.store.tasks();
    switch (this.active()) {
      case 'open': return tasks.filter((t) => !t.done);
      case 'done': return tasks.filter((t) => t.done);
      default: return tasks;
    }
  });

  protected readonly emptyText = computed(() =>
    this.store.total() === 0 ? 'No tasks yet. Add your first one above.' : `No ${this.active()} tasks.`,
  );

  protected addFrom(input: HTMLInputElement): void {
    if (!input.value.trim()) return;
    this.store.add(input.value);
    input.value = '';
  }
}
