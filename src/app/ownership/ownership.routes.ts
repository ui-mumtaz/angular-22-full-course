import { Routes } from '@angular/router';
import { CustomerStore } from './customer.store';
import { OrdersStore } from './orders.store';

/**
 * Video "UI State vs. Business State in Angular".
 * Feature stores are provided on the feature's parent route: they exist while the user is in this area
 * and survive when a child page is destroyed and re-created.
 */
export default [
  {
    path: '',
    providers: [CustomerStore, OrdersStore],
    children: [
      { path: '', loadComponent: () => import('./customers-page'), title: 'My Shop – UI vs business state' },
      { path: 'orders', loadComponent: () => import('./orders-page'), title: 'My Shop – Orders (state ownership)' },
    ],
  },
] satisfies Routes;
