import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth';
import { TokenStore } from './http/interceptors';
import { fakeJwt } from './testing/fake-jwt';

describe('route guards', () => {
  let router: Router;
  let auth: AuthService;
  let tokens: TokenStore;
  const signIn = (name: string, role: 'customer' | 'admin', minutes = 30) => {
    tokens.token.set(fakeJwt(minutes));
    auth.signInAs(name, role);
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
    });
    router = TestBed.inject(Router);
    auth = TestBed.inject(AuthService);
    tokens = TestBed.inject(TokenStore);
  });

  it('sends logged-out users to /login with a returnUrl', async () => {
    await RouterTestingHarness.create('/about');
    expect(router.url).toBe('/login?returnUrl=%2Fabout');
  });

  it('lets a logged-in customer open About', async () => {
    signIn('Aisha', 'customer');
    await RouterTestingHarness.create('/about');
    expect(router.url).toBe('/about');
  });

  it('sends a logged-in customer to /forbidden, not to the login form (Lesson 18.3)', async () => {
    signIn('Aisha', 'customer');
    const harness = await RouterTestingHarness.create('/admin');
    expect(router.url).toBe('/forbidden');
    expect(harness.routeNativeElement?.textContent).toContain('logged in as Aisha');
  });

  it('keeps the whole deep link in returnUrl', async () => {
    await RouterTestingHarness.create('/admin/orders');
    expect(router.url).toBe('/login?returnUrl=%2Fadmin%2Forders');
  });

  it('an expired token does not count: logged out, sent to /login', async () => {
    signIn('Aisha', 'customer', -1);
    await RouterTestingHarness.create('/about');
    expect(router.url).toBe('/login?returnUrl=%2Fabout');
    expect(auth.isLoggedIn()).toBe(false);
    expect(tokens.token()).toBeNull();
  });

  it('a logged-in user who opens /login goes on to returnUrl', async () => {
    signIn('Aisha', 'customer');
    await RouterTestingHarness.create('/login?returnUrl=%2Fabout');
    expect(router.url).toBe('/about');
  });

  it('lets admins into the admin section', async () => {
    signIn('Mumtaz', 'admin');
    const harness = await RouterTestingHarness.create('/admin');
    expect(router.url).toBe('/admin');
    expect(harness.routeNativeElement?.textContent).toContain('Admin dashboard');
  });

  it('returns to the page the user wanted after logging in', async () => {
    const harness = await RouterTestingHarness.create('/about');
    const el = harness.routeNativeElement!;
    const [user, pass] = el.querySelectorAll('input');
    user.value = 'emilys'; user.dispatchEvent(new Event('input'));
    pass.value = 'emilyspass'; pass.dispatchEvent(new Event('input'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));

    const ctrl = TestBed.inject(HttpTestingController);
    ctrl.expectOne('https://dummyjson.com/auth/login').flush({ accessToken: fakeJwt(30) });
    await Promise.resolve();                                         // let login() reach the next request
    ctrl.expectOne('https://dummyjson.com/auth/me').flush({ id: 1, firstName: 'Emily', role: 'user' });
    await harness.fixture.whenStable();
    expect(router.url).toBe('/about');
  });
});
