import { computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { debounceTime, pipe, switchMap, tap } from 'rxjs';

export interface NgrxCartItem { name: string; price: number; }

const KEY = 'ngrx-cart';

/** Lesson 64: the shopping cart as an NgRx SignalStore. */
export const NgrxCartStore = signalStore(
  { providedIn: 'root' },
  withState({ items: [] as NgrxCartItem[], coupon: '' }),
  withComputed(({ items }) => ({
    count: computed(() => items().length),
    total: computed(() => items().reduce((sum, i) => sum + i.price, 0)),
  })),
  withMethods((store) => ({
    add(item: NgrxCartItem): void {
      patchState(store, (state) => ({ items: [...state.items, item] }));   // a NEW array (state is not frozen)
      localStorage.setItem(KEY, JSON.stringify(store.items()));
    },
    setCoupon(coupon: string): void {
      patchState(store, { coupon });                                       // merges: the items stay
    },
    clear(): void {
      patchState(store, { items: [] });
      localStorage.removeItem(KEY);
    },
  })),
  withHooks({
    onInit(store) {
      const saved = localStorage.getItem(KEY);
      if (saved) patchState(store, { items: JSON.parse(saved) });
    },
  }),
);

/** rxMethod: RxJS operators inside the store. */
export const ProductSearchStore = signalStore(
  withState({ query: '', titles: [] as string[], loading: false }),
  withMethods((store, http = inject(HttpClient)) => ({
    search: rxMethod<string>(pipe(
      debounceTime(300),
      tap((query) => patchState(store, { query, loading: true })),
      switchMap((q) =>
        http.get<{ products: { title: string }[] }>('https://dummyjson.com/products/search', { params: { q, limit: 5, select: 'title' } }).pipe(
          tap((r) => patchState(store, { titles: r.products.map((p) => p.title), loading: false })),
        ),
      ),
    )),
  })),
);
