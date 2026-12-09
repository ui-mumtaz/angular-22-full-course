import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from './auth';

@Component({
  selector: 'app-forbidden-page',
  imports: [RouterLink],
  template: `
    <h2 class="text-xl font-semibold">No access</h2>
    <p class="mt-2 text-slate-600">You're logged in as {{ auth.user()?.name }}, but this page is for admins.</p>
    <a class="mt-3 inline-block text-blue-600 hover:underline" routerLink="/">Back to the shop</a>
  `,
})
export default class ForbiddenPage {
  protected readonly auth = inject(AuthService);
}
