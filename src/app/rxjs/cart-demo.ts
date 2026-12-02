import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { CartStore } from './cart.store';

@Component({
  selector: 'app-cart-badge',
  template: `<span class="rounded-full bg-brand px-3 py-1 text-white">🛒 {{ count() }}</span>`,
})
export class CartBadge {
  /** Lesson 61: a BehaviorSubject always has a value → requireSync, no async pipe, no undefined. */
  protected readonly count = toSignal(inject(CartStore).count$, { requireSync: true });
}

@Component({
  selector: 'app-cart-list',
  imports: [AsyncPipe],
  template: `
    <ul class="mt-4 space-y-2">
      @for (i of store.items$ | async; track $index) { <li class="rounded-lg border border-slate-200 p-3">{{ i }}</li> }
      @empty { <li class="text-slate-500">The cart is empty.</li> }
    </ul>
  `,
})
export class CartList {
  protected readonly store = inject(CartStore);
}

/** /cart-demo: two components, one store. */
@Component({
  selector: 'app-cart-demo',
  imports: [CartBadge, CartList],
  template: `
    <div class="flex items-center gap-4">
      <h2 class="text-xl font-semibold">Cart</h2>
      <app-cart-badge />
    </div>
    <div class="mt-4 flex gap-2">
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="store.add('Mug')">Add mug</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="store.add('Pen')">Add pen</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="store.clear()">Clear</button>
    </div>
    <app-cart-list />
  `,
})
export default class CartDemo {
  protected readonly store = inject(CartStore);
}
