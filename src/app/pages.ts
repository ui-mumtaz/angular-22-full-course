import { Component, RESPONSE_INIT, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  template: `
    <h2 class="text-xl font-semibold">Home</h2>
    <p class="mt-2 text-slate-600">Welcome to My Shop.</p>
    <div class="mt-4 flex gap-4">
      <a class="text-blue-600 hover:underline" routerLink="/products/5">Product 5</a>
      <a class="text-blue-600 hover:underline" routerLink="/products/6">Product 6</a>
    </div>
  `,
})
export class HomePage {}

@Component({
  selector: 'app-products-page',
  imports: [RouterLink],
  template: `
    <h2 class="text-xl font-semibold">Products</h2>
    <p class="mt-2 text-slate-600">All our products.</p>
    @if (from()) {
      <p class="mt-2 text-sm text-slate-500">came from product: {{ from() }}</p>
    }
    <a class="mt-4 inline-block text-blue-600 hover:underline" [routerLink]="['/products', 1]">Open product 1 →</a>
  `,
})
export class ProductsPage {
  readonly from = input<string>();     // /products?from=2 → "2"
}

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `<h2 class="text-xl font-semibold">Page not found (404)</h2><a class="text-blue-600 hover:underline" routerLink="/">Go to Home</a>`,
})
export class NotFoundPage {
  constructor() {
    const response = inject(RESPONSE_INIT);   // null in the browser and at build time
    if (response) response.status = 404;      // on the server: a real 404 for search engines
  }
}
