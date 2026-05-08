# Variadic Tuples — Expert

> Type-level tuple arithmetic, recursive tuple transformations, and building
> type-level data structures from tuples.

## Recursive Tuple Transformation Patterns

All recursive tuple transformations follow the same skeleton:

```ts
type Transform<T extends readonly unknown[]> =
  T extends readonly [infer First, ...infer Rest]
    ? /* combine First with Transform<Rest> */ never
    : [];
```

1. **Peel** — `infer First` captures the head element.
2. **Recurse** — call the type again on `Rest` (strictly smaller).
3. **Combine** — spread the recursive result with the processed head.
4. **Base case** — when `T` no longer matches `[infer First, ...infer Rest]`
   (i.e., `T` is `[]`), return the empty tuple.

This works because TypeScript evaluates conditional types lazily and
instantiates each recursive step independently. The recursion depth is bounded
by the tuple length, not by an arbitrary counter.

### Why `readonly` in the pattern match?

```ts
// With `readonly` — preserves literal types
type Good = Filter<readonly [1, "a", 2], number>; // [1, 2]

// Without `readonly` — TypeScript widens during inference
type Bad = Filter<[1, "a", 2], number>; // [number, number]
```

When a `readonly` tuple is matched against a `readonly [infer First, ...]`
pattern, the compiler infers `First` as the exact literal (`1`, `"a"`, etc.).
Matching a mutable tuple against a mutable pattern can widen `1` to `number`.

## Why Mapped Types on Tuples Don't Produce Tuples

```ts
type BadZip<A, B> = { [K in keyof A]: [A[K], B[K]] };
// Result: { 0: [1, "a"]; 1: [2, "b"]; length: 2 }
```

A mapped type `{ [K in keyof T]: ... }` always produces an **object type** with
the same keys as `T`. When `T` is a tuple, `keyof T` includes `0 | 1 | ... |
"length" | "map" | ...`. TypeScript *does* special-case mapped types over tuple
`keyof` to preserve the tuple shape, but the result is not recognised as a
**variadic tuple** by subsequent pattern matches. It lacks the `[...]` syntax
that the compiler uses to distinguish tuple types from object types.

**Fix:** use recursive pattern matching instead of mapped types. Each step
produces a literal `[...]` spread, which the compiler treats as a true tuple.

## Tuple-Length-Typed Arithmetic

TypeScript can compute literal number types from tuple lengths:

```ts
type BuildTuple<N extends number, T extends readonly unknown[] = []> =
  T["length"] extends N ? T : BuildTuple<N, [...T, unknown]>;

type Add<A extends number, B extends number> =
  [...BuildTuple<A>, ...BuildTuple<B>]["length"];

type Subtract<A extends number, B extends number> =
  DropN<BuildTuple<A>, B>["length"];
```

- **Addition** — spread two tuples and read `["length"]`.
- **Subtraction** — build a tuple of length `A`, drop `B` elements from the
  front, read the remaining length.

This is exact arithmetic on literal numbers, but only for values known at
compile time. You cannot perform arithmetic on generic `number` parameters that
the compiler cannot resolve.

## Performance Considerations for Deep Tuple Recursion

TypeScript has a recursion depth limit (~1 000 instantiations by default; can
be raised with `--typeRecursionDepth N` in TS 5.8+). Deep tuple operations hit
this limit quickly:

| Tuple length | Approx. recursive instantiations |
|---------------|--------------------------------|
| 10           | ~30                            |
| 50           | ~150                           |
| 100          | ~300                           |
| 500          | ~1 500 — may hit default limit |
| 1 000+       | will fail without config bump  |

### Mitigation strategies

1. **Avoid deeply nested tuples.** If a type requires 100+ elements, consider
   whether a mapped object or a generic array with a branded length is more
   appropriate.
2. **Use tail-recursive patterns.** Accumulator-parameterised recursion
   (`type Foo<T, Acc extends unknown[] = []>`) can sometimes reduce
   instantiation count because each step is a single conditional.
3. **Memoise with helpers.** If the same recursive type is used in multiple
   places, extract it into a single `type` alias rather than inlining it.
4. **Test incremental results.** Don't wait until a 200-element tuple to
   discover a depth issue — test at 10, 20, 50.

## Key Types

| Type | Description |
|------|-------------|
| `Reverse<T>` | Recursively reverses a tuple type |
| `Filter<T, U>` | Filters tuple elements, preserving literal types |
| `Zip<A, B>` | Zips two tuples into pairs |
| `TupleAdd<A, B>` | Concatenates two tuples (length = sum) |
| `LengthOf<T>` | Extracts literal length from a tuple |
| `BuildTuple<N>` | Creates `[unknown, ...]` with `N` elements |
| `Subtract<A, B>` | Type-level subtraction via tuple drop |
| `Flatten<T>` | Flattens a tuple-of-tuples into a single tuple |
| `Every<T, U>` | Type-level predicate: do all elements extend `U`? |

## See Also

- `variadic_tuples/advanced` — indexed access, `infer`, spread, `as const`
- `infer_keyword/advanced` — deep `infer` patterns used in tuple matching
- `recursive_types/advanced` — general recursive type patterns
- `conditional_types/advanced` — conditional type foundations

Based on Matt Pocock's YouTube videos and TypeScript 4.0+ variadic tuple RFC.
