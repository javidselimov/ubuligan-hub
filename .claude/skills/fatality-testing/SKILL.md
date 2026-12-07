---
name: fatality-testing
description: Test-suite audit that asks "would these tests catch a regression?" — finds untested critical paths (auth, money, data writes), assertion-free and tautological tests, over-mocking, flaky patterns, skipped or .only tests, missing edge cases and missing CI execution. Proves each gap, proposes the exact test to add, scores Testing 0-100. Use when the user asks about test quality, coverage gaps, flaky tests, regression risk, or runs /fatality-testing.
license: MIT
metadata:
  version: "1.0.0"
  author: ubuligan-skills
---

# Fatality Testing — no mercy for fake confidence

1. Read [references/core.md](references/core.md).
2. Load [references/rules-testing.md](references/rules-testing.md).
3. Load matching stack packs and apply their **TEST** sections:
   [react](references/stack-react.md) · [typescript](references/stack-typescript.md) ·
   [angular](references/stack-angular.md) · [dotnet](references/stack-dotnet.md) ·
   [go](references/stack-go.md) · [node](references/stack-node.md)

## Procedure

1. Find the runner, config, test files and CI job that runs them.
2. If cheap and safe, run the suite (and coverage if already configured). Quote results verbatim.
   Coverage numbers are context, not the score.
3. List critical paths (auth, permissions, payments, data writes, external-input parsing, anything
   with a known bug-fix in `git log`). For each: name the test that would fail if it broke, or "none".
4. Sample tests per area and check them against the weak-test rules (assertions, mocks, flakiness,
   implementation coupling).
5. For each gap, the fix is a concrete test: name, arrange/act/assert outline, the boundary it mocks.
6. Score the Testing domain; other domains `N/A`.

## Output

Write `fatality-report.md` from [references/template-fatality-report.md](references/template-fatality-report.md)
with a "Critical path coverage" table (path → test → status). To write the tests, hand off to
`fatality-fix`.
