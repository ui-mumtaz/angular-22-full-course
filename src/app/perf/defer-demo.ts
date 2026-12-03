import { Component } from '@angular/core';
import { ReviewsChart } from './reviews-chart';

/** Lesson 69: @defer loads the reviews chart only when its placeholder scrolls into view. */
@Component({
  selector: 'app-defer-demo',
  imports: [ReviewsChart],   // used ONLY inside @defer below, so it is split into its own chunk
  template: `
    <h2 class="text-xl font-semibold">Product</h2>
    <p class="mt-2 h-[120vh] text-slate-500">Scroll down for the reviews…</p>

    @defer (on viewport; prefetch on idle) {
      <app-reviews-chart />
    } @placeholder (minimum 500ms) {
      <p class="placeholder">Reviews chart</p>
    } @loading (after 100ms; minimum 1s) {
      <p class="loading">Loading…</p>
    } @error {
      <p class="error">Could not load the chart.</p>
    }
  `,
})
export default class DeferDemo {}
