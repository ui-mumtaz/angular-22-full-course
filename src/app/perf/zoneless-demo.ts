import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, inject, signal } from '@angular/core';

/** Lesson 68: Angular 22 apps run without zone.js, so timers don't schedule change detection. */
@Component({
  selector: 'app-timer-plain',
  template: `<span class="v">{{ n }}</span> <button class="rounded border px-2" (click)="0">check</button>`,
  changeDetection: ChangeDetectionStrategy.Eager,          // even Eager doesn't help: nothing tells Angular the timer ran
})
export class TimerPlain {
  n = 0;
  constructor() { setTimeout(() => (this.n = 5), 1000); }
}

@Component({ selector: 'app-timer-signal', template: `<span class="v">{{ n() }}</span>` })
export class TimerSignal {
  readonly n = signal(0);
  constructor() { setTimeout(() => this.n.set(5), 1000); }  // a signal read in the template schedules an update
}

@Component({ selector: 'app-timer-mark', template: `<span class="v">{{ n }}</span>` })
export class TimerMark {
  n = 0;
  constructor() {
    const cdr = inject(ChangeDetectorRef);
    setTimeout(() => { this.n = 5; cdr.markForCheck(); }, 1000);   // legacy code: markForCheck still works
  }
}

@Component({ selector: 'app-clock', template: `<span class="v">{{ time() }}</span>` })
export class Clock {
  protected readonly time = signal(new Date().toLocaleTimeString());
  constructor() {
    const id = setInterval(() => this.time.set(new Date().toLocaleTimeString()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}

@Component({
  selector: 'app-zoneless-demo',
  imports: [TimerPlain, TimerSignal, TimerMark, Clock],
  template: `
    <h2 class="text-xl font-semibold">Zoneless Angular</h2>
    <div class="mt-4 grid grid-cols-3 gap-4 text-center text-3xl">
      <app-timer-plain /><app-timer-signal /><app-timer-mark />
    </div>
    <p class="mt-4 text-2xl"><app-clock /></p>
  `,
})
export default class ZonelessDemo {}
