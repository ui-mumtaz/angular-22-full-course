import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, ReplaySubject, Subject } from 'rxjs';
import { CartStore } from './cart.store';
import { CartBadge, CartList } from './cart-demo';

describe('Subjects (Lesson 60)', () => {
  it('a plain Subject: a late subscriber misses earlier values', () => {
    const s = new Subject<number>(); const log: string[] = [];
    s.subscribe((v) => log.push(`A${v}`)); s.next(1);
    s.subscribe((v) => log.push(`B${v}`)); s.next(2);
    expect(log).toEqual(['A1', 'A2', 'B2']);
  });

  it('BehaviorSubject gives a late subscriber the current value; ReplaySubject replays the last n', () => {
    const user = new BehaviorSubject('guest'); user.next('Asha');
    let late = ''; user.subscribe((v) => (late = v));
    expect(late).toBe('Asha');
    const r = new ReplaySubject<string>(2); r.next('a'); r.next('b'); r.next('c');
    const got: string[] = []; r.subscribe((v) => got.push(v));
    expect(got).toEqual(['b', 'c']);
  });

  it('the store keeps two components in sync, and a late component gets the current value', () => {
    const badge = TestBed.createComponent(CartBadge); const list = TestBed.createComponent(CartList);
    badge.detectChanges(); list.detectChanges();
    const store = TestBed.inject(CartStore);
    store.add('Mug'); store.add('Pen');
    badge.detectChanges(); list.detectChanges();
    expect((badge.nativeElement as HTMLElement).textContent).toContain('2');
    expect((list.nativeElement as HTMLElement).querySelectorAll('li').length).toBe(2);
    const later = TestBed.createComponent(CartBadge); later.detectChanges();
    expect((later.nativeElement as HTMLElement).textContent).toContain('2');
    expect('next' in store.items$).toBe(false);                 // asObservable(): read-only
  });
});
