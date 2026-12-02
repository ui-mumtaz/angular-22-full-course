import { Component, computed, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { BehaviorSubject, combineLatest, debounceTime, map } from 'rxjs';

/**
 * Lesson 62: the same cart total, twice.
 * computed() never shows an in-between value; combineLatest() emits on every source change
 * (new price × OLD quantity) unless the values are allowed to settle first (debounceTime(0)).
 */
@Component({
  selector: 'app-cart-total',
  imports: [AsyncPipe],
  template: `
    <h2 class="text-xl font-semibold">Cart total: signals vs RxJS</h2>
    <button class="mt-4 rounded-lg border border-slate-300 px-3 py-1.5" (click)="change()">Price 200, quantity 3</button>
    <p class="mt-4">signals: <strong>{{ total() }}</strong></p>
    <p class="mt-1">RxJS: <strong>{{ total$ | async }}</strong></p>
  `,
})
export default class CartTotal {
  readonly price = signal(100);
  readonly qty = signal(1);
  readonly total = computed(() => this.price() * this.qty());

  readonly price$ = new BehaviorSubject(100);
  readonly qty$ = new BehaviorSubject(1);
  readonly rawTotal$ = combineLatest([this.price$, this.qty$]).pipe(map(([p, q]) => p * q));   // 100, 200, 600
  readonly total$ = combineLatest([this.price$, this.qty$]).pipe(debounceTime(0), map(([p, q]) => p * q));   // 100, 600

  change(): void {
    this.price.set(200); this.qty.set(3);
    this.price$.next(200); this.qty$.next(3);
  }
}
