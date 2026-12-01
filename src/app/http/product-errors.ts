import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { EMPTY, catchError, of, retry, throwError, timeout, timer } from 'rxjs';
import { friendly, isRetryable } from './errors';

interface Product { title: string; }

@Component({
  selector: 'app-product-errors',
  template: `
    <h2 class="text-xl font-semibold">Errors &amp; retries</h2>
    <div class="mt-4 flex flex-wrap gap-2">
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="load404()">Missing product</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="load503()">Busy server (retry)</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="loadWithFallback()">With fallback</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="loadSlow()">Slow server (timeout)</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="loadQuiet()">Quiet (EMPTY)</button>
    </div>
    <p class="mt-3">{{ message() }}</p>
  `,
})
export default class ProductErrors {
  private readonly http = inject(HttpClient);
  protected readonly message = signal('');

  protected load404(): void {
    this.http.get<Product>('https://dummyjson.com/products/99999').subscribe({
      next: (p) => this.message.set(p.title),
      error: (err: HttpErrorResponse) => this.message.set(friendly(err)),   // "Product with id '99999' not found"
    });
  }

  protected load503(): void {
    this.http.get<Product>('https://dummyjson.com/http/503').pipe(
      retry({
        count: 2,
        delay: (err: HttpErrorResponse, attempt) => (isRetryable(err) ? timer(500 * attempt) : throwError(() => err)),
      }),
    ).subscribe({ error: (err: HttpErrorResponse) => this.message.set(friendly(err)) });
  }

  protected loadWithFallback(): void {
    this.http.get<Product[]>('https://dummyjson.com/http/503').pipe(
      catchError(() => of([{ title: 'Offline: showing saved products' }])),
    ).subscribe((list) => this.message.set(list[0].title));
  }

  protected loadSlow(): void {
    this.http.get<Product>('https://dummyjson.com/products/1?delay=5000').pipe(timeout(2000)).subscribe({
      next: (p) => this.message.set(p.title),
      error: (err) => this.message.set(friendly(err)),                       // TimeoutError: no status
    });
  }

  protected loadQuiet(): void {
    this.http.get<Product>('https://dummyjson.com/http/503').pipe(catchError(() => EMPTY)).subscribe({
      complete: () => this.message.set('Completed quietly (no value, no error).'),
    });
  }
}
