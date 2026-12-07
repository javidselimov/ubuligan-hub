# Knowledge base: security reference

Fatality's own summary of the standard web-application risk categories and the safe testing method.

## Risk categories (OWASP Top 10, 2021 edition)

| # | Category | Core question | Typical sinks / signals |
|---|---|---|---|
| A01 | Broken Access Control | Can a user act on data or functions they do not own? | Handlers without ownership check, IDOR, client-only guards, path traversal, CORS |
| A02 | Cryptographic Failures | Is sensitive data protected in transit and at rest with sound algorithms? | MD5/SHA1 passwords, hardcoded keys, disabled TLS verification, weak randomness |
| A03 | Injection | Does untrusted input reach an interpreter? | String-built SQL/NoSQL, shell exec, HTML sinks (XSS), template eval, LDAP/XPath |
| A04 | Insecure Design | Is the flow abusable even if code is "correct"? | No rate limits, check-then-act races, mass assignment, missing business limits |
| A05 | Security Misconfiguration | Are defaults and environments hardened? | Debug in prod, open admin/docs, missing headers, verbose errors, default creds |
| A06 | Vulnerable & Outdated Components | Do dependencies carry known vulnerabilities? | Unpatched packages, no lockfile, unpinned images, unmaintained libs |
| A07 | Identification & Authentication Failures | Are identity and sessions robust? | JWT not verified/`alg:none`, no expiry, no session rotation, weak reset flows, enumeration |
| A08 | Software & Data Integrity Failures | Is code/data verified before trust? | Unsigned webhooks/updates, unsafe deserialization, CI pulling mutable actions |
| A09 | Logging & Monitoring Failures | Would an attack be noticed? | Missing auth/admin audit logs, secrets in logs, log injection |
| A10 | Server-Side Request Forgery | Can the server be made to fetch attacker-chosen URLs? | URL fetch from input, webhooks, image proxies; cloud metadata reachable |

## Source → sink method

1. **Sources**: request params/body/headers/cookies, uploaded files, webhook payloads, queue
   messages, third-party API responses, environment the attacker can influence, LLM output.
2. **Sinks**: query builders, shell, filesystem paths, HTML/DOM, redirects, URL fetchers,
   deserializers, `eval`/templates, authorization decisions.
3. **Path**: follow the value through functions. Note validation/encoding on the way.
4. **Verdict**: reachable untrusted source + dangerous sink + no adequate control = finding.

## Secret patterns worth grepping

AWS access key ids start with `AKIA`/`ASIA`; Stripe live keys `sk_live_`; GitHub tokens `ghp_`,
`gho_`, `github_pat_`; Slack `xox[abprs]-`; private keys `-----BEGIN ... PRIVATE KEY-----`;
connection strings with `password=`; JWT-looking strings `eyJ...`. Confirm before reporting; redact.

## AI / LLM-specific risks

- Prompt injection: untrusted text (web pages, emails, files) reaching a model that can call tools.
- Insecure output handling: model output rendered as HTML, executed, or used in queries.
- Sensitive data disclosure: PII or secrets sent to model providers or echoed back.
- Excessive agency: tools with write/delete/payment power and no human confirmation.

## Live testing method (only with authorization)

Pre-flight gate — all required, confirmed by the user in writing:
1. Written authorization from the system owner.
2. In-scope targets listed and confirmed live; test accounts or guest access provided.
3. Out-of-scope list. Always out: production user data, payments, social engineering, denial of service.

Phases (web security testing guide style), each producing evidence:
1. Information gathering and configuration/deployment review.
2. Identity, authentication, authorization and session management.
3. Input validation (injection classes), error handling.
4. Cryptography, business logic, client-side.
5. Report with reproduction steps, impact and fix; no data exfiltration beyond proof.

Without the gate, Fatality stays static.
