# Stack pack: .NET / C# (NET)

Load when `*.csproj`, `*.sln` or `global.json` exists. Check `TargetFramework` and `LangVersion`
before recommending features (primary constructors need C# 12, etc.).

## Async → PERF, CQ

**NET-001 · Sync-over-async · CRITICAL** in ASP.NET request paths — `.Result`, `.Wait()`, `.GetAwaiter().GetResult()` → thread-pool starvation / deadlocks.
**NET-002 · `async void` outside event handlers · HIGH** — exceptions crash the process, cannot be awaited.
**NET-003 · Missing `CancellationToken` propagation · MEDIUM** — public async APIs and controller actions not accepting/passing tokens.
**NET-004 · Independent awaits run sequentially · MEDIUM** — use `Task.WhenAll`.
**NET-005 · `ConfigureAwait(false)` missing in library code · LOW** (not in app code with no sync context).
**NET-006 · `Async` suffix missing / misleading · LOW**.
**NET-007 · `Task.Run` wrapping I/O in ASP.NET · MEDIUM** — wasted thread; use true async APIs.
**NET-008 · `ValueTask` awaited twice or stored · HIGH**.

## Resource & data → PERF

**NET-010 · `IDisposable` not disposed · HIGH** — missing `using`/`await using` for streams, `DbContext` created manually, `HttpClient` new'd per request (socket exhaustion) → use `IHttpClientFactory`.
**NET-011 · EF Core N+1 / lazy loading in loops · HIGH** (PERF-001). Use `Include`, projections with `Select`, `AsNoTracking()` for reads.
**NET-012 · `ToList()` before filtering · HIGH** — materializes whole table, filters in memory.
**NET-013 · Wrong DI lifetime · HIGH** — scoped service (e.g. `DbContext`) captured by singleton (captive dependency).
**NET-014 · String concatenation in loops · LOW** — `StringBuilder`.

## Security → SEC

**NET-020 · `FromSqlRaw` / `ExecuteSqlRaw` with interpolation · CRITICAL** — use `FromSqlInterpolated` or parameters.
**NET-021 · `BinaryFormatter` / unsafe `TypeNameHandling` · CRITICAL** deserialization.
**NET-022 · `[AllowAnonymous]` on sensitive endpoints / missing `[Authorize]` policy · CRITICAL**.
**NET-023 · Secrets in `appsettings.json` committed · CRITICAL** — use user-secrets / Key Vault.
**NET-024 · `@Html.Raw` with user data · HIGH**.
**NET-025 · Developer exception page in production · MEDIUM**.

## Design → ARCH, CQ

**NET-030 · Fat controllers · MEDIUM** — business logic in controllers; move to services/handlers.
**NET-031 · Exceptions for control flow · MEDIUM**; catching `Exception` broadly and swallowing · HIGH (CQ-050).
**NET-032 · Unstructured logging · LOW** — string interpolation in `ILogger` calls; use message templates.
**NET-033 · Config not strongly typed · LOW** — use options pattern with validation (`ValidateDataAnnotations`, `ValidateOnStart`).
**NET-034 · Nullable reference types disabled · MEDIUM** — `<Nullable>enable</Nullable>`.
**NET-035 · Public API without XML docs · LOW** (libraries only).

## Testing → TEST

**NET-040 · Tests hitting real DB/network without isolation · MEDIUM** — use Testcontainers / WebApplicationFactory.
**NET-041 · `Thread.Sleep` in tests · HIGH** (TEST-013).
