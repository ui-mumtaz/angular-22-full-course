import { Component, afterNextRender, signal } from '@angular/core';

/**
 * Lesson 73: hydration. With SSR this page is rendered on the server, and the browser REUSES that HTML
 * (provideClientHydration() in app.config.ts). Open /hydration with `ng serve` and read the console:
 * "Angular hydrated N component(s) and N node(s)".
 */
@Component({
  selector: 'app-hydration-demo',
  template: `
    <h2 class="text-xl font-semibold">Hydration demo</h2>

    <!-- event replay: presses before Angular has loaded are recorded and played back after hydration -->
    <button id="count" class="mt-4 rounded-lg border border-slate-300 px-3 py-1.5" (click)="count.update((c) => c + 1)">
      clicked {{ count() }}
    </button>

    <!-- valid HTML: write the <tbody> yourself. Without it the browser adds one, the server doesn't → NG0500 -->
    <table class="mt-4">
      <tbody>
        <tr><td class="pr-6">Mouse</td><td>19.50</td></tr>
      </tbody>
    </table>

    <!-- the server and the first browser render show the same text; the browser-only value comes after hydration -->
    <p id="width" class="mt-4 text-sm text-slate-600">{{ width() }}</p>
  `,
})
export default class HydrationDemo {
  protected readonly count = signal(0);
  protected readonly width = signal('loading…');

  constructor() {
    // ✗ @if (isBrowser) { … } @else { … } → no error, but the server's HTML is thrown away and rebuilt
    // ✓ afterNextRender runs only in the browser, after hydration
    afterNextRender(() => this.width.set(`browser: ${innerWidth} px wide`));
  }
}
