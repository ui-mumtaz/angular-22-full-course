import { Component, computed, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ShopCartStore } from './shop-cart.store';
import { ShopCartBadge, ShopCartSum } from './shop-cart';

describe('ShopCartStore (Lesson 63)', () => {
  beforeEach(() => localStorage.clear());

  it('exposes read-only signals', () => {
    const s = TestBed.inject(ShopCartStore);
    expect('set' in s.items).toBe(false);
    expect('update' in s.items).toBe(false);
  });

  it('keeps two components in sync without the async pipe', () => {
    const badge = TestBed.createComponent(ShopCartBadge); const sum = TestBed.createComponent(ShopCartSum);
    const s = TestBed.inject(ShopCartStore);
    s.add({ name: 'Mug', price: 499 }); s.add({ name: 'Pen', price: 49 });
    badge.detectChanges(); sum.detectChanges();
    expect((badge.nativeElement as HTMLElement).textContent).toContain('2');
    expect((sum.nativeElement as HTMLElement).textContent).toContain('548');
  });

  it('the same-array trap: pushing into the same array does not update computed', () => {
    const items = signal<string[]>(['Mug']);
    const count = computed(() => items().length);
    expect(count()).toBe(1);
    items.update((l) => { l.push('Pen'); return l; });
    expect(items().length).toBe(2);
    expect(count()).toBe(1);
  });

  it('saves to localStorage and starts from it', () => {
    const s = TestBed.inject(ShopCartStore);
    s.add({ name: 'Mug', price: 499 });
    TestBed.tick();
    expect(localStorage.getItem('shop-cart')).toBe('[{"name":"Mug","price":499}]');
    TestBed.resetTestingModule();
    const again = TestBed.inject(ShopCartStore);
    expect(again.count()).toBe(1);
    expect(again.total()).toBe(499);
  });

  it('component providers give each instance its own store', () => {
    @Component({ selector: 'app-own', template: '{{ store.count() }}', providers: [ShopCartStore] })
    class Own { store = inject(ShopCartStore); }
    const a = TestBed.createComponent(Own); const b = TestBed.createComponent(Own);
    a.componentInstance.store.add({ name: 'Mug', price: 499 });
    a.detectChanges(); b.detectChanges();
    expect((a.nativeElement as HTMLElement).textContent).toBe('1');
    expect((b.nativeElement as HTMLElement).textContent).toBe('0');
  });
});
