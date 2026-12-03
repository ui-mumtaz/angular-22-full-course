import { RESPONSE_INIT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RenderMode } from '@angular/ssr';
import { NotFoundPage } from './pages';
import { serverRoutes } from './app.routes.server';

describe('SSR setup (Lesson 72)', () => {
  it('the not-found page sets a 404 status on the server', async () => {
    const response: ResponseInit = { status: 200 };
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: RESPONSE_INIT, useValue: response }] });
    const fixture = TestBed.createComponent(NotFoundPage);
    await fixture.whenStable();
    expect(response.status).toBe(404);
    expect(fixture.nativeElement.textContent).toContain('Page not found');
  });

  it('in the browser (no RESPONSE_INIT) it still renders', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NotFoundPage);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Page not found');
  });

  it('private pages stay on the client, the catch-all is server-rendered and last', () => {
    const mode = (path: string) => serverRoutes.find((r) => r.path === path)?.renderMode;
    expect(mode('shop-cart')).toBe(RenderMode.Client);
    expect(mode('ngrx-cart')).toBe(RenderMode.Client);
    expect(mode('about')).toBe(RenderMode.Client);
    expect(mode('')).toBe(RenderMode.Prerender);
    expect(serverRoutes.at(-1)).toEqual({ path: '**', renderMode: RenderMode.Server });
  });

  it('prerenders the three best sellers', async () => {
    const route = serverRoutes.find((r) => r.path === 'products/:id/overview');
    expect(route?.renderMode).toBe(RenderMode.Prerender);
    const params = await (route as { getPrerenderParams: () => Promise<Record<string, string>[]> }).getPrerenderParams();
    expect(params).toEqual([{ id: '1' }, { id: '2' }, { id: '3' }]);
  });
});
