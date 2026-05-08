/**
 * Variadic Tuples — type-level operations on fixed-length tuples using
 * indexed access, conditional `infer`, spread types, and `as const`.
 *
 * Based on Matt Pocock's YouTube videos:
 * - "How is this a thing!" — tuple length via indexed access `T['length']`
 * - "Transforming a TUPLE to an OBJECT" — iterating tuple members with `T[number]`
 * - "Our first look at INFER" — extracting elements from tuples with infer
 */

// ─── Don't: Using `any[]` for fixed-size arrays ──────────────────────────────

// BAD: Losing positional type info — compiler thinks any position can be anything
export function _badGetCoords(coords: any[]): [number, number] {
  // No compile-time guarantee coords actually has 2 elements
  // coords[0] is `any`, coords[1] is `any` — no autocomplete, no safety
  return [coords[0], coords[1]];
}

// BAD: Index assertions — lying to the compiler
export function _badFirstElement(arr: string[]): string {
  // arr[0] is actually `string | undefined` in strict mode,
  // but we `as string` to silence it — runtime crash if arr is empty
  return arr[0] as string;
}

// BAD: Losing tuple length — `number[]` has length `number`, not a literal
type BadLength = number[]["length"]; // number — useless, every array has this

// ─── Do: Tuple Length as a Literal Type ──────────────────────────────

/**
 * Extract the exact literal length of a tuple.
 * `T['length']` on a tuple returns the literal number;
 * on a generic array it returns just `number`.
 */
export type TupleLength<T extends readonly any[]> = T["length"];

// ─── Do: First — extract first element type ──────────────────────────────

/**
 * Extract the type of the first element in a tuple using `infer`.
 * Returns `never` for empty tuples.
 */
export type First<T extends readonly any[]> = T extends readonly [infer F, ...any[]] ? F : never;

// ─── Do: Last — extract last element type ──────────────────────────────

/**
 * Extract the type of the last element in a tuple using `infer`.
 * Returns `never` for empty tuples.
 */
export type Last<T extends readonly any[]> = T extends readonly [...any[], infer L] ? L : never;

// ─── Do: DropFirst — remove first element ──────────────────────────────

/**
 * Remove the first element from a tuple type.
 * Uses `unknown` (not `any`) for the discarded head — no `any` leakage.
 */
export type DropFirst<T extends readonly any[]> = T extends readonly [unknown, ...infer R]
  ? R
  : never;

// ─── Do: DropLast — remove last element ──────────────────────────────

/**
 * Remove the last element from a tuple type.
 */
export type DropLast<T extends readonly any[]> = T extends readonly [...infer R, unknown]
  ? R
  : never;

// ─── Do: Concat — type-level tuple concatenation ──────────────────────────────

/**
 * Concatenate two tuple types using spread syntax.
 * `[...A, ...B]` at the type level mirrors runtime spread.
 */
export type Concat<A extends readonly any[], B extends readonly any[]> = [...A, ...B];

// ─── Do: TupleToObject — convert tuple members to a mapped object ──────────────

/**
 * Convert a tuple of unique string literals into an object where each member
 * is both a key and its own value: `{ [K in T[number]]: K }`.
 *
 * `T[number]` produces a union of all element types in the tuple,
 * then a mapped type turns that union into an object.
 */
export type TupleToObject<T extends readonly string[]> = {
  [K in T[number]]: K;
};

// ─── Do: as const for literal tuple types ──────────────────────────────

/**
 * Helper function that preserves literal types via `as const`.
 * The readonly constraint ensures the compiler tracks exact elements and length.
 */
export function asConst<T extends readonly any[]>(tuple: T): T {
  return tuple;
}

// ─── Demo ──────────────────────────────

function main(): void {
  // as const preserves literal types — the helper is a no-op at runtime,
  // but TS infers the exact literal tuple type from the argument
  const config = asConst(["development", 3000, true] as const);
  // typeof config is readonly ["development", 3000, true]
  // TupleLength<typeof config> is exactly 3

  console.log(config);
}

main();

export type { BadLength, TupleLength as DemoTupleLength };
