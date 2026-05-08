# Generics Advanced — Expert

Inference manipulation, generic slot pattern, and higher-kinded type emulation.

## How TS Inference Works

TypeScript has two inference behaviors that create friction at the expert level:

1. **Widening**: When a generic `T` has no constraint, TS infers the widest type possible.
   A string literal `"firstName"` becomes `string`. A number literal `42` becomes `number`.

2. **Constraints narrow inference**: When `T extends string`, TS infers the literal type
   `"firstName"` instead of widening to `string`. The constraint signals "this is meant
   to be narrow," so TS cooperates.

**Rule of thumb**: If you need literal types preserved, constrain the generic.

## Generic Slot Pattern

A "generic slot" captures a type parameter in one function call and makes it available
to all subsequent calls. The mechanism is currying:

```ts
function createBuilder<T>(): Builder<T> { ... }
```

When you call `createBuilder<{ name: string }>()`, `T` is locked to `{ name: string }`.
The returned `Builder<T>` object's methods all reference that same `T`. Subsequent calls
like `.set("name", "Alice")` use `T` to validate the key and value types.

**Why this works**: TS evaluates the outer generic immediately and creates a closure over
the type parameter. Each method signature references the captured `T`, not a new one.

**Contrast with non-slot builders**: If each method re-introduces its own `<T>`, the type
from the initial call is lost — each method starts fresh with a new `T`.

## HKT Emulation (Defunctionalization)

TypeScript does not support higher-kinded types (HKTs) — you cannot write `F<T>` where `F`
is a type parameter. The workaround is **defunctionalization**:

1. Define each type-level function as a generic type alias (`IdentityFn<A> = A`)
2. Assign each function a unique "kind" string literal (`"identity" | "array" | "maybe"`)
3. An `Evaluate<K, A>` conditional type acts as the "interpreter", selecting the right
   function based on `K` and applying it to `A`

```ts
type IdentityFn<A> = A;
type ArrayFn<A> = ReadonlyArray<A>;
type HKTKind = "identity" | "array";

type Evaluate<K extends HKTKind, A> = K extends "identity"
  ? IdentityFn<A>
  : K extends "array"
    ? ArrayFn<A>
    : never;

type Result = Evaluate<"array", number>; // readonly number[]
```

This is not as ergonomic as true HKTs but handles common cases: `Identity`, `Array`,
`Nullable`, `Record<K, _>`, etc. To add a new type function, define a type alias, add its
kind to the union, and add a branch to `Evaluate`.

## NoInfer and Inference Manipulation

`NoInfer<T>` (TypeScript 5.4+) wraps a type to tell the compiler "do not use this
parameter to infer `T`." This is essential when you want inference to come from one
source only:

```ts
function firstOrFallback<T>(arr: T[], fallback: NoInfer<T>): T { ... }

// T inferred from arr as number — fallback can't widen it
firstOrFallback([1, 2, 3], 0); // ✓ T = number
firstOrFallback([1, 2, 3], "x"); // ✗ Error: "x" not assignable to NoInfer<number>
```

**Pre-5.4 alternative**: `T & Record<never, never>` achieves the same effect because
the intersection with an empty record type suppresses inference without breaking
assignability.

### When to use NoInfer

- Builder/configuration APIs where one parameter should determine the type
- Event handlers where the callback type should match the source, not vice versa
- Functions with "default" parameters that shouldn't widen the primary type
