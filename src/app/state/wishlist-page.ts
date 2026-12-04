import { Component, computed, inject } from '@angular/core';
import { Product } from '../http/product-api';
import { Notifier } from '../http/errors';
import { ProductCard } from './product-card';
import { WishlistStore } from './wishlist.store';

const SUGGESTIONS: Product[] = [
  { id: 1, title: 'Essence Mascara Lash Princess', price: 9.99 },
  { id: 2, title: 'Eyeshadow Palette with Mirror', price: 19.99 },
];

/** /wishlist (Lesson 78): product cards in, wishlist events out. */
@Component({
  selector: 'app-wishlist-page',
  imports: [ProductCard],
  template: `
    <h2 class="text-xl font-semibold">Wishlist</h2>
    <div class="mt-4 grid gap-4 sm:grid-cols-2">
      @for (p of suggestions; track p.id) {
        <app-product-card [product]="p" [saved]="savedIds().has(p.id)" (wish)="store.add($event)" />
      }
    </div>
    <p class="mt-4 text-lg">Total: <strong id="total">{{ store.total() }}</strong></p>
    @for (m of notifier.messages(); track $index) { <p class="text-sm text-slate-600">{{ m }}</p> }
  `,
})
export default class WishlistPage {
  protected readonly store = inject(WishlistStore);
  protected readonly notifier = inject(Notifier);
  protected readonly suggestions = SUGGESTIONS;
  protected readonly savedIds = computed(() => new Set(this.store.items().map((p) => p.id)));
}
