# Code Quality rules (CQ)

Domain weight 20%. Smell catalog and fix techniques: KB: code-smells. Patterns: KB: design-patterns.
Thresholds are defaults; respect project lint config if stricter.

Rule format: **ID · Name · default severity** — detect / why / fix / KB reference.

## Bloaters

**CQ-001 · Long Method · MEDIUM** (HIGH if > 150 lines or branching depth ≥ 5)
- Detect: function body > 50 lines, or > 3 nesting levels, or comments separating "steps".
- Why: untestable units, hidden coupling between steps, merge conflicts.
- Fix: Extract Method, Replace Temp with Query, Decompose Conditional, Replace Method with Method Object.
- KB: code-smells

**CQ-002 · Large Class / God Module · HIGH**
- Detect: class/module > 500 lines, > 20 public members, or imported by most of the codebase while owning unrelated responsibilities.
- Fix: Extract Class, Extract Subclass, Extract Interface.
- KB: code-smells

**CQ-003 · Primitive Obsession · MEDIUM**
- Detect: money as `float`, ids/emails/phones as raw strings validated in many places, type codes as string/int constants.
- Fix: Replace Data Value with Object, Replace Type Code with Class/State-Strategy, branded/value types.
- KB: code-smells

**CQ-004 · Long Parameter List · LOW** (MEDIUM if > 6 or boolean flags)
- Detect: > 4 params, or boolean flag params (`doThing(x, true, false)`).
- Fix: Introduce Parameter Object, Preserve Whole Object, split by flag.
- KB: code-smells

**CQ-005 · Data Clumps · LOW**
- Detect: same 3+ fields travel together through signatures (`street, city, zip`).
- Fix: Extract Class, Introduce Parameter Object.
- KB: code-smells

## Object-orientation abusers

**CQ-010 · Switch on type · MEDIUM**
- Detect: same `switch`/`if-else` chain on a type/kind field repeated in ≥ 2 places.
- Fix: Replace Conditional with Polymorphism, Replace Type Code with State/Strategy, lookup map.
- KB: code-smells

**CQ-011 · Temporary Field · LOW** — field only valid in some code paths. Fix: Extract Class, Introduce Null Object. KB: code-smells

**CQ-012 · Refused Bequest · MEDIUM** — subclass throws `NotImplemented` / ignores inherited members. Fix: Replace Inheritance with Delegation, Push Down Method. KB: code-smells

**CQ-013 · Alternative Classes with Different Interfaces · LOW** — two classes doing the same job with different method names. Fix: Rename Method, Extract Superclass. KB: code-smells

## Change preventers

**CQ-020 · Divergent Change · MEDIUM** — one module edited for many unrelated reasons (check `git log` churn). Fix: Extract Class by reason-to-change. KB: code-smells

**CQ-021 · Shotgun Surgery · HIGH** — one logical change requires edits in many files (e.g. adding an enum value touches 8 files). Fix: Move Method/Field, Inline Class to co-locate. KB: code-smells

**CQ-022 · Parallel Inheritance Hierarchies · MEDIUM** — every subclass in A requires one in B. Fix: Move Method/Field, collapse one hierarchy. KB: code-smells

## Dispensables

**CQ-030 · Duplicate Code · MEDIUM** (HIGH if duplicated logic is business rule or security check)
- Detect: ≥ 6 near-identical lines in ≥ 2 places; copy-pasted validation/auth/pricing logic.
- Why: fixes land in one copy only → divergent behavior.
- Fix: Extract Method, Pull Up Method, Form Template Method, Substitute Algorithm.
- KB: code-smells

**CQ-031 · Dead Code · LOW** — unreachable branches, unused exports/params/vars, commented-out blocks. Fix: delete it (git remembers). KB: code-smells

**CQ-032 · Speculative Generality · LOW** — abstractions, hooks, params "for the future" with one implementation/caller. Fix: Collapse Hierarchy, Inline Class, Remove Parameter. KB: code-smells

**CQ-033 · Lazy Class / Middle Man · LOW** — class that only delegates. Fix: Inline Class, Remove Middle Man. KB: code-smells

**CQ-034 · Data Class · LOW** — only getters/setters while logic about it lives elsewhere (Feature Envy). Fix: Move Method into it, Encapsulate Field/Collection. KB: code-smells

**CQ-035 · Comments as deodorant · LOW** — comments explaining *what* confusing code does. Fix: Extract Variable/Method with intention-revealing names; keep *why* comments. KB: code-smells

## Couplers

**CQ-040 · Feature Envy · MEDIUM** — method uses another object's data more than its own. Fix: Move Method, Extract Method. KB: code-smells

**CQ-041 · Inappropriate Intimacy · MEDIUM** — reaching into another module's internals/private state. Fix: Move Method/Field, Hide Delegate, Change Bidirectional Association to Unidirectional. KB: code-smells

**CQ-042 · Message Chains · LOW** — `a.getB().getC().getD()`. Fix: Hide Delegate, Extract Method. KB: code-smells

**CQ-043 · Incomplete Library Class · LOW** — helpers patching a library scattered around. Fix: Introduce Foreign Method / Local Extension in one place. KB: code-smells

## Correctness & robustness (universal)

**CQ-050 · Swallowed errors · HIGH** — empty `catch`, `catch { return null }`, `_ = err`, `.catch(() => {})` hiding failures. Fix: handle, rethrow with context, or log + fail explicitly.

**CQ-051 · Error codes / magic sentinel returns · MEDIUM** — `-1`, `null`, `""` meaning failure. Fix: Replace Error Code with Exception / Result type. KB: code-smells

**CQ-052 · Magic numbers/strings · LOW** — unexplained literals in logic. Fix: Replace Magic Number with Symbolic Constant. KB: code-smells

**CQ-053 · Deep nesting · MEDIUM** — ≥ 4 levels. Fix: Replace Nested Conditional with Guard Clauses. KB: code-smells

**CQ-054 · Mutation of inputs / shared state · HIGH** — function mutates arguments or module-level state callers don't expect; `Remove Assignments to Parameters`. KB: code-smells

**CQ-055 · Query + modifier in one · MEDIUM** — getter with side effects. Fix: Separate Query from Modifier. KB: code-smells

**CQ-056 · Resource leak · HIGH** — files, sockets, DB connections, timers, subscriptions, event listeners not closed/disposed on every path (including error path). Fix: `using`/`defer`/`try-finally`/`with`, cleanup in teardown.

**CQ-057 · Race condition / check-then-act · CRITICAL** when it touches money, auth or data integrity, else HIGH. Read-modify-write without lock/transaction/atomic op; unawaited promises; shared mutable state across goroutines/threads.

**CQ-058 · Naming lies · LOW** — name contradicts behavior (`getUser` that creates one, `isValid` that mutates). Fix: Rename Method.

**CQ-059 · Inconsistent error/timezone/number handling · MEDIUM** — local time vs UTC mixing, float for money, locale-dependent parsing.

## Pattern misuse (KB: design-patterns)

**CQ-070 · Pattern over-application · LOW** — Factory/Strategy/Visitor/Abstract Factory with a single concrete case; patterns add indirection without variation. Fix: inline it. KB: design-patterns (Misuse signal column)

**CQ-071 · Missing pattern where variation exists · MEDIUM** — `if (provider === 'a') … else if ('b') …` across files → Strategy/Adapter; object built in 15 steps in many places → Builder; external API wrapped inconsistently → Adapter/Facade. KB: design-patterns

**CQ-072 · Singleton as global state · MEDIUM** — mutable singleton used for request/user state or blocking testability. Fix: dependency injection. KB: design-patterns
