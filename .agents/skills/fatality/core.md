# Fatality core contract

Shared by every Fatality skill. Read this before auditing. It defines severity, evidence, scoring,
safety and tone. Rule files and stack packs only add checks; they never override this file.

## Severity scale

| Severity | Meaning | Score penalty |
|---|---|---|
| CRITICAL | Exploitable, data loss, outage, or wrong results in a normal path. Fix before shipping. | −25 |
| HIGH | Real bug or risk under realistic conditions; serious maintainability trap. | −10 |
| MEDIUM | Debt that slows change or will bite under growth. | −4 |
| LOW | Local smell, minor inefficiency. | −1 |

Rule files give a default severity. Adjust by reachability and blast radius, and say why when you
deviate (e.g. "SEC-020 downgraded to LOW: input is a compile-time constant").

## Evidence law (non-negotiable)

A finding is reported **only** if it has all four:

1. **Location** — `path/to/file.ext:line` (range allowed).
2. **Proof** — the offending snippet (≤ 10 lines) quoted from the code.
3. **Failure scenario** — concrete input/state → wrong outcome ("two concurrent requests both pass the
   balance check and overdraw the account"). "Could be cleaner" is not a scenario.
4. **Fix** — the smallest change that removes the problem, as code, plus the named technique
   (e.g. *Extract Method*, *Replace Conditional with Polymorphism*, *parameterized query*).

Cannot produce all four → drop it, or list it under "Suspicions (unverified)" with zero score impact.
Never invent file paths, line numbers, APIs, versions or CVE ids. When unsure how a library version
behaves, say so.

## Knowledge base references

Rules end with `KB: <name>` (optionally `(Section)`). It points to Fatality's own knowledge base:
`knowledge/<name>.md` in the main `fatality` skill, `references/kb-<name>.md` in focused skills.
Open a KB file only when you need the detail (technique names, pattern fit, risk category, test
practice) — not up front.

| KB | Covers |
|---|---|
| `code-smells` | smell catalog by group, refactoring technique names, refactoring discipline |
| `design-patterns` | creational/structural/behavioral patterns with fit + misuse signals, antipatterns |
| `frontend-patterns` | UI foundations, component/rendering/performance/resilience/a11y/security patterns, budgets |
| `security-reference` | risk categories, source→sink method, secret patterns, LLM risks, live-test method |
| `testing-practice` | good tests, mock seams, pyramid, edge-case checklist, red–green–refactor |

Cite rule IDs in reports, not KB files. Never invent external links in reports.

## Domains and weights

| Domain | Rule prefix | Weight |
|---|---|---|
| Security | SEC | 25% |
| Architecture | ARCH | 20% |
| Code Quality | CQ | 20% |
| Testing | TEST | 20% |
| Performance | PERF | 15% |

Stack-pack rules (REACT, TS, NG, NET, GO, NODE) map onto these domains as tagged in each pack.

## Fatality Score

1. Per domain: start at 100, subtract penalties of its findings, floor at 0.
2. Repeated identical findings (same rule, same root cause, many files) count **once at full penalty
   + 1 point per extra occurrence, max +10**. List all locations.
3. Overall = weighted mean of domain scores, rounded. Domains not audited are `N/A` and excluded;
   re-normalize the remaining weights.
4. Any open CRITICAL caps the overall score at 59.

| Score | Verdict |
|---|---|
| 0–39 | FATALITY |
| 40–59 | CRITICAL |
| 60–79 | WOUNDED |
| 80–100 | FLAWLESS VICTORY |

Always show the arithmetic so the user can verify it.

## Safety boundaries

- Static analysis of the code you were given is always allowed.
- Never run exploits, scanners, load tests or pentest tooling against live systems unless the user
  explicitly confirms written authorization and scope. Production data, payments, social engineering
  and DoS are always out of scope.
- Run project commands (tests, lint, audit tools) only if they are local, cheap and need no
  production credentials.
- Never print real secrets found in code; show the first 4 characters and redact the rest.
- Only fix mode edits files. Audit and review modes are read-only (except writing the report).

## Tone

"NO MERCY" applies to code, never to people. Name the defect, not the author.
Sort by severity, then by blast radius. No praise section, no "overall the code is good", no filler.
