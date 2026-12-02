import { Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, debounceTime, distinctUntilChanged, exhaustMap, filter, map, of, switchMap } from 'rxjs';

export interface Hit { id: number; title: string; }

/** Lesson 59: a calm search box (debounceTime → distinctUntilChanged → filter → switchMap) and a Save button (exhaustMap). */
@Component({
  selector: 'app-rx-search',
  imports: [ReactiveFormsModule, AsyncPipe],
  template: `
    <h2 class="text-xl font-semibold">RxJS search</h2>
    <input class="mt-4 rounded-lg border border-slate-300 px-3 py-2" [formControl]="q" placeholder="Search (2+ letters)" />
    <ul class="mt-4 space-y-2">
      @for (p of results$ | async; track p.id) { <li class="rounded-lg border border-slate-200 p-3">{{ p.title }}</li> }
    </ul>
    <button class="mt-4 rounded-lg bg-brand px-3 py-1.5 text-white" (click)="save$.next()">Save</button>
    <p class="mt-2 text-sm text-slate-500">saved: {{ saved() }}</p>
  `,
})
export default class RxSearch {
  private readonly http = inject(HttpClient);
  readonly q = new FormControl('', { nonNullable: true });

  readonly results$ = this.q.valueChanges.pipe(
    debounceTime(300),                              // wait until typing stops
    distinctUntilChanged(),                         // skip the same term twice
    filter((t) => t.length >= 2),
    switchMap((t) =>                                // a new term cancels the old request
      this.http.get<{ products: Hit[] }>('https://dummyjson.com/products/search', { params: { q: t, limit: 5, select: 'title' } }).pipe(
        map((r) => r.products),
        catchError(() => of([] as Hit[])),          // INSIDE: one failed request doesn't end the search
      ),
    ),
  );

  readonly save$ = new Subject<void>();
  readonly saved = signal(0);

  constructor() {
    this.save$.pipe(
      exhaustMap(() => this.http.post('https://dummyjson.com/products/add', { title: 'New product' })),   // double clicks ignored while saving
      takeUntilDestroyed(),
    ).subscribe(() => this.saved.update((n) => n + 1));
  }
}
