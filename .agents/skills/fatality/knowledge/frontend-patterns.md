# Knowledge base: frontend patterns

Fatality's own reference for UI code: foundations, component, rendering, performance, resilience,
accessibility and security patterns.

## Foundations

1. **Accessibility is a baseline**, not a feature: semantic HTML first, ARIA only to fill gaps.
2. **Component-driven architecture**: small composable units with clear props contracts.
3. **Separation of concerns**: data access, state, business rules and presentation in separate units.
4. **Performance is designed in**: budgets set up front, measured continuously.
5. **Resilience by design**: every async boundary has loading, error, empty and retry states.
6. **Progressive enhancement**: core content and actions work before/without heavy JS.

## Component patterns

| Pattern | Idea | Fatality checks |
|---|---|---|
| Container / Presentational | Containers fetch and decide; presentational components render props | Fetch + rules + markup in one component (ARCH-040) |
| Custom hooks / composables | Reusable stateful logic outside components | Copy-pasted effect logic across components |
| Compound components | Parent shares implicit state with children (`<Tabs><Tabs.Item/>`) | Prop drilling through many levels |
| Provider / context | Share app-wide values without drilling | Fast-changing values in one big context → re-render storms |
| Render props / HOC | Older logic-sharing patterns | New code using HOC chains where hooks fit |
| Pure component / memoization | Skip work when inputs are unchanged | Memo defeated by unstable props |
| Barrel exports | `index` files re-exporting a folder | Cycles and tree-shaking defeat (ARCH-041) |
| Scoped styles | CSS modules / scoped CSS per component | Global CSS leaking between features |

## Rendering patterns

| Pattern | Fits | Risk |
|---|---|---|
| Client-side rendering (CSR) | Highly interactive apps behind login | Slow first paint, weak SEO for content pages |
| Server-side rendering (SSR) | Personalized/fresh content needing fast first paint | Server cost, hydration mismatch |
| Static generation (SSG) | Content that changes rarely | Stale data without revalidation |
| Incremental regeneration (ISR) | Mostly static content with periodic updates | Revalidation windows misunderstood |
| Streaming SSR | Send shell early, stream slow parts | Missing Suspense boundaries block everything |
| Server components | Data-heavy, non-interactive UI rendered on server, zero client JS | Client boundary placed too high (REACT-010) |
| Progressive / selective hydration | Hydrate visible or interacted parts first | — |
| Islands architecture | Static page with isolated interactive islands | — |

## Performance patterns

- **Route-based code splitting** — each route ships its own chunk.
- **Dynamic import** — load heavy modules (editors, charts, maps) on demand.
- **Import on visibility** — load when the element scrolls into view.
- **Import on interaction** — load when the user clicks/focuses (chat widgets, video players).
- **Preload / prefetch** — preload critical-path resources; prefetch likely next routes.
- **PRPL** — Push critical resources, Render initial route, Pre-cache remaining, Lazy-load the rest.
- **Tree shaking** — ES module imports of only what is used; avoid side-effectful barrels.
- **List virtualization** — render only visible rows of long lists.
- **Debounce / throttle** — limit work on keystrokes, scroll, resize.
- **Image optimization** — responsive sizes, modern formats, explicit dimensions, lazy below the fold.
- **Compression and caching** — brotli/gzip, immutable hashed assets with long cache headers.

### Budgets
Core Web Vitals "good": **LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1** (75th percentile).
Ambitious content-site budget measured on throttled mobile: LCP ≈ 1 s, zero layout shift, a few KB of
JS, fonts < 100 KB, total page < 200 KB. Use budgets to justify severity, not as findings by themselves.

## Resilience patterns

- **Error boundary** — contain render errors to a subtree with a fallback.
- **Async boundary / Suspense** — explicit loading UI per async region.
- **Loading, empty and error states** — every data view has all three.
- **Retry with exponential backoff + jitter + cap** — for idempotent requests only.
- **Timeouts and cancellation** — abort stale requests (AbortController) on unmount or new input.
- **Optimistic updates with rollback** — revert on failure, never leave phantom state.
- **Streaming responses** (AI/chat UIs) — incremental render, stop-generation control,
  regenerate, visible thinking/progress indicator.

## Accessibility patterns

- Semantic HTML (`button`, `a`, `nav`, `main`, headings in order) before ARIA.
- Accessible forms: every input has a label; errors linked via `aria-describedby`; required marked.
- Keyboard navigation: everything reachable and operable by keyboard; visible focus.
- Focus management: move focus on route change / dialog open; return it on close.
- Focus trap in modals; `Escape` closes.
- Live regions for async status (toasts, validation, streaming text).
- Images: meaningful `alt` or `alt=""` for decorative.

## Security patterns (browser side)

- **Content Security Policy** — restrict script sources; avoid `unsafe-inline`/`unsafe-eval`.
- **Trusted Types** — force sanitization before DOM sinks.
- **Output encoding** — let the framework escape; never inject raw HTML from users.
- **Input sanitization** — sanitize rich text with a vetted sanitizer (allowlist-based).
- **CSRF protection** — tokens or `SameSite` cookies for cookie-authenticated mutations.
- **SameSite / HttpOnly / Secure cookies** for sessions.
- **Secure token storage** — prefer HttpOnly cookies over localStorage for long-lived tokens.
- **Subresource Integrity** — `integrity` hash on third-party scripts/styles.
- **PII redaction** — strip personal data before logging, analytics or sending to AI providers.

## Testing patterns

- Component tests query by role/label like a user, not by class names.
- Accessibility checks (axe) in component and E2E tests.
- Mock the network at the boundary (MSW-style), not internal modules.
