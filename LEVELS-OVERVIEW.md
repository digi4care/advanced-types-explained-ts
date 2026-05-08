# TypeScript Advanced Types — Multi-Level Plan

## Expert Depth Analysis

| Topic | Beginner | Intermediate | Advanced | Expert | Why (no) expert |
|-------|:--------:|:------------:|:--------:|:------:|-----------------|
| `conditional_types` | x | x | x | x | Distribution prevention, homomorphic interaction, type-level errors |
| `mapped_types` | x | x | x | - | Key remapping is the ceiling — no hidden compiler depth beyond |
| `template_literal_types` | x | x | x | x | Recursive infer in templates, parser combinators, performance |
| `utility_types_custom` | - | x | x | - | Practical building blocks — combining them is "advanced enough" |
| `discriminated_unions` | x | x | x | - | Concept is simple: discriminant + union + exhaustive. Expert = other topics |
| `type_guards` | x | x | x | - | Small API surface: `is`, `asserts`, `in`, `assertNever`. Done |
| `generics_advanced` | x | x | x | x | Curried generics, inference manipulation, generic slot pattern |
| `infer_keyword` | x | x | x | x | Recursive infer, infer constraints (TS 4.7+), accumulation |
| `recursive_types` | x | x | x | x | Depth limits, tail recursion, accumulator patterns, performance |
| `branded_types` | - | x | x | - | Brand + factory + guard is the full pattern. No hidden depth |
| `const_assertions` | x | x | - | - | `as const`, `typeof`, const type params — done |
| `satisfies_operator` | - | x | x | - | Single operator. `as const satisfies` is the hardest form |
| `keyof_typeof` | x | x | - | - | Fundamental operators. No expert territory separately |
| `function_overloads` | - | x | x | - | Legacy pattern being replaced by conditionals |
| `variadic_tuples` | - | x | x | x | Tuple arithmetic, recursive transformations, type-level data structures |
| `declaration_merging` | - | x | x | - | Module augmentation is a tool, not a deep concept |
| **`generics_basics`** | x | - | - | - | NEW — foundation topic |
| **`union_intersection`** | x | - | - | - | NEW — foundation topic |
| **`literal_types`** | x | - | - | - | NEW — foundation topic |
| **`type_narrowing`** | x | - | - | - | NEW — foundation topic |

## Level Definitions

### Beginner (Level 1)
- Uses built-in operators (`typeof`, `keyof`, `in`)
- Simple generic functions `<T>`
- One-concept-per-example
- No `infer`, no recursion, no template literals
- Tests: straightforward equality checks

### Intermediate (Level 2)
- Combines 2-3 concepts (e.g., mapped + conditional)
- Uses `as const`, `satisfies`, discriminant narrowing
- Tests: type narrowing, exhaustive checks, config validation

### Advanced (Level 3)
- Multi-concept compositions (recursive + conditional + infer)
- Custom utility types, branded types, deep path types
- Tests: deep merging, validation chains, factory patterns

### Expert (Level 4)
- Compiler behavior: distribution, homomorphic mapping, depth limits
- Type-level programming: arithmetic, accumulation, parsing
- Performance: when types are slow and why
- Tests: edge cases that prove compiler behavior

## Directory Structure

```
types/
  <topic>/
    beginner/
      example.ts          # Don't/Do with simple versions
      example.test.ts     # Tests proving the Do works
      README.md           # Explainer for this level
    intermediate/
      example.ts
      example.test.ts
      README.md
    advanced/
      example.ts
      example.test.ts
      README.md
    expert/               # ONLY where it makes sense
      example.ts
      example.test.ts
      README.md
```

## Files Per Level Per Topic

```
Topic                          Beg  Int  Adv  Exp  Total files
─────────────────────────────────────────────────────────────
generics_basics (NEW)           3    -    -    -    3
union_intersection (NEW)        3    -    -    -    3
literal_types (NEW)             3    -    -    -    3
type_narrowing (NEW)            3    -    -    -    3
keyof_typeof                    3    3    -    -    6
const_assertions                3    3    -    -    6
type_guards                     3    3    3    -    9
discriminated_unions            3    3    3    -    9
mapped_types                    3    3    3    -    9
branded_types                   -    3    3    -    6
satisfies_operator              -    3    3    -    6
function_overloads              -    3    3    -    6
utility_types_custom            -    3    3    -    6
declaration_merging             -    3    3    -    6
template_literal_types          3    3    3    3   12
conditional_types               3    3    3    3   12
generics_advanced               3    3    3    3   12
infer_keyword                   3    3    3    3   12
recursive_types                 3    3    3    3   12
variadic_tuples                 -    3    3    3    9
─────────────────────────────────────────────────────────────
TOTAL                          39   48   39   24  150 files
```

## What Each Level Contains (examples)

### conditional_types
- **Beginner:** `IsString<T>`, `IsNumber<T>` — simple `T extends U ? X : Y`
- **Intermediate:** `RemoveFromUnion<T,U>` — distributive conditionals, `never` filtering
- **Advanced:** `PropsFrom<T>`, `ExtractReturnType<T>` — `infer` inside conditionals
- **Expert:** `[T] extends [U]` vs `T extends U` distribution, homomorphic mapping preservation, type-level error messages with branded types

### generics_advanced
- **Beginner:** `addIdToObject<T>` — preserve input type through transformation
- **Intermediate:** `getValue<TObj, TKey extends keyof TObj>` — linked parameters
- **Advanced:** `makeKeyRemover` — curried generics, generic slot pattern
- **Expert:** Inference manipulation with `extends` constraints that force TS to infer from specific positions, higher-kinded type emulation

### recursive_types
- **Beginner:** `TupleToObject<T>`, `JsonType` — simple self-referential types
- **Intermediate:** `DeepPartial<T>`, `DeepReadonly<T>` — recursive with function/array/Map/Set handling
- **Advanced:** `PathOf<T,P>` — recursive template literal path resolution
- **Expert:** Recursion depth limits, tail-call-like patterns, accumulator-based type-level computation, performance measurement

### variadic_tuples
- **Intermediate:** `TupleLength<T>`, `First<T>`, `Last<T>` — basic tuple operations
- **Advanced:** `DropFirst<T>`, `DropLast<T>`, `Concat<A,B>` — spread at type level
- **Expert:** Type-level tuple arithmetic (add/subtract lengths), recursive tuple transformations, building type-level data structures from tuples

## Implementation Order

1. **Phase 1 — Foundations (4 NEW topics):** Create beginner-only topics with examples + tests
2. **Phase 2 — Split existing topics:** Move current content to appropriate level, create beginner/intermediate where missing
3. **Phase 3 — Expert levels:** Add expert examples + tests for the 6 topics that warrant it
4. **Phase 4 — Update decision JSON + README:** Reflect multi-level structure
5. **Phase 5 — Verify:** All tests pass, tsc clean, biome clean

## Key Decisions
- Current content lives at the **highest** level it naturally belongs to
- Beginner examples are NOT dumbed down — they show the SAME concept simply
- Every level has the Don't/Do pattern
- Tests prove the Do version works at THAT level of complexity
- Expert tests may use `@ts-expect-error` to prove compiler behavior
