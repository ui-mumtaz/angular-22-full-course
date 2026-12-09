import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from './auth';
import { routes } from './app.routes';
import { API, TokenStore, authInterceptor } from './http/interceptors';
import { fakeJwt } from './testing/fake-jwt';

const EXPIRED = { message: 'Token Expired!' };
const E401 = { status: 401, statusText: 'Unauthorized' };

describe('refresh tokens (Lesson 18.4)', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;
  let tokens: TokenStore;
  let auth: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
    tokens = TestBed.inject(TokenStore);
    auth = TestBed.inject(AuthService);
    auth.signInAs('Emily', 'admin');
    tokens.token.set('old');
    localStorage.setItem('refresh', 'refresh-1');
  });
  afterEach(() => ctrl.verify());

  /** Answers the one waiting refresh request with a new pair of tokens. */
  const answerRefresh = async (access = 'new') => {
    await vi.waitFor(() => ctrl.expectOne(`${API}/auth/refresh`, 'refresh').flush({ accessToken: access, refreshToken: 'refresh-2' }));
  };

  it('a 401 → one refresh → the same request again, with the NEW token', async () => {
    let name = '';
    http.get<{ firstName: string }>(`${API}/auth/me`).subscribe((me) => (name = me.firstName));
    ctrl.expectOne(`${API}/auth/me`).flush(EXPIRED, E401);
    await vi.waitFor(() => {
      const r = ctrl.expectOne(`${API}/auth/refresh`);
      expect(r.request.body).toEqual({ refreshToken: 'refresh-1', expiresInMins: 30 });
      expect(r.request.headers.has('Authorization')).toBe(false);          // SKIP_AUTH: no old token on it
      r.flush({ accessToken: 'new', refreshToken: 'refresh-2' });
    });
    await vi.waitFor(() => {
      const again = ctrl.expectOne(`${API}/auth/me`);
      expect(again.request.headers.get('Authorization')).toBe('Bearer new');   // not 'Bearer old'
      again.flush({ firstName: 'Emily' });
    });
    expect(name).toBe('Emily');
    expect(localStorage.getItem('refresh')).toBe('refresh-2');                // the server's new refresh token
  });

  it('three 401s at the same time share ONE refresh', async () => {
    for (let i = 0; i < 3; i++) http.get(`${API}/auth/me`).subscribe();
    for (const r of ctrl.match(`${API}/auth/me`)) r.flush(EXPIRED, E401);
    await answerRefresh();                                                     // expectOne: a 2nd refresh would fail
    await vi.waitFor(() => expect(ctrl.match(`${API}/auth/me`).length).toBe(3));
  });

  it('a 401 that arrives AFTER the refresh: no 2nd refresh, just send it again', async () => {
    http.get(`${API}/auth/me`).subscribe();
    http.get(`${API}/products/1`).subscribe();
    ctrl.expectOne(`${API}/auth/me`).flush(EXPIRED, E401);
    await answerRefresh();
    await vi.waitFor(() => ctrl.expectOne(`${API}/auth/me`).flush({}));
    ctrl.expectOne(`${API}/products/1`).flush(EXPIRED, E401);               // sent with 'old', answered late
    ctrl.expectNone(`${API}/auth/refresh`);
    expect(ctrl.expectOne(`${API}/products/1`).request.headers.get('Authorization')).toBe('Bearer new');
  });

  it('the server rejects the refresh token: logged out, /login, and the caller still gets the 401', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    let status = 0;
    http.get(`${API}/auth/me`).subscribe({ error: (e) => (status = e.status) });
    ctrl.expectOne(`${API}/auth/me`).flush(EXPIRED, E401);
    await vi.waitFor(() => ctrl.expectOne(`${API}/auth/refresh`).flush({ message: 'Invalid refresh token' }, { status: 403, statusText: 'Forbidden' }));
    await vi.waitFor(() => expect(status).toBe(401));
    expect(auth.isLoggedIn()).toBe(false);
    expect(localStorage.getItem('refresh')).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/' } });
  });

  it('a guard with an expired access token refreshes first, instead of logging out', async () => {
    tokens.token.set(fakeJwt(-1));
    const harness = RouterTestingHarness.create('/about');
    await answerRefresh(fakeJwt(30));
    await harness;
    expect(TestBed.inject(Router).url).toBe('/about');
    expect(auth.isLoggedIn()).toBe(true);
  });

  it('restore(): an expired saved access token + a refresh token → a new token, still logged in', async () => {
    auth.logout();
    localStorage.setItem('token', fakeJwt(-1));
    localStorage.setItem('refresh', 'refresh-1');
    const done = auth.restore();
    await answerRefresh(fakeJwt(30));
    await vi.waitFor(() => ctrl.expectOne(`${API}/auth/me`).flush({ id: 1, firstName: 'Emily', role: 'admin' }));
    await done;
    expect(auth.user()).toEqual({ name: 'Emily', role: 'admin' });
  });
});
