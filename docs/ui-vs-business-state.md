# UI State vs. Business State in Angular

Code for the AI Learning Stack video **"UI State vs. Business State in Angular"**. Run `npm start` and open `/state-ownership`. Its tests are in `src/app/ownership/ownership.spec.ts`.

## The rule

Before you pick a tool (signal, NgRx, SignalStore), ask: **what kind of state is this, and who should own it?**

| Level | Example in this demo | Where it lives |
|---|---|---|
| 1. Component | `isOpen` in `CustomerDialogComponent` | the component itself |
| 2. Page | `activeTab`, `searchTerm`, `selectedOrderId` | the page component |
| 3. Feature | `CustomerStore`, `OrdersStore` (`orders`, `canApprove`) | `providers` on the feature's parent route (`ownership.routes.ts`) |
| 4. Application | `SessionStore.user` | `providedIn: 'root'` |

Rules of thumb:
- **Start local.** Promote state only when a real second owner needs it.
- **Derive with `computed`**, never sync by hand. For example, `activeCustomers` and `activeCustomerCount` in `customer.store.ts`.
- **A form draft is UI state until Save.** `customer-edit.ts` keeps the draft in a `linkedSignal`, and only `save()` updates the store.
- **Store ids, not copies.** `selectedOrder` is computed from `selectedOrderId` and the list, so it never shows stale data.
- **Hiding a button isn't security.** `canApprove` only controls the screen; the backend must check the permission again.

## Five questions before you create state
1. Who needs this value?
2. Who is allowed to change it?
3. How long should it live?
4. Is it business information or a UI detail?
5. Can it be derived with `computed()`?
