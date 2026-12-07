# Workflow: full audit

Goal: grade the whole project (or a path the user names) across all five domains.

## 1. Scope
- Default scope: repo root, excluding `node_modules`, `vendor`, `bin`, `obj`, `dist`, `build`,
  `.next`, generated code, lockfiles, minified files, test fixtures.
- If the user named a path or domain, restrict to it and mark the other domains `N/A`.
- Large repo (> ~300 source files): sample. Audit entry points, the core domain, auth, data access,
  and the 10 most-changed files (`git log --format= --name-only | sort | uniq -c | sort -rn | head`).
  State the sampling in the report.

## 2. Recon (write nothing yet)
1. Detect stack(s) → load only the matching stack packs (see the stack table in SKILL.md).
2. Read README, package manifests, CI config, tsconfig/lint config, Dockerfiles.
3. Map modules and dependency direction (for ARCH).
4. Locate tests and the test command (for TEST).
5. Note versions of frameworks — rules must fit the installed version.

## 3. Hunt, domain by domain
For each domain in scope, load that domain's rule file and go rule by rule using cheap signals first:
- `grep`/`rg` for sink patterns (`innerHTML`, `exec(`, `FromSqlRaw`, `.Result`, `any`, `catch {}`,
  `TODO|FIXME|HACK`, `.only(`, `sleep(`, hardcoded key patterns like `sk_live_`, `AKIA`, `-----BEGIN`).
- Then read the surrounding code to confirm. A grep hit is a lead, not a finding.
- Apply the Evidence law from core.md to every candidate.
- Optional tooling, only if already installed and safe: `npm audit --omit=dev`, `tsc --noEmit`,
  `dotnet list package --vulnerable`, `govulncheck ./...`, `go vet ./...`, the project's lint and
  test commands. Quote tool output; do not paraphrase numbers.

## 4. De-duplicate and calibrate
- Same root cause in many places → one finding, all locations listed (repeat-penalty rule in core.md).
- One defect relevant to two domains → file under the domain of greatest impact, cross-reference.
- Re-check every CRITICAL: is the source really untrusted / the path really reachable? Downgrade
  if not.

## 5. Score
Compute per-domain and overall scores exactly as in core.md. Show the arithmetic in the report
appendix so the user can verify it.

## 6. Report
Fill the Fatality report template → write `fatality-report.md`. In chat: score card + top 5
findings + "Run `/fatality fix CRITICAL` to start finishing them."
