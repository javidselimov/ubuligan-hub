---
name: fatality-architecture
description: Architecture and code-quality audit — SOLID violations, dependency cycles, layer violations, leaky and wrong abstractions, god objects, coupling and cohesion, design-pattern misuse, and the full code-smell catalog (long method, shotgun surgery, feature envy, duplicate code...). Maps the module graph, proves each finding, names the refactoring technique, scores Architecture and Code Quality 0-100. Use when the user asks for an architecture review, design review, technical-debt or maintainability assessment, refactoring plan, or runs /fatality-architecture.
license: MIT
metadata:
  version: "1.0.0"
  author: ubuligan-skills
---

# Fatality Architecture — no mercy for tangled design

1. Read [references/core.md](references/core.md).
2. Load [references/rules-architecture.md](references/rules-architecture.md) and
   [references/rules-code-quality.md](references/rules-code-quality.md).
3. Load matching stack packs and apply their **ARCH** and **CQ** sections:
   [react](references/stack-react.md) · [typescript](references/stack-typescript.md) ·
   [angular](references/stack-angular.md) · [dotnet](references/stack-dotnet.md) ·
   [go](references/stack-go.md) · [node](references/stack-node.md)

## Procedure

1. **Map the system:** top-level modules, their stated purpose, the import graph between them
   (grep imports), entry points, where domain logic lives. Draw it as a short text diagram in the
   report.
2. **Direction check:** does domain depend on frameworks/DB/UI? Cycles? Shared databases between
   services?
3. **Change cost:** pick 2–3 likely changes (add a payment provider, add a field, add a locale) and
   count the files each would touch. Many files → Shotgun Surgery / OCP finding with that evidence.
4. **Hotspots:** combine size and churn (`git log --format= --name-only | sort | uniq -c | sort -rn`)
   — large + frequently changed files are where smells cost the most.
5. Apply smell rules. Every fix names a refactoring technique.
6. Do not recommend patterns for their own sake. A pattern needs a real variation point (CQ-070).
7. Score Architecture and Code Quality; other domains `N/A`.

## Output

Write `fatality-report.md` from [references/template-fatality-report.md](references/template-fatality-report.md),
include the module map and a refactoring roadmap ordered by payoff/risk. For fixes, hand off to
`fatality-fix`.
