import { Component, computed, effect, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { friendly } from './errors';

export interface SearchHit { id: number; title: string; price: number; }
export interface SearchPage { products: SearchHit[]; total: number; }

/**
 * Lesson 57: the four states of a data screen (loading, content, empty, error).
 * Order of checks: hasValue() → isLoading() → error(). A @switch on status() alone goes BLANK
 * when Retry runs after an error ("reloading" with no value).
 */
@Component({
  selector: 'app-product-search',
  template: `
    <h2 class="text-xl font-semibold">Product search</h2>
    <div class="mt-4 flex flex-wrap items-center gap-2">
      <input class="rounded-lg border border-slate-300 px-3 py-2" placeholder="Search products"
             [value]="qInput()" (input)="qInput.set($any($event.target).value)" />
      <label class="text-sm text-slate-600"><input type="checkbox" (change)="slow.set($any($event.target).checked)" /> slow</label>
      <label class="text-sm text-slate-600"><input type="checkbox" (change)="broken.set($any($event.target).checked)" /> broken</label>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="list.reload()">Reload</button>
    </div>

    @if (list.hasValue()) {
      <p class="mt-4 text-sm text-slate-500">
        {{ list.value().total }} results
        @if (list.isLoading()) {
          <span class="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">Refreshing…</span>
        }
      </p>
      @if (list.value().products.length === 0) {
        <p class="mt-4 text-slate-500">No products match "{{ q() }}".</p>
      } @else {
        <ul class="mt-2 space-y-2">
          @for (p of list.value().products; track p.id) {
            <li class="rounded-lg border border-slate-200 p-3">{{ p.title }} – {{ p.price }}</li>
          }
        </ul>
      }
    } @else if (list.isLoading()) {
      <div class="mt-4 space-y-2" aria-busy="true">
        @for (i of [1, 2, 3]; track i) { <div class="h-12 animate-pulse rounded-lg bg-slate-200"></div> }
      </div>
    } @else if (list.error()) {
      <div class="mt-4 rounded-lg border border-red-200 bg-red-50 p-4" role="alert">
        <p class="text-red-700">{{ errorMessage() }}</p>
        <button class="mt-2 rounded-lg bg-brand px-3 py-1.5 text-white" [disabled]="list.isLoading()" (click)="list.reload()">Retry</button>
      </div>
    }
  `,
})
export default class ProductSearch {
  readonly qInput = signal('laptop');   // the input writes here
  readonly q = signal('laptop');        // the URL reads this one (debounced)
  readonly slow = signal(false);        // test switch: dummyjson waits 1.5 s
  readonly broken = signal(false);      // test switch: always 500

  constructor() {
    effect((onCleanup) => {
      const value = this.qInput();
      const timer = setTimeout(() => this.q.set(value), 300);   // only after 300 ms without typing
      onCleanup(() => clearTimeout(timer));                     // a new letter cancels the old timer
    });
  }

  readonly list = httpResource<SearchPage>(() =>
    this.broken()
      ? 'https://dummyjson.com/http/500'
      : `https://dummyjson.com/products/search?q=${encodeURIComponent(this.q())}&limit=5&select=title,price${this.slow() ? '&delay=1500' : ''}`,
  );

  protected readonly errorMessage = computed(() => friendly(this.list.error()));
}
