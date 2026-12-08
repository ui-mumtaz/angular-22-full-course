import { Component, inject, input, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { FormField, form, required } from '@angular/forms/signals';
import { AuthService } from './auth';

@Component({
  selector: 'app-login-page',
  imports: [FormField],
  template: `
    <h2 class="text-xl font-semibold">Login</h2>
    <form class="mt-4 max-w-sm space-y-3" (submit)="submit($event)">
      <input [formField]="f.username" placeholder="Username" autocomplete="username"
             class="block w-full rounded-lg border border-slate-300 px-3 py-2" />
      <input type="password" [formField]="f.password" placeholder="Password" autocomplete="current-password"
             class="block w-full rounded-lg border border-slate-300 px-3 py-2" />
      @if (error()) { <p class="text-sm text-red-600" role="alert">{{ error() }}</p> }
      <button type="submit" [disabled]="f().invalid() || busy()"
              class="rounded-lg bg-brand px-4 py-2 font-medium text-white disabled:opacity-50">
        {{ busy() ? 'Logging in…' : 'Log in' }}
      </button>
    </form>
    <p class="mt-3 text-sm text-slate-500">Demo account (dummyjson): emilys / emilyspass</p>
  `,
})
export default class LoginPage {
  readonly returnUrl = input<string>();          // from ?returnUrl=… (input binding, Lesson 43)
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly model = signal({ username: '', password: '' });
  protected readonly f = form(this.model, (s) => {
    required(s.username);
    required(s.password);
  });
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();                       // no page reload
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.login(this.model().username, this.model().password);
      await this.router.navigateByUrl(this.returnUrl() ?? '/');
    } catch (e) {
      this.error.set(e instanceof HttpErrorResponse && e.status === 400 ? e.error.message : 'Could not log in. Try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
