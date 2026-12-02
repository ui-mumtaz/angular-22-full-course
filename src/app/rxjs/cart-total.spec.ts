import { Injector, effect, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import CartTotal from './cart-total';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe('RxJS vs signals (Lesson 62)', () => {
  it('computed shows no in-between value; raw combineLatest does; debounceTime(0) fixes it', async () => {
    const c = TestBed.createComponent(CartTotal).componentInstance;
    const sig: number[] = []; const raw: number[] = []; const fixed: number[] = [];
    runInInjectionContext(TestBed.inject(Injector), () => effect(() => sig.push(c.total())));
    c.rawTotal$.subscribe((t) => raw.push(t));
    c.total$.subscribe((t) => fixed.push(t));
    TestBed.tick(); await wait(10);
    c.change();
    TestBed.tick(); await wait(10);
    expect(sig).toEqual([100, 600]);
    expect(raw).toEqual([100, 200, 600]);       // 200 = new price × old quantity
    expect(fixed).toEqual([100, 600]);
  });
});
