---
name: fatality-fix
description: Finishes findings from a Fatality audit or review — reproduces each with a failing test where practical, applies the smallest fix using the named refactoring technique, re-runs tests and typecheck, re-verifies the rule, and reports the Fatality Score before and after. Use when the user says "fix the findings", "fix the critical issues", "apply the fixes from fatality-report.md", or runs /fatality-fix [IDs | severity | domain].
license: MIT
metadata:
  version: "1.0.0"
  author: ubuligan-skills
---

# Fatality Fix — finish them

Finding a problem is half the move. This skill ends it and proves it is dead.

1. Read [references/core.md](references/core.md).
2. Follow [references/workflow-fix.md](references/workflow-fix.md) exactly.
3. No `fatality-report.md` yet → run [references/workflow-audit.md](references/workflow-audit.md)
   (or [references/workflow-review.md](references/workflow-review.md) for a diff) for the requested
   scope first, using the rule files below.

Rules: [security](references/rules-security.md) · [architecture](references/rules-architecture.md) ·
[code quality](references/rules-code-quality.md) · [performance](references/rules-performance.md) ·
[testing](references/rules-testing.md)

Stack packs (load only matching): [react](references/stack-react.md) ·
[typescript](references/stack-typescript.md) · [angular](references/stack-angular.md) ·
[dotnet](references/stack-dotnet.md) · [go](references/stack-go.md) · [node](references/stack-node.md)

Report template: [references/template-fatality-report.md](references/template-fatality-report.md)

## Hard rules

- Stay inside each finding's scope; no drive-by refactors.
- Ask before changing public APIs, DB schemas, auth flows, or more than ~10 findings at once.
- Never weaken a test, lint rule or type to make a check pass.
- Leave build, typecheck and tests at least as green as the baseline; report verbatim results.
- Do not commit unless the user asks.
