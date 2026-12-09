import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-task-list-page',
  imports: [RouterLink],
  template: `
    <h1 class="text-2xl font-bold">Tasks</h1>
    <p class="mt-2 text-slate-600">Your tasks will live here (Lesson 19.2).</p>
    <a routerLink="/tasks/1" class="mt-4 inline-block text-indigo-600 underline">Open task 1</a>
  `,
})
export default class TaskListPage {}
