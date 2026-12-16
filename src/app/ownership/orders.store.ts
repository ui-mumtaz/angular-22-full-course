import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { Order } from './models';
import { SessionStore } from './session.store';

/** Stand-in for the orders backend (in a real app: HttpClient GET /api/orders, POST /api/orders/:id/approve). */
@Injectable({ providedIn: 'root' })
export class OrdersApi {
  private readonly seed: Order[] = [
    { id: '1042', customer: 'Acme Ltd', total: 1280, status: 'PENDING' },
    { id: '1043', customer: 'Globex', total: 640, status: 'APPROVED' },
    { id: '1044', customer: 'Initech', total: 2350, status: 'PENDING' },
    { id: '1045', customer: 'Umbrella', total: 410, status: 'APPROVED' },
    { id: '1046', customer: 'Hooli', total: 990, status: 'PENDING' },
  ];

  list(): Observable<Order[]> {
    return of(this.seed.map((o) => ({ ...o }))).pipe(delay(150));
  }

  approve(id: string): Observable<Order> {
    return of(this.seed.find((o) => o.id === id)!).pipe(
      delay(150),
      map((o) => ({ ...o, status: 'APPROVED' as const })),
    );
  }
}

/** FEATURE state for the orders area: the order list and the approval rule. Provided on the orders route. */
@Injectable()
export class OrdersStore {
  private readonly api = inject(OrdersApi);
  private readonly session = inject(SessionStore);
  private readonly _orders = signal<Order[]>([]);

  readonly orders = this._orders.asReadonly();
  /** a business rule, derived; the backend must still check it again */
  readonly canApprove = computed(() => this.session.user()?.roles.includes('orders:approve') ?? false);

  load() {
    this.api.list().subscribe((orders) => this._orders.set(orders));
  }

  approve(id: string) {
    this.api.approve(id).subscribe((updated) => this._orders.update((list) => list.map((o) => (o.id === id ? updated : o))));
  }
}
