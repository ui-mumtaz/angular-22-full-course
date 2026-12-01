import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import ProductViewer, { parsePage } from './product-viewer';

const productUrl = (id: number) => `https://dummyjson.com/products/${id}?select=title,price`;

describe('ProductViewer (httpResource)', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  async function create() {
    const fixture = TestBed.createComponent(ProductViewer);
    fixture.detectChanges();
    await settle();
    return { fixture, cmp: fixture.componentInstance };
  }

  async function settle() {
    await new Promise((r) => setTimeout(r));
    TestBed.tick();
  }

  function flushSearch(total = 0) {
    http.match((r) => r.url.includes('/products/search')).forEach((r) => {
      if (!r.cancelled) r.flush({ products: [], total });
    });
  }

  it('loads product 1, then clears the value when the id changes', async () => {
    const { fixture, cmp } = await create();
    expect(cmp.product.status()).toBe('loading');
    http.expectOne(productUrl(1)).flush({ id: 1, title: 'Essence Mascara Lash Princess', price: 9.99 });
    flushSearch();
    await settle();
    expect(cmp.product.status()).toBe('resolved');
    expect(cmp.product.value()?.title).toBe('Essence Mascara Lash Princess');

    (cmp as unknown as { id: { set(v: number): void } }).id.set(2);
    await settle();
    expect(cmp.product.status()).toBe('loading');
    expect(cmp.product.hasValue()).toBe(false);
    http.expectOne(productUrl(2)).flush({ id: 2, title: 'Eyeshadow Palette with Mirror', price: 19.99 });
    await settle();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Eyeshadow Palette with Mirror');
  });

  it('reload() keeps the old value ("reloading")', async () => {
    const { cmp } = await create();
    http.expectOne(productUrl(1)).flush({ id: 1, title: 'Essence Mascara Lash Princess', price: 9.99 });
    flushSearch();
    await settle();
    cmp.product.reload();
    await settle();
    expect(cmp.product.status()).toBe('reloading');
    expect(cmp.product.hasValue()).toBe(true);
    http.expectOne(productUrl(1)).flush({ id: 1, title: 'Essence Mascara Lash Princess', price: 9.99 });
  });

  it('undefined URL → "idle", no request', async () => {
    const { cmp } = await create();
    http.expectOne(productUrl(1)).flush({ id: 1, title: 'x', price: 1 });
    flushSearch();
    (cmp as unknown as { id: { set(v: number): void } }).id.set(0);
    await settle();
    expect(cmp.product.status()).toBe('idle');
    http.expectNone((r) => r.url.includes('/products/0'));
  });

  it('a 404 puts it in the error state; the guarded template still renders', async () => {
    const { fixture, cmp } = await create();
    http.expectOne(productUrl(1)).flush({ id: 1, title: 'x', price: 1 });
    flushSearch();
    (cmp as unknown as { id: { set(v: number): void } }).id.set(99999);
    await settle();
    http.expectOne(productUrl(99999)).flush({ message: "Product with id '99999' not found" }, { status: 404, statusText: 'Not Found' });
    await settle();
    fixture.detectChanges();
    expect(cmp.product.status()).toBe('error');
    expect(cmp.product.error()).toBeInstanceOf(HttpErrorResponse);
    expect(() => cmp.product.value()).toThrow();
    expect(fixture.nativeElement.textContent).toContain('Could not load product 99999 (404)');
  });

  it('search: request object builds params, defaultValue is shown first, newer requests cancel older ones', async () => {
    const { cmp } = await create();
    http.expectOne(productUrl(1)).flush({ id: 1, title: 'x', price: 1 });
    expect(cmp.search.hasValue()).toBe(true);
    expect(cmp.search.value()).toEqual({ products: [], total: 0 });

    const first = http.expectOne((r) => r.url === 'https://dummyjson.com/products/search');
    expect(first.request.urlWithParams).toBe('https://dummyjson.com/products/search?q=phone&limit=3&select=title');

    cmp.q.set('laptop');
    await settle();
    expect(first.cancelled).toBe(true);
    http.expectOne((r) => r.urlWithParams.includes('q=laptop'))
      .flush({ products: [{ id: 78, title: 'Apple MacBook Pro 14 Inch Space Grey', price: 1999.99 }], total: 5 });
    await settle();
    expect(cmp.search.value().total).toBe(5);
    expect(cmp.search.value().products[0]).toEqual({ id: 78, title: 'Apple MacBook Pro 14 Inch Space Grey' });
  });

  it('parsePage throws on the wrong shape', async () => {
    expect(() => parsePage({ id: 1, title: 'x' })).toThrowError('Unexpected response shape');
    expect(parsePage({ products: [{ id: 1, title: 'a', price: 2 }], total: 1 })).toEqual({ products: [{ id: 1, title: 'a' }], total: 1 });
  });
});
