import { Service, inject, signal } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, retry, throwError, timer } from 'rxjs';

/** A message users understand. Never show statusText: fetch over HTTP/2 has none ("Unknown Error"). */
export function friendly(err: unknown): string {
  if (!(err instanceof HttpErrorResponse)) return 'The server is too slow. Please try again.';   // e.g. TimeoutError: no status
  if (err.status === 0) return 'Check your internet connection.';
  if (err.status === 401) return 'Please log in again.';
  if (err.status === 404) return err.error?.message ?? 'Not found.';
  if (err.status >= 500) return 'Something went wrong on our side. Please try again.';
  return 'Something went wrong.';
}

/** Only errors that can get better are worth a retry: 5xx and 0 (no connection). */
export const isRetryable = (err: HttpErrorResponse): boolean => err.status >= 500 || err.status === 0;

/** App-wide toasts. */
@Service()
export class Notifier {
  readonly messages = signal<string[]>([]);
  show(message: string): void {
    if (this.messages().includes(message)) return;   // Lesson 79: the error interceptor and a store can report the same error
    this.messages.update((list) => [...list, message]);
  }
  dismiss(index: number): void { this.messages.update((list) => list.filter((_, i) => i !== index)); }
}

/** Retries get requests twice with backoff (500 ms, 1000 ms), only for 5xx and 0. Never retries a post. */
export const retryInterceptor: HttpInterceptorFn = (req, next) =>
  req.method !== 'GET'
    ? next(req)
    : next(req).pipe(
        retry({
          count: 2,
          delay: (err: HttpErrorResponse, attempt) => (isRetryable(err) ? timer(500 * attempt) : throwError(() => err)),
        }),
      );

/** Shows a toast for 401, 0 and 5xx, then RETHROWS so the component still gets the error. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifier = inject(Notifier);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 || err.status === 0 || err.status >= 500) notifier.show(friendly(err));
      return throwError(() => err);
    }),
  );
};
