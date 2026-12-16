import { Routes } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HomePage, NotFoundPage, ProductsPage } from './pages';      // ⚠ no static import of AboutPage
import { productResolver } from './product-resolvers';
import { PRODUCT_ROUTES } from './product/product.routes';
import { adminMatchGuard, authGuard, guestGuard } from './auth';
import { authInterceptor, baseUrlInterceptor, cacheInterceptor, timingInterceptor } from './http/interceptors';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'My Shop – Home' },
  { path: 'products', component: ProductsPage, title: 'My Shop – Products' },
  {
    path: 'products/:id',
    loadComponent: () => import('./product/product-layout'),   // was: ./product-page (Lesson 46)
    data: { preload: true },                                   // Lesson 70: the most-visited page, preloaded
    resolve: { product: productResolver },                     // runs once for the layout + all tabs
    children: PRODUCT_ROUTES,                                  // titles now live on the children
  },
  { path: 'checkout', loadComponent: () => import('./forms/checkout-form'), title: 'My Shop – Checkout', data: { preload: true } },
  { path: 'signup', loadComponent: () => import('./forms/signup-form'), title: 'My Shop – Sign up' },
  { path: 'create-account', loadComponent: () => import('./forms/account-form'), title: 'My Shop – Create account' },
  { path: 'order', loadComponent: () => import('./forms/order-form'), title: 'My Shop – Order' },
  { path: 'survey', loadComponent: () => import('./forms/survey-form'), title: 'My Shop – Survey' },
  { path: 'http-basics', loadComponent: () => import('./http/http-basics'), title: 'My Shop – HttpClient basics' },
  { path: 'http-resource', loadComponent: () => import('./http/product-viewer'), title: 'My Shop – httpResource' },
  {
    path: 'interceptors',
    loadComponent: () => import('./http/interceptor-demo'),
    title: 'My Shop – Interceptors',
    // its own HttpClient. Order matters: a cache hit returns early, so only the interceptors BEFORE it run
    providers: [provideHttpClient(withInterceptors([authInterceptor, cacheInterceptor, baseUrlInterceptor, timingInterceptor]))],
  },
  { path: 'http-errors', loadComponent: () => import('./http/product-errors'), title: 'My Shop – Errors & retries' },
  { path: 'search', loadComponent: () => import('./http/product-search'), title: 'My Shop – Search' },
  { path: 'countdown', loadComponent: () => import('./rxjs/countdown'), title: 'My Shop – Countdown' },
  { path: 'rx-search', loadComponent: () => import('./rxjs/rx-search'), title: 'My Shop – RxJS search' },
  { path: 'cart-demo', loadComponent: () => import('./rxjs/cart-demo'), title: 'My Shop – Cart' },
  { path: 'signal-search', loadComponent: () => import('./rxjs/signal-search'), title: 'My Shop – Signal search' },
  { path: 'cart-total', loadComponent: () => import('./rxjs/cart-total'), title: 'My Shop – Cart total' },
  { path: 'shop-cart', loadComponent: () => import('./state/shop-cart'), title: 'My Shop – Cart (signals)' },
  { path: 'wishlist', loadComponent: () => import('./state/wishlist-page'), title: 'My Shop – Wishlist' },   // Lesson 78
  { path: 'ngrx-cart', loadComponent: () => import('./state/ngrx-cart'), title: 'My Shop – NgRx SignalStore' },
  { path: 'classic-cart', loadChildren: () => import('./state/classic/classic.routes') },   // Lesson 70: keeps @ngrx/store out of main
  { path: 'onpush', loadComponent: () => import('./perf/onpush-demo'), title: 'My Shop – OnPush' },
  { path: 'zoneless', loadComponent: () => import('./perf/zoneless-demo'), title: 'My Shop – Zoneless' },
  { path: 'defer', loadComponent: () => import('./perf/defer-demo'), title: 'My Shop – @defer' },
  { path: 'bundles', loadComponent: () => import('./perf/bundle-demo'), title: 'My Shop – Bundles' },
  { path: 'profiling', loadComponent: () => import('./perf/profiling-demo'), title: 'My Shop – Profiling' },
  { path: 'hydration', loadComponent: () => import('./ssr/hydration-demo'), title: 'My Shop – Hydration' },
  { path: 'material', loadComponent: () => import('./styling/material-demo'), title: 'My Shop – Material' },
  { path: 'material-table', loadComponent: () => import('./styling/product-table'), title: 'My Shop – Material table' },
  { path: 'tailwind', loadComponent: () => import('./styling/tailwind-lab'), title: 'My Shop – Tailwind lab' },
  { path: 'contact', loadComponent: () => import('./forms/contact-form'), title: 'My Shop – Contact us' },
  { path: 'login', loadComponent: () => import('./login-page'), canActivate: [guestGuard], title: 'Login' },
  { path: 'forbidden', loadComponent: () => import('./forbidden-page'), title: 'No access' },   // Lesson 18.3
  { path: 'about', loadComponent: () => import('./about-page'), canActivate: [authGuard], title: 'My Shop – About us' },   // logged-in only
  {
    path: 'admin',
    canMatch: [adminMatchGuard],                                    // NOT canActivate for lazy sections
    loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  { path: 'state-ownership', loadChildren: () => import('./ownership/ownership.routes') },   // video: UI state vs. business state
  { path: 'shop', redirectTo: 'products' },                              // old links still work
  { path: 'not-found', component: NotFoundPage, title: 'Page not found' },
  { path: '**', component: NotFoundPage, title: 'Page not found' },      // ALWAYS last
];
