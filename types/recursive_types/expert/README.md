# Expert: Recursive Types — Depth Limits & Performance

## TypeScript's Instantiation Depth Limit

TypeScript enforces a hard limit on recursive type instantiation depth — approximately **50 levels**. This is not configurable. Every time the compiler evaluates a conditional type that references another type, it counts as one instantiation step toward this limit.

**Why ~50?** The limit exists to prevent the type checker from entering infinite loops or consuming unbounded memory. The TypeScript team chose this value as a practical balance: it's high enough for legitimate use cases (mapped types over moderate-depth structures) but low enough to keep type-checking fast.

Key rules:
- Each `extends ? … : …` branch that references a recursive type costs 1 depth.
- Auxiliary type lookups (e.g., `N[-1]` for number decrement) may cost additional depth.
- The limit is **global per type instantiation chain**, not per file or per type alias.

## The Accumulator Pattern

The most important technique for extending recursive depth is the **accumulator pattern**:

```typescript
// ❌ Naive — costs 2+ depth per step (conditional + subtraction)
// This would not even compile — TS2589 at the definition:
type NaiveRepeat<T, N extends number> = N extends 0
  ? []
  : [T, ...NaiveRepeat<T, [-1] & any>];

// ✅ Accumulator — costs ~1 depth per step (single equality check)
type Repeat<T, N, Acc extends T[] = []> =
  Acc["length"] extends N ? Acc : Repeat<T, N, [...Acc, T]>;
```

**How it works:**
1. An extra type parameter (`Acc`) carries state through the recursion.
2. The termination check (`Acc["length"] extends N`) is a structural comparison — no extra conditional type evaluation.
3. Each step produces exactly **one** new instantiation.

This pattern lets you reach N ≈ 999 before hitting TypeScript's tuple-size limit (10 000 elements), far beyond the ~10–15 limit of naive recursion.

## Performance: Structural vs Recursive Instantiation

### Structural types (fast)
```typescript
type Readonly<T> = { readonly [K in keyof T]: T[K] };
```
Mapped types over flat structures are O(properties) — the compiler visits each property once.

### Recursive types (slow)
```typescript
type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;
```
Each property at each depth creates a new conditional instantiation. For a type with `w` properties per level and `d` depth levels:
- Total instantiations ≈ O(w^d) in the worst case (every leaf is a conditional).
- A type with 5 properties × 6 levels = 15 625 instantiations.

### Practical impact
- Types that take >1s to check degrade developer experience significantly.
- The "Type produces a union type that is too complex to represent" error appears when internal representation limits are hit, not just depth limits.

## Workarounds for Depth Limits

### 1. Tuple-based depth counting
Use a tuple whose `.length` you check, avoiding the `[-1]` trick's extra cost:

```typescript
type DropFirst<T extends unknown[]> = T extends [unknown, ...infer Rest]
  ? Rest
  : [];

type DepthLimitedDeepPartial<T, Depth extends unknown[] = BuildTuple<5>> =
  Depth["length"] extends 0
    ? T
    : T extends Function
      ? T
      : T extends object
        ? { [K in keyof T]?: DepthLimitedDeepPartial<T[K], DropFirst<Depth>> }
        : T;
```

### 2. Interim types (manual recursion)
Break the chain by introducing intermediate type aliases:

```typescript
type Partial1<T> = { [K in keyof T]?: T[K] };
type Partial2<T> = { [K in keyof T]?: Partial1<T[K]> };
type Partial3<T> = { [K in keyof T]?: Partial2<T[K]> };
```

### 3. Avoid branching — stay linear
Types that evaluate multiple recursive branches per level cause exponential growth. Keep one recursive call per step.

## Type-Level Arithmetic via Tuple Lengths

TypeScript has no built-in type-level number arithmetic. The standard workaround uses **tuple lengths** as a number representation:

```typescript
// Number → Tuple
type BuildTuple<N, T extends unknown[] = []> =
  T["length"] extends N ? T : BuildTuple<N, [...T, unknown]>;

// Addition: concat tuples, read length
type Add<A extends number, B extends number> =
  [...BuildTuple<A>, ...BuildTuple<B>]["length"];

// Subtraction: pattern-match prefix, read remainder length
type Sub<A extends number, B extends number> =
  BuildTuple<A> extends [...BuildTuple<B>, ...infer Rest]
    ? Rest["length"]
    : never;
```

### Practical limits
- Tuple arithmetic works reliably for numbers 0–999.
- Beyond 999, TypeScript's tuple-size limit (10 000 elements total) may be hit.
- Addition of two numbers each <500 is safe; multiplication or exponentiation require more sophisticated techniques.

### Comparison
```typescript
type Compare<A extends number, B extends number> =
  Sub<A, B> extends never
    ? Sub<B, A> extends never ? 0 : -1
    : 1;
```

## Key Takeaways

| Pattern | Depth Cost | Max N | Use When |
|---|---|---|---|
| Naive recursion (N[-1]) | 2+/step | ~10-15 | Never |
| Accumulator recursion | ~1/step | ~999 | Building repeated structures |
| Depth-limited (tuple counter) | ~1/step | Configurable | DeepPartial, DeepReadonly on unknown shapes |
| Linear single-branch | 1/step | ~999 | Merging, zipping, transforming tuples |
| Exponential branching | 2^d total | ~10 | Never |
