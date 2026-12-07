# Security rules (SEC)

Domain weight 25%. Static review only, organized by OWASP Top 10 (2021) categories. KB: security-reference.
Live testing requires explicit written authorization and scope from the user — see core.md (Safety boundaries).

For every finding trace **source → sink**: where untrusted data enters, what it passes through,
where it is used dangerously. A sink without a reachable untrusted source is at most LOW.

## A01 Broken Access Control

**SEC-001 · Missing authorization check · CRITICAL** — endpoint/handler/resolver mutates or reads user-owned data without verifying the caller owns it (IDOR: `GET /orders/:id` returns any order). Fix: enforce ownership/role in a policy layer, deny by default.

**SEC-002 · Client-side only authorization · HIGH** — UI hides buttons, server does not check. Fix: server-side check on every route.

**SEC-003 · Path traversal · HIGH** — user input joined into filesystem paths (`../`). Fix: resolve and verify against an allowed base dir; allowlist names.

**SEC-004 · CORS / CSRF misconfiguration · HIGH** — `Access-Control-Allow-Origin: *` with credentials, reflected origin, cookie auth without CSRF token or `SameSite`. KB: frontend-patterns (CSRF Protection, SameSite Cookie)

## A02 Cryptographic Failures

**SEC-010 · Hardcoded secret · CRITICAL** — API keys, passwords, private keys, JWT secrets in source, config, tests or git history. Redact in report. Fix: secret manager / env, rotate the leaked secret.

**SEC-011 · Weak crypto · HIGH** — MD5/SHA1 for passwords, unsalted hashes, ECB mode, `Math.random()`/`rand` for tokens. Fix: bcrypt/argon2/scrypt; CSPRNG.

**SEC-012 · Sensitive data exposure · HIGH** — PII, tokens, passwords in logs, error messages, URLs, analytics, or client bundles. KB: frontend-patterns (PII Redaction)

**SEC-013 · Plain-HTTP / TLS disabled · HIGH** — `rejectUnauthorized: false`, `InsecureSkipVerify: true`, `ServerCertificateValidationCallback = (...) => true`.

## A03 Injection

**SEC-020 · SQL/NoSQL injection · CRITICAL** — string-built queries with untrusted input; raw `$where`, `FromSqlRaw($"...{x}")`, `fmt.Sprintf` into SQL. Fix: parameterized queries.

**SEC-021 · Command injection · CRITICAL** — `exec`, `child_process.exec`, `os/exec` with shell, `Process.Start` with concatenated input. Fix: argument arrays, no shell, allowlist.

**SEC-022 · XSS · HIGH** — `dangerouslySetInnerHTML`, `innerHTML`, `bypassSecurityTrustHtml`, `v-html`, `@Html.Raw`, `template.HTML(...)` with untrusted data. Fix: output encoding, sanitizer (DOMPurify), Trusted Types, CSP. KB: frontend-patterns (Output Encoding, Input Sanitization, Trusted Types, CSP)

**SEC-023 · Template / code injection · CRITICAL** — `eval`, `new Function`, server-side template rendering of user strings, unsafe deserialization (`BinaryFormatter`, `pickle`, YAML `load`).

**SEC-024 · SSRF · HIGH** — server fetches user-supplied URLs without allowlist; can hit cloud metadata (169.254.169.254) or internal services.

## A04 Insecure Design

**SEC-030 · No rate limiting on auth / expensive endpoints · HIGH** — login, OTP, password reset, search, upload.
**SEC-031 · Mass assignment · HIGH** — request body bound straight into entity (`role`, `isAdmin`, `ownerId` writable). Fix: explicit DTO allowlist.
**SEC-032 · Business logic race · CRITICAL** — double-spend, coupon reuse, inventory oversell via check-then-act (see CQ-057).

## A05 Security Misconfiguration

**SEC-040 · Debug/verbose in production · MEDIUM** — stack traces to clients, debug endpoints, Swagger/GraphiQL exposed unauthenticated.
**SEC-041 · Missing security headers · MEDIUM** — CSP, HSTS, `X-Content-Type-Options`, frame-ancestors. KB: frontend-patterns (Content Security Policy)
**SEC-042 · Insecure cookies · HIGH** — session cookie without `HttpOnly`, `Secure`, `SameSite`.
**SEC-043 · Default credentials / open admin · CRITICAL**

## A06 Vulnerable & Outdated Components

**SEC-050 · Known-vulnerable dependency · severity of advisory** — run the ecosystem's audit tool if available and allowed (`npm audit --omit=dev`, `pnpm audit`, `dotnet list package --vulnerable`, `govulncheck ./...`). Report only advisories reachable or plausibly reachable; never invent CVE ids.
**SEC-051 · Unpinned / missing lockfile · MEDIUM**
**SEC-052 · Third-party script without SRI · MEDIUM** — CDN `<script>` without `integrity`. KB: frontend-patterns (Subresource Integrity)

## A07 Identification & Authentication Failures

**SEC-060 · JWT misuse · CRITICAL** — `alg: none` accepted, signature not verified (`jwt.decode` instead of `verify`), no expiry, secret in client.
**SEC-061 · Token in localStorage · MEDIUM** — XSS-reachable long-lived tokens. KB: frontend-patterns (Secure Token Storage)
**SEC-062 · Weak session handling · HIGH** — no rotation on login, no invalidation on logout/password change.
**SEC-063 · User enumeration · LOW** — different responses for "no such user" vs "wrong password".

## A08 Software & Data Integrity Failures

**SEC-070 · Unverified webhooks / updates · HIGH** — webhook signature not checked; downloading and executing artifacts without checksum.
**SEC-071 · CI supply-chain risk · MEDIUM** — GitHub Actions pinned to mutable tags, `pull_request_target` checking out PR code with secrets, `curl | sh` in build.

## A09 Logging & Monitoring Failures

**SEC-080 · Security events not logged · MEDIUM** — failed logins, permission denials, admin actions.
**SEC-081 · Log injection · LOW** — unsanitized user input in log lines (CRLF).

## A10 SSRF → see SEC-024.

## AI / LLM features (if present) — KB: security-reference → AI / LLM-specific risks

**SEC-090 · Prompt injection to tool use · HIGH** — untrusted content fed to an LLM that can call tools/act without confirmation.
**SEC-091 · LLM output rendered as HTML / executed · HIGH**
**SEC-092 · PII sent to model provider without redaction · MEDIUM** KB: frontend-patterns (PII Redaction)

## Live-test boundary

Pentest methodology (KB: security-reference → Live testing method) is in scope **only** after the user confirms: written authorization,
in-scope targets, test accounts, and out-of-scope list (production user data, payments, social
engineering, DoS are always out). Without that, stay static.
