# Knowledge base: design patterns and antipatterns

Fatality's own reference. Patterns are named solutions to recurring design problems. Recommend
one only when the code has the problem it solves. A pattern with a single variant is overhead.

## Creational — how objects get made

| Pattern | Use when | Misuse signal |
|---|---|---|
| Factory Method | Subclasses or config decide which concrete type to create | Factory that only ever returns one type |
| Abstract Factory | Families of related objects must be swapped together (themes, DB vendors, platforms) | One family only |
| Builder | Complex object with many optional parts, assembled step by step; replaces telescoping constructors | Builder for a 2-field object |
| Prototype | Creating by cloning a configured instance is cheaper/simpler than constructing | Shallow clone of mutable nested state |
| Singleton | Exactly one instance of a stateless or process-wide resource | Mutable global state, hidden dependency, untestable code |
| Object Pool | Expensive-to-create resources reused (connections, workers) | Pools of cheap objects; leaks when not returned |

## Structural — how objects are composed

| Pattern | Use when | Misuse signal |
|---|---|---|
| Adapter | Making an external/legacy interface fit the one your code expects | Adapter that leaks the adaptee's types anyway |
| Bridge | Two dimensions vary independently (shape × renderer) | Only one dimension varies |
| Composite | Tree structures treated uniformly (UI trees, file systems, menus) | Forcing flat data into a tree |
| Decorator | Adding behavior by wrapping (logging, caching, retry) without subclass explosion | Deep wrapper stacks nobody can debug |
| Facade | One simple entry point to a complex subsystem | Facade that grows into a God Object |
| Flyweight | Huge numbers of similar objects; share intrinsic state to save memory | Premature for small counts |
| Proxy | Control access: lazy load, cache, remote, permission check | Proxy that silently changes semantics |
| Private Class Data | Restrict write access to fields after construction | — |

## Behavioral — how objects communicate

| Pattern | Use when | Misuse signal |
|---|---|---|
| Chain of Responsibility | A request passes through handlers until one handles it (middleware) | Order-dependent chains with hidden coupling |
| Command | Actions as objects: queue, undo, log, retry | Command wrappers around one-line calls |
| Iterator | Uniform traversal without exposing internals | — |
| Mediator | Many components talk through one coordinator instead of each other | Mediator becomes a God Object |
| Memento | Capture/restore state (undo) without breaking encapsulation | Huge snapshots on every change |
| Observer | One-to-many change notification (events, pub/sub, reactive state) | Leaked subscriptions, cascading updates |
| State | Behavior changes with an explicit state machine | Booleans combinations instead of states |
| Strategy | Interchangeable algorithms/providers selected at runtime | Strategy with one implementation |
| Template Method | Fixed algorithm skeleton, varying steps | Deep inheritance just to vary one line |
| Visitor | New operations over a stable type hierarchy | Hierarchy changes often → visitor churn |
| Null Object | Replace repeated null checks with a do-nothing implementation | Hiding real errors |
| Interpreter | Small grammar/DSL evaluated at runtime | Hand-rolled parser for a known format |

## Antipatterns — recurring bad solutions

**Development**
- **The Blob / God Object** — one class/module owns most logic and data; everything depends on it.
- **Lava Flow** — dead experimental code fossilized because nobody knows if it is used.
- **Spaghetti Code** — no structure; control flow through flags and globals.
- **Cut-and-Paste Programming** — reuse by copying; bugs fixed in one copy only.
- **Golden Hammer** — one familiar tool/pattern applied to every problem.
- **Poltergeists** — short-lived classes that only start other classes.
- **Boat Anchor** — code/library kept "in case" with no current use.
- **Functional Decomposition** — procedural code dressed up as classes named after verbs.
- **Reinvent the Wheel** — hand-rolling what a vetted library provides (crypto, dates, auth, retry).
- **Magic Values / Hard Coding** — environment- and business-specific values buried in code.
- **Error Hiding** — catching errors and continuing as if nothing happened.

**Architecture**
- **Stovepipe System** — subsystems integrated by ad-hoc point-to-point links.
- **Vendor Lock-In** — vendor APIs called directly throughout the core.
- **Swiss Army Knife** — interface with far too many operations for every possible caller.
- **Distributed Monolith** — services deployed separately but sharing schema and release cadence.
- **Big Ball of Mud** — no recognizable architecture; everything talks to everything.

**Process signals visible in code**
- **Analysis Paralysis / Speculative Generality** — frameworks built before the second use case.
- **Death by Planning debris** — TODO/FIXME graveyards without owners.

## How Fatality uses this file

- Recommend a pattern only with the variation point it serves (file:line of the switch/duplication).
- Flag pattern misuse with the misuse signal above.
- Map antipatterns to rule IDs: Blob → ARCH-020/CQ-002, Lava Flow → ARCH-021, Golden Hammer →
  ARCH-022, Spaghetti → ARCH-023, Poltergeists → ARCH-024, Reinvent the Wheel → ARCH-025,
  Vendor Lock-In → ARCH-026, Cut-and-Paste → CQ-030, Error Hiding → CQ-050.
