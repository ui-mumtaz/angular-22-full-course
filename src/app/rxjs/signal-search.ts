import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';

/** Lesson 61: signals at both ends, RxJS operators in the middle. */
@Component({
  selector: 'app-signal-search',
  template: `
    <h2 class="text-xl font-semibold">Signal search</h2>
    <input class="mt-4 rounded-lg border border-slate-300 px-3 py-2" placeholder="Search products"
           [value]="q()" (input)="q.set($any($event.target).value)" />
    <ul class="mt-4 space-y-2">
      @for (t of results(); track t) { <li class="rounded-lg border border-slate-200 p-3">{{ t }}</li> }
    </ul>
  `,
})
export default class SignalSearch {
  private readonly http = inject(HttpClient);
  readonly q = signal('');

  /** toSignal: a field (injection context), auto-unsubscribed on destroy, starts with an empty list. */
  readonly results = toSignal(
    toObservable(this.q).pipe(                     // quick changes are combined, like an effect
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((t) =>
        this.http.get<{ products: { title: string }[] }>('https://dummyjson.com/products/search', { params: { q: t, limit: 5, select: 'title' } }).pipe(
          map((r) => r.products.map((p) => p.title)),
          catchError(() => of([] as string[])),   // an error would otherwise throw when results() is read
        ),
      ),
    ),
    { initialValue: [] as string[] },
  );
}
