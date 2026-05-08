/**
 * Generics Basics — generic functions, inference, constraints, multiple type parameters.
 * Based on Matt Pocock's YouTube videos.
 */

// ─── Don't: `any` erases all type information ──────────────────────
//
// function first(arr: any[]): any { return arr[0]; }
//
// Why it's bad:
// - Returns `any`, so callers get zero autocomplete and zero type checking.
// - `first(["hello"]).toUpperCase()` compiles — but if the array was empty,
//   you get a runtime TypeError on `undefined.toUpperCase()`.
// - The relationship between input and output is destroyed. The type system
//   can't verify that the return type matches the element type.
// - Every property access on the result is `any`, so typos like `.lengh`
//   compile silently.

function dirtyFirst(arr: any[]): any {
  return arr[0];
}
void dirtyFirst;

// ─── Do: Generic function preserves the element type ───────────────
//
// `<T>` is a type parameter. TypeScript infers T from the argument:
//   first([1, 2, 3])  → T = number → returns number | undefined
//   first(["a", "b"])  → T = string → returns string | undefined
//
// The return type is tied to the input. If you pass string[], you get
// string | undefined back — never `any`.
//
// We return `T | undefined` because accessing an empty array's first
// element is undefined at runtime. Lying about that would be worse than any.

function first<T>(arr: T[]): T | undefined {
  return arr[0];
}

// ─── Don't: Duplicating function signatures for each type ──────────
//
// function firstNumber(arr: number[]): number | undefined { ... }
// function firstString(arr: string[]): string | undefined { ... }
// function firstBoolean(arr: boolean[]): boolean | undefined { ... }
//
// Why it's bad:
// - Same logic, repeated N times. When you fix a bug in one, you must
//   remember to fix all N copies.
// - Adding a new type means writing yet another function.
// - Each copy drifts over time — one gets a null check, another doesn't.

// ─── Do: One generic function handles all element types ────────────

// first (above) already does this. One function, infinite types.

// ─── Don't: No constraint lets invalid types through ───────────────
//
// function merge(a: any, b: any): any { return { ...a, ...b }; }
//
// Why it's bad: same `any` problem. You could merge two numbers and get
// a nonsensical return type that TypeScript thinks is fine.

// ─── Do: Constrain T so only valid types compile ───────────────────
//
// `T extends string` means T must be a string or a string literal.
// This lets you accept "hello" | "world" but reject 42.

function longestString<T extends string>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

// ─── Don't: Single generic when two independent types are needed ───
//
// function pair(a: any, b: any): [any, any] { ... }
//
// Why it's bad: both slots are `any`. No relationship preserved.
// The type system can't tell that pair("hello", 42) is [string, number].

// ─── Do: Multiple type parameters for independent types ───────────

function pair<T, U>(first: T, second: U): [T, U] {
  return [first, second];
}

// ─── Don't: Generic without inference — specifying T manually ──────
//
// const result = first<number>([1, 2, 3]);
//
// Why it's bad: TypeScript already infers T = number from [1, 2, 3].
// Explicitly writing <number> is noise. It also locks the type, so
// if you change the array to ["hello"], you must update the generic too.

// ─── Do: Let TypeScript infer the type parameter ───────────────────

// Just call the function. TypeScript infers T from the argument.
// Only specify <T> explicitly when inference picks the wrong type.

// ─── Don't: Generic constraint that's too loose ────────────────────
//
// function logLength<T>(value: T): number {
//   return value.length; // Error: T doesn't have .length
// }
//
// Why it's bad: T could be anything — number, boolean, null.
// Those don't have .length. The constraint is missing entirely.

// ─── Do: Constraint ensures the type has the property you use ──────

type HasLength = { length: number };

function logLength<T extends HasLength>(value: T): number {
  return value.length;
}

// Works with string, array, any object with .length
// logLength(42) → Error: number doesn't have .length

// ─── Demo ──────────────────────────────────────────────────────────

function main(): void {
  // Inference in action
  const numResult = first([1, 2, 3]); // number | undefined
  const strResult = first(["a", "b"]); // string | undefined
  const emptyResult = first([] as number[]); // number | undefined (undefined at runtime)

  void numResult;
  void strResult;
  void emptyResult;

  // Constraints
  const longer = longestString("hello", "hi"); // "hello" (literal preserved)
  void longer;

  // Multiple generics
  const p = pair("name", 42); // [string, number]
  void p;

  // Constrained generic
  const strLen = logLength("hello"); // 5
  const arrLen = logLength([1, 2, 3]); // 3
  void strLen;
  void arrLen;
}

main();

export { first, logLength, longestString, pair };
