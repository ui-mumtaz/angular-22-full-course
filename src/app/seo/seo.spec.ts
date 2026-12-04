import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { Seo } from './seo';

describe('Seo (Lesson 75)', () => {
  const head = () => TestBed.inject(DOCUMENT).head;

  it('addTag twice → two description tags; updateTag → always one', () => {
    const meta = TestBed.inject(Meta);
    meta.addTag({ name: 'description', content: 'first' });
    meta.addTag({ name: 'description', content: 'second' });
    expect(head().querySelectorAll('meta[name="description"]').length).toBe(2);   // duplicates!

    head().querySelectorAll('meta[name="description"]').forEach((m) => m.remove());
    meta.updateTag({ name: 'description', content: 'first' });
    meta.updateTag({ name: 'description', content: 'second' });
    expect(head().querySelectorAll('meta[name="description"]').length).toBe(1);
    expect(meta.getTag('name="description"')?.content).toBe('second');
  });

  it('sets description, link preview tags, one canonical link and structured data', () => {
    const seo = TestBed.inject(Seo);
    seo.update({ title: 'Mouse | My Shop', description: 'A quiet mouse', path: '/products/1/overview', image: 'https://img/1.webp', jsonLd: { '@type': 'Product', name: 'Mouse' } });
    seo.update({ title: 'Mouse | My Shop', description: 'A quiet mouse', path: '/products/1/overview', image: 'https://img/1.webp', jsonLd: { '@type': 'Product', name: 'Mouse' } });

    expect(head().querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe('https://img/1.webp');
    expect(head().querySelectorAll('link[rel="canonical"]').length).toBe(1);
    expect(head().querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://myshop.example.com/products/1/overview');
    expect(head().querySelectorAll('script[type="application/ld+json"]').length).toBe(1);
    expect(JSON.parse(head().querySelector('script#structured-data')!.textContent!).name).toBe('Mouse');
  });

  it('a page without an image or structured data removes the old ones', () => {
    const seo = TestBed.inject(Seo);
    seo.update({ description: 'A quiet mouse', path: '/products/1/overview', image: 'https://img/1.webp', jsonLd: { name: 'Mouse' } });
    seo.update({ description: 'All products', path: '/products' });
    expect(head().querySelector('meta[property="og:image"]')).toBeNull();
    expect(head().querySelector('script#structured-data')).toBeNull();
    expect(head().querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://myshop.example.com/products');
  });
});
