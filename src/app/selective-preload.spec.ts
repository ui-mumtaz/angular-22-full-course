import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { SelectivePreload } from './selective-preload';
import { routes } from './app.routes';

describe('SelectivePreload (Lesson 70)', () => {
  const strategy = () => TestBed.inject(SelectivePreload);

  it('preloads a route marked with data.preload', async () => {
    let loaded = false;
    const result = await firstValueFrom(strategy().preload({ path: 'x', data: { preload: true } }, () => { loaded = true; return of('chunk'); }));
    expect(loaded).toBe(true);
    expect(result).toBe('chunk');
  });

  it('skips every other route', async () => {
    let loaded = false;
    const result = await firstValueFrom(strategy().preload({ path: 'y' }, () => { loaded = true; return of('chunk'); }));
    expect(loaded).toBe(false);
    expect(result).toBeNull();
  });

  it('marks exactly two routes: the product page and checkout', () => {
    expect(routes.filter((r) => r.data?.['preload']).map((r) => r.path)).toEqual(['products/:id', 'checkout']);
  });
});
