# Knowledge base: code smells and refactoring techniques

Fatality's own reference. A smell is a surface symptom that usually points to a deeper design
problem. It is a lead to investigate, not automatically a bug. Each entry: what it looks like →
why it hurts → which techniques remove it.

## 1. Bloaters — code grown too big to work with

| Smell | Looks like | Why it hurts | Techniques |
|---|---|---|---|
| Long Method | One function doing several steps, often with comments separating them | Hard to name, test and reuse; steps share hidden state | Extract Method · Replace Temp with Query · Introduce Parameter Object · Replace Method with Method Object · Decompose Conditional |
| Large Class | Many fields/methods serving several responsibilities | Every change risks unrelated behavior; merge conflicts | Extract Class · Extract Subclass · Extract Interface |
| Primitive Obsession | Raw strings/ints for money, ids, emails, statuses; constants as type codes | Validation duplicated everywhere; invalid values travel freely | Replace Data Value with Object · Replace Type Code with Class / Subclasses / State-Strategy · Replace Array with Object |
| Long Parameter List | Many params, boolean flags | Callers confuse order; flags hide two functions in one | Replace Parameter with Method Call · Preserve Whole Object · Introduce Parameter Object |
| Data Clumps | Same group of values passed together repeatedly | Missing concept; changes ripple to every signature | Extract Class · Introduce Parameter Object · Preserve Whole Object |

## 2. Object-orientation abusers — OO features used half-way

| Smell | Looks like | Techniques |
|---|---|---|
| Switch Statements | Same switch/if-chain on a type field in several places | Replace Conditional with Polymorphism · Replace Type Code with Subclasses / State-Strategy · lookup table · Introduce Null Object |
| Temporary Field | Field set and meaningful only in some paths | Extract Class · Introduce Null Object |
| Refused Bequest | Subclass ignores or throws on inherited members | Replace Inheritance with Delegation · Push Down Method/Field |
| Alternative Classes with Different Interfaces | Two classes do the same job under different names | Rename Method · Move Method · Extract Superclass |

## 3. Change preventers — one change forces many edits

| Smell | Looks like | Techniques |
|---|---|---|
| Divergent Change | One module edited for many unrelated reasons | Extract Class (split by reason to change) |
| Shotgun Surgery | One logical change touches many modules | Move Method · Move Field · Inline Class (co-locate) |
| Parallel Inheritance Hierarchies | Adding a subclass in one tree forces one in another | Move Method/Field to merge the trees |

## 4. Dispensables — things the code is better off without

| Smell | Looks like | Techniques |
|---|---|---|
| Comments (as deodorant) | Comment explains *what* tangled code does | Extract Variable · Extract Method · Rename Method · Introduce Assertion (keep *why* comments) |
| Duplicate Code | Same logic in several places | Extract Method · Pull Up Method · Form Template Method · Substitute Algorithm · Extract Superclass |
| Lazy Class | Class doing too little to justify itself | Inline Class · Collapse Hierarchy |
| Data Class | Only fields + accessors, behavior lives elsewhere | Move Method into it · Encapsulate Field · Encapsulate Collection · Hide Method |
| Dead Code | Unused vars, params, branches, exports, commented code | Delete; Remove Parameter; Inline Class |
| Speculative Generality | Abstractions/hooks for imagined futures, single implementation | Collapse Hierarchy · Inline Class · Inline Method · Remove Parameter |

## 5. Couplers — excessive coupling between units

| Smell | Looks like | Techniques |
|---|---|---|
| Feature Envy | Method uses another object's data more than its own | Move Method · Extract Method |
| Inappropriate Intimacy | Classes reach into each other's internals | Move Method/Field · Extract Class · Hide Delegate · Replace Inheritance with Delegation |
| Message Chains | `a.b().c().d()` | Hide Delegate · Extract Method · Move Method |
| Middle Man | Class that only forwards calls | Remove Middle Man · Inline Method |
| Incomplete Library Class | Workarounds for a library scattered around | Introduce Foreign Method · Introduce Local Extension (one place) |

## Refactoring techniques (what each fix is called)

**Composing methods** — Extract Method · Inline Method · Extract Variable · Inline Temp ·
Replace Temp with Query · Split Temporary Variable · Remove Assignments to Parameters ·
Replace Method with Method Object · Substitute Algorithm.

**Moving features between objects** — Move Method · Move Field · Extract Class · Inline Class ·
Hide Delegate · Remove Middle Man · Introduce Foreign Method · Introduce Local Extension.

**Organizing data** — Self Encapsulate Field · Replace Data Value with Object · Change Value to
Reference / Reference to Value · Replace Array with Object · Duplicate Observed Data ·
Change Unidirectional Association to Bidirectional (and back) · Replace Magic Number with Symbolic
Constant · Encapsulate Field · Encapsulate Collection · Replace Type Code with Class / Subclasses /
State-Strategy · Replace Subclass with Fields.

**Simplifying conditionals** — Decompose Conditional · Consolidate Conditional Expression ·
Consolidate Duplicate Conditional Fragments · Remove Control Flag · Replace Nested Conditional with
Guard Clauses · Replace Conditional with Polymorphism · Introduce Null Object · Introduce Assertion.

**Simplifying method calls** — Rename Method · Add / Remove Parameter · Separate Query from
Modifier · Parameterize Method · Replace Parameter with Explicit Methods · Preserve Whole Object ·
Replace Parameter with Method Call · Introduce Parameter Object · Remove Setting Method ·
Hide Method · Replace Constructor with Factory Method · Replace Error Code with Exception ·
Replace Exception with Test.

**Dealing with generalization** — Pull Up Field / Method / Constructor Body · Push Down Field /
Method · Extract Subclass · Extract Superclass · Extract Interface · Collapse Hierarchy ·
Form Template Method · Replace Inheritance with Delegation · Replace Delegation with Inheritance.

## Refactoring discipline

- Refactor in small steps; tests stay green after each step.
- Never mix a refactor with a behavior change in the same step.
- No tests around the code → write characterization tests first.
- Stop when the smell is gone; do not polish beyond the finding.
