# Stack pack: TypeScript (TS)

Load when `tsconfig.json` or `.ts/.tsx` files exist.

## Type safety → CQ

**TS-001 · `strict` disabled · HIGH** — `strict: false` or `strictNullChecks: false` in tsconfig. Also flag missing `noUncheckedIndexedAccess` as LOW.
**TS-002 · `any` leakage · MEDIUM** — explicit `any`, `as any`, untyped JSON/API responses flowing into domain code. Fix: `unknown` + narrowing, schema-validated parsing (zod/valibot).
**TS-003 · Unsafe assertions · MEDIUM** — `as Foo` on external data, non-null `!` on values that can be null, double assertion `as unknown as T`.
**TS-004 · `@ts-ignore` / `@ts-nocheck` · MEDIUM** — prefer `@ts-expect-error` with a reason, or fix the type.
**TS-005 · Boolean/optional soup instead of discriminated union · MEDIUM** — `{ loading?: boolean; error?: string; data?: T }` allowing impossible states. Fix: `{ status: 'loading' } | { status: 'error'; error } | { status: 'ok'; data }` with exhaustive `switch` + `never` check.
**TS-006 · Stringly-typed keys/events · LOW** — use literal unions, template literal types, `keyof`.
**TS-007 · Enums with runtime surprises · LOW** — numeric enums with reverse mapping; prefer `as const` objects + union types.
**TS-008 · Duplicated type definitions · LOW** — same shape declared by hand in several places instead of derived via `Pick`/`Omit`/`ReturnType`/`z.infer`.
**TS-009 · Over-engineered types · LOW** — deeply recursive conditional types that slow the compiler or nobody can read; types more complex than the runtime logic.

## Runtime

**TS-020 · Floating promises · HIGH** — un-awaited promise without `.catch` / `void` (enable `@typescript-eslint/no-floating-promises`).
**TS-021 · `JSON.parse` result trusted · MEDIUM** — parse then validate.
**TS-022 · Error typing · LOW** — `catch (e)` used as `Error` without narrowing (`e instanceof Error`).

## Tooling

**TS-030 · No `tsc --noEmit` in CI · MEDIUM** — type errors only caught in editors.
**TS-031 · Lint without type-aware rules · LOW** — typescript-eslint `recommended-type-checked` absent.
