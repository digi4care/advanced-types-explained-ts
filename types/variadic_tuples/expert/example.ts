/**
 * Variadic Tuples — expert: type-level tuple arithmetic, recursive
 * transformations, and type-safe data structures built from tuples.
 *
 * Covers:
 *  - Recursive reverse, filter, and zip on tuple types
 *  - Tuple-length-typed arithmetic (add / subtract)
 *  - Why mapped types on tuples produce objects, not tuples
 */

// ─── Don't: Using array methods at the type level ──────────────────────────────

// BAD: `.reverse()` and `.filter()` are runtime methods — they don't exist at the
// type level. Casting `T[number][]` widens the tuple back to an unbounded array.
type BadReverse<T extends readonly unknown[]> = T[number][];
// BadReverse<[1, 2, 3]> → (1 | 2 | 3)[] — lost order AND tuple structure

// ─── Do: Recursive tuple reverse ──────────────────────────────

/**
 * Recursively reverse a tuple type.
 *
 * WHY this works: each conditional step peels the first element off with
 * `infer First`, recurses on the `Rest`, then appends `First` at the end.
 * The base case (`T extends readonly []`) returns `[]`, terminating the recursion.
 */
export type Reverse<T extends readonly unknown[]> = T extends readonly [infer First, ...infer Rest]
  ? [...Reverse<Rest>, First]
  : [];

// ─── Don't: Losing literal types when filtering ──────────────────────

// BAD: `T extends [infer First, ...infer Rest]` is a *mutable* tuple pattern.
// When `T` is `readonly [1, "a", 2]`, the pattern does NOT match at all,
// so the type silently falls through to `[]` — every readonly input yields an empty tuple.
type BadFilter<T extends readonly unknown[], U> = T extends [infer First, ...infer Rest]
  ? First extends U
    ? [First, ...BadFilter<Rest, U>]
    : BadFilter<Rest, U>
  : [];

// ─── Do: Proper tuple filter preserving literals ──────────────────────

/**
 * Filter a tuple type, keeping only elements that extend `U`.
 *
 * WHY the `readonly` prefix matters: matching against
 * `readonly [infer First, ...infer Rest]` preserves the exact element types
 * (including string/number/boolean literals) rather than widening them.
 */
export type Filter<T extends readonly unknown[], U> = T extends readonly [
  infer First,
  ...infer Rest,
]
  ? First extends U
    ? [First, ...Filter<Rest, U>]
    : Filter<Rest, U>
  : [];

// ─── Don't: Computing tuple length with runtime values ──────────────────────

// BAD: `Array<T>["length"]` is always `number` — the compiler cannot know the
// concrete length of an unbounded array.
type BadTupleLength = number[]["length"]; // number — no literal

// Even with a variable, `.length` on `number[]` returns `number`, not `3`.
declare const badArr: number[];
type BadLength = (typeof badArr)["length"]; // number

// ─── Do: Type-level tuple arithmetic (add / subtract) ──────────────────────

/**
 * Concatenate two tuple types. The resulting tuple's `['length']` is the sum
 * of the two input lengths — pure type-level addition via spread.
 */
export type TupleAdd<A extends readonly unknown[], B extends readonly unknown[]> = [...A, ...B];

/**
 * Extract the exact literal length of a tuple.
 * On `[string, number, boolean]` this produces `3`, not `number`.
 */
export type LengthOf<T extends readonly unknown[]> = T["length"];

/**
 * Type-level subtraction of two literal numbers.
 *
 * Strategy: build a tuple of length `A`, then "remove" `B` elements from the
 * front using `DropN`. The remaining length is `A − B`.
 *
 * `BuildTuple<N>` creates `[unknown, unknown, …]` with `N` elements via
 * recursion so that `BuildTuple<3>['length']` is exactly `3`.
 */
export type BuildTuple<N extends number, T extends readonly unknown[] = []> = T["length"] extends N
  ? T
  : BuildTuple<N, [...T, unknown]>;

/**
 * Type-level subtraction of two literal numbers.
 *
 * Strategy: build a tuple of length `A − B` by accumulating until the counter
 * reaches the difference. Inlined to avoid excessive stack depth from chaining
 * `DropN<BuildTuple<A>, B>["length"]`.
 */
export type Subtract<A extends number, B extends number> = _SubRec<A, B>;

