import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // the same for every visitor: HTML built once, at build time
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'products', renderMode: RenderMode.Prerender },
  {
    path: 'products/:id/overview',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => [{ id: '1' }, { id: '2' }, { id: '3' }],   // the best sellers
  },
  // private or logged-in pages (localStorage, auth guard): render them in the browser only
  { path: 'shop-cart', renderMode: RenderMode.Client },
  { path: 'ngrx-cart', renderMode: RenderMode.Client },
  { path: 'about', renderMode: RenderMode.Client },
  // everything else, including unknown URLs: rendered on the server, per request
  { path: '**', renderMode: RenderMode.Server },
];
