/**
 * Conditional Types — Beginner
 * The type-level equivalent of `if/else`.
 * Syntax: `T extends U ? X : Y`
 *
 * Based on Matt Pocock's teaching that conditional types let the TYPE
 * reflect runtime checks, so your types and your logic stay in sync.
 */

// ─── IsString ──────────────────────────────

/**
 * Checks whether T is `string`. Returns the literal `true` or `false`.
 * The type system now KNOWS the answer — it's not a vague boolean.
 */
export type IsString<T> = T extends string ? true : false;

// ─── IsNumber ──────────────────────────────

/**
 * Checks whether T is `number`. Returns the literal `true` or `false`.
 */
export type IsNumber<T> = T extends number ? true : false;

// ─── Don't: Runtime type check with vague return type ──────
//
// BAD: The function checks the type at runtime, but the RETURN type is
// always `string`. The type system cannot track which branch was taken.
// Callers get no help — they don't know what shape the result has.
//
//   function getMessage(value: unknown): string {
//     if (typeof value === "string") {
//       return `String: ${value}`;
//     }
//     return `Number: ${value}`;
//   }
//
//   const result = getMessage("hello"); // type is `string`
//   const result2 = getMessage(42);     // type is ALSO `string`
//
// What goes wrong: Both branches return `string`, so the caller can't
// tell them apart. If you later change one branch to return an object,
// the call sites won't flag any error — they already expect `string`.
//
// What the type system sees: "this always returns string."
// What you intended: "this returns different things depending on input."

// ─── Do: Function overloaded with conditional-style return ──────
//
// GOOD: Each overload explicitly maps the input type to the correct
// output type. The type system KNOWS which result you get for each input.
// Refactoring the return type of one branch will flag every call site.

export function getMessage(value: string): `String: ${string}`;
export function getMessage(value: number): `Number: ${number}`;
export function getMessage(value: string | number): string {
  if (typeof value === "string") {
    return `String: ${value}`;
  }
  return `Number: ${value}`;
}
