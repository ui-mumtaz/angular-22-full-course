import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService, isExpired } from './auth';
import { authInterceptor } from './http/interceptors';

const API = 'https://dummyjson.com';
/** A fake JWT: only the payload matters for the browser (the signature is the server's job). */
const jwt = (payload: object) => `x.${btoa(JSON.stringify(payload))}.sig`;

describe('AuthService (Lesson 83)', () => {
  let auth: AuthService;
  let ctrl: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    ctrl = TestBed.inject(HttpTestingController);
  });
  afterEach(() => ctrl.verify());

  it('logs in: JSON body, then /auth/me with the new token for the role', async () => {
    const done = auth.login('emilys', 'emilyspass');
    const req = ctrl.expectOne(`${API}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: 'emilys', password: 'emilyspass', expiresInMins: 30 });
    req.flush({ accessToken: 'token-1' });
    await Promise.resolve();

    const me = ctrl.expectOne(`${API}/auth/me`);
    expect(me.request.headers.get('Authorization')).toBe('Bearer token-1');
    me.flush({ id: 1, firstName: 'Emily', role: 'admin' });
    await done;

    expect(auth.user()).toEqual({ name: 'Emily', role: 'admin' });
    expect(auth.isAdmin()).toBe(true);
    expect(localStorage.getItem('token')).toBe('token-1');
  });

  it('wrong password: login() throws the 400 and nobody is logged in', async () => {
    const done = auth.login('emilys', 'wrong');
    ctrl.expectOne(`${API}/auth/login`).flush({ message: 'Invalid credentials' }, { status: 400, statusText: 'Bad Request' });
    await expect(done).rejects.toMatchObject({ status: 400, error: { message: 'Invalid credentials' } });
    expect(auth.isLoggedIn()).toBe(false);
  });

  it('exp is in seconds: a token for the next 30 minutes is not expired', () => {
    const now = Date.now();
    const token = jwt({ iat: Math.floor(now / 1000), exp: Math.floor(now / 1000) + 1800 });
    expect(isExpired(token, now)).toBe(false);
    expect(isExpired(token, now + 31 * 60_000)).toBe(true);
  });

  it('restore(): an expired saved token is removed without a request', async () => {
    localStorage.setItem('token', jwt({ exp: Math.floor(Date.now() / 1000) - 60 }));
    await auth.restore();
    expect(localStorage.getItem('token')).toBeNull();
    expect(auth.isLoggedIn()).toBe(false);
  });
});
