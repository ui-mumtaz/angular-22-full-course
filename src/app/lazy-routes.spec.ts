import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { AuthService } from './auth';
import { TokenStore } from './http/interceptors';
import { fakeJwt } from './testing/fake-jwt';

describe('lazy routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    TestBed.inject(TokenStore).token.set(fakeJwt(30));             // Lesson 18.3: guards also check the token
    TestBed.inject(AuthService).signInAs('Mumtaz', 'admin');   // About and Admin are guarded since Lesson 45
  });

  it('loads the About page with loadComponent', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/about');
    expect(harness.routeNativeElement?.textContent).toContain('About us');
  });

  it('loads the admin section with loadChildren (relative child paths)', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin');
    expect(harness.routeNativeElement?.textContent).toContain('Admin dashboard');
    await harness.navigateByUrl('/admin/orders');
    expect(harness.routeNativeElement?.textContent).toContain('Admin: orders');
  });
});
