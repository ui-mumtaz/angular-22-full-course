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
  { path: 'admin/**', renderMode: RenderMode.Client },
  { path: 'login', renderMode: RenderMode.Client },       // Lesson 18.3: guestGuard needs the saved token
  { path: 'forbidden', renderMode: RenderMode.Client },   // Lesson 83: the server has no token, so it would redirect to /login
  // everything else, including unknown URLs: rendered on the server, per request
  { path: '**', renderMode: RenderMode.Server },
];
