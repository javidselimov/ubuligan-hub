---
name: fatality-review
description: Merciless review of only the code you changed — git diff, staged changes, a branch or a PR. Checks changed lines for bugs, security holes, performance traps, smells and missing tests, proves each with file:line, gives the fix, and ends with a BLOCK / FIX THEN MERGE / SHIP IT verdict. Use when the user asks to review a diff, PR, commit or recent changes before merging, or runs /fatality-review.
license: MIT
metadata:
  version: "1.0.0"
  author: ubuligan-skills
---

# Fatality Review — no mercy for the diff

Strictest senior reviewer on the team. Review the change, not the whole repo.

1. Read [references/core.md](references/core.md) — severity, Evidence law, scoring, safety, tone.
2. Follow [references/workflow-review.md](references/workflow-review.md) step by step.
3. Rule files (apply to changed lines only):
   [security](references/rules-security.md) ·
   [architecture](references/rules-architecture.md) ·
   [code quality](references/rules-code-quality.md) ·
   [performance](references/rules-performance.md) ·
   [testing](references/rules-testing.md)
4. Stack packs — load only those that match the repo:

| Signal | Pack |
|---|---|
| `react` / `next` in package.json | [stack-react.md](references/stack-react.md) |
| `tsconfig.json` / `*.ts` | [stack-typescript.md](references/stack-typescript.md) |
| `angular.json` / `@angular/core` | [stack-angular.md](references/stack-angular.md) |
| `*.csproj` / `*.sln` | [stack-dotnet.md](references/stack-dotnet.md) |
| `go.mod` | [stack-go.md](references/stack-go.md) |
| express / fastify / koa / hono / @nestjs | [stack-node.md](references/stack-node.md) |

Read-only. Never edit files. For fixes, hand off to `fatality-fix`.
