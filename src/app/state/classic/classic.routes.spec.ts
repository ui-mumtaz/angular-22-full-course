import { routes } from '../../app.routes';

describe('classic-cart route (Lesson 70)', () => {
  it('is loaded with loadChildren, so @ngrx/store stays out of main', async () => {
    const route = routes.find((r) => r.path === 'classic-cart')!;
    expect(route.loadChildren).toBeDefined();
    expect(route.providers).toBeUndefined();
    const children = (await (route.loadChildren as () => Promise<{ default: unknown[] }>)()).default as { providers?: unknown[] }[];
    expect(children[0].providers?.length).toBe(1);
  });
});
