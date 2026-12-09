import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { API, SKIP_AUTH, TokenStore } from './interceptors';

interface Echo { headers: Record<string, string>; }

@Component({
  selector: 'app-interceptor-demo',
  template: `
    <h2 class="text-xl font-semibold">Interceptors</h2>

    <div class="mt-4 flex flex-wrap gap-2">
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="echo(false)">Call httpbin</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="echo(true)">Call with SKIP_AUTH</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="me()">Call our API (/auth/me)</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="me(); me(); me()">Call our API ×3</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="product()">GET /api/products/1</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="store.token.set('token-2')">New token</button>
    </div>

    <ul class="mt-4 space-y-1 font-mono text-sm">
      @for (line of log(); track $index) { <li>{{ line }}</li> }
    </ul>
  `,
})
export default class InterceptorDemo {
  private readonly http = inject(HttpClient);
  protected readonly store = inject(TokenStore);
  protected readonly log = signal<string[]>([]);

  protected echo(skip: boolean): void {
    const context = new HttpContext().set(SKIP_AUTH, skip);
    this.http.get<Echo>('https://httpbin.org/headers', { context }).subscribe((r) =>
      this.add(`Authorization: ${r.headers['Authorization'] ?? '(none)'}`),
    );
  }

  protected me(): void {
    this.http.get<{ firstName: string; role: string }>(`${API}/auth/me`).subscribe({
      next: (u) => this.add(`/auth/me → ${u.firstName} · ${u.role}`),
      error: (e) => this.add(`/auth/me → ${e.status ?? e.message} ${e.error?.message ?? ''}`),
    });
  }

  protected product(): void {
    const start = performance.now();
    this.http.get<{ title: string }>('/api/products/1?select=title').subscribe((p) =>
      this.add(`${p.title} · ${Math.round(performance.now() - start)} ms`),   // 2nd call: from the cache, ~0 ms
    );
  }

  private add(line: string): void {
    this.log.update((l) => [...l, line]);
  }
}
