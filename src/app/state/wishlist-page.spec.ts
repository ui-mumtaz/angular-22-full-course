import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { ProductApi } from '../http/product-api';
import { ProductCard } from './product-card';
import WishlistPage from './wishlist-page';

const mascara = { id: 1, title: 'Essence Mascara Lash Princess', price: 9.99 };
const palette = { id: 2, title: 'Eyeshadow Palette with Mirror', price: 19.99 };

describe('WishlistPage (Lesson 78)', () => {
  beforeEach(() => {
    localStorage.clear();
    const api: Pick<ProductApi, 'getProduct'> = { getProduct: vi.fn((id: number) => of(id === 1 ? mascara : palette)) };
    TestBed.configureTestingModule({ providers: [{ provide: ProductApi, useValue: api }] });
  });

  it('shows a card for each suggestion', async () => {
    const fixture = TestBed.createComponent(WishlistPage);
    await fixture.whenStable();
    const titles = Array.from(fixture.nativeElement.querySelectorAll('h3'), (h: Element) => h.textContent);
    expect(titles).toEqual(['Essence Mascara Lash Princess', 'Eyeshadow Palette with Mirror']);
  });

  it('adds a product when its button is clicked', async () => {
    const fixture = TestBed.createComponent(WishlistPage);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const button = el.querySelector('app-product-card button') as HTMLButtonElement;
    button.click();
    await fixture.whenStable();
    expect(el.querySelector('#total')?.textContent).toBe('9.99');
    expect(button.textContent?.trim()).toBe('Saved ♥');
    expect(el.textContent).toContain('Essence Mascara Lash Princess added to your wishlist.');
  });

  it('reacts to a card\'s output', async () => {
    const fixture = TestBed.createComponent(WishlistPage);
    await fixture.whenStable();
    const cards = fixture.debugElement.queryAll(By.directive(ProductCard));
    cards[1].componentInstance.wish.emit(2);
    await fixture.whenStable();
    expect(cards.map((c) => c.componentInstance.saved())).toEqual([false, true]);
    expect(fixture.nativeElement.querySelector('#total').textContent).toBe('19.99');
  });
});
