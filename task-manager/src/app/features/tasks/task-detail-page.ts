import { Component, input } from '@angular/core';

@Component({
  selector: 'app-task-detail-page',
  template: `<h1 class="text-2xl font-bold">Task {{ id() }}</h1>`,
})
export default class TaskDetailPage {
  readonly id = input.required<string>();   // from the route: tasks/:id
}
