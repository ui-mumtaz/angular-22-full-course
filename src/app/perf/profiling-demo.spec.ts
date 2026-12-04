import { Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import ProfilingDemo from './profiling-demo';

describe('ProfilingDemo (Lesson 71)', () => {
  it('the template method runs on every click, computed runs once', async () => {
    const fixture = TestBed.createComponent(ProfilingDemo);
    await fixture.whenStable();
    const demo = fixture.componentInstance;
    const slowBefore = demo.slowCalls;
    expect(demo.computedRuns).toBe(1);

    const add = fixture.nativeElement.querySelector('#add') as HTMLButtonElement;
    for (let i = 0; i < 5; i++) { add.click(); await fixture.whenStable(); }

    expect(demo.slowCalls - slowBefore).toBeGreaterThanOrEqual(5);
    expect(demo.computedRuns).toBe(1);
    expect(fixture.nativeElement.querySelector('#slow').textContent).toContain('clicks: 5');
  });

  it('track row rebuilds the list on refresh, track row.id keeps the same elements', async () => {
    const fixture = TestBed.createComponent(ProfilingDemo);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const refresh = el.querySelector('#refresh') as HTMLButtonElement;

    let first = el.querySelector('#list li');
    refresh.click(); await fixture.whenStable();
    expect(el.querySelectorAll('#list li').length).toBe(1000);
    expect(el.querySelector('#list li')).not.toBe(first);   // track row: new objects → new elements

    (el.querySelector('#mode') as HTMLButtonElement).click(); await fixture.whenStable();
    first = el.querySelector('#list li');
    refresh.click(); await fixture.whenStable();
    expect(el.querySelector('#list li')).toBe(first);       // track row.id: same elements kept
  }, 15_000);   // renders 1,000 rows several times: slow with coverage on a busy machine
});

@Component({ selector: 'app-rerun', template: `<p>{{ total() }} · {{ count() }}</p>` })
class Rerun {
  readonly prices = signal([10, 20]);
  readonly count = signal(0);
  runs = 0;
  readonly total = computed(() => { this.runs++; return this.prices().reduce((a, b) => a + b, 0); });
}

describe('computed reruns only when a signal it reads changes (Lesson 71)', () => {
  it('1 run, still 1 after unrelated changes, 2 after prices change', async () => {
    const f = TestBed.createComponent(Rerun);
    await f.whenStable();
    expect(f.componentInstance.runs).toBe(1);
    for (let i = 0; i < 5; i++) { f.componentInstance.count.update((c) => c + 1); await f.whenStable(); }
    expect(f.componentInstance.runs).toBe(1);
    f.componentInstance.prices.update((p) => [...p, 30]);
    await f.whenStable();
    expect(f.componentInstance.runs).toBe(2);
    expect(f.nativeElement.textContent).toContain('60 · 5');
  });
});
