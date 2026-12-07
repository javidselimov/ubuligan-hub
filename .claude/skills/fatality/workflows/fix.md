# Workflow: fix and re-verify

Goal: finish findings, prove they are dead, show the score delta. Fatality does not just find
problems — it ends them.

## 1. Select
- Input: finding IDs, a severity (`CRITICAL`, `HIGH`...), a domain, or "all".
- Source of findings: `fatality-report.md` if present; otherwise run the audit (or review) workflow
  first for the requested scope.
- Order: CRITICAL → HIGH → MEDIUM → LOW; within a severity, smallest change first.
- More than ~10 findings or any change touching public APIs/DB schema → show the plan and ask before
  editing.

## 2. Baseline
Run the project's existing checks that are cheap and safe: build/typecheck, lint, tests. Record the
results. If baseline is already red, report it and do not blame those failures on the fix.

## 3. For each finding
1. **Prove it first.** Where practical, write a failing test that reproduces the failure scenario
   (red). Security/race findings: a unit-level test of the guard is enough; never attack live systems.
2. **Apply the smallest fix** from the finding, using the named refactoring technique. No drive-by
   refactors outside the finding's scope.
3. **Re-run** the new test and the related suite (green). Re-run typecheck/build.
4. **Re-check the rule** against the changed code: grep the sink pattern again, re-read the code.
5. Mark the finding `FIXED` with the commit-ready diff summary, or `BLOCKED` with the reason.

## 4. Re-score
Recompute the Fatality Score with fixed findings removed. Update `fatality-report.md`:
- Status column per finding (`OPEN` / `FIXED` / `BLOCKED`).
- "Score delta" section: before → after, per domain.

## 5. Hand-off
Print: findings fixed, tests added, checks run and their results (verbatim counts), new score.
Do not commit unless the user asks. Suggest a commit message per logical fix
(`fix(security): parameterize order lookup query (SEC-020)`).
