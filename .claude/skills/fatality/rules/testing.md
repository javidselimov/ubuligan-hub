# Testing rules (TEST)

Domain weight 20%. Judge whether the tests would catch a regression in the code that matters,
not the coverage percentage alone.

## Method

1. Find the test runner and test files. Run the suite only if it is cheap and safe (no external
   services, no production credentials). If you run it, report pass/fail counts verbatim.
2. Map critical paths: auth, money, data writes, permission checks, parsing of external input,
   anything flagged CRITICAL/HIGH in other domains.
3. For each critical path: is there a test that fails if the logic breaks? Name the test file or
   state "none".

## Coverage gaps

**TEST-001 · No tests at all · CRITICAL** (for a codebase with business logic).
**TEST-002 · Critical path untested · HIGH** — auth, payments, permission checks, data migrations, input parsing with no test.
**TEST-003 · Bug-fix without regression test · MEDIUM** — `fix:` commits in history touching logic with no test change.
**TEST-004 · Only happy path · MEDIUM** — no tests for empty, null, boundary (0, 1, max), invalid input, error responses, timeouts, concurrency.
**TEST-005 · Untested error handling · MEDIUM** — `catch` / error branches never exercised.

## Weak tests

**TEST-010 · Assertion-free or tautological test · HIGH** — test runs code but asserts nothing meaningful, `expect(true).toBe(true)`, snapshot-only for logic, asserting the mock returned what the mock was told to return.
**TEST-011 · Over-mocking · MEDIUM** — the unit under test is mostly mocks; tests verify implementation calls instead of behavior; mocking your own modules rather than system boundaries.
**TEST-012 · Testing implementation details · MEDIUM** — tests break on refactor without behavior change (private methods, internal state, CSS classes, call order).
**TEST-013 · Flaky test patterns · HIGH** — `sleep`/fixed timeouts, real clock/random/network, order-dependent shared state, `test.skip`/`[Ignore]`/`t.Skip` left in.
**TEST-014 · Disabled tests · MEDIUM** — skipped/commented tests, `xit`, `.only` committed (`.only` = HIGH: silently disables the rest).
**TEST-015 · Giant test / multiple behaviors per test · LOW** — unclear failure cause.
**TEST-016 · Test data coupling · LOW** — tests rely on shared fixtures/seed DB edited by other tests.

## Test strategy

**TEST-020 · Inverted pyramid · MEDIUM** — only E2E, or only unit tests with no integration tests at real seams (DB, HTTP).
**TEST-021 · No CI execution · HIGH** — tests exist but no pipeline runs them on PRs.
**TEST-022 · No contract tests for public API / events · MEDIUM**
**TEST-023 · No accessibility / component tests for UI kit · LOW** KB: frontend-patterns (Component Testing)

## Good-test reference (what to recommend) — KB: testing-practice

- Test behavior through public interfaces; mock only at system boundaries (network, clock, filesystem, third parties).
- One behavior per test, named as a sentence: `rejects_transfer_when_balance_insufficient`.
- Arrange-Act-Assert; deterministic clock and ids.
- For bugs: write the failing test first, then fix (red-green-refactor).
  KB: testing-practice (red–green–refactor)
