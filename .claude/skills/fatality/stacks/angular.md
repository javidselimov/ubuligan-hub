# Stack pack: Angular (NG)

Load when `angular.json` exists or `@angular/core` is a dependency. **Read the installed Angular major
version first** — signals, standalone components, control flow (`@if/@for`), zoneless, and Signal Forms
depend on version. Do not recommend APIs the version lacks; suggest upgrade paths instead.

## Code quality / architecture → CQ, ARCH

**NG-001 · NgModule-heavy code on a version supporting standalone · LOW** — recommend incremental migration (`ng generate @angular/core:standalone`).
**NG-002 · Logic in templates · MEDIUM** — method calls in bindings (`{{ compute() }}`) re-run every change detection. Fix: `computed()` signal, pure pipe.
**NG-003 · Fat components · MEDIUM** — HTTP, state and business logic in components. Fix: services/stores, smart vs presentational.
**NG-004 · `any` in services / untyped `HttpClient` · MEDIUM** — use `http.get<T>()` with validated models.
**NG-005 · Style guide violations · LOW** — file naming, one concept per file, prefixes. Prefer Angular CLI generation.

## RxJS / signals → PERF, CQ

**NG-010 · Unmanaged subscriptions · HIGH** — `.subscribe()` in components without `takeUntilDestroyed()`, `async` pipe, or teardown → memory leak.
**NG-011 · Nested subscribes · MEDIUM** — use `switchMap`/`concatMap`/`mergeMap`/`exhaustMap` with the right semantics (search = `switchMap`, saves = `concatMap`).
**NG-012 · Missing `ChangeDetectionStrategy.OnPush` · MEDIUM** on presentational components (when not zoneless).
**NG-013 · `@for` / `*ngFor` without `track` / `trackBy` · MEDIUM** on dynamic lists.
**NG-014 · Mixing signals and manual `subscribe` for the same state · LOW** — use `toSignal`/`toObservable` at boundaries.
**NG-015 · No lazy-loaded routes · HIGH** for large apps — `loadComponent`/`loadChildren`; consider `@defer` blocks.

## Security → SEC

**NG-020 · `bypassSecurityTrust*` with untrusted data · HIGH** (SEC-022).
**NG-021 · Direct DOM via `ElementRef.nativeElement.innerHTML` · HIGH** — use Renderer2/bindings.
**NG-022 · Route guards as the only authorization · HIGH** — server must enforce (SEC-002).
**NG-023 · Tokens attached to every request domain · MEDIUM** — interceptor adds auth header to third-party URLs.

## Testing → TEST

**NG-030 · Default spec files untouched (`should create` only) · MEDIUM** — counts as no test.
**NG-031 · No harness/role-based queries in component tests · LOW**.

## Build

**NG-040 · Run `ng build` after fixes** — fix-mode must leave the build green.
