import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CustomerStore } from './customer.store';
import { CustomerDialogComponent } from './customer-dialog';
import { CustomerEditComponent } from './customer-edit';
import { Customer } from './models';

const SEED: Customer[] = [
  { id: 'c1', name: 'Acme Ltd', email: 'ops@acme.test', status: 'ACTIVE' },
  { id: 'c2', name: 'Globex', email: 'hello@globex.test', status: 'ACTIVE' },
  { id: 'c3', name: 'Initech', email: 'it@initech.test', status: 'BLOCKED' },
];

/**
 * Video "UI State vs. Business State in Angular" — the customers side.
 * activeTab is PAGE state; customers + selection are FEATURE state in CustomerStore.
 */
@Component({
  selector: 'app-customers-page',
  imports: [CustomerDialogComponent, CustomerEditComponent, RouterLink],
  template: `
    <section class="mx-auto max-w-3xl p-6">
      <h1 class="text-2xl font-bold">UI state vs. business state</h1>
      <p class="mt-1 text-slate-600">
        Active customers: <strong data-testid="active-count">{{ store.activeCustomerCount() }}</strong> of {{ store.customers().length }}
        · <a routerLink="orders" class="text-blue-600 underline">Orders page →</a>
      </p>

      <nav class="mt-4 flex gap-2" aria-label="Customer tabs">
        <button type="button" (click)="activeTab.set('details')" [class.font-bold]="activeTab() === 'details'">Details</button>
        <button type="button" (click)="activeTab.set('history')" [class.font-bold]="activeTab() === 'history'">History</button>
      </nav>

      @if (activeTab() === 'details') {
        <ul class="mt-4 divide-y rounded-xl border">
          @for (c of store.customers(); track c.id) {
            <li class="flex items-center gap-3 p-3" [class.bg-amber-50]="c.id === store.selectedCustomer()?.id">
              <button type="button" class="font-semibold" (click)="store.select(c.id)">{{ c.name }}</button>
              <span class="text-sm text-slate-500">{{ c.email }}</span>
              <span class="ml-auto text-xs font-bold">{{ c.status }}</span>
              @if (c.status === 'ACTIVE') {
                <button type="button" class="text-xs text-red-600" (click)="store.block(c.id)">Block</button>
              }
            </li>
          }
        </ul>
        @if (store.selectedCustomer(); as customer) {
          <div class="mt-4">
            <app-customer-dialog>
              <h2 class="mb-3 text-lg font-bold">Edit {{ customer.name }}</h2>
              <app-customer-edit />
            </app-customer-dialog>
          </div>
        }
      } @else {
        <p class="mt-4 text-slate-600">History tab: page state decides what this page shows; nothing outside it cares.</p>
      }
    </section>
  `,
})
export default class CustomersPage {
  protected readonly store = inject(CustomerStore);
  readonly activeTab = signal<'details' | 'history'>('details'); // page state

  constructor() {
    if (!this.store.customers().length) this.store.setCustomers(SEED); // the store keeps data when this page is re-created
  }
}
