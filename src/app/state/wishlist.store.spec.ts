import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { ProductApi } from '../http/product-api';
import { Notifier } from '../http/errors';
import { WishlistStore } from './wishlist.store';

const mascara = { id: 1, title: 'Essence Mascara Lash Princess', price: 9.99 };
const palette = { id: 2, title: 'Eyeshadow Palette with Mirror', price: 19.99 };

describe('WishlistStore (Lesson 77)', () => {
  let api: Pick<ProductApi, 'getProduct'>;   // typed: a missing method is a compile error
  let store: WishlistStore;
  let notifier: Notifier;

  beforeEach(() => {
    localStorage.clear();                       // TestBed gives a new store each test, but localStorage survives
    api = { getProduct: vi.fn((id: number) => of(id === 1 ? mascara : palette)) };
    TestBed.configureTestingModule({ providers: [{ provide: ProductApi, useValue: api }] });
    store = TestBed.inject(WishlistStore);
    notifier = TestBed.inject(Notifier);
  });

  it('adds a product from the API and tells the user', async () => {
    await store.add(1);
    expect(api.getProduct).toHaveBeenCalledWith(1);
    expect(store.items()).toEqual([mascara]);
    expect(notifier.messages()).toEqual(['Essence Mascara Lash Princess added to your wishlist.']);
  });

  it('starts empty', () => {
    expect(store.items()).toEqual([]);
  });

  it('adds up the total in cents', async () => {
    await store.add(1); await store.add(2);
    expect(store.total()).toBe(29.98);
  });

  it('does not load a product twice', async () => {
    const show = vi.spyOn(notifier, 'show');
    await store.add(1); await store.add(1);
    expect(api.getProduct).toHaveBeenCalledTimes(1);
    expect(show).toHaveBeenLastCalledWith('Already in your wishlist.');
  });

  it('shows a friendly message when the request fails', async () => {
    vi.mocked(api.getProduct).mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    await store.add(3);
    expect(store.items()).toEqual([]);
    expect(notifier.messages()).toEqual(['Check your internet connection.']);
  });

  it('saves to localStorage after the effect runs', async () => {
    await store.add(1);
    const before = localStorage.getItem('wishlist');
    TestBed.tick();
    const after = localStorage.getItem('wishlist');
    expect(before).toBeNull();
    expect(JSON.parse(after!)).toEqual([mascara]);
  });

  it('starts empty again (localStorage was cleared)', () => {
    expect(store.items()).toEqual([]);
  });
});
