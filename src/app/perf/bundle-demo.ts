import { Component, signal } from '@angular/core';
import type { ReportRow } from './report-export';   // a type-only import adds no code

/** Lesson 70: a dynamic import() loads the CSV code on the first click, as its own lazy chunk. */
@Component({
  selector: 'app-bundle-demo',
  template: `
    <h2 class="text-xl font-semibold">Report</h2>
    <button class="mt-2 rounded bg-indigo-600 px-3 py-1 text-white" (click)="exportCsv()">Export CSV</button>
    @if (csv(); as text) { <pre class="mt-2 text-sm">{{ text }}</pre> }
  `,
})
export default class BundleDemo {
  protected readonly csv = signal('');
  private readonly rows: ReportRow[] = [
    { name: 'Keyboard', price: 49.99, qty: 2 },
    { name: 'Mouse', price: 19.5, qty: 1 },
  ];

  async exportCsv(): Promise<void> {
    const { toCsv } = await import('./report-export');   // downloaded here, the first time only
    this.csv.set(toCsv(this.rows));
  }
}
