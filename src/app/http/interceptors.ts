import { Service, inject, signal } from '@angular/core';
import { HttpContextToken, HttpErrorResponse, HttpEventType, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, from, of, switchMap, tap, throwError } from 'rxjs';
import { AuthService } from '../auth';

/** Per-request flag: `new HttpContext().set(SKIP_AUTH, true)` sends that one request without a token. */
export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);

/** Our own API. Only requests to this origin get the token. */
export const API = 'https://dummyjson.com';

/** Where the token lives: null while nobody is logged in. */
@Service()
export class TokenStore {
  readonly token = signal<string | null>(null);
}

/** True only for full URLs on our API's origin (a relative URL or another site: false). */
export function isOurApi(url: string): boolean {
  try {
    return new URL(url).origin === API;
  } catch {
    return false;
  }
}

/**
 * Adds `Authorization: Bearer <token>`, but only when there is a token, only for our API,
 * and not when the request asks for SKIP_AUTH. A 401 from our API means the session is over.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(TokenStore);
  const token = store.token();
  if (!token || req.context.get(SKIP_AUTH) || !isOurApi(req.url)) {
    return next(req);                                        // pass it on unchanged
  }
  const auth = inject(AuthService);                          // inject() here, not inside catchError (NG0203)
  const router = inject(Router);
  const authed = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  return next(authed).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse) || err.status !== 401) return throwError(() => err);
      // Lesson 18.4: send the request again with the token we have NOW, never with the old `authed`
      const retry = () => next(req.clone({ setHeaders: { Authorization: `Bearer ${store.token()}` } }));
      if (store.token() && store.token() !== token) return retry();   // another request already refreshed
      return from(auth.refresh()).pipe(                               // all callers share ONE refresh
        catchError(() => {                                            // only a failed REFRESH ends the session
          auth.logout();
          router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
          return throwError(() => err);                               // the caller still sees the 401
        }),
        switchMap(retry),
      );
    }),
  );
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
  if (req.method !== 'GET' || req.headers.has('Authorization')) return next(req);   // private answers: never cached
  const hit = cache.get(req.urlWithParams);
  if (hit) return of(hit.clone());
  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) cache.set(req.urlWithParams, event);
    }),
  );
};
