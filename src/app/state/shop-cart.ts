import { Component, inject } from '@angular/core';
import { ShopCartStore } from './shop-cart.store';

@Component({
  selector: 'app-shop-cart-badge',
  template: `<span class="rounded-full bg-brand px-3 py-1 text-white">🛒 {{ store.count() }}</span>`,
})
export class ShopCartBadge {
  protected readonly store = inject(ShopCartStore);
}

@Component({
  selector: 'app-shop-cart-sum',
  template: `<p class="text-lg">Total: <strong>{{ store.total() }}</strong></p>`,
})
export class ShopCartSum {
  protected readonly store = inject(ShopCartStore);
}

/** /shop-cart: two components reading one signal store, no async pipe. */
@Component({
  selector: 'app-shop-cart',
  imports: [ShopCartBadge, ShopCartSum],
  template: `
    <div class="flex items-center gap-4"><h2 class="text-xl font-semibold">Shop</h2><app-shop-cart-badge /></div>
    <div class="mt-4 flex gap-2">
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="store.add({ name: 'Mug', price: 499 })">Add mug (499)</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="store.add({ name: 'Pen', price: 49 })">Add pen (49)</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="store.clear()">Clear</button>
    </div>
    <ul class="mt-4 space-y-2">
      @for (item of store.items(); track $index) {
        <li class="flex justify-between rounded-lg border border-slate-200 p-3">{{ item.name }} – {{ item.price }}
          <button class="text-sm text-red-600" (click)="store.remove($index)">Remove</button></li>
      } @empty { <li class="text-slate-500">The cart is empty.</li> }
    </ul>
    <div class="mt-4"><app-shop-cart-sum /></div>
  `,
})
export default class ShopCart {
  protected readonly store = inject(ShopCartStore);
}
