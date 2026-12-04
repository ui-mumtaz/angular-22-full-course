import { Service, computed, effect, signal } from '@angular/core';
import { totalPrice } from './price';

export interface CartItem { name: string; price: number; }

const KEY = 'shop-cart';

/**
 * Lesson 63: shared state in a service with signals (no library).
 * Private writable signal → public read-only signal + computed values → change only through methods.
 */
@Service()
export class ShopCartStore {
  private readonly _items = signal<CartItem[]>(JSON.parse(localStorage.getItem(KEY) ?? '[]'));  // start from storage
  readonly items = this._items.asReadonly();                                                    // no set / update
  readonly count = computed(() => this._items().length);
  readonly total = computed(() => totalPrice(this._items().map((i) => i.price)));   // Lesson 76: rounded to cents

  constructor() {
    effect(() => localStorage.setItem(KEY, JSON.stringify(this._items())));                     // save on every change
  }

  add(item: CartItem): void {
    this._items.update((list) => [...list, item]);       // always a NEW array (signals compare references)
  }

  remove(index: number): void {
    this._items.update((list) => list.filter((_, i) => i !== index));
  }

  clear(): void {
    this._items.set([]);
  }
}
