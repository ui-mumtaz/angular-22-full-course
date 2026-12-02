import { Injector, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { BehaviorSubject, Subject, throwError } from 'rxjs';
import SignalSearch from './signal-search';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isSearch = (r: { url: string }) => r.url === 'https://dummyjson.com/products/search';

describe('toSignal / toObservable (Lesson 61)', () => {
  it('toSignal: undefined first, initialValue, requireSync, NG0601, errors throw on read', () => {
    runInInjectionContext(TestBed.inject(Injector), () => {
      const s$ = new Subject<number>();
      const a = toSignal(s$);
      expect(a()).toBeUndefined();
      s$.next(5);
      expect(a()).toBe(5);
      expect(toSignal(new Subject<number>(), { initialValue: 0 })()).toBe(0);
      expect(toSignal(new BehaviorSubject('guest'), { requireSync: true })()).toBe('guest');
      expect(() => toSignal(new Subject<number>(), { requireSync: true })).toThrow(/NG0601/);
      const broken = toSignal(throwError(() => new Error('boom')));
      expect(() => broken()).toThrow('boom');
    });
  });

  it('toSignal outside an injection context throws NG0203', () => {
    expect(() => toSignal(new Subject<number>())).toThrow(/NG0203/);
  });

  it('toObservable combines quick changes', async () => {
    const got: number[] = [];
    const q = signal(1);
    runInInjectionContext(TestBed.inject(Injector), () => toObservable(q).subscribe((v) => got.push(v)));
    await wait(0); TestBed.tick();
    q.set(2); q.set(3); q.set(4);
    await wait(0); TestBed.tick();
    expect(got).toEqual([1, 4]);
  });
});

describe('SignalSearch', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] }));

  it('typing a word sends one request; a failed request gives an empty list', async () => {
    const http = TestBed.inject(HttpTestingController);
    const c = TestBed.createComponent(SignalSearch).componentInstance;
    expect(c.results()).toEqual([]);
    for (const v of ['p', 'ph', 'pho', 'phon', 'phone']) { c.q.set(v); TestBed.tick(); await wait(30); }
    await wait(350); TestBed.tick();
    const reqs = http.match(isSearch);
    expect(reqs.map((r) => r.request.params.get('q'))).toEqual(['phone']);
    reqs[0].flush({ products: [{ title: 'iPhone 9' }] });
    expect(c.results()).toEqual(['iPhone 9']);

    c.q.set('bad'); TestBed.tick(); await wait(350); TestBed.tick();
    http.expectOne(isSearch).flush(null, { status: 500, statusText: 'Error' });
    expect(c.results()).toEqual([]);
  });
});
