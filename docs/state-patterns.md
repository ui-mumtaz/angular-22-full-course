# Choosing a state pattern (Lesson 13.4, #66)

The same shopping cart is built three ways in this repo. All three give the same result (mug 499 + pen 49 → count 2, total 548; see the tests).

| | Signal service (13.1) | NgRx SignalStore (13.2) | Classic NgRx Store (13.3) |
|---|---|---|---|
| code | `src/app/state/shop-cart.store.ts` | `src/app/state/ngrx-cart.store.ts` | `src/app/state/classic/cart.state.ts` |
| store code (with comments) | 33 lines | ~39 lines (cart part) | 26 lines + `dispatch` / `selectSignal` in components |
| library code in the bundle (minified) | 0 kB | 4.1 kB (`@ngrx/signals`) | 16.0 kB (`@ngrx/store`) |
| trap (tested) | pushing into the same array → no update | state not frozen; protection is TypeScript only (TS2345) | a mutating reducer → frozen state, store stops updating |

Measured with `ng build --stats-json` and `python tools/bundle/lib-size.py` (Angular CLI 22.2.4, @ngrx 22.0.1).

## Guide

```
one component uses it                    → a signal in the component
a few components share it                → a service with signals (default)
a large feature: many values, async work → NgRx SignalStore + rxMethod
an app that already uses NgRx Store      → keep the classic Store
```

Start simple, move up when it hurts. For every pattern: one source of truth, change state only through methods or actions, always create new arrays and objects.
