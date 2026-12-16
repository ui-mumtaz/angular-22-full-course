import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CustomerStore } from './customer.store';
import { CustomerEditComponent } from './customer-edit';
import { CustomerDialogComponent } from './customer-dialog';
import OrdersPage from './orders-page';
import { OrdersApi, OrdersStore } from './orders.store';
import { SessionStore } from './session.store';
import { Customer, Order } from './models';

const customers: Customer[] = [
  { id: 'c1', name: 'Acme Ltd', email: 'ops@acme.test', status: 'ACTIVE' },
  { id: 'c2', name: 'Globex', email: 'hello@globex.test', status: 'ACTIVE' },
  { id: 'c3', name: 'Initech', email: 'it@initech.test', status: 'BLOCKED' },
];
const orders: Order[] = [
  { id: '1042', customer: 'Acme Ltd', total: 1280, status: 'PENDING' },
  { id: '1043', customer: 'Globex', total: 640, status: 'APPROVED' },
];

describe('UI state vs. business state (video)', () => {
  it('derived state follows its one source of truth: no sync bugs', () => {
    TestBed.configureTestingModule({ providers: [CustomerStore] });
    const store = TestBed.inject(CustomerStore);
    store.setCustomers(customers);
    expect(store.activeCustomerCount()).toBe(2);
    store.block('c1');
    expect(store.activeCustomers().map((c) => c.id)).toEqual(['c2']);
    expect(store.activeCustomerCount()).toBe(1);
  });

  it('a dialog flag is component state that starts closed in every new instance', () => {
    const first = TestBed.createComponent(CustomerDialogComponent).componentInstance;
    first.open();
    expect(first.isOpen()).toBe(true);
    expect(TestBed.createComponent(CustomerDialogComponent).componentInstance.isOpen()).toBe(false);
  });

  it('a form draft stays UI state until Save, and resets for another customer', () => {
    TestBed.configureTestingModule({ providers: [CustomerStore] });
    const store = TestBed.inject(CustomerStore);
    store.setCustomers(customers);
    store.select('c1');
    const edit = TestBed.createComponent(CustomerEditComponent).componentInstance;
    edit.draftEmail.set('new@acme.test');
    expect(store.selectedCustomer()?.email).toBe('ops@acme.test');   // nobody else sees the draft
    edit.save();
    expect(store.selectedCustomer()?.email).toBe('new@acme.test');   // now it is business state
    store.select('c2');
    expect(edit.draftEmail()).toBe('hello@globex.test');              // linkedSignal reset
  });

  it('Orders page: page state filters and selects by id, the store owns the rule', () => {
    TestBed.configureTestingModule({
      providers: [OrdersStore, { provide: OrdersApi, useValue: { list: () => of(orders), approve: () => of({ ...orders[0], status: 'APPROVED' }) } }],
    });
    const page = TestBed.createComponent(OrdersPage).componentInstance;
    const store = TestBed.inject(OrdersStore);
    expect(page.visibleOrders().length).toBe(2);
    page.searchTerm.set('glob');
    expect(page.visibleOrders().map((o) => o.id)).toEqual(['1043']);
    page.selectedOrderId.set('1042');
    expect(page.selectedOrder()?.customer).toBe('Acme Ltd');
    expect(store.canApprove()).toBe(true);
    TestBed.inject(SessionStore).setUser({ id: 'u2', name: 'Viewer', roles: [] });
    expect(store.canApprove()).toBe(false);
    store.approve('1042');
    expect(page.selectedOrder()?.status).toBe('APPROVED');            // derived from the id: never stale
  });
});
