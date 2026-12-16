import { Injectable, computed, signal } from '@angular/core';
import { Customer } from './models';

/**
 * Level 3: FEATURE state. Business state belongs to the feature, not to the screen that renders it today.
 * Provided on the feature's parent route (see ownership.routes.ts), so it lives while the user is in this area.
 */
@Injectable()
export class CustomerStore {
  // private: no component can write to it directly
  private readonly _customers = signal<Customer[]>([]);
  private readonly _selectedId = signal<string | null>(null);

  // read-only views: consumers can read and react, but not set
  readonly customers = this._customers.asReadonly();
  readonly selectedCustomer = computed(() => this._customers().find((c) => c.id === this._selectedId()) ?? null);

  // derived state: never owned, always computed from the one source of truth
  readonly activeCustomers = computed(() => this._customers().filter((c) => c.status === 'ACTIVE'));
  readonly activeCustomerCount = computed(() => this.activeCustomers().length);

  // the only doors for writes
  setCustomers(data: Customer[]) {
    this._customers.set(data);
  }

  select(id: string | null) {
    this._selectedId.set(id);
  }

  /** in a real app: call the API first, then update the signal with what the server accepted */
  saveEmail(id: string, email: string) {
    this._customers.update((list) => list.map((c) => (c.id === id ? { ...c, email } : c)));
  }

  block(id: string) {
    this._customers.update((list) => list.map((c) => (c.id === id ? { ...c, status: 'BLOCKED' as const } : c)));
  }
}
