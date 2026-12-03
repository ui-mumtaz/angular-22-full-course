import { Component } from '@angular/core';

/** A "heavy" component: with @defer it lands in its own lazy chunk. */
@Component({
  selector: 'app-reviews-chart',
  template: `
    <figure class="chart rounded-lg border border-slate-200 p-4">
      <figcaption class="font-semibold">Reviews</figcaption>
      @for (bar of bars; track bar.stars) {
        <div class="mt-2 flex items-center gap-2">
          <span class="w-10">{{ bar.stars }}★</span>
          <span class="h-3 rounded bg-amber-400" [style.width.%]="bar.share"></span>
        </div>
      }
    </figure>
  `,
})
export class ReviewsChart {
  protected readonly bars = [
    { stars: 5, share: 62 }, { stars: 4, share: 21 }, { stars: 3, share: 9 }, { stars: 2, share: 5 }, { stars: 1, share: 3 },
  ];
}
