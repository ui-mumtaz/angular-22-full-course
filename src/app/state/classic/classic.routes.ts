import { Routes } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { cartReducer } from './cart.state';

/** Lesson 70: @ngrx/store is only imported here, so it stays out of the main bundle. */
export default [
  { path: '', loadComponent: () => import('./classic-cart'), title: 'My Shop – Classic NgRx', providers: [provideStore({ cart: cartReducer })] },
] satisfies Routes;
