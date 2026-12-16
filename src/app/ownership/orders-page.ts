import { Component, computed, inject, input, output, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Order } from './models';
import { OrdersStore } from './orders.store';
import { SessionStore } from './session.store';

/** A simple table: data in through input(), clicks out through output(). It owns nothing. */
@Component({
  selector: 'app-orders-table',
  imports: [CurrencyPipe],
  template: `
    <table class="w-full">
      <tbody>
        @for (o of orders(); track o.id) {
          <tr class="cursor-pointer border-b" [class.bg-amber-50]="o.id === selectedId()" (click)="select.emit(o.id)">
            <td class="p-2 font-mono text-slate-500">#{{ o.id }}</td>
            <td class="p-2 font-semibold">{{ o.customer }}</td>
            <td class="p-2 text-right">{{ o.total | currency }}</td>
            <td class="p-2 text-xs font-bold">{{ o.status }}</td>
          </tr>
        } @empty {
          <tr><td class="p-2 text-slate-500">No orders match.</td></tr>
        }
      </tbody>
    </table>
  `,
})
export class OrdersTable {
  readonly orders = input.required<readonly Order[]>();
  readonly selectedId = input<string | null>(null);
  readonly select = output<string>();
}

/**
 * The Orders page from the video: 5 values, 4 owners, 1 global.
 * searchTerm + selectedOrderId = PAGE state; orders + canApprove = ORDERS FEATURE state; user = APPLICATION state.
 */
@Component({
  selector: 'app-orders-page',
  imports: [OrdersTable, CurrencyPipe],
  template: `
    <section class="mx-auto max-w-4xl p-6">
      <header class="flex items-center">
        <h1 class="text-2xl font-bold">Orders</h1>
        <span class="ml-auto text-sm font-semibold">{{ session.user()?.name ?? 'Guest' }}</span>
      </header>
      <input
        class="mt-4 w-80 rounded-lg border border-slate-300 px-3 py-2"
        placeholder="Search orders"
        aria-label="Search orders"
        [value]="searchTerm()"
        (input)="searchTerm.set($any($event.target).value)"
      />
      <div class="mt-4 grid grid-cols-[1fr_16rem] gap-4">
        <app-orders-table [orders]="visibleOrders()" [selectedId]="selectedOrderId()" (select)="selectedOrderId.set($event)" />
        @if (selectedOrder(); as order) {
          <aside class="rounded-xl border p-4" data-testid="detail">
            <h2 class="font-bold">Order #{{ order.id }}</h2>
            <p class="text-sm text-slate-600">{{ order.customer }} · {{ order.total | currency }}</p>
            @if (store.canApprove() && order.status === 'PENDING') {
              <button type="button" class="mt-4 rounded-lg bg-emerald-700 px-4 py-2 font-bold text-white" (click)="store.approve(order.id)">Approve</button>
            }
          </aside>
        }
      </div>
    </section>
  `,
})
export default class OrdersPage {
  protected readonly store = inject(OrdersStore);
  protected readonly session = inject(SessionStore);

  readonly searchTerm = signal('');                       // page state (or ?q= in the URL if it must be shareable)
  readonly selectedOrderId = signal<string | null>(null); // page state: the id, never a copy of the order

  readonly visibleOrders = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    return this.store.orders().filter((o) => o.customer.toLowerCase().includes(q));
  });
  /** derived from the id + the list, so it can never show stale data after a reload */
  readonly selectedOrder = computed(() => this.store.orders().find((o) => o.id === this.selectedOrderId()) ?? null);

  constructor() {
    this.store.load();
  }
}
