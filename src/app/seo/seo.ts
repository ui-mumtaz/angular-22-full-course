import { DOCUMENT, Service, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';

export const SITE_URL = 'https://myshop.example.com';

export interface PageSeo {
  description: string;
  path: string;            // '/products/1/overview'
  image?: string;
  title?: string;          // for link previews; the <title> itself comes from the route
  jsonLd?: object;
}

/** Lesson 75: meta description, link previews (Open Graph), canonical URL and structured data. */
@Service()
export class Seo {
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  update(page: PageSeo): void {
    const url = SITE_URL + page.path;
    this.meta.updateTag({ name: 'description', content: page.description });   // updateTag: replace, never duplicate
    this.meta.updateTag({ property: 'og:title', content: page.title ?? this.doc.title });
    this.meta.updateTag({ property: 'og:description', content: page.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    if (page.image) this.meta.updateTag({ property: 'og:image', content: page.image });
    else this.meta.removeTag('property="og:image"');                            // don't keep the last product's image
    this.meta.updateTag({ name: 'twitter:card', content: page.image ? 'summary_large_image' : 'summary' });
    this.link('canonical', url);
    this.jsonLd(page.jsonLd);
  }

  private link(rel: string, href: string): void {
    let el = this.doc.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
    if (!el) {
      el = this.doc.createElement('link');
      el.setAttribute('rel', rel);
      this.doc.head.appendChild(el);
    }
    el.setAttribute('href', href);
  }

  private jsonLd(data?: object): void {
    this.doc.head.querySelector('script#structured-data')?.remove();
    if (!data) return;
    const script = this.doc.createElement('script');
    script.id = 'structured-data';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    this.doc.head.appendChild(script);
  }
}
