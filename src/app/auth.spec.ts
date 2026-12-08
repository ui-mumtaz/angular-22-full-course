import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth';

describe('route guards', () => {
  let router: Router;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
    });
    router = TestBed.inject(Router);
    auth = TestBed.inject(AuthService);
  });

  it('sends logged-out users to /login with a returnUrl', async () => {
    await RouterTestingHarness.create('/about');
    expect(router.url).toBe('/login?returnUrl=%2Fabout');
  });

  it('lets a logged-in customer open About', async () => {
    auth.signInAs('Aisha', 'customer');
    await RouterTestingHarness.create('/about');
    expect(router.url).toBe('/about');
  });

  it('keeps customers out of the admin section (canMatch)', async () => {
    auth.signInAs('Aisha', 'customer');
    await RouterTestingHarness.create('/admin');
    expect(router.url).toBe('/login?returnUrl=%2Fadmin');
  });

  it('lets admins into the admin section', async () => {
    auth.signInAs('Mumtaz', 'admin');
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
    ctrl.expectOne('https://dummyjson.com/auth/login').flush({ accessToken: 'a.b.c' });
    await Promise.resolve();                                         // let login() reach the next request
    ctrl.expectOne('https://dummyjson.com/auth/me').flush({ id: 1, firstName: 'Emily', role: 'user' });
    await harness.fixture.whenStable();
    expect(router.url).toBe('/about');
  });
});
