import { Component, computed, signal } from '@angular/core';

interface Row { id: number; name: string }
const freshRows = (): Row[] => Array.from({ length: 1000 }, (_, i) => ({ id: i, name: `Product ${i}` }));

/** Lesson 71: heavy work in a template method vs computed(), and @for track by object vs by id. */
@Component({
  selector: 'app-profiling-demo',
  template: `
    <h2>Profiling</h2>

    <button id="add" (click)="count.update((c) => c + 1)">Add one</button>
    <p id="slow">method: {{ slowTotal() }} · clicks: {{ count() }}</p>
    <p id="fast">computed: {{ total() }}</p>

    <button id="refresh" (click)="rows.set(fresh())">Refresh list</button>
    <button id="mode" (click)="byId.update((v) => !v)">{{ byId() ? 'track row.id' : 'track row' }}</button>
    <ul id="list">
      @if (byId()) {
        @for (row of rows(); track row.id) { <li>{{ row.name }}</li> }
      } @else {
        @for (row of rows(); track row) { <li>{{ row.name }}</li> }
      }
    </ul>
  `,
})
export default class ProfilingDemo {
  readonly count = signal(0);
  readonly rows = signal(freshRows());
  readonly byId = signal(false);
  protected readonly fresh = freshRows;

  slowCalls = 0;
  computedRuns = 0;

  /** Slow: a method in the template runs on every check of this component. */
  slowTotal(): number {
    this.slowCalls++;
    return heavySum();
  }

  /** Fast: computed runs once, then only when a signal it reads changes (it reads none here). */
  readonly total = computed(() => {
    this.computedRuns++;
    return heavySum();
  });
}

function heavySum(): number {
  let t = 0;
  for (let i = 0; i < 3_000_000; i++) t += i % 7;
  return t;
}
