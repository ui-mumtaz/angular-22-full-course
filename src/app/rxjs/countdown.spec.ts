import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom, interval, of, toArray } from 'rxjs';
import Countdown, { numbers } from './countdown';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe('Observables (Lesson 58)', () => {
  it('is lazy, delivers sync values inside subscribe, then async ones, then tears down', async () => {
    const log: string[] = [];
    const numbers$ = numbers((l) => log.push(l));
    log.push('created');
    log.push('before subscribe');
    numbers$.subscribe({ next: (v) => log.push(`next ${v}`), complete: () => log.push('complete') });
    log.push('after subscribe');
    await wait(150);
    expect(log).toEqual(['created', 'before subscribe', 'producer started', 'next 1', 'next 2', 'after subscribe', 'next 3', 'complete', 'teardown']);
  });

  it('is cold: every subscriber gets its own run', () => {
    const log: string[] = [];
    const numbers$ = numbers((l) => log.push(l));
    numbers$.subscribe().unsubscribe();
    numbers$.subscribe().unsubscribe();
    expect(log.filter((l) => l === 'producer started').length).toBe(2);
  });

  it('of() emits its values and completes', async () => {
    expect(await firstValueFrom(of(1, 2, 3).pipe(toArray()))).toEqual([1, 2, 3]);
  });

  it('a plain subscribe outlives its component; takeUntilDestroyed does not', async () => {
    const seen = { leak: 0, safe: 0 };
    @Component({ selector: 'app-leak', template: '' })
    class Leaky { constructor() { interval(20).subscribe(() => seen.leak++); } }
    @Component({ selector: 'app-safe', template: '' })
    class Safe { constructor() { interval(20).pipe(takeUntilDestroyed()).subscribe(() => seen.safe++); } }

    const a = TestBed.createComponent(Leaky);
    const b = TestBed.createComponent(Safe);
    await wait(70);
    a.destroy(); b.destroy();
    const at = { ...seen };
    await wait(100);
    expect(seen.safe).toBe(at.safe);
    expect(seen.leak).toBeGreaterThan(at.leak);
  });

  it('Countdown shows the count with the async pipe', async () => {
    const f = TestBed.createComponent(Countdown);
    f.detectChanges();
    await wait(20);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).querySelector('p')?.textContent?.trim()).toBe('10');
    f.destroy();
  });
});
