# Stack pack: Go (GO)

Load when `go.mod` exists. Check the `go` directive version before recommending features
(generics 1.18+, `slices`/`maps` 1.21+, range-over-int 1.22+, loopvar semantics 1.22+).

## Errors → CQ

**GO-001 · Ignored errors · HIGH** — `_ = f()`, `x, _ := f()` on fallible calls, unchecked `Close()` on writers.
**GO-002 · Errors without context · LOW** — `return err` across layers; wrap with `fmt.Errorf("doing X: %w", err)`.
**GO-003 · String-matching errors · MEDIUM** — `strings.Contains(err.Error(), ...)`; use `errors.Is/As`, sentinel or typed errors.
**GO-004 · `panic` for expected failures · HIGH** in libraries/handlers.
**GO-005 · Log and return the same error · LOW** — duplicates logs.

## Concurrency → PERF, CQ

**GO-010 · Goroutine leak · HIGH** — goroutines blocked forever on channels, no exit on `ctx.Done()`.
**GO-011 · Data race · CRITICAL** on shared maps/slices/structs without mutex/atomic; recommend `go test -race`.
**GO-012 · Unbounded goroutines · HIGH** — one per item; use worker pool, `errgroup.SetLimit`, semaphore.
**GO-013 · `context.Context` not propagated · MEDIUM** — `context.Background()` in request paths, ctx stored in structs, not first param.
**GO-014 · Missing timeouts · HIGH** — `http.Client{}` / `http.Get` with default (no) timeout; server without `ReadHeaderTimeout`.
**GO-015 · Loop variable capture · HIGH** for `go < 1.22`.
**GO-016 · `defer` in loops · MEDIUM** — resources held until function returns.

## Design → ARCH

**GO-020 · Large interfaces defined by producer · LOW** — "accept interfaces, return structs"; define small interfaces at consumer.
**GO-021 · Package-level mutable globals / `init()` side effects · MEDIUM**.
**GO-022 · `utils`/`common` packages · LOW** (ARCH-014).
**GO-023 · Stuttering names · LOW** — `user.UserService`.
**GO-024 · Project layout fighting the module graph · LOW** — use `internal/` to hide implementation.

## Security → SEC

**GO-030 · SQL via `fmt.Sprintf` · CRITICAL** (SEC-020).
**GO-031 · `text/template` for HTML · HIGH** — use `html/template`; `template.HTML(userInput)` HIGH.
**GO-032 · `InsecureSkipVerify: true` · HIGH**.
**GO-033 · `math/rand` for tokens · HIGH** — use `crypto/rand`.
**GO-034 · No `govulncheck` in CI · MEDIUM**.

## Performance → PERF

**GO-040 · Slices/maps not preallocated in hot paths · LOW** — `make([]T, 0, n)`.
**GO-041 · Reading full body into memory · MEDIUM** — `io.ReadAll` on unbounded input; use `http.MaxBytesReader`, streaming.
**GO-042 · Benchmarks absent for hot code · LOW** — `testing.B`, `b.Loop()` (1.24+).

## Testing → TEST

**GO-050 · No table-driven tests for branching logic · LOW**.
**GO-051 · Tests not run with `-race` in CI · MEDIUM**.
