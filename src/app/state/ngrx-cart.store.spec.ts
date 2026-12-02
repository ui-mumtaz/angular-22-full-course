import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NgrxCartStore, ProductSearchStore } from './ngrx-cart.store';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe('NgRx SignalStore (Lesson 64)', () => {
  beforeEach(() => localStorage.clear());

  it('computes count/total and patchState merges', () => {
    const s = TestBed.inject(NgrxCartStore);
    s.add({ name: 'Mug', price: 499 }); s.add({ name: 'Pen', price: 49 });
    s.setCoupon('SAVE10');
    expect(s.count()).toBe(2);
    expect(s.total()).toBe(548);
    expect(s.items().length).toBe(2);
    expect(s.coupon()).toBe('SAVE10');
  });

  it('onInit loads the saved cart', () => {
    localStorage.setItem('ngrx-cart', '[{"name":"Pen","price":49}]');
    expect(TestBed.inject(NgrxCartStore).count()).toBe(1);
  });

  it('rxMethod: one request per word, loading flag', async () => {
    TestBed.configureTestingModule({ providers: [ProductSearchStore, provideHttpClient(), provideHttpClientTesting()] });
    const store = TestBed.inject(ProductSearchStore); const http = TestBed.inject(HttpTestingController);
    for (const q of ['p', 'ph', 'pho', 'phon', 'phone']) { store.search(q); await wait(30); }
    await wait(350);
    expect(store.loading()).toBe(true);
    const reqs = http.match(() => true);
    expect(reqs.map((r) => r.request.params.get('q'))).toEqual(['phone']);
    reqs[0].flush({ products: [{ title: 'iPhone 9' }] });
    expect(store.titles()).toEqual(['iPhone 9']);
    expect(store.loading()).toBe(false);
  });
});
