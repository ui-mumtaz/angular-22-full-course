import { Component, inject } from '@angular/core';
import { NgrxCartStore, ProductSearchStore } from './ngrx-cart.store';

/** /ngrx-cart: a SignalStore cart + an rxMethod search. */
@Component({
  selector: 'app-ngrx-cart',
  providers: [ProductSearchStore],
  template: `
    <div class="flex items-center gap-4">
      <h2 class="text-xl font-semibold">NgRx SignalStore</h2>
      <span class="rounded-full bg-brand px-3 py-1 text-white">🛒 {{ cart.count() }} · {{ cart.total() }}</span>
    </div>
    <div class="mt-4 flex gap-2">
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="cart.add({ name: 'Mug', price: 499 })">Add mug</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="cart.add({ name: 'Pen', price: 49 })">Add pen</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="cart.clear()">Clear</button>
    </div>

    <h3 class="mt-8 text-lg font-semibold">Search</h3>
    <input class="mt-2 rounded-lg border border-slate-300 px-3 py-2" placeholder="Search products" (input)="search.search($any($event.target).value)" />
    @if (search.loading()) { <p class="mt-2 animate-pulse text-sm text-slate-500">Loading…</p> }
    <ul class="mt-2 space-y-2">
      @for (t of search.titles(); track t) { <li class="rounded-lg border border-slate-200 p-3">{{ t }}</li> }
    </ul>
  `,
})
export default class NgrxCart {
  protected readonly cart = inject(NgrxCartStore);
  protected readonly search = inject(ProductSearchStore);
}
