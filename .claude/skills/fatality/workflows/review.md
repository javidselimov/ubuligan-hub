# Workflow: diff review

Goal: review only what changed, fast, before merge.

## 1. Get the diff
- Default: `git diff --merge-base origin/HEAD` (fall back to `main`/`master`), plus staged/unstaged
  changes (`git diff HEAD`).
- User gave a PR number and `gh` is available: `gh pr diff <n>`.
- User gave a commit range or files: use that.
- Empty diff → say so and stop.

## 2. Read context
For each changed hunk read enough of the surrounding file to understand it (the whole function at
least, callers if a signature changed). Detect stack → load matching stack packs.

## 3. Check
Run all five rule files against **changed lines only**. Pre-existing problems in untouched lines are
reported only if the change makes them worse or newly reachable — mark them `pre-existing`.

Extra review-only checks:
- **REV-001 · Behavior change without test change · MEDIUM**
- **REV-002 · Public API/contract change without migration/versioning · HIGH**
- **REV-003 · Leftovers · LOW** — debug logs, commented code, `console.log`, `.only`, TODO without ticket.
- **REV-004 · Diff does more than its description · LOW** — unrelated refactors mixed with the fix.

## 4. Output
No report file unless asked. Print in chat, one block per finding, most severe first:

```
[SEVERITY] RULE-ID  path/file.ext:LINE
Problem: <one sentence>
Scenario: <input/state → wrong outcome>
Fix:
<code>
```

End with a verdict line: `VERDICT: BLOCK` (any CRITICAL/HIGH), `VERDICT: FIX THEN MERGE` (MEDIUM),
or `VERDICT: SHIP IT` (LOW/none) and the diff-scoped score (same formula, only reviewed domains).
