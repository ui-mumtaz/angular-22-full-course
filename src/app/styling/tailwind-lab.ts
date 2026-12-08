import { Component, inject, signal } from '@angular/core';
import { Theme } from '../theme/theme';

type Stock = 'in' | 'low' | 'out';
interface Card { id: number; title: string; price: number; stock: Stock }

const CARDS: Card[] = [
  { id: 1, title: 'Essence Mascara', price: 9.99, stock: 'in' },
  { id: 2, title: 'Eyeshadow Palette', price: 19.99, stock: 'low' },
  { id: 3, title: 'Powder Canister', price: 14.99, stock: 'out' },
];

// Full class names, written out, so Tailwind can find them in this file.
const STOCK_BADGE: Record<Stock, string> = {
  in: 'bg-green-100 text-green-800',
  low: 'bg-amber-100 text-amber-800',
  out: 'bg-red-100 text-red-800',
};
const STOCK_LABEL: Record<Stock, string> = { in: 'In stock', low: 'Only 3 left', out: 'Sold out' };

@Component({
  selector: 'app-tailwind-lab',
  template: `
    <div class="-m-6 min-h-screen p-6 dark:bg-slate-950">
      <div class="mb-6 flex items-center justify-between">
        <h1 class="font-display text-3xl font-bold text-ink dark:text-white">Today's picks</h1>
        <button id="theme-toggle" class="focus-ring rounded-lg border border-slate-300 px-4 py-2 text-ink dark:border-slate-600 dark:text-white"
          (click)="toggleDark()">{{ theme.dark() ? 'Light' : 'Dark' }} mode</button>
      </div>

      <section id="cards" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-4">
        @for (c of cards; track c.id) {
          <article class="group cursor-pointer rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md dark:border-slate-700 dark:bg-ink"
            [class]="{ 'ring-2': picked() === c.id, 'ring-brand': picked() === c.id }" (click)="picked.set(c.id)">
            <h2 class="font-semibold text-ink group-hover:text-brand dark:text-white">{{ c.title }}</h2>
            <p class="mt-1 text-slate-600 dark:text-slate-300">\${{ c.price }}</p>
            <span class="badge mt-3 inline-block rounded-full px-3 py-1 text-sm" [class]="badge[c.stock]">{{ label[c.stock] }}</span>
            <button class="add focus-ring mt-4 block w-full rounded-lg bg-brand py-2 text-white hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-50"
              [disabled]="c.stock === 'out'">Add to cart</button>
          </article>
        }
      </section>

      <section class="mt-8 flex gap-6">
        <aside id="side" class="@container w-64 shrink-0 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
          <p class="mb-2 text-sm font-medium text-slate-500">Recently viewed</p>
          <div class="side-grid grid grid-cols-1 gap-2 @md:grid-cols-2">
            <div class="rounded-lg bg-slate-100 p-2 dark:bg-slate-800 dark:text-white">Mascara</div>
            <div class="rounded-lg bg-slate-100 p-2 dark:bg-slate-800 dark:text-white">Palette</div>
          </div>
        </aside>
        <div id="wide" class="@container flex-1 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
          <p class="mb-2 text-sm font-medium text-slate-500">Recently viewed</p>
          <div class="wide-grid grid grid-cols-1 gap-2 @md:grid-cols-2">
            <div class="rounded-lg bg-slate-100 p-2 dark:bg-slate-800 dark:text-white">Mascara</div>
            <div class="rounded-lg bg-slate-100 p-2 dark:bg-slate-800 dark:text-white">Palette</div>
          </div>
        </div>
      </section>

      <section class="mt-8 flex flex-wrap items-start gap-6">
        <div class="w-80">
          <label class="block text-sm font-medium text-ink dark:text-white" for="email">Email for price alerts</label>
          <input id="email" type="email" required placeholder="you@example.com"
            class="peer mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 user-invalid:border-red-500 dark:bg-slate-900 dark:text-white" />
          <p id="email-error" class="mt-1 hidden text-sm text-red-600 peer-user-invalid:block">Please enter a valid email.</p>
        </div>
        <button id="fav" class="focus-ring mt-6 rounded-lg border border-slate-300 px-4 py-2 text-ink aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white dark:text-white"
          [attr.aria-pressed]="fav()" (click)="fav.set(!fav())">♥ Favourite</button>
        <button id="panel" class="focus-ring mt-6 rounded-lg border border-slate-300 px-4 py-2 text-ink data-[state=open]:border-brand data-[state=open]:font-semibold dark:text-white"
          [attr.data-state]="open() ? 'open' : 'closed'" (click)="open.set(!open())">Details: {{ open() ? 'open' : 'closed' }}</button>
      </section>
    </div>
  `,
})
export default class TailwindLab {
  protected readonly cards = CARDS;
  protected readonly badge = STOCK_BADGE;
  protected readonly label = STOCK_LABEL;
  protected readonly theme = inject(Theme);
  protected readonly picked = signal(1);
  protected readonly fav = signal(false);
  protected readonly open = signal(false);

  toggleDark() {
    this.theme.mode.set(this.theme.dark() ? 'light' : 'dark');   // Lesson 82: the app-wide Theme service
  }
}
