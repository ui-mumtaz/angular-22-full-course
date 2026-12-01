import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Product, ProductApi } from './product-api';

@Component({
  selector: 'app-http-basics',
  template: `
    <h2 class="text-xl font-semibold">HttpClient basics</h2>
    @if (first(); as p) {
      <p class="mt-2 text-lg">{{ p.title }} – {{ p.price }}</p>
    }
    <div class="mt-4 flex flex-wrap gap-2">
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="loadPage()">Load products 11–13</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="status()">Status &amp; headers</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="add()">Add "Angular Mug"</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="patch()">Price → 7.99</button>
      <button class="rounded-lg border border-slate-300 px-3 py-1.5" (click)="remove()">Delete product 1</button>
    </div>
    <ul class="mt-4 list-disc pl-6">
      @for (p of page(); track p.id) { <li>{{ p.title }} – {{ p.price }}</li> }
    </ul>
    <p class="mt-2 text-sm text-slate-600">{{ message() }}</p>
  `,
})
export default class HttpBasics {
  private readonly api = inject(ProductApi);

  protected readonly first = toSignal(this.api.getProduct(1));     // subscribes once, cleans up on destroy
  protected readonly page = signal<Product[]>([]);
  protected readonly message = signal('');

  protected loadPage(): void {
    this.api.getPage(3, 10).subscribe((res) => this.page.set(res.products));
  }
  protected status(): void {
    this.api.getProductResponse(1).subscribe((res) =>
      this.message.set(`status ${res.status} · ${res.headers.get('content-type')} · ${res.body?.title}`));
  }
  protected add(): void {
    this.api.addProduct('Angular Mug', 499).subscribe((p) => this.message.set(`Created product ${p.id}`));
  }
  protected patch(): void {
    this.api.updatePrice(1, 7.99).subscribe((p) => this.message.set(`New price: ${p.price}`));
  }
  protected remove(): void {
    this.api.deleteProduct(1).subscribe((d) => this.message.set(`Deleted: ${d.isDeleted}`));
  }
}
