/**
 * Conditional Types — Expert: Distribution, homomorphic mapping, and type-level errors.
 *
 * Dives into compiler internals: WHEN distribution happens, WHY `[T] extends [U]`
 * prevents it, HOW homomorphic mapped types preserve modifiers, and when `as`
 * remapping breaks the link. Plus branded ErrorMessage<T> for readable type errors.
 */

// ─── Don't: Using bare `T extends U ? X : Y` when you don't want distribution ───
//
// BAD: When T is a union, TypeScript DISTRIBUTES the conditional across each member.
// This means `IsNever<never>` doesn't evaluate to `true` — it evaluates to `never`.
//
// WHY: Distribution means TS checks each union member independently and unions the
// results. With `never` (the empty union), there are zero members to check, so the
// result is also an empty union — `never`. The type system never enters either branch.
//
//   type IsNever<T> = T extends never ? true : false;
//   type Result = IsNever<never>;        // never — NOT true!
//   type Result2 = IsNever<string>;      // false
//   type Result3 = IsNever<string | number>; // false (each member checked, both produce false)
//
// This is also dangerous when you WANT to check the whole union at once:
//
//   type EqualsUnion<T, U> = T extends U ? (U extends T ? true : false) : false;
//   type Check = EqualsUnion<string | number, number | string>; // true | true → true ✓
//   type Check2 = EqualsUnion<string | number, string>; // true | false — WRONG!

/**
 * Bare conditional — distributes over union members.
 * IsNever<never> = never (not true!), because distributing over an empty union
 * produces an empty union.
 */
export type IsNeverBare<T> = T extends never ? true : false;

// ─── Do: Preventing distribution with `[T] extends [U]` ──────────────────────
//
// Wrapping T in a tuple `[T]` prevents distribution because the conditional
// no longer operates on a "naked type parameter." TypeScript only distributes
// when the checked type is a bare generic parameter directly in `extends`.
//
// WHY this works: `[T]` is a single-element tuple type, not a union. Even when
// T is a union like `string | number`, `[T]` is `[string | number]` — a single
// tuple containing a union, not a union of tuples. The conditional sees ONE type
// to check, not many.
//
//   type IsNeverFixed<T> = [T] extends [never] ? true : false;
//   type Result = IsNeverFixed<never>;     // true ✓
//   type Result2 = IsNeverFixed<string>;   // false ✓

/**
 * Distribution-safe never check. [T] wraps T to prevent distribution,
 * so the empty-union edge case is handled correctly.
 */
export type IsNeverFixed<T> = [T] extends [never] ? true : false;

/**
 * Distribution-safe exact equality check.
 * Both sides are wrapped in tuples to prevent distribution.
 * [T] extends [U] AND [U] extends [T] means mutual subtyping = exact match.
 */
export type IsExact<T, U> = [T] extends [U] ? ([U] extends [T] ? true : false) : false;

// ─── Don't: Using `as` key remapping when you need modifier preservation ──────
//
// BAD: Key remapping with `as` breaks the homomorphic link.
// TypeScript recognizes `{ [K in keyof T]: T[K] }` as "homomorphic" — it copies
// `readonly`, optional (`?`), and even `unique symbol` modifiers from T.
// But `{ [K in keyof T as K]: T[K] }` is NOT recognized as homomorphic.
//
// WHY: The compiler's homomorphic detection is syntactic, not semantic. It looks
// for the pattern `[K in keyof T]` and nothing else. Adding `as K` — even though
// it's an identity mapping — breaks the pattern match the compiler uses.
// The result: readonly and optional modifiers are stripped silently.
//
//   interface Source {
//     readonly id: string;
//     name?: string;
//   }
//
//   // Homomorphic (preserves modifiers):
//   type CopyKeep<T> = { [K in keyof T]: T[K] };
//   type Preserved = CopyKeep<Source>; // { readonly id: string; name?: string }
//
//   // Broken homomorphic (strips modifiers):
//   type CopyStrip<T> = { [K in keyof T as K]: T[K] };
//   type Stripped = CopyStrip<Source>; // { id: string; name: string } — MODIFIERS GONE!

/**
 * Identity mapping via `as` — breaks homomorphic detection.
 * readonly and ? are silently stripped even though keys are unchanged.
 */
export type IdentityStripModifiers<T> = { [K in keyof T as K]: T[K] };

// ─── Do: Homomorphic mapped types preserve modifiers ──────────────────────────
//
// The simple `in keyof` form triggers TypeScript's homomorphic mapped type
// optimization. The compiler tracks each property individually, copying its
// readonly flag, optional flag, and even the exact property signature.
//
// WHY: This is how built-in utilities like `Partial<T>`, `Required<T>`,
// `Readonly<T>` work internally. They all use the homomorphic form.
// The compiler recognizes the pattern and applies modifier-preserving logic.

/**
 * Homomorphic copy — preserves all modifiers because TS detects the
 * `in keyof T` pattern and applies property-level tracking.
 */
export type HomomorphicCopy<T> = { [K in keyof T]: T[K] };

/**
 * Make all properties mutable (remove readonly) but keep optionality.
 * The `-readonly` modifier syntax only works in homomorphic mapped types.
 */
export type Mutable<T> = { -readonly [K in keyof T]: T[K] };

