# Angular 22 interview questions, part 2: the core (Lesson 20.5)

Signals, components, DI, routing, forms, HTTP and RxJS. Every answer has a proof: a demo we ran in this course. The lesson numbers point to the code. Part 1: [interview-part-1.md](interview-part-1.md).

| # | Question | Short answer | Proof (what we saw) | The trap |
|---|---|---|---|---|
| 1 | signal vs computed vs effect? | A signal holds a value; `computed` derives one (lazy, cached); `effect` syncs with the outside world. | L5.2: never read → 0 runs; read twice → 1; same value again → no run. L5.3: 3 updates → 1 effect run, after the click; `effect()` in a click → NG0203. | Using an effect to copy signals (use `computed`/`linkedSignal`). Effects don't run synchronously. |
| 2 | `linkedSignal` vs `computed`? | `linkedSignal` is writable but resets when its source changes; it can see the previous value. | L5.4: T-Shirt S → user picks XL → Hoodie keeps XL → Jeans resets to 30. | A signal + an effect that resets it. |
| 3 | Resource states? | idle, loading, resolved, reloading, error, local. A new request clears the value; `reload()` keeps it; stale requests are aborted. | L11.2: id 1 → 2 → value undefined; reload keeps the old value; 404 + `value()` → throws; typing "laptop" → 5 of 6 requests aborted; `defaultValue` → never undefined. | `value()` without `hasValue()`. A `@switch` with only `'loading'` is blank while reloading. |
| 4 | `input()` / `output()` / `model()`? | Data in / events out / two-way (`[(qty)]`). | L6.3: child + ×2 → parent 4; parent reset → child 1. L6.2: cart 3 items · ₹2897. L9.2: `input('details')` + no `?tab=` → empty (router set `undefined`). | Only `@Input` + `EventEmitter`. Defaults on router-bound inputs. |
| 5 | How does DI work? NG0203? | `inject()` asks the injector tree; `@Service()` → root; `providers: [X]` → per component (+ children). Only in an injection context. | L8.2: `inject` in a click → NG0203; not a service → NG0201. L8.3: two galleries → state #1 and #2. L8.4: optional token → `null`. | "Services are always singletons." `inject()` in a callback. |
| 6 | `canMatch` or `canActivate` for a lazy route? | `canMatch` runs before matching (code not downloaded); `canActivate` after. | L9.4: canMatch → admin code NOT downloaded; canActivate → redirected but the chunk WAS downloaded; returnUrl works. | "Guards are security." The API must check the token. |
| 7 | What does a resolver do? | Loads data before the route activates; the page opens filled, but the old page stays while it loads. | L9.5: URL stays on `/` ~0.3 s; query-only change → not re-run; a throwing resolver silently cancels; a second click cancels the first. | Slow API → the app looks frozen. Handle errors (`RedirectCommand`). |
| 8 | Template-driven, reactive or Signal Forms? | ngModel for simple forms; reactive = typed, explicit; Signal Forms (stable in v22): the model signal is the source of truth. | L10.2: disabled email missing from `form.value`, in `getRawValue()`. L10.3: typing goes straight to the model; `"25"` → number 25; invalid submit → action not run, all touched. | Sending `form.value`. `form.value.name` is `string \| undefined`. |
| 9 | When does HttpClient send a request? Interceptors? | A cold observable: one request per subscribe. Interceptors form a chain; requests are immutable (`req.clone`); responses come back in reverse order. Retry only 5xx/network errors. | L11.1: no subscribe → 0 requests; twice → 2. L11.3: `headers.set` without clone → header not sent. L11.4: retry 2 on 503 → 3 requests; 404 → 1. | "It's sent on `get()`." A cache interceptor first → later ones never run. |
| 10 | switchMap / mergeMap / concatMap / exhaustMap? | Cancel old / parallel / in order / ignore while busy. | L12.2: 3 clicks, 250 ms jobs → 3 · 1,2,3 overlapping · 1,2,3 in order · 1. HttpClient + switchMap → cancelled `[true, true, false]`. | `catchError` after `switchMap` ends the stream; put it inside. |

## Quick-fire: state

- **`update()` that pushes and returns the same array?** The count didn't change (same reference). Return a new array (L13.1).
- **Signals vs `BehaviorSubject` + `combineLatest`?** The subjects emitted 200 (new price × old quantity), a value that never existed; `computed` skipped it (L12.5).
- **`patchState`?** Merges: setting the coupon kept the items (L13.2).
- **A mutating classic NgRx reducer?** Frozen in dev: "object is not extensible" (L13.3).
- **`toSignal()` in a click?** NG0203 (L12.4).

## Quick-fire: RxJS + interop

- **Promise vs Observable?** A promise starts at once; an observable on each subscribe (L12.1).
- **`toObservable` + three quick sets?** Only the last value: `[1, 4]` (L12.4).
- **`toSignal(…, { requireSync: true })` with no value yet?** NG0601 (L12.4).
- **`interval` after the component is destroyed?** Still running; `takeUntilDestroyed()` or `toSignal` stop it (L12.1, L12.4).
- **Debounce a search?** `debounceTime` + `distinctUntilChanged` + `switchMap` → typing "phone" sent one request (L12.2).
