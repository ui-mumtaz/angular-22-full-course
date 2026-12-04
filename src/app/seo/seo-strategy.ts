import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { Product } from '../product/product';
import { PageSeo, Seo } from './seo';

export const DEFAULT_DESCRIPTION = 'My Shop: beauty, fragrances and more, from the Angular 22 Full Course.';

/**
 * Lesson 75: the router calls updateTitle() after EVERY navigation (on the server too).
 * So it's the one place that sets the title AND the SEO tags, and resets them on pages without their own.
 */
@Injectable({ providedIn: 'root' })
export class SeoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly seo = inject(Seo);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot) ?? 'My Shop';
    this.title.setTitle(title);

    let route = snapshot.root;
    while (route.firstChild) route = route.firstChild;           // the deepest active route
    const product = route.data['product'] as Product | undefined;   // inherited from the product layout's resolver
    const path = snapshot.url.split(/[?#]/)[0];

    this.seo.update(product ? productSeo(product) : { title, description: route.data['description'] ?? DEFAULT_DESCRIPTION, path });
  }
}

export function productSeo(p: Product): PageSeo {
  return {
    title: `${p.title} | My Shop`,
    description: p.description,
    path: `/products/${p.id}/overview`,          // all three tabs describe one product → one canonical URL
    image: p.thumbnail,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.title,
      description: p.description,
      sku: p.sku,
      image: p.thumbnail,
      ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
      offers: { '@type': 'Offer', price: p.price, priceCurrency: 'INR' },
    },
  };
}
