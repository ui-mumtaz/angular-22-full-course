import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TaskStore } from './task-store';

@Component({
  selector: 'app-task-list-page',
  imports: [RouterLink],
  template: `
    <h1 class="text-2xl font-bold">Tasks</h1>
    <p class="mt-1 text-sm text-slate-600" data-testid="counts">
      {{ store.openCount() }} open · {{ store.doneCount() }} done · {{ store.total() }} total
    </p>

    <form class="mt-4 flex gap-2" (submit)="$event.preventDefault(); addFrom(title)">
      <input #title class="flex-1 rounded-md border border-slate-300 px-3 py-2" placeholder="What needs doing?" />
      <button class="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white">Add</button>
    </form>

    <ul class="mt-4 divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
      @for (task of store.tasks(); track task.id) {
        <li class="flex items-center gap-3 px-4 py-3">
          <input type="checkbox" [checked]="task.done" (change)="store.toggle(task.id)" />
          <a [routerLink]="['/tasks', task.id]" class="flex-1" [class.line-through]="task.done" [class.text-slate-400]="task.done">{{ task.title }}</a>
          <button class="text-sm text-rose-600" (click)="store.remove(task.id)">Delete</button>
        </li>
      } @empty {
        <li class="px-4 py-6 text-center text-slate-500">No tasks yet. Add your first one above.</li>
      }
    </ul>
  `,
})
export default class TaskListPage {
  protected readonly store = inject(TaskStore);

  protected addFrom(input: HTMLInputElement): void {
    if (!input.value.trim()) return;
    this.store.add(input.value);
    input.value = '';
  }
}
