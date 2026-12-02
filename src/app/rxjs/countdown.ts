import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subject, interval, map, takeUntil, takeWhile, timer } from 'rxjs';

/** Lesson 58: a hand-made observable (lazy, cold, with a teardown). */
export function numbers(log: (line: string) => void): Observable<number> {
  return new Observable<number>((subscriber) => {
    log('producer started');                 // runs on EVERY subscribe (cold), never before (lazy)
    subscriber.next(1);
    subscriber.next(2);
    const t = setTimeout(() => {
      subscriber.next(3);
      subscriber.complete();
    }, 100);
    return () => {                            // teardown: on complete, error or unsubscribe
      clearTimeout(t);
      log('teardown');
    };
  });
}

/** The practice task: 10 → 0 with the async pipe, plus a Stop button. */
@Component({
  selector: 'app-countdown',
  imports: [AsyncPipe],
  template: `
    <h2 class="text-xl font-semibold">Countdown</h2>
    <p class="mt-4 text-5xl font-bold text-brand">{{ count$ | async }}</p>
    <p class="mt-2 text-sm text-slate-500">seconds on this page: {{ seconds }}</p>
    <button class="mt-4 rounded-lg border border-slate-300 px-3 py-1.5" (click)="stop$.next()">Stop</button>
  `,
})
export default class Countdown {
  protected readonly stop$ = new Subject<void>();

  /** async pipe: subscribes, shows the latest value, unsubscribes on destroy. */
  protected readonly count$ = timer(0, 1000).pipe(
    map((i) => 10 - i),
    takeWhile((n) => n >= 0),
    takeUntil(this.stop$),
  );

  seconds = 0;

  constructor() {
    interval(1000)
      .pipe(takeUntilDestroyed())             // without this, the subscription outlives the component (a leak)
      .subscribe(() => this.seconds++);
  }
}
