# Stack pack: React / Next.js (REACT)

Load when `package.json` depends on `react` or `next`. Check the installed major versions first
(React 18 vs 19, Next Pages vs App Router) — rules differ by version; do not recommend APIs the
project's version lacks.


## Waterfalls & data fetching → PERF

**REACT-001 · Sequential awaits of independent data · CRITICAL/HIGH** — `const a = await getA(); const b = await getB();` in server components/route handlers/loaders. Fix: `Promise.all`, start promises early, Suspense boundaries.
**REACT-002 · Fetch in `useEffect` for initial data · MEDIUM** — client waterfall + flicker where a server component, loader, or TanStack Query/SWR fits.
**REACT-003 · No request dedupe on server · MEDIUM** — same data fetched in many server components without `React.cache()` / fetch cache.
**REACT-004 · Over-serialization to client · MEDIUM** — passing whole DB objects as props across the server/client boundary. Fix: select only needed fields.

## Bundle → PERF

**REACT-010 · `"use client"` too high in the tree · HIGH** — layout/page marked client, pulling whole subtrees into the bundle. Fix: push client boundary down to the interactive leaf.
**REACT-011 · Heavy imports in client components · HIGH** — charting/editor/date libs imported statically. Fix: `next/dynamic` / `React.lazy`, import-on-interaction.
**REACT-012 · Barrel imports defeating tree-shaking · MEDIUM** — `import { X } from '@/components'` pulling everything. Fix: direct imports or `optimizePackageImports`.

## Re-renders → PERF

**REACT-020 · Unstable props/context values · MEDIUM** — new object/array/function literals passed to memoized children or Context `value` each render.
**REACT-021 · Derived state in `useState` + `useEffect` sync · MEDIUM** — compute during render instead. ("You might not need an effect.")
**REACT-022 · Effect misuse · HIGH** when it causes loops/stale data — missing/incorrect deps, `// eslint-disable-next-line react-hooks/exhaustive-deps`, effects for event handling.
**REACT-023 · Premature memoization · LOW** — `useMemo`/`useCallback` on trivial values (unless React Compiler absent and measured).
**REACT-024 · State too high · MEDIUM** — keystroke state in a top-level provider re-rendering the app. Fix: colocate state.
**REACT-025 · Index as key in dynamic lists · MEDIUM** — reorder/insert bugs with stateful rows.

## Correctness → CQ

**REACT-030 · Hooks rules violated · HIGH** — conditional hooks, hooks in loops.
**REACT-031 · Missing cleanup · HIGH** — subscriptions, intervals, listeners, AbortController not cleaned in effects (memory leak, setState on unmounted).
**REACT-032 · Race in async effects · HIGH** — stale response overwrites newer one; no abort/ignore flag.
**REACT-033 · Hydration mismatch sources · MEDIUM** — `Date.now()`, `Math.random()`, `window` in render of SSR components.
**REACT-034 · Component > ~200 lines doing fetch + logic + markup · MEDIUM** — split container/presentational or extract hooks. (ARCH-040)

## Security → SEC

**REACT-040 · `dangerouslySetInnerHTML` with untrusted data · HIGH** (SEC-022).
**REACT-041 · Secrets in client env · CRITICAL** — non-public secrets referenced in client code or `NEXT_PUBLIC_*` holding secrets.
**REACT-042 · Server Actions / route handlers without auth check · CRITICAL** — they are public endpoints. (SEC-001)
**REACT-043 · `href={userInput}`** allowing `javascript:` URLs · HIGH.

## Accessibility → CQ (KB: frontend-patterns → Accessibility)

**REACT-050 · Clickable `div`s without role/keyboard · MEDIUM** — use `<button>`/`<a>`.
**REACT-051 · Inputs without labels; images without `alt` · MEDIUM**.
**REACT-052 · Modals without focus trap / focus return · MEDIUM**.

## Testing → TEST

**REACT-060 · Tests query by class/test-id instead of role/label · LOW** — prefer Testing Library role queries.
**REACT-061 · No error boundary around async UI · MEDIUM** (ARCH-042).
