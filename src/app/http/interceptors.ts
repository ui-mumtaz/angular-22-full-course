import { Service, inject, signal } from '@angular/core';
import { HttpContextToken, HttpEventType, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, tap } from 'rxjs';

/** Per-request flag: `new HttpContext().set(SKIP_AUTH, true)` sends that one request without a token. */
export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);

/** Where the token lives. A real app sets it after login. */
@Service()
export class TokenStore {
  readonly token = signal('demo-token');
}

/** Adds `Authorization: Bearer <token>` to every request (requests are immutable → clone). */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_AUTH)) {
    return next(req);                                        // public request: pass it on unchanged
  }
  const store = inject(TokenStore);                          // inject() works inside an interceptor
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${store.token()}` } }));
};

/** Logs how long each request takes, by looking at the response on its way back. */
export const timingInterceptor: HttpInterceptorFn = (req, next) => {
  const start = performance.now();
  return next(req).pipe(
    tap((event) => {
      if (event.type === HttpEventType.Response) {
        console.log(`${req.method} ${req.urlWithParams}: ${Math.round(performance.now() - start)} ms`);
      }
    }),
  );
};

/** Short paths like `/api/products/1` → `https://dummyjson.com/products/1`. */
export const baseUrlInterceptor: HttpInterceptorFn = (req, next) =>
  req.url.startsWith('/api/')
    ? next(req.clone({ url: 'https://dummyjson.com' + req.url.slice(4) }))
    : next(req);

const cache = new Map<string, HttpResponse<unknown>>();
export const clearHttpCache = (): void => cache.clear();

/**
 * Answers get requests from memory. On a hit it returns `of(...)` and never calls `next()`,
 * so the interceptors after it (and the server) are skipped: keep it AFTER authInterceptor.
 */
export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET') return next(req);
  const hit = cache.get(req.urlWithParams);
  if (hit) return of(hit.clone());
  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) cache.set(req.urlWithParams, event);
    }),
  );
};
