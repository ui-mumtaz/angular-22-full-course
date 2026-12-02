import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom, interval, of, filter, map, scan, take, tap, toArray } from 'rxjs';
import RxSearch, { Hit } from './rx-search';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isSearch = (r: { url: string }) => r.url === 'https://dummyjson.com/products/search';

describe('RxJS operators (Lesson 59)', () => {
  it('filter + map, tap, take, scan', async () => {
    expect(await firstValueFrom(of(1, 2, 3, 4, 5).pipe(filter((n) => n % 2 === 1), map((n) => n * 10), toArray()))).toEqual([10, 30, 50]);
    const seen: number[] = [];
    expect(await firstValueFrom(of(1, 2).pipe(tap((v) => seen.push(v)), map((v) => v + 100), toArray()))).toEqual([101, 102]);
    expect(seen).toEqual([1, 2]);
    expect(await firstValueFrom(interval(5).pipe(take(3), toArray()))).toEqual([0, 1, 2]);
    expect(await firstValueFrom(of(5, 10, 20).pipe(scan((s, n) => s + n, 0), toArray()))).toEqual([5, 15, 35]);
  });
});

describe('RxSearch', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  function setup() {
    const cmp = TestBed.createComponent(RxSearch).componentInstance;
    const got: Hit[][] = [];
    const sub = cmp.results$.subscribe((r) => got.push(r));
    return { cmp, got, sub };
  }

  it('debounces typing into one request, and switchMap cancels the older one', async () => {
    const { cmp, sub } = setup();
    for (const v of ['p', 'ph', 'pho', 'phon', 'phone']) { cmp.q.setValue(v); await wait(20); }
    await wait(320);
    // one search per subscriber (results$ is cold: the template's async pipe + this test), never one per letter
    const first = http.match(isSearch);
    expect(new Set(first.map((r) => r.request.params.get('q')))).toEqual(new Set(['phone']));
    cmp.q.setValue('laptop');
    await wait(320);
    expect(first.every((r) => r.cancelled)).toBe(true);    // the "phone" requests were cancelled
    http.match(isSearch).forEach((r) => r.flush({ products: [] }));
    sub.unsubscribe();
  });

  it('a failed request does not end the search (catchError inside switchMap)', async () => {
    const { cmp, got, sub } = setup();
    cmp.q.setValue('bad'); await wait(320);
    http.match(isSearch).forEach((r) => r.flush(null, { status: 500, statusText: 'Error' }));
    cmp.q.setValue('laptop'); await wait(320);
    http.match(isSearch).forEach((r) => r.flush({ products: [{ id: 78, title: 'Apple MacBook Pro 14 Inch Space Grey' }] }));
    expect(got).toEqual([[], [{ id: 78, title: 'Apple MacBook Pro 14 Inch Space Grey' }]]);
    expect(sub.closed).toBe(false);
    sub.unsubscribe();
  });

  it('exhaustMap ignores a double click while saving', () => {
    const cmp = TestBed.createComponent(RxSearch).componentInstance;
    cmp.save$.next(); cmp.save$.next();
    const posts = http.match((r) => r.method === 'POST');
    expect(posts.length).toBe(1);
    posts[0].flush({ id: 195 });
    expect(cmp.saved()).toBe(1);
  });
});
