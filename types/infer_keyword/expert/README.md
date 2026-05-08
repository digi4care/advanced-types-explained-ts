# Expert: `infer` — Multiple Positions, Constraints, Recursive Accumulation

## How `infer` Works Internally

`infer` is **pattern matching**, not runtime code. When TypeScript evaluates
`T extends SomeStructure<infer X> ? A : B`, it:

1. Checks if `T` structurally matches `SomeStructure<X>` for *some* `X`.
2. If yes: binds `X` to whatever type makes the match work, evaluates the
   `true` branch with `X` in scope.
3. If no: evaluates the `false` branch; `X` is never bound.

The compiler searches for the *narrowest* type that satisfies the `extends`
constraint. There is no runtime cost — this is purely compile-time unification.

## Multiple `infer` Positions

A single conditional can contain any number of `infer` declarations:

```ts
type FnInfo<T> = T extends (...args: infer P) => infer R
  ? { params: P; return: R }
  : never;
```

TypeScript resolves **all** `infer` positions simultaneously in one pass. The
captures are structurally coupled — they all come from the same match of `T`
against the pattern. This is both more efficient and more correct than running
multiple separate conditionals.

Naming convention: use descriptive names (`P` for params, `R` for return,
`V` for value). The names are local to the conditional's true branch.

## `infer` Constraints (TypeScript 4.7+)

### Syntax

```ts
infer NAME extends CONSTRAINT
```

This narrows what the compiler will match. If the captured type doesn't satisfy
`CONSTRAINT`, the conditional takes the `false` branch instead of accepting a
too-wide match.

### Use Cases

**Rejecting `any`:**
```ts
type SafeArrayElement<T> = T extends Array<infer U extends string>
  ? U
  : never;
// SafeArrayElement<any[]> → never (any doesn't extend string)
// SafeArrayElement<["a", "b"]> → "a" | "b"
```

**Narrowing function parameters:**
```ts
type StringParams<T> = T extends (first: infer F extends string, ...rest: any[]) => any
  ? F
  : never;
// Only matches if the first parameter is string-typed.
```

**Validating tuple structures:**
```ts
type NumericTuple<T> = T extends [infer A extends number, infer B extends number]
  ? [A, B]
  : never;
// NumericTuple<[1, 2]> → [1, 2]
// NumericTuple<["a", "b"]> → never
```

Without constraints, `infer U` accepts *any* binding — including `any`, `unknown`,
or types that violate your intent. Constraints act as type-level guard clauses.

## Recursive Accumulation Patterns

Recursive `infer` types process arbitrarily nested structures by calling
themselves on the captured inner type:

### Deep Unwrapping

```ts
type DeepUnwrapPromise<T> = T extends Promise<infer V>
  ? DeepUnwrapPromise<V>
  : T;
// DeepUnwrapPromise<Promise<Promise<number>>> → number
```

Each level peels off one wrapper via `infer V`, then recurses into `V`.

### Union Accumulation

```ts
type ExtractAllPromises<T> = T extends Promise<infer V>
  ? V | ExtractAllPromises<V>
  : T extends object
    ? { [K in keyof T]: ExtractAllPromises<T[K]> }[keyof T & (string | number)]
    : never;
```

The `|` operator accumulates every unwrapped type into a union. For objects,
the mapped type `[K in keyof T]` recurses into every property.

### Tuple Recursion

```ts
type CollectReturnTypes<T extends unknown[]> = T extends [
  infer Head,
  ...infer Tail,
]
  ? Head extends (...args: any[]) => infer R
    ? R | CollectReturnTypes<Tail>
    : CollectReturnTypes<Tail>
  : never;
```

Pattern: `[infer Head, ...infer Tail]` splits the tuple. Process `Head`, recurse
into `Tail`. The base case (empty tuple) returns `never`, which is absorbed by
the union.

### Depth Limits

TypeScript enforces a ~50-level instantiation depth limit. Recursive `infer`
types that nest too deeply will emit errors. Use accumulator patterns or
depth counters for production code (see `recursive_types/expert/`).

## Key Takeaways

| Pattern | When to Use |
|---|---|
| Multiple `infer` in one conditional | Extracting several parts of a type simultaneously |
| `infer X extends Constraint` | When unconstrained capture would accept invalid types |
| Recursive infer + union accumulation | Collecting types from arbitrarily nested structures |
| Structured return objects | Preserving relationships between captured parts |
