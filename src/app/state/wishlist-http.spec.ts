import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Notifier, errorInterceptor } from '../http/errors';
import { WishlistStore } from './wishlist.store';
import WishlistPage from './wishlist-page';

const mascara = { id: 1, title: 'Essence Mascara Lash Princess', price: 9.99 };
const URL_1 = 'https://dummyjson.com/products/1?select=title,price';

/** Lesson 79: the real ProductApi and HttpClient, with a fake backend instead of the server. */
describe('WishlistStore over HTTP (Lesson 79)', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([errorInterceptor])), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());   // fails the test if a request was never answered

  it('sends one GET and adds the answer', async () => {
    const store = TestBed.inject(WishlistStore);
    const done = store.add(1);
    const req = http.expectOne(URL_1);
    expect(req.request.method).toBe('GET');
    req.flush(mascara);
    await done;
    expect(store.items()).toEqual([mascara]);
  });

  it('a 404 shows the message from the server', async () => {
    const store = TestBed.inject(WishlistStore);
    const done = store.add(99999);
    http.expectOne((r) => r.url.includes('/products/99999'))
      .flush({ message: "Product with id '99999' not found" }, { status: 404, statusText: 'Not Found' });
    await done;
    expect(store.items()).toEqual([]);
    expect(TestBed.inject(Notifier).messages()).toEqual(["Product with id '99999' not found"]);
  });

  it('a network error shows ONE message, although the interceptor and the store both report it', async () => {
    const store = TestBed.inject(WishlistStore);
    const done = store.add(1);
    http.expectOne(URL_1).error(new ProgressEvent('error'));   // status 0: no connection
    await done;
    expect(TestBed.inject(Notifier).messages()).toEqual(['Check your internet connection.']);
  });

  it('the page shows the total only after the response', async () => {
    const fixture = TestBed.createComponent(WishlistPage);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('app-product-card button').click();
    const req = http.expectOne(URL_1);
    expect(fixture.nativeElement.querySelector('#total').textContent).toBe('0');
    req.flush(mascara);   // answer first: whenStable() waits for the store's pending task
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('#total').textContent).toBe('9.99');
  });
});
