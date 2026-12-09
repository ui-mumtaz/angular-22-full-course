import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService, isExpired } from './auth';
import { API, TokenStore, authInterceptor, cacheInterceptor, clearHttpCache, isOurApi } from './http/interceptors';

describe('auth interceptor (Lesson 84)', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;
  let tokens: TokenStore;

  beforeEach(() => {
    localStorage.clear();
    clearHttpCache();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor, cacheInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
    tokens = TestBed.inject(TokenStore);
  });
  afterEach(() => ctrl.verify());

  it('nobody logged in: no Authorization header, not even on the login request', () => {
    expect(tokens.token()).toBeNull();
    http.post(`${API}/auth/login`, { username: 'emilys', password: 'emilyspass' }).subscribe();
    expect(ctrl.expectOne(`${API}/auth/login`).request.headers.has('Authorization')).toBe(false);
  });

  it('the token goes only to our API, never to other sites', () => {
    tokens.token.set('token-1');
    http.get(`${API}/auth/me`).subscribe();
    http.get('https://httpbin.org/headers').subscribe();
    expect(ctrl.expectOne(`${API}/auth/me`).request.headers.get('Authorization')).toBe('Bearer token-1');
    expect(ctrl.expectOne('https://httpbin.org/headers').request.headers.has('Authorization')).toBe(false);
  });

  it('isOurApi compares the origin, so look-alike hosts are not ours', () => {
    expect(isOurApi('https://dummyjson.com/auth/me')).toBe(true);
    expect(isOurApi('https://dummyjson.com.evil.example/steal')).toBe(false);
    expect(isOurApi('https://dummyjson.com@evil.example/steal')).toBe(false);
    expect(isOurApi('/api/products/1')).toBe(false);
  });

  it('a 401 and no refresh token: logs out and goes to /login with the return URL', async () => {
    const auth = TestBed.inject(AuthService);
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    auth.signInAs('Emily', 'admin');
    tokens.token.set('token-1');
    localStorage.setItem('token', 'token-1');

    let status = 0;
    http.get(`${API}/auth/me`).subscribe({ error: (e) => (status = e.status) });
    ctrl.expectOne(`${API}/auth/me`).flush({ message: 'Token Expired!' }, { status: 401, statusText: 'Unauthorized' });

    await vi.waitFor(() => expect(status).toBe(401));   // Lesson 18.4: after the (failed) refresh attempt
    expect(auth.isLoggedIn()).toBe(false);
    expect(tokens.token()).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/' } });
  });

  it('answers that carry a token are never cached', () => {
    tokens.token.set('token-1');
    http.get(`${API}/auth/me`).subscribe();
    ctrl.expectOne(`${API}/auth/me`).flush({ firstName: 'Emily' });
    http.get(`${API}/auth/me`).subscribe();
    ctrl.expectOne(`${API}/auth/me`).flush({ firstName: 'Emily' });   // a 2nd real request
  });

  it('a saved token that is not a JWT counts as expired', () => {
    expect(isExpired('garbage')).toBe(true);
  });
});
