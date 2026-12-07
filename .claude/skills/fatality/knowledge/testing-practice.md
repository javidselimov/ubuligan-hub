# Knowledge base: testing practice

Fatality's own reference for judging and writing tests.

## What a good test is

- **Tests behavior through a public interface.** It survives refactors that do not change behavior.
- **Fails for one reason.** One behavior per test, named as a sentence about that behavior.
- **Deterministic.** Controlled clock, ids, randomness; no real network; no order dependence.
- **Fast enough to run on every change.**
- **Readable as documentation:** arrange → act → assert, minimal setup noise.

## Seams: where mocks belong

Mock only at system boundaries you do not own or cannot run cheaply: network/HTTP, third-party
APIs, clock, filesystem, randomness, message brokers. Prefer real implementations (in-memory or
containerized) for your own database and modules. A test made mostly of mocks verifies the mocks.

## Test pyramid / trophy

- Many fast unit tests for pure logic and edge cases.
- Integration tests at real seams (DB, HTTP handlers, message consumers) — often the best value.
- Few end-to-end tests for critical user journeys.
- Static checks (types, lint) as the cheapest layer.

## Edge-case checklist

Empty, null/undefined, zero, one, many, max/overflow, negative, unicode/emoji, very long input,
duplicate submissions, concurrent requests, timeouts, partial failures, permission denied,
time zones/DST, leap days, locale formatting, retries after success.

## Red–green–refactor loop

1. **Red** — write a test that fails for the right reason (reproduce the bug or specify the feature).
2. **Green** — the smallest change that passes.
3. **Refactor** — clean up with tests green; no new behavior.
For every bug fix, the reproducing test stays as a regression guard.

## Anti-patterns

- Assertion-free tests, `expect(true)`, snapshot-only tests of logic.
- Asserting call order on internal collaborators.
- Sleeping instead of awaiting conditions.
- Shared mutable fixtures across tests.
- Skipped/`only`-focused tests committed.
- Testing private methods directly.
- Coverage chasing: high line coverage with no meaningful assertions.
