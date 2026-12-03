import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Item, addItem, clearCart, removeItem, selectCount, selectItems, selectMostExpensive, selectTotal } from './cart.state';

/** /classic-cart: dispatch actions, read selectors as signals. */
@Component({
  selector: 'app-classic-cart',
  template: `
    <div class="flex items-center gap-4">
      <h2 class="text-xl font-semibold">Classic NgRx Store</h2>
      <span class="rounded-full bg-brand px-3 py-1 text-white">🛒 {{ count() }} · {{ total() }}</span>
    </div>
    <div class="mt-4 flex gap-2">
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="add({ name: 'Mug', price: 499 })">Add mug</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="add({ name: 'Pen', price: 49 })">Add pen</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="clear()">Clear</button>
    </div>
    <ul class="mt-4 space-y-2">
      @for (item of items(); track $index) {
        <li class="flex justify-between rounded-lg border border-slate-200 p-3">{{ item.name }} – {{ item.price }}
          <button class="text-sm text-red-600" (click)="remove($index)">Remove</button></li>
      }
    </ul>
    @if (mostExpensive(); as top) { <p class="mt-4 text-sm text-slate-500">Most expensive: {{ top.name }}</p> }
  `,
})
export default class ClassicCart {
  private readonly store = inject(Store);
  protected readonly items = this.store.selectSignal(selectItems);
  protected readonly count = this.store.selectSignal(selectCount);
  protected readonly total = this.store.selectSignal(selectTotal);
  protected readonly mostExpensive = this.store.selectSignal(selectMostExpensive);

  add(item: Item): void { this.store.dispatch(addItem({ item })); }
  remove(index: number): void { this.store.dispatch(removeItem({ index })); }
  clear(): void { this.store.dispatch(clearCart()); }
}
