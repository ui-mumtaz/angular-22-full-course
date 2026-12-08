import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Notifier } from './http/errors';
import { Theme } from './theme/theme';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="flex gap-6 border-b border-slate-200 px-6 pt-4 dark:border-slate-700 dark:bg-slate-950">
      <a class="px-1 text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" routerLink="/"
        routerLinkActive="font-semibold underline decoration-brand decoration-2 underline-offset-8" [routerLinkActiveOptions]="{ exact: true }">Home</a>
      <a class="px-1 text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" routerLink="/products"
        routerLinkActive="font-semibold underline decoration-brand decoration-2 underline-offset-8">Products</a>
      <a class="px-1 text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" routerLink="/about"
        routerLinkActive="font-semibold underline decoration-brand decoration-2 underline-offset-8">About</a>
      <a class="px-1 text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" routerLink="/contact"
        routerLinkActive="font-semibold underline decoration-brand decoration-2 underline-offset-8">Contact</a>
      <a class="px-1 text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" routerLink="/admin"
        routerLinkActive="font-semibold underline decoration-brand decoration-2 underline-offset-8">Admin</a>
      <select id="theme" class="ml-auto mb-2 rounded-lg border border-slate-300 px-2 py-1 dark:border-slate-600 dark:bg-slate-900 dark:text-white" [value]="theme.mode()"
        (change)="theme.mode.set($any($event.target).value)" aria-label="Theme">
        <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
      </select>
    </nav>
    <main class="p-6">
      <router-outlet />            <!-- the matching page appears here -->
    </main>

    <!-- Lesson 56: toasts from errorInterceptor -->
    <div class="fixed right-4 bottom-4 flex flex-col gap-2">
      @for (m of notifier.messages(); track $index) {
        <button class="rounded-lg bg-ink px-4 py-2 text-left text-white shadow-lg" (click)="notifier.dismiss($index)">{{ m }}</button>
      }
    </div>
  `,
})
export class App {
  protected readonly notifier = inject(Notifier);
  protected readonly theme = inject(Theme);
}
