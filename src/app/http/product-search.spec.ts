import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import ProductSearch from './product-search';

const isSearch = (q: string) => (r: { url: string }) => r.url.startsWith(`https://dummyjson.com/products/search?q=${q}&`);
const wait = (ms = 0) => new Promise((r) => setTimeout(r, ms));

describe('ProductSearch (loading, content, empty, error)', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  async function create() {
    const fixture = TestBed.createComponent(ProductSearch);
    fixture.detectChanges();
    await settle(fixture);
    return { fixture, cmp: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
  }

  async function settle(fixture: { detectChanges(): void }) {
    await wait();
    TestBed.tick();
    fixture.detectChanges();
  }

  it('shows the skeleton, then the list', async () => {
    const { fixture, el } = await create();
    expect(el.querySelectorAll('.animate-pulse').length).toBe(3);
    http.expectOne(isSearch('laptop')).flush({ products: [{ id: 78, title: 'Apple MacBook Pro 14 Inch Space Grey', price: 1999.99 }], total: 5 });
    await settle(fixture);
    expect(el.querySelector('li')?.textContent).toContain('Apple MacBook Pro');
    expect(el.querySelector('.animate-pulse')).toBeNull();
  });

  it('shows a real empty state', async () => {
    const { fixture, el } = await create();
    http.expectOne(isSearch('laptop')).flush({ products: [], total: 0 });
    await settle(fixture);
    expect(el.textContent).toContain('No products match "laptop"');
  });

  it('Retry after an error shows the skeleton, not a blank screen', async () => {
    const { fixture, cmp, el } = await create();
    http.expectOne(isSearch('laptop')).flush(null, { status: 500, statusText: 'Error' });
    await settle(fixture);
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Something went wrong on our side');

    cmp.list.reload();
    await settle(fixture);
    expect(cmp.list.status()).toBe('reloading');
    expect(cmp.list.hasValue()).toBe(false);
    expect(el.querySelectorAll('.animate-pulse').length).toBe(3);      // ← a status() @switch showed nothing here
    http.expectOne(isSearch('laptop')).flush({ products: [], total: 0 });
  });

  it('reload() twice sends one request (the second returns false)', async () => {
    const { fixture, cmp } = await create();
    http.expectOne(isSearch('laptop')).flush({ products: [], total: 0 });
    await settle(fixture);
    expect(cmp.list.reload()).toBe(true);
    expect(cmp.list.reload()).toBe(false);
    await settle(fixture);
    expect(http.match(isSearch('laptop')).length).toBe(1);
  });

  it('debounces typing: one request per word', async () => {
    const { fixture, cmp } = await create();
    http.expectOne(isSearch('laptop')).flush({ products: [], total: 0 });
    for (const v of ['p', 'ph', 'pho', 'phon', 'phone']) {
      cmp.qInput.set(v);
      await settle(fixture);
    }
    await wait(350);
    await settle(fixture);
    expect(http.match((r) => r.url.includes('/products/search')).map((r) => r.request.url)).toEqual([
      'https://dummyjson.com/products/search?q=phone&limit=5&select=title,price',
    ]);
  });
});
