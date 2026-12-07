---
name: fatality-performance
description: Performance audit that only reports provable bottlenecks — N+1 and unbounded queries, request waterfalls, quadratic loops, memory and goroutine leaks, blocking the event loop or thread pool, oversized bundles, missing lazy loading, re-render storms, missing timeouts. Proves each with file:line and the growth path, gives the fix, scores Performance 0-100. Use when the user asks why the app is slow, for a performance audit, bundle size, Core Web Vitals, database query review, or runs /fatality-performance.
license: MIT
metadata:
  version: "1.0.0"
  author: ubuligan-skills
---

# Fatality Performance — no mercy for slow code

1. Read [references/core.md](references/core.md).
2. Load [references/rules-performance.md](references/rules-performance.md).
3. Load matching stack packs and apply their **PERF**-tagged sections:
   [react](references/stack-react.md) · [typescript](references/stack-typescript.md) ·
   [angular](references/stack-angular.md) · [dotnet](references/stack-dotnet.md) ·
   [go](references/stack-go.md) · [node](references/stack-node.md)

## Procedure

1. **Find hot paths:** request handlers, list/search endpoints, render paths of main pages, jobs over
   whole tables, loops over user-growing collections.
2. **Data access:** queries inside loops, missing pagination, `ToList()`/`findAll()` before filter,
   transactions spanning I/O.
3. **Concurrency:** sequential independent awaits, unbounded fan-out, missing timeouts/cancellation.
4. **Memory:** listeners/timers/subscriptions without cleanup, unbounded caches.
5. **Frontend:** client boundaries, heavy static imports, waterfalls, unvirtualized lists, images.
   If a build exists, read bundle output sizes; never guess sizes.
6. Severity needs a growth argument: "runs per request" or "O(n²) with n = orders per user".
   No growth path → LOW at most.
7. Score the Performance domain; other domains `N/A`.

## Output

Write `fatality-report.md` from [references/template-fatality-report.md](references/template-fatality-report.md)
(Performance row only), print the top findings. For fixes, hand off to `fatality-fix`.
