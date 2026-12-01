import { Component, signal } from '@angular/core';
import { HttpErrorResponse, httpResource } from '@angular/common/http';

export interface Product { id: number; title: string; price: number; }
export interface Hit { id: number; title: string; }
export interface Page { products: Hit[]; total: number; }

/** Runtime check for the search answer: throws → the resource goes to the "error" state. */
export function parsePage(raw: unknown): Page {
  const r = raw as Page;
  if (!Array.isArray(r?.products)) throw new Error('Unexpected response shape');
  return { products: r.products.map((p) => ({ id: p.id, title: p.title })), total: r.total };
}

@Component({
  selector: 'app-product-viewer',
  template: `
    <h2 class="text-xl font-semibold">httpResource</h2>

    <div class="mt-4 flex flex-wrap gap-2">
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="id.update((i) => i + 1)">Next</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="product.reload()">Reload</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="id.set(0)">None</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="id.set(99999)">Missing</button>
    </div>
    <p class="mt-2 text-sm text-slate-500">status: {{ product.status() }} · code: {{ product.statusCode() }}</p>

    @if (product.hasValue()) {
      <p class="text-lg">{{ product.value().title }} – {{ product.value().price }}</p>
    } @else if (product.error()) {
      <p class="text-red-600">Could not load product {{ id() }} ({{ errorStatus() }}).</p>
    } @else if (product.isLoading()) {
      <p class="animate-pulse text-slate-500">Loading…</p>
    }

    <h3 class="mt-8 text-lg font-semibold">Search</h3>
    <input class="mt-2 rounded-lg border border-slate-300 px-3 py-1.5" placeholder="Search"
           [value]="q()" (input)="q.set($any($event.target).value)" />
    <p class="mt-2 text-sm text-slate-500">{{ search.value().total }} results · status: {{ search.status() }}</p>
    <ul class="mt-2 list-disc pl-6">
      @for (p of search.value().products; track p.id) { <li>{{ p.title }}</li> }
    </ul>
  `,
})
export default class ProductViewer {
  protected readonly id = signal(1);

  readonly product = httpResource<Product>(() =>
    this.id() > 0
      ? `https://dummyjson.com/products/${this.id()}?select=title,price`
      : undefined,                                            // undefined → "idle", no request
  );

  readonly q = signal('phone');

  readonly search = httpResource<Page>(
    () => ({
      url: 'https://dummyjson.com/products/search',
      params: { q: this.q(), limit: 3, select: 'title' },   // → ?q=phone&limit=3&select=title
    }),
    { defaultValue: { products: [], total: 0 }, parse: parsePage },
  );

  protected errorStatus(): number | undefined {
    const e = this.product.error();
    return e instanceof HttpErrorResponse ? e.status : undefined;
  }
}
