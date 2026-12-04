import { PendingTasks, Service, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Product, ProductApi } from '../http/product-api';
import { Notifier, friendly } from '../http/errors';
import { totalPrice } from './price';

const KEY = 'wishlist';

/** Lesson 77: a service with dependencies (ProductApi, Notifier), a signal, a computed and an effect. */
@Service()
export class WishlistStore {
  private readonly api = inject(ProductApi);
  private readonly notifier = inject(Notifier);
  private readonly pendingTasks = inject(PendingTasks);
  private readonly _items = signal<Product[]>(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  readonly items = this._items.asReadonly();
  readonly total = computed(() => totalPrice(this._items().map((p) => p.price)));

  constructor() {
    effect(() => localStorage.setItem(KEY, JSON.stringify(this._items())));
  }

  async add(id: number): Promise<void> {
    if (this._items().some((p) => p.id === id)) {
      this.notifier.show('Already in your wishlist.');
      return;
    }
    const done = this.pendingTasks.add();   // Lesson 79: whenStable() (and SSR) wait until the product is in
    try {
      const product = await firstValueFrom(this.api.getProduct(id));
      this._items.update((list) => [...list, product]);
      this.notifier.show(`${product.title} added to your wishlist.`);
    } catch (err) {
      this.notifier.show(friendly(err));
    } finally {
      done();
    }
  }

  remove(id: number): void {
    this._items.update((list) => list.filter((p) => p.id !== id));
  }
}
