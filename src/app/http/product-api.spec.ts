import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductApi } from './product-api';

describe('ProductApi (HttpClient basics)', () => {
  let api: ProductApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(ProductApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('is cold: no subscribe, no request; two subscribes, two requests', () => {
    const product$ = api.getProduct(2);
    http.expectNone((r) => r.url.includes('/products/2'));
    product$.subscribe();
    product$.subscribe();
    const reqs = http.match((r) => r.url.includes('/products/2'));
    expect(reqs.length).toBe(2);
    reqs.forEach((r) => r.flush({ id: 2, title: 'Eyeshadow Palette with Mirror', price: 19.99 }));
  });

  it('builds query strings with HttpParams', () => {
    api.getPage(3, 10).subscribe();
    const req = http.expectOne((r) => r.url === 'https://dummyjson.com/products');
    expect(req.request.urlWithParams).toBe('https://dummyjson.com/products?limit=3&skip=10&select=title,price');
    req.flush({ products: [], total: 194, skip: 10, limit: 3 });
  });

  it('POST sends the body as JSON', () => {
    let id = 0;
    api.addProduct('Angular Mug', 499).subscribe((p) => (id = p.id));
    const req = http.expectOne('https://dummyjson.com/products/add');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'Angular Mug', price: 499 });
    req.flush({ id: 195, title: 'Angular Mug', price: 499 });
    expect(id).toBe(195);
  });

  it('observe: response gives status and headers', () => {
    let status = 0;
    api.getProductResponse(1).subscribe((res) => (status = res.status));
    http.expectOne((r) => r.url.includes('/products/1')).flush({ id: 1, title: 'Essence Mascara Lash Princess' }, { status: 200, statusText: 'OK' });
    expect(status).toBe(200);
  });

  it('PATCH and DELETE use the right methods', () => {
    api.updatePrice(1, 7.99).subscribe();
    api.deleteProduct(1).subscribe();
    const [patch, del] = http.match((r) => r.url === 'https://dummyjson.com/products/1');
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({ price: 7.99 });
    expect(del.request.method).toBe('DELETE');
    patch.flush({ id: 1, price: 7.99 });
    del.flush({ id: 1, isDeleted: true });
  });
});
