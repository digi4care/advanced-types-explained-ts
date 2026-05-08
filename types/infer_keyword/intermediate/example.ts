/**
 * Infer Keyword — extracting types from generic containers (tuples, Promises, arrays).
 *
 * The `infer` keyword lets you declare a type variable inside a conditional type's
 * `extends` clause. TypeScript pattern-matches the input type against the structure
 * and binds the captured portion to the `infer` variable.
 */

// ─── Don't: T[0] indexed access — no infer, no distribution control ────────

// Indexed access doesn't use `infer`, so you lose explicit intent.
// On a tuple like [number, string], T[0] works — but it's a positional hack.
// On a generic array `T extends unknown[]`, T[0] gives the element type,
// NOT "the first element" — there's no structural guarantee of position.
// If T is a union of tuples, indexed access distributes unpredictably.
// `infer First` in a tuple pattern is explicit, readable, and type-safe.

type DirtyFirst<T> = T extends unknown[] ? T[0] : never;
// For `string[]`, this gives `string` — same as any element, not "first".
// For `[number, string, boolean]`, it gives `number` — correct by coincidence.
// For a union like `string[] | [number, boolean]`, T[0] produces
// `string | number | boolean` — all possible element types mixed together.

// ─── Don't: `as ExpectedType` to unwrap promises — lies to the compiler ──
//
// If the Promise's resolved type changes, the cast still compiles silently.
// You've decoupled the runtime type from the compile-time type.

type DirtyPromiseUnwrap<T> = T extends Promise<unknown> ? Awaited<T> : T;
// This works but Awaited is a built-in — the real anti-pattern is:
async function dirtyFetch(): Promise<{ id: number; name: string }> {
  return { id: 1, name: "test" };
}

// Someone changes the API to return { id: string; name: string }
// but the cast below still compiles — type unsound:
const _dirtyResult = (await dirtyFetch()) as { id: number; name: string };
void _dirtyResult;

// ─── Do: FirstElement<T> — extract first element from a tuple ────────
//
// `infer First` captures the first element's type from the tuple pattern.
// The rest element `...any[]` absorbs the remaining items.
// Returns `never` for non-tuples — a clear signal the input was wrong.

type FirstElement<T> = T extends [infer First, ...any[]] ? First : never;

// FirstElement<[number, string, boolean]> → number
// FirstElement<[string]> → string
// FirstElement<string[]> → never (not a tuple)
// FirstElement<[]> → never (empty tuple has no first element)

// ─── Do: LastElement<T> — extract last element from a tuple ──────────
//
// `...any[]` before `infer Last` absorbs all but the last element.
// The `infer` captures from the right end of the tuple pattern.

type LastElement<T> = T extends [...any[], infer Last] ? Last : never;

// LastElement<[number, string, boolean]> → boolean
// LastElement<[string]> → string
// LastElement<string[]> → never

// ─── Do: ExtractPromiseValue<T> — unwrap Promise inner type ─────────
//
// `infer V` captures the type parameter of Promise<T>.
// Non-Promise types pass through unchanged — this is a passthrough identity.

type ExtractPromiseValue<T> = T extends Promise<infer V> ? V : T;

// ExtractPromiseValue<Promise<number>> → number
// ExtractPromiseValue<Promise<{ id: string }>> → { id: string }
// ExtractPromiseValue<string> → string (passthrough)

// ─── Do: ExtractArrayElement<T> — unwrap array element type ──────────
//
// Captures the element type U from Array<U>. Uses the same pattern as
// ExtractPromiseValue but for arrays. Returns `never` for non-arrays.

type ExtractArrayElement<T> = T extends readonly (infer U)[] ? U : never;

// ExtractArrayElement<string[]> → string
// ExtractArrayElement<Array<{ id: number }>> → { id: number }
// ExtractArrayElement<string> → never

// ─── Do: Chained infer — extract nested types ────────────────────────
//
// Combine multiple infer patterns for deep extraction.
// This unwraps a Promise and then extracts the array element type inside.

type PromiseArrayElement<T> =
  T extends Promise<infer V> ? (V extends Array<infer U> ? U : never) : never;

// PromiseArrayElement<Promise<number[]>> → number
// PromiseArrayElement<Promise<string>> → never (inner isn't an array)

// ─── Do: TupleHeadTail — extract both head and tail ──────────────────
//
// A single conditional can capture multiple `infer` positions at once.

type TupleHeadTail<T> = T extends [infer Head, ...infer Tail] ? { head: Head; tail: Tail } : never;

// TupleHeadTail<[1, 2, 3]> → { head: 1; tail: [2, 3] }

// ─── Demo ──────────────────────────────────────────────────────────

function main(): void {
  // FirstElement demos
  type T1 = FirstElement<[number, string, boolean]>;
  const first: T1 = 42;
  console.log("FirstElement<[number, string, boolean]>:", typeof first, first);

  type T2 = FirstElement<[string]>;
  const onlyElement: T2 = "hello";
  console.log("FirstElement<[string]>:", typeof onlyElement, onlyElement);

  // LastElement demo
  type T3 = LastElement<[number, string, boolean]>;
  const last: T3 = true;
  console.log("LastElement<[number, string, boolean]>:", typeof last, last);

  // ExtractPromiseValue demo
  type T4 = ExtractPromiseValue<Promise<{ id: number }>>;
  const resolved: T4 = { id: 1 };
  console.log("ExtractPromiseValue<Promise<{ id: number }>>:", resolved);

  type T5 = ExtractPromiseValue<string>;
  const passthrough: T5 = "not a promise";
  console.log("ExtractPromiseValue<string>:", passthrough);

  // ExtractArrayElement demo
  type T6 = ExtractArrayElement<number[]>;
  const elem: T6 = 99;
  console.log("ExtractArrayElement<number[]>:", elem);

  // PromiseArrayElement demo
  type T7 = PromiseArrayElement<Promise<string[]>>;
  const nestedElem: T7 = "unwrapped";
  console.log("PromiseArrayElement<Promise<string[]>>:", nestedElem);

  // TupleHeadTail demo
  type T8 = TupleHeadTail<[1, 2, 3]>;
  const ht: T8 = { head: 1, tail: [2, 3] as const };
  console.log("TupleHeadTail<[1, 2, 3]>:", ht);

  // Suppress unused warnings
  void dirtyFetch;
  void _dirtyResult;
}

main();

export type {
  DirtyFirst,
  DirtyPromiseUnwrap,
  ExtractArrayElement,
  ExtractPromiseValue,
  FirstElement,
  LastElement,
  PromiseArrayElement,
  TupleHeadTail,
};
