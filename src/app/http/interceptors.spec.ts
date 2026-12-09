import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpContext, HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { tap } from 'rxjs';
import { SKIP_AUTH, TokenStore, authInterceptor, baseUrlInterceptor, cacheInterceptor, clearHttpCache } from './interceptors';

function setup(interceptors: HttpInterceptorFn[]) {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(withInterceptors(interceptors)), provideHttpClientTesting()],
  });
  return { http: TestBed.inject(HttpClient), ctrl: TestBed.inject(HttpTestingController) };
}

describe('interceptors', () => {
  beforeEach(() => clearHttpCache());

  it('authInterceptor adds the token from TokenStore, and reads it on every request', () => {
    const { http, ctrl } = setup([authInterceptor]);
    const url = 'https://dummyjson.com/auth/me';
    TestBed.inject(TokenStore).token.set('token-1');
    http.get(url).subscribe();
    expect(ctrl.expectOne(url).request.headers.get('Authorization')).toBe('Bearer token-1');

    TestBed.inject(TokenStore).token.set('token-2');
    http.get(url).subscribe();
    expect(ctrl.expectOne(url).request.headers.get('Authorization')).toBe('Bearer token-2');
    ctrl.verify();
  });

  it('SKIP_AUTH sends that one request without a token', () => {
    const { http, ctrl } = setup([authInterceptor]);
    TestBed.inject(TokenStore).token.set('token-1');
    http.get('https://dummyjson.com/products/1', { context: new HttpContext().set(SKIP_AUTH, true) }).subscribe();
    expect(ctrl.expectOne('https://dummyjson.com/products/1').request.headers.has('Authorization')).toBe(false);
    ctrl.verify();
  });

  it('baseUrlInterceptor turns /api/... into the full dummyjson URL', () => {
    const { http, ctrl } = setup([baseUrlInterceptor]);
    http.get('/api/products/1').subscribe();
    ctrl.expectOne('https://dummyjson.com/products/1');
    ctrl.verify();
  });

  it('cacheInterceptor answers the 2nd get from memory, without a request', () => {
    const { http, ctrl } = setup([cacheInterceptor]);
    const bodies: unknown[] = [];
    http.get('https://dummyjson.com/products/1').subscribe((b) => bodies.push(b));
    ctrl.expectOne('https://dummyjson.com/products/1').flush({ id: 1 });

    http.get('https://dummyjson.com/products/1').subscribe((b) => bodies.push(b));
    ctrl.expectNone('https://dummyjson.com/products/1');               // short-circuit: next() never called
    expect(bodies).toEqual([{ id: 1 }, { id: 1 }]);
    ctrl.verify();
  });

  it('requests run through the array in order, responses come back in reverse', () => {
    const log: string[] = [];
    const named = (name: string): HttpInterceptorFn => (req, next) => {
      log.push(`${name} →`);
      return next(req).pipe(tap({ complete: () => log.push(`${name} ←`) }));
    };
    const { http, ctrl } = setup([named('auth'), named('timing')]);
    http.get('https://httpbin.org/headers').subscribe();
    ctrl.expectOne('https://httpbin.org/headers').flush({});
    expect(log).toEqual(['auth →', 'timing →', 'timing ←', 'auth ←']);
    ctrl.verify();
  });
});
