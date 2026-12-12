# Legacy NgModules: read, fix, migrate (Lesson 20.6, bonus)

A field guide for older Angular code bases. Every error and number below came from a small NgModule app built and migrated with Angular 22.3.

## Spot a module app in 10 seconds

- `main.ts`: `platformBrowser().bootstrapModule(AppModule)`
- files ending in `.module.ts`
- `standalone: false` on components (standalone is the default since Angular 19)
- `*ngIf` / `*ngFor`, `@Input()` decorators
- routes with `loadChildren: () => import(...).then((m) => m.AdminModule)`

## Anatomy

```ts
@NgModule({
  declarations: [AppComponent, ProductListComponent], // owned by this module (standalone: false)
  imports: [BrowserModule, FormsModule, AppRoutingModule, SharedModule], // use their exports
  bootstrap: [AppComponent],
})
export class AppModule {}
```

- **Compilation scope:** a template sees only what its module declares, plus what its imported modules export.
- **exports:** a declared component is private until it's exported (`SharedModule` exports `BadgeComponent` and re-exports `CommonModule`).
- **BrowserModule** only in the root. **CommonModule** (or a shared module that exports it) in every feature module.
- **RouterModule.forRoot(routes)** once in the root (routes plus the Router service). **forChild** in lazy modules (routes only).

## The five errors

| Error | Cause | Fix |
|---|---|---|
| `TS2322: Type 'string \| null' is not assignable to type 'string'` | `[text]="p.price \| currency: 'INR'"`: the pipe can return `null` | `@Input() text: string \| null` |
| `NG6008: Component … is standalone, and cannot be declared in an NgModule` (+ `NG6004`) | a new-CLI component (no `standalone: false`) in `declarations` | add `standalone: false`, or move it to `imports` |
| `NG8001: 'app-badge' is not a known element` (+ `NG8002`) | declared, but missing from the module's `exports` | export it. Don't silence it with `CUSTOM_ELEMENTS_SCHEMA` |
| **no build error.** Dev: `NG0303: Can't bind to 'ngIf'…`. **Production: nothing**, the element is just missing | feature module without `CommonModule` | import `CommonModule` in that module |
| `NG04007: The Router was provided more than once` (at runtime, when the lazy page opens) | `RouterModule.forRoot` in a lazy module | `RouterModule.forChild` |

After any change in legacy code, click through every lazy section, because two of the five only show up at runtime.

## Interop

A standalone component can be added to a module's `imports` (we added `StarComponent` to `AppModule`). A standalone component can import an NgModule (`imports: [FormsModule]`).

## Migration (commit after each step)

| Step | Command | What it did in our app |
|---|---|---|
| 1 | `ng g @angular/core:standalone --mode convert-to-standalone` | 6 files: `standalone: false` removed, per-component `imports` |
| 2 | `ng g @angular/core:standalone --mode prune-ng-modules` | deleted `shared.module.ts` |
| 3 | `ng g @angular/core:standalone --mode standalone-bootstrap` | deleted `app.module.ts`; `bootstrapApplication(AppComponent, { providers: [importProvidersFrom(BrowserModule, FormsModule, AppRoutingModule)] })` |
| 4 | `ng g @angular/core:control-flow` | `*ngFor` → `@for (p of filtered(); track p)`. **Check every `track`:** we changed `track p` to `track p.name` (use an id) |
| 5 | by hand | `app.routes.ts` with `loadComponent`, `provideRouter(routes)`, deleted the routing and admin modules |

Every schematic prints: "Please verify manually that your application builds and behaves as expected." It does not touch routing modules.

**Result:** initial bundle 297.69 kB → 274.32 kB (−23.37 kB); lazy admin chunk 736 B → 498 B; the app works the same.
