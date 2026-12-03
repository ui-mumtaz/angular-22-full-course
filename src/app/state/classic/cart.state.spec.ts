import { TestBed } from '@angular/core/testing';
import { Store, createSelector, provideStore } from '@ngrx/store';
import { addItem, cartReducer, clearCart, removeItem, selectItems, selectMostExpensive, selectTotal } from './cart.state';
import ClassicCart from './classic-cart';

describe('Classic NgRx Store (Lesson 65)', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideStore({ cart: cartReducer })] }));

  it('action creators carry a type', () => {
    expect(addItem({ item: { name: 'Mug', price: 499 } }).type).toBe('[Cart] Add Item');
  });

  it('the reducer is pure and returns new objects', () => {
    const start = { items: [] };
    const next = cartReducer(start, addItem({ item: { name: 'Mug', price: 499 } }));
    expect(next).not.toBe(start);
    expect(start.items.length).toBe(0);
    expect(next.items.length).toBe(1);
  });

  it('dispatch three actions → the final total', () => {
    const store = TestBed.inject(Store);
    const total = TestBed.runInInjectionContext(() => store.selectSignal(selectTotal));
    store.dispatch(addItem({ item: { name: 'Mug', price: 499 } }));
    store.dispatch(addItem({ item: { name: 'Pen', price: 49 } }));
    store.dispatch(removeItem({ index: 1 }));
    expect(total()).toBe(499);
    store.dispatch(clearCart());
    expect(total()).toBe(0);
  });

  it('selectors are memoized: the calculation runs once per new input', () => {
    let runs = 0;
    const selectCounted = createSelector(selectItems, (items) => { runs++; return items.length; });
    const store = TestBed.inject(Store);
    const s = TestBed.runInInjectionContext(() => store.selectSignal(selectCounted));
    s(); s(); s();
    expect(runs).toBe(1);
    store.dispatch({ type: '[Other] Unrelated' }); s();
    expect(runs).toBe(1);
    store.dispatch(clearCart()); s();
    expect(runs).toBe(2);
    expect(selectMostExpensive.projector([{ name: 'Mug', price: 499 }, { name: 'Pen', price: 49 }])?.name).toBe('Mug');
  });

  it('the component shows the total from selectSignal', () => {
    const f = TestBed.createComponent(ClassicCart);
    f.componentInstance.add({ name: 'Mug', price: 499 });
    f.componentInstance.add({ name: 'Pen', price: 49 });
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).textContent).toContain('548');
  });
});