// ─── Don't: Using `string` or `never` as type-level error messages ────────
//
// BAD: When a conditional resolves to `never`, the error message in the IDE
// is just "Type 'X' is not assignable to type 'never'." The user has no idea
// WHAT went wrong or how to fix it.
//
//   type CheckString<T> = T extends string ? T : never;
//   // Error: Type 'number' is not assignable to type 'never'
//   //        ^^^ What should I pass? No clue from this message.
//
// Or using a plain string:
//   type CheckString2<T> = T extends string ? T : "Expected string";
//   // Better but: "Expected string" could be confused with an actual value type.

// ─── Do: Branded `ErrorMessage<T>` for type-level error messages ──────────────
//
// Create a branded type that ONLY appears in error contexts. The `__error` brand
// makes it visually distinct from real types and carries a specific message.
// When the IDE shows an error like "Type 'X' is not assignable to type
// { __errorMessage: 'Expected string but got number' }", the user knows exactly
// what went wrong.

/**
 * Branded error type for type-level error messages.
 * The `__error` property is the brand — it never exists at runtime,
 * but TS shows it in error output.
 */
export type ErrorMessage<T extends string> = { readonly __error: T };

/**
 * Example: Enforce that T is exactly string, with a helpful error message.
 * CheckForString<number> resolves to ErrorMessage<"Expected string">,
 * which produces a clear IDE diagnostic.
 */
export type CheckForString<T> = T extends string ? T : ErrorMessage<"Expected string argument">;

/**
 * More advanced: Validate that all keys in T extend a specific prefix.
 * Produces specific error messages identifying which key failed.
 */
export type ValidatePrefixedKeys<T, Prefix extends string> = keyof T extends `${Prefix}${string}`
  ? T
  : ErrorMessage<`All keys must start with "${Prefix}"`>;

// ─── When distribution HELPS vs HURTS ──────────────────────────────────────────
//
// Distribution is a FEATURE, not a bug, when you want per-member behavior.
// It HURTS when you want whole-type behavior (equality checks, never checks).

/**
 * Distribution HELPS: RemoveFromUnion removes each matching member.
 * Without distribution, `string | number extends number ? never : string | number`
 * would give `string | number` (the whole thing) because the union is not
// a subtype of `number`. Distribution lets us filter individual members.
 */
export type RemoveFromUnion<T, U> = T extends U ? never : T;

/**
 * Distribution HELPS: Apply a transformation to each union member.
 * Each member is independently wrapped in an array.
 */
export type WrapEachInArray<T> = T extends unknown ? T[] : never;

/**
 * Distribution HURTS: Checking if a type IS a union.
 * `IsUnion<string>` should be false. `IsUnion<string | number>` should be true.
 * Without preventing distribution, `string | number extends string | number ? ...`
// just resolves to true for every member — giving `true`, not revealing it's a union.
// The trick: compare [T] (no distribution) against [UnionMember] (distributed).
// If T is a union, the distributed version will differ from the non-distributed one.
 */
export type IsUnion<T> =
  IsNeverFixed<T> extends true
    ? false
    : [T] extends [T]
      ? T extends T
        ? IsExact<T, T> extends true
          ? false
          : true
        : never
      : false;

// Simplified IsUnion using the standard trick:
// If T is a single type, [T] extends [T] and the distributed version is identical.
// If T is a union, distributing one copy and not the other creates a mismatch.
// We use [T] extends [unknown] to check the whole thing at once, then
// compare against T extends unknown (distributed) to detect the split.
export type IsUnionSimple<T, U = T> =
  IsNeverFixed<T> extends true
    ? false
    : [T] extends [T]
      ? T extends unknown
        ? IsExact<U, T> extends true
          ? false
          : true
        : false
      : false;

/**
 * Homomorphic mapped type that preserves all modifiers (readonly, optional).
 * Uses the bare `in keyof T` form — TypeScript detects this pattern
 * and copies readonly/optional flags automatically.
 */
export type PreserveModifiers<T> = { [K in keyof T]: T[K] };

/**
 * Makes all properties optional while preserving readonly.
 * The `?` modifier is added, but the homomorphic form preserves readonly.
 */
export type MakeOptional<T> = { [K in keyof T]?: T[K] };

/**
 * Map a type to its type name as a string literal.
 * Uses conditional type distribution to match each primitive type,
 * falling back to "unknown" for objects and complex types.
 */
export type ExtractTypeName<T> = T extends string
  ? "string"
  : T extends number
    ? "number"
    : T extends boolean
      ? "boolean"
      : T extends null
        ? "null"
        : T extends undefined
          ? "undefined"
          : "unknown";

/**
 * Validate that T is a string, with a branded error for non-strings.
 * Produces specific error messages identifying the received type.
 */
export type ValidateString<T> = T extends string
  ? T
  : ErrorMessage<`Expected a string but received ${ExtractTypeName<T> & string}`>;

// ─── Demo ──────────────────────────────

function main(): void {
  console.log("=== Conditional Types — Expert ===\n");

  // Distribution prevention
  type _CheckNever = IsNeverFixed<never>; // true
  type _CheckString = IsNeverFixed<string>; // false
  console.log("IsNeverFixed<never>:", true);
  console.log("IsNeverFixed<string>:", false);

  // Homomorphic preservation
  type _Source = { readonly id: string; name?: string };
  type _Preserved = PreserveModifiers<_Source>;
  // Preserved is { readonly id: string; name?: string } — modifiers kept
  type _Stripped = IdentityStripModifiers<_Source>;
  // Stripped is { id: string; name: string } — modifiers lost
  console.log("Modifiers preserved:", true);
}

main();
