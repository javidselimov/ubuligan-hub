# Architecture rules (ARCH)

Domain weight 20%. Measures how expensive the next change will be. Map the module graph first
(entry points, layers, who imports whom) before judging. Severity rises with blast radius.

## Method

1. List top-level modules/packages and their declared purpose (README, folder names).
2. Build the dependency direction: grep imports between modules. Note cycles.
3. Find the core domain logic; check what it depends on.
4. Check each rule below against that map. Cite the import lines as evidence.

## SOLID

**ARCH-001 · Single Responsibility violation · MEDIUM** — module mixes HTTP, business rules and persistence (e.g. controller with SQL and pricing logic). Fix: split into handler / service / repository. Evidence: one file importing web framework + DB driver + domain math.

**ARCH-002 · Open/Closed violation · MEDIUM** — adding a variant (payment provider, export format) requires editing a central switch in several places. Fix: Strategy / plugin registry. KB: design-patterns

**ARCH-003 · Liskov violation · HIGH** — subtype throws on, ignores, or narrows base contract; callers `instanceof`-check subtypes. Fix: Replace Inheritance with Delegation, split interface. KB: code-smells

**ARCH-004 · Fat interface · LOW** — implementers stub half the methods. Fix: Extract Interface (role interfaces). KB: code-smells

**ARCH-005 · Concrete dependency in core · MEDIUM** — domain/service `new`s DB clients, HTTP clients, clocks, random. Fix: inject abstractions at the boundary (ports & adapters).

## Coupling & cohesion

**ARCH-010 · Dependency cycle · HIGH** — A imports B imports A (directly or transitively). Breaks build order, tree-shaking, testing. Fix: extract shared part, invert dependency.

**ARCH-011 · Layer violation · HIGH** — inner layer imports outer (domain → UI/framework, repository → controller), or UI talks to DB directly. Fix: move code, introduce port interface.

**ARCH-012 · Leaky abstraction · MEDIUM** — ORM entities / DB rows / vendor SDK types exposed through public API or UI props. Fix: DTOs / mappers at the boundary (Adapter). KB: design-patterns

**ARCH-013 · Wrong abstraction · MEDIUM** — shared helper with growing boolean flags/params to serve unrelated callers. Fix: inline back into callers, re-extract by real commonality.

**ARCH-014 · Feature scattering · MEDIUM** — one feature spread over `controllers/ services/ models/ utils/` with no co-location, or "utils"/"common"/"helpers" dumping ground > 15 unrelated functions. Fix: feature-based modules.

**ARCH-015 · Hidden global state · HIGH** — module-level mutable caches/singletons shared across requests or tenants. Fix: request-scoped state, DI container scopes.

**ARCH-016 · Distributed monolith signals · HIGH** — services sharing a database schema, synchronous call chains ≥ 3 deep, lock-step deploys. Fix: own data per service or merge services.

## Classic antipatterns (KB: design-patterns → Antipatterns)

**ARCH-020 · God Object (The Blob)** — see CQ-002; architecture-level when it is the hub of the module graph. HIGH.
**ARCH-021 · Lava Flow** — dead experimental code nobody dares delete. LOW.
**ARCH-022 · Golden Hammer** — one tool forced everywhere (everything is an event / a microservice / a Redux action / a stored procedure). MEDIUM.
**ARCH-023 · Spaghetti Code** — no discernible structure, control flow via globals/flags. HIGH.
**ARCH-024 · Poltergeists** — short-lived classes that only kick off other classes. LOW.
**ARCH-025 · Reinvent the Wheel** — hand-rolled crypto, date math, retry, validation, auth where a vetted library exists. MEDIUM (HIGH for crypto/auth → also SEC).
**ARCH-026 · Vendor lock-in at the core** — vendor SDK calls throughout domain code. MEDIUM. Fix: Adapter/Facade.

## Boundaries & contracts

**ARCH-030 · No input validation at boundary** — external input (HTTP, queue, file, env) reaches domain unvalidated. HIGH. Fix: schema validation (zod, FluentValidation, go-playground/validator) at the edge.

**ARCH-031 · Unversioned public contract** — breaking API/event/schema changes without versioning or migration. MEDIUM.

**ARCH-032 · Config sprawl** — `process.env`/`os.Getenv`/`ConfigurationManager` read all over the code instead of one typed config loaded and validated at startup. MEDIUM.

**ARCH-033 · No error boundary strategy** — errors mapped inconsistently (some throw, some return null, some log-and-continue); no central error → response mapping. MEDIUM.

**ARCH-034 · Missing observability seams** — no structured logging, correlation/trace ids, or health checks in services. MEDIUM.

**ARCH-035 · Build/deploy coupling** — environment-specific values hardcoded, no reproducible build (missing lockfile, unpinned base images). MEDIUM.

## Frontend architecture (KB: frontend-patterns → Foundations)

**ARCH-040 · Logic in presentation** — data fetching, business rules, and markup in one component. Fix: container/presentational split or hooks/services. KB: frontend-patterns

**ARCH-041 · Barrel-file cycles / bloat** — `index.ts` re-exports causing cycles or pulling whole modules into bundles. KB: frontend-patterns

**ARCH-042 · No resilience design** — no error boundaries, loading or retry states around async UI. KB: frontend-patterns
