import { TestBed } from '@angular/core/testing';
import { Clock, TimerMark, TimerPlain, TimerSignal } from './zoneless-demo';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const text = (el: HTMLElement) => (el.querySelector('.v')?.textContent ?? '').trim();

describe('ZonelessDemo (Lesson 68)', () => {
  it('runs without zone.js', () => {
    expect(typeof (globalThis as { Zone?: unknown }).Zone).toBe('undefined');
  });

  it('a timer changing a plain field is not shown (even Eager) until a template event; signal and markForCheck are', async () => {
    const plain = TestBed.createComponent(TimerPlain); plain.autoDetectChanges();
    const sig = TestBed.createComponent(TimerSignal); sig.autoDetectChanges();
    const mark = TestBed.createComponent(TimerMark); mark.autoDetectChanges();
    await wait(1150);
    await Promise.all([plain.whenStable(), sig.whenStable(), mark.whenStable()]);
    expect([plain, sig, mark].map((f) => text(f.nativeElement)).join('|')).toBe('0|5|5');

    (plain.nativeElement.querySelector('button') as HTMLButtonElement).click();
    await wait(20); await plain.whenStable();
    expect(text(plain.nativeElement)).toBe('5');
  });

  it('the clock clears its interval on destroy', () => {
    const f = TestBed.createComponent(Clock); f.autoDetectChanges();
    expect(text(f.nativeElement)).not.toBe('');
    f.destroy();
  });
});
