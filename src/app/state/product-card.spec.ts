import { TestBed } from '@angular/core/testing';
import { ProductCard } from './product-card';

const mascara = { id: 1, title: 'Essence Mascara Lash Princess', price: 9.99 };
const palette = { id: 2, title: 'Eyeshadow Palette with Mirror', price: 19.99 };

describe('ProductCard (Lesson 78)', () => {
  it('needs a product (required input)', () => {
    const fixture = TestBed.createComponent(ProductCard);
    expect(() => fixture.detectChanges()).toThrow(/NG0950/);
  });

  it('renders the title, the price and the button', async () => {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', mascara);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h3')?.textContent).toBe('Essence Mascara Lash Princess');
    expect(el.querySelector('p')?.textContent).toBe('9.99');
    expect(el.querySelector('button')?.textContent?.trim()).toBe('Add to wishlist');
  });

  it('emits the product id when the button is clicked', async () => {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', mascara);
    await fixture.whenStable();
    const wish = vi.fn();
    fixture.componentInstance.wish.subscribe(wish);
    fixture.nativeElement.querySelector('button').click();
    expect(wish).toHaveBeenCalledWith(1);
  });

  it('updates when an input changes (after whenStable)', async () => {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', mascara);
    await fixture.whenStable();
    fixture.componentRef.setInput('product', palette);
    expect(fixture.nativeElement.querySelector('h3').textContent).toBe('Essence Mascara Lash Princess');   // not yet
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h3').textContent).toBe('Eyeshadow Palette with Mirror');
  });

  it('is disabled when saved, so a real click emits nothing', async () => {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', mascara);
    fixture.componentRef.setInput('saved', true);
    await fixture.whenStable();
    const wish = vi.fn();
    fixture.componentInstance.wish.subscribe(wish);
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    button.click();
    expect(button.disabled).toBe(true);
    expect(button.textContent?.trim()).toBe('Saved ♥');
    expect(wish).not.toHaveBeenCalled();
  });
});
