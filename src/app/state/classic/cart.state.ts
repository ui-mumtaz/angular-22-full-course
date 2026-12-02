import { createAction, createFeatureSelector, createReducer, createSelector, on, props } from '@ngrx/store';

/** Lesson 65: the classic NgRx Store (actions → reducer → selectors). */
export interface Item { name: string; price: number; }
export interface CartState { items: Item[]; }

// actions: [Source] Event
export const addItem = createAction('[Cart] Add Item', props<{ item: Item }>());
export const removeItem = createAction('[Cart] Remove Item', props<{ index: number }>());
export const clearCart = createAction('[Cart] Clear');

// reducer: pure, always returns NEW objects (the state is frozen in development)
export const cartReducer = createReducer<CartState>(
  { items: [] },
  on(addItem, (state, { item }) => ({ ...state, items: [...state.items, item] })),
  on(removeItem, (state, { index }) => ({ ...state, items: state.items.filter((_, i) => i !== index) })),
  on(clearCart, () => ({ items: [] })),
);

// selectors: memoized
export const selectCart = createFeatureSelector<CartState>('cart');
export const selectItems = createSelector(selectCart, (s) => s.items);
export const selectCount = createSelector(selectItems, (items) => items.length);
export const selectTotal = createSelector(selectItems, (items) => items.reduce((sum, i) => sum + i.price, 0));
export const selectMostExpensive = createSelector(selectItems, (items) =>
  items.reduce<Item | null>((max, i) => (max === null || i.price > max.price ? i : max), null));
