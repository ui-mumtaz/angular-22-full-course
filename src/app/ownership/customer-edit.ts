import { Component, inject, linkedSignal } from '@angular/core';
import { CustomerStore } from './customer.store';

/**
 * The grey zone: a form draft is UI state until Save.
 * The draft starts from the store's customer and resets when a different customer is selected,
 * but other screens never see it until save() succeeds.
 */
@Component({
  selector: 'app-customer-edit',
  template: `
    <label class="block text-sm font-semibold text-slate-600" for="draft-email">New email</label>
    <input
      id="draft-email"
      class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
      [value]="draftEmail()"
      (input)="draftEmail.set($any($event.target).value)"
    />
    <button type="button" class="mt-3 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white" (click)="save()">Save</button>
  `,
})
export class CustomerEditComponent {
  private readonly store = inject(CustomerStore);
  readonly draftEmail = linkedSignal(() => this.store.selectedCustomer()?.email ?? '');

  save() {
    const customer = this.store.selectedCustomer();
    if (customer) this.store.saveEmail(customer.id, this.draftEmail()); // in a real app: after the API succeeds
  }
}
