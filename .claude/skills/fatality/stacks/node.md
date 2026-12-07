# Stack pack: Node.js backend (NODE)

Load when `package.json` has a server framework (`express`, `fastify`, `koa`, `hono`, `@nestjs/*`)
or server entry points. Check the Node version in `engines` / `.nvmrc`.

## Async & errors → CQ

**NODE-001 · Unhandled promise rejections · HIGH** — async route handlers without error forwarding (Express < 5), no `unhandledRejection` handling strategy.
**NODE-002 · Callback/promise mixing · MEDIUM** — `async` callbacks passed to APIs that ignore returned promises (`array.forEach(async ...)`).
**NODE-003 · Process crash on bad input · HIGH** — `JSON.parse` / property access on unvalidated body without try or schema.
**NODE-004 · No graceful shutdown · MEDIUM** — no `SIGTERM` handling to drain connections/close pools.

## Performance → PERF

**NODE-010 · Sync APIs in request path · HIGH** — `fs.*Sync`, `crypto.pbkdf2Sync`, `zlib.*Sync`, big `JSON.stringify` (PERF-013).
**NODE-011 · DB connection per request · HIGH** — create pool once.
**NODE-012 · No body size limits · MEDIUM** — `express.json()` default ok; custom parsers / uploads without limits.
**NODE-013 · Regex DoS (ReDoS) · HIGH** — catastrophic-backtracking patterns on user input.

## Security → SEC

**NODE-020 · `child_process.exec` with input · CRITICAL** — use `execFile`/`spawn` with args array.
**NODE-021 · Prototype pollution · HIGH** — deep-merge/`Object.assign` of user JSON into objects; `obj[userKey] = ...`.
**NODE-022 · Missing `helmet` / security headers · MEDIUM** (SEC-041).
**NODE-023 · `cors()` wide open with credentials · HIGH** (SEC-004).
**NODE-024 · Passwords hashed with `crypto.createHash` · HIGH** — use bcrypt/argon2.
**NODE-025 · `npm audit` production advisories · per advisory** (SEC-050).
**NODE-026 · Install scripts / typosquat risk · MEDIUM** — unknown packages with `postinstall`.

## Architecture → ARCH

**NODE-030 · Route handlers with SQL + business logic · MEDIUM** (ARCH-001).
**NODE-031 · `process.env` read everywhere · MEDIUM** (ARCH-032) — validate config once at startup.
**NODE-032 · NestJS: circular module deps / `forwardRef` overuse · MEDIUM** (ARCH-010).

## Testing → TEST

**NODE-040 · Integration tests hit real third-party APIs · MEDIUM** — use MSW/nock at the boundary.
**NODE-041 · No supertest/inject tests for routes · LOW**.
