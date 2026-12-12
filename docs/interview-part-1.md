# Angular 22 interview questions, part 1: performance, SSR, testing, shipping (Lesson 20.4)

Every answer below has a proof: a demo we ran in this course. The lesson numbers point to the code.

| # | Question | Short answer | Proof (what we saw) | The trap |
|---|---|---|---|---|
| 1 | What is OnPush, and what is the default in v22? | OnPush is the default. A component is checked when an input changes, an event in it fires, a signal it reads changes, or on `markForCheck()`. The old `Default` is now `Eager`. | L14.1: changed a plain field, an Eager field, a signal and an input → `'0\|0\|5\|a'`; a click inside → `'6\|5\|5\|b'`. TaskFlow has 0 `changeDetection` lines. | "OnPush only reacts to inputs." / "Default is the default." |
| 2 | What does zoneless mean? | Default since v21: no zone.js. Updates come from signals read in templates, template/host listeners, `markForCheck()`, `setInput()`. | L14.2: `setTimeout` plain field → still `0`; a signal → `5`. zone.js back: +39.29 kB raw. | "Zoneless = no change detection." NG0100 in dev can show a missed update. |
| 3 | Lazy route vs `@defer`? | A lazy route loads a page on navigation; `@defer` loads part of a template on a trigger (idle, viewport, interaction, hover, timer, when). | TaskFlow: board-page 65.79 kB lazy chunk. L14.3: `@defer (on viewport)` → 319 B chunk, fetched after scrolling (production). | Dev + HMR loads defer deps eagerly (NG0751). A `viewChild` of the same component removes the chunk. |
| 4 | The initial bundle is too big. | `ng build --stats-json` + an analyzer; move routes and their providers into lazy files; budgets in angular.json. | L14.4: `@ngrx/store` in main via a static import; lazy routes file → main −15.36 kB. Budget 350 kB → `X [ERROR] … not met by 6.85 kB`, exit 1. | Blaming your own code: core + router were 70 %+ of main. Look at the transfer size (TaskFlow 308.06 kB raw / 82.54 kB). |
| 5 | Why does `@for` need `track`? | So Angular knows which item is which and keeps their DOM nodes. Track a stable id. | L14.5: 1000 rows, new objects with the same ids: `track row` → 1000 removed + 1000 added (~75 ms); `track row.id` → 0. | `track row` looks fine with local data; HTTP refreshes rebuild the list. |
| 6 | CSR, SSR or prerender? | Per route in `app.routes.server.ts`: `RenderMode.Client`, `Server`, `Prerender`. | L15.1: `/` → `ng-server-context="ssg"` (3–8 ms); `/products/7/overview` → `"ssr"` (~430 ms); Client route → empty `<app-root>`. Build: `ReferenceError: localStorage is not defined`. | "SSR is always faster." A prerendered guarded page = a redirect for everyone. |
| 7 | What is hydration? | The browser reuses the server's DOM. It breaks when the DOM differs. Event replay keeps early clicks. | L15.2: `<tr>` without `<tbody>` → NG0500. JS delayed 6 s, two clicks → "clicked 2". | `@if (isBrowser)` → no error but the node is rebuilt (flicker); use `afterNextRender`. |
| 8 | How do you test an HTTP service? | `TestBed.inject`, `provideHttpClient()` + `provideHttpClientTesting()`, `HttpTestingController.expectOne` → `flush`/`error`, `verify()`. | L16.2/L16.4: `new Store()` → NG0203; `expectOne` without the query → "found none…"; no flush + `verify()` → "Expected no open requests, found 1". | No `verify()` → green tests hide bugs. Real API in unit tests: 383 ms vs 2–8 ms. |
| 9 | How do environment files work? | `fileReplacements` at build time; the values are baked into main.js, so they are public. Secrets stay on a server. | TaskFlow main.js: `var d={production:!0,apiUrl:`/api`,logRequests:!1}`. L20.3: `API_DELAY` as a Vercel env variable, read by the Function. | "environment.prod.ts is private." Changing a value needs a new build. |
| 10 | After a deploy: deep links 404, open tabs error. | A fallback to index.html on the host; no-cache index, immutable hashed files; reload once on a stale lazy file. CORS lives on the API server. | L20.2/L20.3: wrong folder → "Cannot GET /" / 404 NOT_FOUND; old chunk → 200 text/html; `withNavigationErrorHandler(reloadOnStaleChunk)`. | "Fix CORS in Angular." Or put the API on the same origin. |

## Quick-fire

- **NG0950?** A required input with no value yet (L16.3).
- **`prefetch on idle`?** Downloads early; the placeholder stays until the trigger (L14.3).
- **`PreloadAllModules`?** Every lazy route in the background (39 files in 5 s in our lab), never `@defer` blocks (L14.4).
- **A method in a template vs `computed`?** The method ran on every click (44 ms each); the computed ran once, and 0 times for unrelated clicks (L14.5).
- **A new input value in a component test?** After `setInput`, `await fixture.whenStable()`, then it is on screen (L16.3).
