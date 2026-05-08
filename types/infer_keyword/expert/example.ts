// ─────────────────────────────────────────────────────────────────────────────
// Expert: Infer Keyword — Multiple Positions, Constraints, Recursive Accumulation
// ─────────────────────────────────────────────────────────────────────────────
// `infer` is TypeScript's pattern-matching keyword. It captures type information
// *inside* a conditional's `extends` clause. This file covers advanced patterns:
// multiple `infer` in one conditional, `infer` constraints (TS 4.7+), recursive
// accumulation, and building type-level data structures from captures.
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// 1. Don't: Sequential conditionals for extracting multiple parts
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ❌ Extracting function params AND return type in two separate passes.
 *
 * WHY: TypeScript evaluates each conditional independently. Two passes means
 * two full type-checker traversals of `T`. For complex types this is wasteful
 * and produces two disconnected results that must be reassembled manually.
 */
type FnParams<T> = T extends (...args: infer P) => any ? P : never;
type FnReturn<T> = T extends (...args: any[]) => infer R ? R : never;

// To get both you need two separate type lookups:
type DirtyFnInfo<T> = {
  params: FnParams<T>;
  return: FnReturn<T>;
};
// DirtyFnInfo<(x: string, y: number) => boolean>
//   → { params: [string, number]; return: boolean }
// But the conditional was evaluated *twice* for the same type.

// ─────────────────────────────────────────────────────────────────────────────
// 2. Do: Multiple `infer` in one conditional
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ✅ `FnInfo<T>` — captures params AND return type in a single conditional.
 *
 * WHY: TypeScript resolves all `infer` positions simultaneously in one pass.
 * This is more efficient and keeps the captures structurally coupled — the
 * params and return come from the *same* function signature match.
 */
export type FnInfo<T> = T extends (...args: infer P) => infer R ? { params: P; return: R } : never;

// FnInfo<(x: string, y: number) => boolean>
//   → { params: [string, number]; return: boolean }
// FnInfo<() => void>
//   → { params: []; return: void }
// FnInfo<string>
//   → never

// ─────────────────────────────────────────────────────────────────────────────
// 3. Don't: Using `infer X` without constraints when you need narrowing
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ❌ Unconstrained `infer` captures too wide a type.
 *
 * WHY: `infer U` inside `Array<infer U>` will match *anything* — including
 * `any`. When someone passes `any[]`, `U` resolves to `any`, which silently
 * poisons downstream types. Without constraints, the compiler accepts matches
 * that violate your intent.
 */
type UnconstrainedArrayElement<T> = T extends Array<infer U> ? U : never;
// UnconstrainedArrayElement<any[]> → any  (too wide!)
// UnconstrainedArrayElement<(string | number)[]> → string | number (fine, but
//   you can't restrict to only string arrays, for example)

// ─────────────────────────────────────────────────────────────────────────────
// 4. Do: `infer` constraints (TS 4.7+)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ✅ `ConstrainedFnParams<T>` — `infer P extends unknown[]` narrows matching.
 *
 * WHY: The syntax `infer NAME extends CONSTRAINT` tells the compiler to only
 * accept matches where the captured type satisfies the constraint. If `P`
 * doesn't extend `unknown[]`, the `false` branch is taken instead of silently
 * matching `any`. This is the type-level equivalent of a guard clause.
 */
export type ConstrainedFnParams<T> = T extends (...args: infer P extends unknown[]) => any
  ? P
  : never;

// Also useful for narrowing element types:
export type StringArrayElements<T> = T extends Array<infer U extends string> ? U : never;
// StringArrayElements<["a", "b"]> → "a" | "b"
// StringArrayElements<[1, 2]> → never  (numbers don't extend string)
// StringArrayElements<any[]> → never   (any doesn't satisfy string constraint)

// ─────────────────────────────────────────────────────────────────────────────
// 5. Don't: Writing manual accumulator types for nested structures
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ❌ Manually listing out infer positions for a deeply nested structure.
 *
 * WHY: Each level requires its own conditional. Three levels deep means three
 * separate types, and adding a fourth level means writing another. This doesn't
 * scale and is error-prone — miss a level and you get `never` silently.
 */
