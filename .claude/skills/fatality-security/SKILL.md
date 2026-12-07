---
name: fatality-security
description: Static security audit organized by OWASP Top 10 — broken access control, injection (SQL, command, XSS, SSRF), hardcoded secrets, weak crypto, JWT/session flaws, insecure config, vulnerable dependencies, supply-chain and LLM prompt-injection risks. Traces untrusted source to dangerous sink, proves each finding, gives the fix, and scores Security 0-100. Use when the user asks for a security audit, vulnerability check, OWASP review, secret scan, or runs /fatality-security.
license: MIT
metadata:
  version: "1.0.0"
  author: ubuligan-skills
---

# Fatality Security — no mercy for vulnerabilities

1. Read [references/core.md](references/core.md). The safety boundaries there are binding:
   static analysis only, no live attacks without the user's written authorization and scope,
   redact secrets.
2. Load [references/rules-security.md](references/rules-security.md).
3. Load matching stack packs and apply only their **SEC**-tagged sections:
   [react](references/stack-react.md) · [typescript](references/stack-typescript.md) ·
   [angular](references/stack-angular.md) · [dotnet](references/stack-dotnet.md) ·
   [go](references/stack-go.md) · [node](references/stack-node.md)

## Procedure

1. **Attack surface map:** entry points (HTTP routes, server actions, GraphQL resolvers, queue
   consumers, CLI args, file uploads, webhooks), auth middleware, data stores, outbound calls.
2. **Secrets sweep:** grep for key patterns (`AKIA`, `sk_live_`, `ghp_`, `xox`, `-----BEGIN`,
   `password\s*=`, connection strings), `.env` files committed, CI variables echoed.
3. **Source → sink tracing** for each sink class in the rules (SQL, shell, HTML, filesystem, URL
   fetch, deserialization, eval). Only a reachable untrusted source makes it CRITICAL/HIGH.
4. **Authz matrix:** for each mutating endpoint: who may call it, where it is enforced. Missing → SEC-001.
5. **Dependencies:** run the ecosystem audit tool only if installed and offline-safe; never invent CVEs.
6. Score the Security domain with the core formula. Other domains are `N/A`.

## Output

Write `fatality-report.md` from [references/template-fatality-report.md](references/template-fatality-report.md)
(Security row only) and print the top findings in chat. For fixes, hand off to `fatality-fix`.
