import { Component, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Product } from '../product/product';
import { DEFAULT_DESCRIPTION, SeoTitleStrategy } from './seo-strategy';

@Component({ template: '' })
class Blank {}

const mouse = { id: 7, title: 'Mouse', description: 'A quiet mouse', sku: 'M-7', thumbnail: 'https://img/7.webp', price: 19.5 } as Product;

describe('SeoTitleStrategy (Lesson 75)', () => {
  it('sets title + product tags, then resets them on a page without a product', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'products/:id', resolve: { product: () => mouse }, children: [{ path: 'overview', component: Blank, title: 'Overview – Mouse | My Shop' }] },
          { path: 'products', component: Blank, title: 'My Shop – Products' },
        ]),
        { provide: TitleStrategy, useClass: SeoTitleStrategy },
      ],
    });
    const doc = TestBed.inject(DOCUMENT);
    const tag = (sel: string) => doc.head.querySelector(sel)?.getAttribute('content') ?? doc.head.querySelector(sel)?.getAttribute('href');
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/products/7/overview');
    expect(doc.title).toBe('Overview – Mouse | My Shop');
    expect(tag('meta[name="description"]')).toBe('A quiet mouse');
    expect(tag('meta[property="og:image"]')).toBe('https://img/7.webp');
    expect(tag('link[rel="canonical"]')).toBe('https://myshop.example.com/products/7/overview');
    expect(doc.head.querySelector('script#structured-data')).not.toBeNull();

    await harness.navigateByUrl('/products');
    expect(doc.title).toBe('My Shop – Products');
    expect(tag('meta[name="description"]')).toBe(DEFAULT_DESCRIPTION);
    expect(doc.head.querySelector('meta[property="og:image"]')).toBeNull();
    expect(doc.head.querySelector('script#structured-data')).toBeNull();
    expect(tag('link[rel="canonical"]')).toBe('https://myshop.example.com/products');
  });
});
