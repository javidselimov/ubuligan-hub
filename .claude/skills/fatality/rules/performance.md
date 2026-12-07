# Performance rules (PERF)

Domain weight 15%. Only report what is measurable or provably on a hot path. "Could be faster"
without a path that runs often or data that grows is LOW at most. Prefer evidence: complexity math,
request counts, bundle sizes, query plans, profiler output if the user provides it.

## Data access

**PERF-001 · N+1 queries · HIGH** — query inside a loop / per-item lazy loading (ORM navigation in loops, `await db.find` in `for`). Fix: join/include/eager load, batch (`WHERE id IN`), DataLoader.

**PERF-002 · Unbounded query · HIGH** — `SELECT *` / `findAll()` without pagination or limit on user-growing tables. Fix: pagination, projections.

**PERF-003 · Missing index for hot filter · MEDIUM** — filters/sorts/joins on columns without index in migrations/schema. Show the query and the schema.

**PERF-004 · Chatty remote calls · HIGH** — sequential awaits of independent I/O (waterfall). Fix: `Promise.all`, `Task.WhenAll`, `errgroup`.

**PERF-005 · No caching of expensive pure work · MEDIUM** — same remote/compute result fetched per request with no cache, or caches without TTL/size bound (→ memory leak).

**PERF-006 · Transaction held across I/O · HIGH** — DB transaction/lock kept open during HTTP calls or user wait.

## Algorithms & memory

**PERF-010 · Quadratic on growing data · HIGH** — nested loops / `array.find`/`includes`/`indexOf` inside loops over collections that scale with users/rows. Fix: `Set`/`Map`/dictionary index (O(1) lookup).

**PERF-011 · Repeated work in loops · MEDIUM** — regex compilation, JSON parse/stringify, sorting, allocations inside hot loops.

**PERF-012 · Memory leak · HIGH** — listeners/timers/subscriptions never removed, unbounded maps/caches, closures retaining large objects, goroutines that never exit.

**PERF-013 · Blocking the event loop / thread pool · HIGH** — sync fs/crypto/CPU work in request handlers (Node), `.Result`/`.Wait()` (.NET), CPU-bound work on UI thread.

**PERF-014 · Loading whole files/payloads into memory · MEDIUM** — read entire uploads/exports instead of streaming.

## Network & frontend (KB: frontend-patterns)

**PERF-020 · Oversized bundle · HIGH** — whole libraries imported for one function (`import _ from 'lodash'`, moment, icon packs), no code splitting of routes. Fix: route-based splitting, dynamic import, tree-shakable imports. KB: frontend-patterns (Performance patterns)

**PERF-021 · No lazy loading below the fold · MEDIUM** — heavy components/images loaded eagerly. Fix: import-on-visibility / import-on-interaction, `loading="lazy"`. KB: frontend-patterns (Import on visibility)

**PERF-022 · Unoptimized images/fonts · MEDIUM** — no responsive sizes, no modern formats, no dimensions (CLS), render-blocking fonts.

**PERF-023 · Request waterfalls in UI · HIGH** — child fetches after parent fetch completes; fetch-on-render chains. Fix: parallel fetching, preload, server-side fetch.

**PERF-024 · Long lists not virtualized · MEDIUM** — thousands of DOM rows. Fix: list virtualization (windowing). KB: frontend-patterns (List virtualization)

**PERF-025 · Missing debounce/throttle · LOW** — request per keystroke / scroll handler doing layout. KB: frontend-patterns (Debounce)

**PERF-026 · Layout thrash · MEDIUM** — interleaved DOM reads/writes in loops.

**PERF-027 · No compression / caching headers on static assets · MEDIUM**

**PERF-028 · Wrong rendering strategy · MEDIUM** — fully client-rendered content pages that should be static/SSR (SEO + LCP), or SSR for highly static content with no caching. KB: frontend-patterns (Rendering patterns)

### Reference budget (KB: frontend-patterns → Budgets)
LCP < 1 s (stretch) — Core Web Vitals "good": LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
Use budgets to justify severity, not as automatic findings.

## Concurrency

**PERF-030 · Unbounded concurrency · HIGH** — spawning a goroutine/task/promise per item with no limit → resource exhaustion. Fix: worker pool / semaphore / `p-limit`.

**PERF-031 · Missing timeouts · HIGH** — outbound HTTP/DB calls without timeout or cancellation → cascading hangs.

**PERF-032 · Retry storm · MEDIUM** — retries without backoff + jitter or without cap. KB: frontend-patterns (Retry)
