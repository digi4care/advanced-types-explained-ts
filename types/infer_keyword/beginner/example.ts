/**
 * Infer Keyword — capture a type from a pattern.
 * Based on Matt Pocock's YouTube videos.
 */

// ─── Don't: Using `any` to capture return types ────────────────────
//
// function getResult(fn: (...args: any[]) => any): any {
//   return fn();
// }
//
// Why it's bad:
// - The return type is `any`. Callers get zero autocomplete, zero safety.
// - You could call getResult(() => 42) and TypeScript thinks the result is
//   `any`, so `result.toUpperCase()` compiles — but crashes at runtime.
// - The type system sees "any function → any" instead of tracking the actual
//   return type. The relationship between input function and output value is
//   destroyed.

// ─── Do: `infer R` captures the return type from the function signature ──
//
// `T extends (...args: any[]) => infer R` means:
//   "If T is a function, capture its return type as R"
//   R is available only inside the `true` branch of the conditional.
//   Outside that branch, R doesn't exist — it's scoped.
//
// This works like destructuring at the type level:
//   Values:  const { x } = obj       ← extract x from obj
//   Types:   T extends ... infer R    ← extract R from T's structure

type MyReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

// ─── Don't: Manually typing element types from arrays ──────────────
//
// type StringArrayElement = string;  // for string[]
// type NumberArrayElement = number;  // for number[]
//
// Why it's bad:
// - You're duplicating information. If the array type changes, you must
//   remember to update the element type too.
// - Doesn't generalize. Every new array type needs a new manual alias.
// - The type system already knows the element type — you just aren't
//   extracting it.

// ─── Do: `infer E` extracts the element type from an array type ─────
//
// `T extends (infer E)[]` means:
//   "If T is an array, capture its element type as E"
//   One infer, one conditional — same pattern as MyReturnType.

type MyArrayElement<T> = T extends (infer E)[] ? E : never;

// ─── Demo ──────────────────────────────────────────────────────────

function getString(): string {
  return "hello";
}
function getNumber(): number {
  return 42;
}
function getBool(): boolean {
  return true;
}

type StringReturn = MyReturnType<typeof getString>; // string
type NumberReturn = MyReturnType<typeof getNumber>; // number
type BoolReturn = MyReturnType<typeof getBool>; // boolean

// Non-function type → never
type _NotFnReturn = MyReturnType<string>; // never

type StringArrElem = MyArrayElement<string[]>; // string

type NumberArrElem = MyArrayElement<number[]>; // number
type _BoolArrElem = MyArrayElement<boolean[]>; // boolean

// Non-array type → never
type _NotArrElem = MyArrayElement<string>; // never

// Verify at runtime that the types compile correctly
const stringReturn: StringReturn = "test";
const numberReturn: NumberReturn = 99;
const boolReturn: BoolReturn = false;
const strElem: StringArrElem = "element";
const numElem: NumberArrElem = 10;

void stringReturn;
void numberReturn;
void boolReturn;
void strElem;
void numElem;

export type { MyArrayElement, MyReturnType };
