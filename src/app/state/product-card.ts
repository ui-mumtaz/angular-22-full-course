import { Component, input, output } from '@angular/core';
import { Product } from '../http/product-api';

/** Lesson 78: a component with a required input, an optional input and an output. */
@Component({
  selector: 'app-product-card',
  template: `
    <article class="rounded-xl border border-slate-200 p-4">
      <h3 class="font-semibold">{{ product().title }}</h3>
      <p class="text-slate-600">{{ product().price }}</p>
      <button class="mt-2 rounded-lg bg-brand px-3 py-1.5 text-white disabled:opacity-50"
              [disabled]="saved()" (click)="wish.emit(product().id)">
        {{ saved() ? 'Saved ♥' : 'Add to wishlist' }}
      </button>
    </article>
  `,
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly saved = input(false);
  readonly wish = output<number>();
}
