import { Service } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';

/** Lesson 60: a store with a private BehaviorSubject. Components read items$/count$, and change the cart through add()/clear(). */
@Service()
export class CartStore {
  private readonly items = new BehaviorSubject<string[]>([]);   // private: only the store can push
  readonly items$ = this.items.asObservable();                  // public: read-only (no next)
  readonly count$ = this.items$.pipe(map((list) => list.length));

  add(item: string): void {
    this.items.next([...this.items.value, item]);               // a NEW array
  }

  clear(): void {
    this.items.next([]);
  }
}