type ManualPromiseUnwrap1<T> = T extends Promise<infer V> ? V : T;
type ManualPromiseUnwrap2<T> = ManualPromiseUnwrap1<ManualPromiseUnwrap1<ManualPromiseUnwrap1<T>>>;
// Still only handles exactly 3 levels of nesting. Inadequate for arbitrary depth.

// ─────────────────────────────────────────────────────────────────────────────
// 6. Do: Recursive infer accumulation
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ✅ `ExtractAllPromises<T>` — recursively unwraps nested Promises, collecting
 * all resolved value types into a union.
 *
 * WHY: Recursive `infer` handles arbitrary nesting depth. Each level peels off
 * one `Promise` wrapper via `infer V`, and recurses into `V` to handle more.
 * The union operator `|` accumulates all inner types. For non-Promise objects,
 * it recurses into properties to find Promises anywhere in the structure.
 */
export type ExtractAllPromises<T> =
  T extends Promise<infer V>
    ? ExtractAllPromises<V>
    : T extends object
      ? { [K in keyof T]: ExtractAllPromises<T[K]> }[keyof T & (string | number)]
      : T;

// ExtractAllPromises<Promise<Promise<number>>>
//   → number | ExtractAllPromises<number>
//   → number | never
//   → number
//
// ExtractAllPromises<Promise<string> | Promise<number>>
//   → string | number
//
// ExtractAllPromises<{ a: Promise<string>; b: Promise<number> }>
//   → string | number

// ─────────────────────────────────────────────────────────────────────────────
// 7. Don't: Treating infer captures as opaque
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ❌ Capturing with `infer` but discarding the structured information.
 *
 * WHY: If you go through the trouble of pattern-matching a function signature
 * but only return a flat type, you throw away the structural relationship
 * between parts. Callers can't reconstruct which param maps to which position.
 */
type OpaqueParams<T> = T extends (first: infer F, second: infer S, ...rest: infer R) => any
  ? F | S | R
  : never;
// OpaqueParams<(x: string, y: number, ...z: boolean[]) => void>
//   → string | number | boolean[]  — loses which is first, second, rest

// ─────────────────────────────────────────────────────────────────────────────
// 8. Do: Building type-level data structures from infer captures
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ✅ `ParseFunction<T>` — builds a structured object from multiple `infer`
 * positions. Each capture becomes a named field in the result.
 *
 * WHY: Instead of flattening captures into a union, preserve their structural
 * meaning. Callers get a typed object they can index into — `result.first`,
 * `result.rest`, `result.return` — with full type safety on each field.
 */
export type ParseFunction<T> = T extends (
  first: infer F,
  ...rest: infer R extends unknown[]
) => infer Ret
  ? { first: F; rest: R; return: Ret }
  : never;

// ParseFunction<(x: string, y: number, z: boolean) => object>
//   → { first: string; rest: [number, boolean]; return: object }
// ParseFunction<() => void>
//   → { first: undefined; rest: []; return: void }
//   (TS callback compatibility matches zero-arg functions to single-arg patterns)
// ParseFunction<(only: number) => string>
//   → { first: number; rest: []; return: string }

/**
 * ✅ `DeepUnwrapPromise<T>` — recursively strips all Promise layers,
 * returning the innermost non-Promise type.
 */
export type DeepUnwrapPromise<T> = T extends Promise<infer V> ? DeepUnwrapPromise<V> : T;

// DeepUnwrapPromise<Promise<Promise<Promise<number>>>>
//   → number
// DeepUnwrapPromise<string>
//   → string

/**
 * ✅ `TupleToUnion<T>` — extracts all element types from a tuple into a union.
 */
export type TupleToUnion<T extends unknown[]> = T extends [infer First, ...infer Rest]
  ? First | TupleToUnion<Rest>
  : never;

// TupleToUnion<[1, "two", true]> → 1 | "two" | true
// TupleToUnion<[]> → never

/**
 * ✅ `CollectReturnTypes<T>` — given a tuple of functions, collect all return
 * types into a union. Demonstrates recursive infer across a tuple.
 */
export type CollectReturnTypes<T extends unknown[]> = T extends [infer Head, ...infer Tail]
  ? Head extends (...args: any[]) => infer R
    ? R | CollectReturnTypes<Tail>
    : CollectReturnTypes<Tail>
  : never;

// CollectReturnTypes<[() => string, () => number, () => boolean]>
//   → string | number | boolean