type _SubRec<
  A extends number,
  B extends number,
  I extends readonly unknown[] = [],
> = I["length"] extends A ? _SubDrop<I, B>["length"] : _SubRec<A, B, [...I, unknown]>;

type _SubDrop<
  T extends readonly unknown[],
  N extends number,
  D extends readonly unknown[] = [],
> = D["length"] extends N
  ? T
  : T extends readonly [unknown, ...infer Rest]
    ? _SubDrop<Rest, N, [...D, unknown]>
    : [];

// ─── Don't: Zipping tuples with indexed access (mapped type) ──────────────────

// BAD: A mapped type over `keyof A` produces an *object* type with numeric keys,
// not a tuple. The result has `{ 0: [...]; 1: [...]; length: number }` shape.
type BadZip<A extends readonly unknown[], B extends readonly unknown[]> = {
  [K in keyof A]: [A[K], K extends keyof B ? B[K] : never];
};
// BadZip<[1, 2], ["a", "b"]> → { 0: [1, "a"]; 1: [2, "b"]; length: 2 }
// This looks like a tuple in tooltips but is actually an object mapped type
// and does NOT satisfy `extends [unknown, unknown][]`.

// ─── Do: Recursive tuple zip ──────────────────────

/**
 * Zip two tuple types into a tuple of pairs.
 *
 * WHY this produces a proper tuple: recursive pattern matching on
 * `readonly [infer AF, ...infer AR]` constructs the output via spread, which
 * TypeScript recognises as tuple syntax — not as a mapped object.
 */
export type Zip<A extends readonly unknown[], B extends readonly unknown[]> = A extends readonly [
  infer AF,
  ...infer AR,
]
  ? B extends readonly [infer BF, ...infer BR]
    ? [[AF, BF], ...Zip<AR, BR>]
    : []
  : [];

// ─── Bonus: Tuple flat-map ──────────────────────

/**
 * Flatten a tuple of tuples into a single tuple.
 * `Flatten<[[1, 2], [3], [4, 5, 6]]>` → `[1, 2, 3, 4, 5, 6]`
 */
export type Flatten<T extends readonly (readonly unknown[])[]> = T extends readonly [
  infer First extends readonly unknown[],
  ...infer Rest,
]
  ? [...First, ...Flatten<Rest extends readonly (readonly unknown[])[] ? Rest : never>]
  : [];

// ─── Bonus: Type-level every ──────────────────────

/**
 * Check whether every element in a tuple extends `U`.
 * Returns `true` or `false` — a type-level boolean predicate.
 */
export type Every<T extends readonly unknown[], U> = T extends readonly [infer First, ...infer Rest]
  ? First extends U
    ? Every<Rest, U>
    : false
  : true;

// ─── Demo ──────────────────────────────

function main(): void {
  // Reverse
  type R1 = Reverse<[1, 2, 3]>; // [3, 2, 1]
  const _r1: R1 = [3, 2, 1];

  // Filter
  type F1 = Filter<readonly [1, "a", 2, "b", 3], number>; // [1, 2, 3]
  const _f1: F1 = [1, 2, 3];

  // Tuple arithmetic
  type Sum = LengthOf<TupleAdd<[1, 2, 3], [4, 5]>>; // 5
  const _sum: Sum = 5;

  type Diff = Subtract<5, 2>; // 3
  const _diff: Diff = 3;

  // Zip
  type Z1 = Zip<[1, 2, 3], ["a", "b", "c"]>; // [[1,"a"],[2,"b"],[3,"c"]]
  const _z1: Z1 = [
    [1, "a"],
    [2, "b"],
    [3, "c"],
  ];

  // Flatten
  type Flat = Flatten<[[1, 2], [3], [4, 5, 6]]>; // [1,2,3,4,5,6]
  const _flat: Flat = [1, 2, 3, 4, 5, 6];

  // Every
  type E1 = Every<[1, 2, 3], number>; // true
  const _e1: E1 = true;

  type E2 = Every<[1, "a", 3], number>; // false
  const _e2: E2 = false;

  console.log("variadic tuples expert demo passed");
}

main();

export type {
  BadFilter,
  BadLength,
  BadReverse,
  BadTupleLength,
  BadZip,
  Filter as DemoFilter,
  Reverse as DemoReverse,
  Zip as DemoZip,
};
