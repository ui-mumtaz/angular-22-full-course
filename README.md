# Angular 22 Full Course | Zero to Advanced

Code for the free **Angular 22 – Zero to Advanced** YouTube course by AI Learning Stack.

📺 **Watch the course on YouTube: [AI Learning Stack](https://www.youtube.com/@AILearningStack)** · subscribe for every new lesson.

Each lesson is merged into `main` through its own pull request and tagged `L<module>.<lesson>-end`,
so you can check out the exact code at the end of any video:

```bash
git checkout L9.1-end
npm install
npm start
```

**Stack:** Angular CLI 22.2.4 · standalone components · signals · Tailwind CSS 4 (`ng add tailwindcss`) + SCSS.
Brand colours live in `src/tailwind.css` (`@theme`: `--color-brand`, `--color-ink`).

## The Module 19 project

From Lesson 19.1 the course builds a second app, **TaskFlow**, a task manager, in its own folder:

```bash
cd task-manager
npm install
npm run api     # from Lesson 19.5: the local API on http://localhost:3000 (19.6: log in as ana / taskflow-ana)
npm run prod    # from Lesson 19.8: build, then the app + the API on http://localhost:3000
npm start       # in a second terminal; /api goes to the API through proxy.conf.json
```

## Lessons

| Lesson | Video | Topic | Tag |
|---|---|---|---|
| 1.1 | #1 | **What is Angular?** (re-recorded 2026-12): the course roadmap (20 modules + a bonus), single-page apps, framework vs library, the five building blocks, a signal counter, what's new in Angular 22 → [`docs/getting-started.md`](docs/getting-started.md) | – |
| 1.2 | #2 | **Install Node.js + the Angular CLI** (re-recorded 2026-12): Node LTS, `npm install -g @angular/cli`, `ng version` (CLI 22.3.1), fixes for "not recognized", "running scripts is disabled" and EACCES → [`docs/getting-started.md`](docs/getting-started.md) | – |
| 9.1 | #42 | Routing basics: pages, links and the Back button | `L9.1-end` |
| 9.2 | #43 | Route parameters: `/products/:id`, query params and `Router.navigate` | `L9.2-end` |
| 9.3 | #44 | Lazy loading routes: `loadComponent`, `loadChildren` and preloading | `L9.3-end` |
| 9.4 | #45 | Route guards: `canActivate`, `canMatch`, login with `returnUrl` | `L9.4-end` |
| 9.5 | #46 | Route resolvers: `ResolveFn`, `RedirectCommand` and title resolvers | `L9.5-end` |
| 9.6 | #47 | Nested routes: a product layout with Overview, Reviews and Specs tabs | `L9.6-end` |
| 10.1 | #48 | Template-driven forms: `ngModel` with signals, validation and `ngSubmit` | `L10.1-end` |
| 10.2 | #49 | Reactive forms: `FormBuilder`, typed forms and `getRawValue` | `L10.2-end` |
| 10.3 | #50 | Signal Forms: `form()`, `[formField]` and `submit` | `L10.3-end` |
| 10.4 | #51 | Validation: custom, cross-field, conditional and server rules | `L10.4-end` |
| 10.5 | #52 | Dynamic forms: add and remove rows, fields from config | `L10.5-end` |
| 11.1 | #53 | HttpClient basics: GET, POST, `HttpParams`, cold observables | `L11.1-end` |
| 11.2 | #54 | `httpResource`: states, `reload()`, request object, cancellation, `defaultValue`, `parse` | `L11.2-end` |
| 11.3 | #55 | Interceptors: `withInterceptors`, `req.clone`, order, `HttpContextToken`, base URL, cache | `L11.3-end` |
| 11.4 | #56 | Error handling: `HttpErrorResponse`, `retry` with backoff, `catchError`, `timeout`, error interceptor | `L11.4-end` |
| 11.5 | #57 | Loading & error UI: skeleton, empty state, Retry, `hasValue → isLoading → error`, debounced search | `L11.5-end` |
| 12.1 | #58 | Observables: lazy, cold, `next`/`error`/`complete`, unsubscribe, `takeUntilDestroyed`, `async` pipe | `L12.1-end` |
| 12.2 | #59 | Operators: `map`, `filter`, `tap`, `scan`, `debounceTime`, `switchMap` vs `mergeMap` vs `concatMap` vs `exhaustMap` | `L12.2-end` |
| 12.3 | #60 | Subjects: `Subject`, `BehaviorSubject`, `ReplaySubject`, a store with `asObservable()`, `shareReplay` | `L12.3-end` |
| 12.4 | #61 | `toSignal` / `toObservable`: `initialValue`, `requireSync`, NG0601/NG0203, a signal search with RxJS in the middle | `L12.4-end` |
| 12.5 | #62 | RxJS vs signals: `computed` vs `combineLatest`, repeated values, a rule to choose | `L12.5-end` |
| 13.1 | #63 | State with signals: a store service, `asReadonly()`, `computed`, the same-array trap, `localStorage` | `L13.1-end` |
| 13.2 | #64 | NgRx SignalStore: `withState`, `withComputed`, `withMethods`, `patchState`, `withHooks`, `rxMethod` | `L13.2-end` |
| 13.3 | #65 | Classic NgRx Store: actions, a pure reducer, memoized selectors, `selectSignal` | `L13.3-end` |
| 13.4 | #66 | Choosing a state pattern: measured code and bundle sizes, a decision guide (`docs/state-patterns.md`) | `L13.4-end` |
| 14.1 | #67 | OnPush by default: the `Eager` strategy, what updates an OnPush component | `L14.1-end` |
| 14.2 | #68 | Zoneless Angular: no zone.js, what schedules change detection, timers vs signals | `L14.2-end` |
| 14.3 | #69 | `@defer`: placeholder/loading/error, triggers, prefetch, testing with `DeferBlockBehavior.Manual` | `L14.3-end` |
| 14.4 | #70 | Lazy loading & bundles: read the build, budgets, `--stats-json`, keep `@ngrx/store` out of main (−15.4 kB), `import()` on click (158 B chunk), tree shaking, custom `SelectivePreload` (35 → 5 files) | `L14.4-end` |
| 14.5 | #71 | Profiling: `enableProfiling()` → the "🅰️ Angular" track in DevTools, a template method (runs every click) vs `computed()` (runs once), `@for` track by object vs by id (1000 rows rebuilt vs kept) | `L14.5-end` |
| 15.1 | #72 | SSR setup: `ng add @angular/ssr`, render modes per route (Prerender · Server · Client), `getPrerenderParams` (3 best sellers), `localStorage` pages on the client, `allowedHosts`, a real 404 with `RESPONSE_INIT` · run: `npm run build` then `npm run serve:ssr:angular-22-full-course` | `L15.1-end` |
| 15.2 | #73 | Hydration: `provideClientHydration()`, the dev console report, NG0500 from invalid HTML (`<tbody>`) and DOM moves, `ngSkipHydration`, browser-only code in `afterNextRender`, event replay, the HTTP transfer cache · page: `/hydration` | `L15.2-end` |
| 15.3 | #74 | Incremental hydration: `hydrate on viewport / interaction / hover / idle / timer / when / never`, the main content rendered on the server, code loaded on the trigger, early clicks replayed, nested blocks, client navigation uses the `on` triggers · `/defer` now uses `on viewport; prefetch on idle; hydrate on viewport` | `L15.3-end` |
| 15.4 | #75 | SEO: `Meta.updateTag` (description, Open Graph, `twitter:card`), canonical link, JSON-LD for products, a custom `TitleStrategy` so no stale tags stay after navigation, `removeTag` for `og:image`, `robots.txt` + `sitemap.xml` · check: `curl` a product page | `L15.4-end` |
| 16.1 | #76 | Vitest setup: the `@angular/build:unit-test` builder, `ng test` watch mode and `--watch=false`, `--include` / `--filter` / `--list-tests`, reading a failure (`totalPrice` and 29.979999999999997), coverage with `@vitest/coverage-v8` + `coverageInclude` + an 80% threshold, happy-dom vs jsdom, the Jasmine → Vitest schematic · run: `npm run test:ci` | `L16.1-end` |
| 16.2 | #77 | Testing services: `TestBed.inject` (not `new`: NG0203), a typed fake `ProductApi` with `useValue` + `vi.fn`, `toHaveBeenCalledWith` / `mockReturnValue` for the error path, `vi.spyOn` on a real service, `TestBed.tick()` for effects, `localStorage.clear()` against state leaks, `await` async methods · `state/wishlist.store.spec.ts` | `L16.2-end` |
| 16.3 | #78 | Testing components: `TestBed.createComponent`, `componentRef.setInput` (required input → NG0950), `await whenStable()` before reading the page, outputs with `subscribe(vi.fn())` + real `click()` (`triggerEventHandler` ignores `disabled`), page tests with a fake `ProductApi` and `By.directive` for child components · `state/product-card.spec.ts`, `state/wishlist-page.spec.ts`, route `/wishlist` | `L16.3-end` |
| 16.4 | #79 | Testing HTTP: `provideHttpClientTesting` + `HttpTestingController` (`expectOne` with the full URL, `flush` with a status, `error(new ProgressEvent(...))`, `verify` in `afterEach`), the real stack found a duplicate error message (fix in `Notifier`), retries on fake timers (`advanceTimersByTimeAsync`), `PendingTasks` so `whenStable` waits · `state/wishlist-http.spec.ts`, `http/errors.spec.ts` | `L16.4-end` |
| 17.1 | #80 | Angular Material: `ng add @angular/material` (theme, Roboto, Material Symbols), `/material` page (`matButton`, `mat-form-field` + `mat-error` (touched only), snackbar, dialog with `afterClosed`), Tailwind utilities lose to Material's unlayered CSS → `mat.button-overrides` with `--color-brand`, `/material-table` (`MatTableDataSource` + sort + paginator, title-only `filterPredicate`), harness tests (`MATERIAL_ANIMATIONS` off), initial budget warning raised to 450 kB | `L17.1-end` |
| 17.2 | #81 | Tailwind deep dive: `@theme` tokens (`--font-display`, `--breakpoint-3xl`), `/tailwind` page with `group-hover`, `focus-visible` (`@utility focus-ring`), `disabled:`, `peer-user-invalid:`, `aria-pressed:`, `data-[state=open]:`, container queries (`@container` + `@md:`), class names built from pieces are never generated → full-name map, `[class]` object keys need one class each, class-based dark mode with `@custom-variant dark` | `L17.2-end` |
| 17.3 | #82 | Theming & dark mode: `Theme` service (`light`/`dark`/`system` signal, saved in `localStorage`, follows `prefers-color-scheme` live, `isPlatformBrowser` so SSR works), theme select in the nav, `color-scheme` on `<html>` so Material switches too, white `filled-label-text-color` (dark mode made the brand button label dark blue), inline script in `index.html` sets `.dark` before the first paint (no flash), `matchMedia?.()` for unit tests + `theme.spec.ts` | `L17.3-end` |
| 18.1 | #83 | JWT login flow: real `AuthService.login(username, password)` against dummyjson (`POST /auth/login` → token in `TokenStore` → `GET /auth/me` for the role), signal-form login page with server errors ("Invalid credentials"), "Hi, Emily" + Log out in the nav, saved token + `restore()` via `provideAppInitializer` (returns the promise), `isExpired` with `exp * 1000`, `admin/**` rendered in the browser (the server has no token), `auth-login.spec.ts` | `L18.1-end` |
| 18.2 | #84 | Auth interceptor: no token → no header (`TokenStore` starts as `null`), the token only for our API (`isOurApi`: `new URL(url).origin === API`, not `startsWith`), answers with a token are never cached, `inject()` at the top (not inside `catchError`: NG0203), a 401 from our API → `logout()` + `/login?returnUrl=…`, an unreadable stored token counts as expired, `auth-interceptor.spec.ts` | `L18.2-end` |
| 18.3 | #85 | Route protection with real users: `hasSession()` = a user **and** a token that hasn't expired (an expired token logs out), `adminMatchGuard` → `/login` with the full deep link built from the `canMatch` segments, a logged-in user with the wrong role → `/forbidden` ("No access") instead of a login loop, `guestGuard` keeps logged-in users off `/login`, guards return a `UrlTree` (never `navigate()`), `navigateByUrl(returnUrl)` stays inside the app, `testing/fake-jwt.ts` | `L18.3-end` |
| 18.4 | #86 | Refresh tokens: the login's `refreshToken` is saved, `refresh()` trades it at `POST /auth/refresh` (sent with `SKIP_AUTH`) for a new access **and** refresh token, a 401 → one refresh → the same request again with the **new** token (not the old clone), parallel 401s share one refresh promise, a 401 that arrives after the refresh just retries, only a failed refresh logs out (and the caller still gets the 401), `restore()` and the guards refresh an expired access token instead of logging out, `auth-refresh.spec.ts` | `L18.4-end` |
| 19.1 | #87 | **Project: TaskFlow** (a new app in [`task-manager/`](task-manager)): `ng new --style=scss`, `ng add tailwindcss`, `core` / `features` / `shared` folders, a header with `routerLinkActive`, `@reference` for `@apply` in component styles, lazy pages with titles, `redirectTo` + `pathMatch: 'full'`, `**` last, `withComponentInputBinding()`, app-shell tests | `L19.1-end` |
| 19.2 | #88 | **TaskFlow: task model + signal store**: `Task` (createdAt as a number), `TaskStore` with a private `signal` + `asReadonly()`, `computed` counts, `add` / `toggle` / `remove` with new arrays (never `push`), an `effect` in the constructor saves to `localStorage`, safe loading with try/catch, store tests (read-first counts, `TestBed.tick()`) | `L19.2-end` |
| 19.3 | #89 | **TaskFlow: task list UI**: a `TaskItem` component (`li[app-task-item]`, `input.required<Task>()`, `output<string>()`), data down / events up (never change an input's object), filters all / open / done in the URL (`?filter=open`) through `withComponentInputBinding()`, a guarded `active` computed, `routerLink` + `[queryParams]` + `routerLinkActive`, page tests with `RouterTestingHarness` | `L19.3-end` |
| 19.4 | #90 | **TaskFlow: add + edit tasks**: Signal Forms add form and edit page, one shared `titleRules()` (required, spaces only, `maxLength`, duplicates), `reset()` after a save, a `linkedSignal` draft from the route `:id`, a duplicate check that skips the task being edited, an unsaved-changes `CanDeactivateFn` (`dirty()` + `confirm`), form tests with `RouterTestingHarness` | `L19.4-end` |
| 19.5 | #91 | **TaskFlow: a real API**: a local API (`server/api.mjs`, `npm run api`) behind a dev-server proxy (`proxy.conf.json`; a missing proxy gives status 200 + "Http failure during parsing"), the store loads with `httpResource` (`hasValue()` before `value()`: it throws in an error state, even with `defaultValue`), loading / error / Try again states, `add` and `update` wait for the server, `toggle` and `remove` are optimistic and undo only the task that failed, server errors (409) under the field, no false "Task not found" before the list is loaded, tests with `HttpTestingController` (`TestBed.tick()` before `expectOne`) | `L19.5-end` |
| 19.6 | #92 | **TaskFlow: login**: the local API gets users (`server/users.json`: ana / taskflow-ana, ben / taskflow-ben), tokens and per-user tasks; the Module 18 auth reused in `core/auth/` (token store, interceptor with one shared refresh, guards, `restore()` in `provideAppInitializer`), `isOurApi` for relative `/api` URLs (the copied `new URL(url).origin` check sent no token at all), a Signal Forms login screen with server errors and `returnUrl`, the task list follows the user (`httpResource(() => auth.user() ? API : undefined)`: before, Ben saw Ana's tasks), the unsaved-changes guard lets a logged-out user leave, tests log in first (`logIn()` helper) + `auth.spec.ts` | `L19.6-end` |
| 19.7 | #93 | **TaskFlow: the board**: `@angular/cdk` drag and drop with two columns computed from the store, `cdkDropListGroup` (without it the card snapped back), a drop calls `store.setDone()` (the CDK-example `transferArrayItem` moved cards on screen only: counts and server unchanged), dark mode with a `ThemeService` (signal + effect + localStorage) and Tailwind v4 `@custom-variant dark` (without it `dark:` followed the OS and ignored the button), keyboard + screen reader: a Move button per card, an `aria-live` announcer, focus kept on the moved card with `afterNextRender` (it fell to `<body>`), `window.matchMedia?.` for tests (jsdom has none) | `L19.7-end` |
| 19.8 | #94 | **TaskFlow: tests + production**: the full run (`ng test --watch=false`), coverage (needs `@vitest/coverage-v8`; 88 % → 90 %), `restore.spec.ts` for the untested `restore()`, coverage is not testing (a spec with no `expect` passed against broken code; the real one failed), `ng build` (307.60 kB initial / 82.37 kB transfer, no budget warnings), `npm run prod`: `server/api.mjs --app` serves the built app + the API on one port (a plain static server gave 501 on login and 404 on `/board`), `index.html` fallback for deep links but 404 for missing files, hashed files cached a year, `index.html` never, dev switches off next to the built app | `L19.8-end` |
| 20.1 | #95 | **The production build in depth**: `ng build` = production, `ng serve` = development (1.52 MB vs 307.60 kB initial), an app in a folder needs `--base-href /taskflow/` (else a blank page: main + styles 404 at the root; Git Bash turns the value into a Windows path → put `baseHref` in `angular.json`), `ng g environments` + `fileReplacements` (a key only in `environment.development.ts` → TS2339 in the production build only; values are public), restart `ng serve` after `angular.json` changes, `log.interceptor.ts` (development only), source maps contain your whole source (hidden maps are still files), one import from a lazy page pulled the board + CDK into main (307.60 → 375.51 kB, no warning; found with `--stats-json`) → `board-title.ts`, initial budget 350 kB / 450 kB | `L20.1-end` |
| 20.2 | #96 | **TaskFlow on Firebase Hosting** (local Hosting emulator, `--project demo-taskflow`, no login): `"public": "dist/task-manager"` → "Cannot GET /" → use `dist/task-manager/browser` + rewrite `**` → `/index.html` (also answers missing files and `/api` with HTML: "Unexpected token '<'"), `environment.hosting.ts` with a full `apiUrl` + configuration `hosting` (`ng build --configuration production,hosting`), CORS: `server/api.mjs --cors <origin>` (one exact origin, `Vary: Origin`, OPTIONS → 204), one `API` constant in `token-store.ts` (else the interceptor skips the token → 401), `firebase.json` cache headers (no-cache pages, immutable js/css; matched before rewrites), `core/chunk-reload.ts` + `withNavigationErrorHandler` (reload once on a stale lazy file after a deploy) · scripts `hosting`, `api:hosting` | `L20.2-end` |
| 20.3 | #97 | **TaskFlow on Vercel** (a real deploy: https://taskflow-angular22.vercel.app, Vercel CLI 57): the Angular preset finds `dist/task-manager/browser` and adds the deep-link fallback (setting `outputDirectory` to `dist/task-manager` → 404 NOT_FOUND), POST `/api` on a static site → 405, the API as a Function: `server/api.mjs` exports `handle()`, `api/index.mjs` + rewrite `/api/:path*` → `/api` (`api/[...path].mjs` matched one segment only), same origin → `apiUrl: '/api'`, no CORS, a lying "Bad JSON" catch → real error `EROFS: read-only file system` → tasks in memory (gone after the next deploy: a real app needs a database), `API_DELAY=0` via `vercel env add`, default `max-age=0, must-revalidate` → immutable js/css in `vercel.json` (an old chunk name gets HTML with that header; the 20.2 reload handler covers it) | `L20.3-end` |
| 20.4 | #98 | **Interview questions, part 1: performance, SSR, testing, shipping**: ten questions, each with a short answer, a proof from a demo we ran (OnPush `'0\|0\|5\|a'`, zoneless `setTimeout`, lazy route vs `@defer`, stats + budgets, `track` 1000 vs 0 DOM changes, `ng-server-context` ssg/ssr, NG0500 + event replay, `HttpTestingController` + `verify()`, the environment object in main.js, deploy fallbacks + stale chunks) and the trap; plus a quick-fire round → [`docs/interview-part-1.md`](docs/interview-part-1.md) | `L20.4-end` |
| 20.5 | #99 | **Interview questions, part 2: the core**: signal/computed/effect (0 runs until read, 3 updates → 1 effect run), `linkedSignal` (XL kept, reset to 30), resource states (`value()` throws in error), input/output/model (router sets a missing param to `undefined`), DI (NG0203, NG0201, per-component providers), `canMatch` vs `canActivate` (chunk downloaded or not), resolvers, forms (`getRawValue()`, Signal Forms), cold HTTP + immutable interceptors, the four map operators; quick-fire rounds on state and RxJS interop → [`docs/interview-part-2.md`](docs/interview-part-2.md) | `L20.5-end` |
| 20.6 | #100 | **Bonus: legacy NgModules**: anatomy (declarations, imports, exports, `standalone: false`, compilation scope), five real errors (TS2322 pipe null, NG6008, NG8001, missing CommonModule with no production error, NG04007 forRoot twice), and the standalone + control-flow schematics (`track p` → `track p.name`, −23.37 kB) → [`docs/legacy-ngmodules.md`](docs/legacy-ngmodules.md) | `L20.6-end` |

## Tools

`tools/narration/narrate.py` is the script that turns each lesson's narration into speech (Chatterbox TTS),
including the pronunciation rules for code, such as reading `<a routerLink="/products">` as
"an a tag with routerLink equals slash products".
