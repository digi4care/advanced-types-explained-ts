/**
 * Conditional Types — using `extends` checks, `infer`, and `never` for type-level logic.
 * Based on Matt Pocock's YouTube videos on conditional types, union removal, and type-level errors.
 */

// ─── IsString ──────────────────────────────

/**
 * Simple conditional type that checks whether T is exactly `string`.
 * Returns `true` when T is string, `false` otherwise.
 */
export type IsString<T> = T extends string ? true : false;

// ─── ExtractReturnType ──────────────────────────────

/**
 * Conditional type that extracts the return type of a function using `infer`.
 * If T is not a function type, resolves to `never`.
 */
export type ExtractReturnType<T> = T extends (...args: any[]) => infer R ? R : never;
// ─── PropsFrom ──────────────────────────────

// ─── Don't: Using `any` to extract props ──────
//
// BAD: Typing props as `any` defeats the entire purpose of generics.
// You lose all autocomplete, refactoring support, and catch-time safety.
// Changing the component signature silently breaks nothing at the call site.
//
//   type DirtyProps = any; // no relationship to the component at all
//   function extractProps(thing: any): any { return thing; }
//   const p = extractProps(Card); // p is `any` — no checks, no safety

/**
 * Extracts the props type from a React-style function component.
 * A function component is typed as `(props: P) => JSX.Element | null`.
 * Uses conditional + infer to pull out P.
 */
export type PropsFrom<T> = T extends (props: infer P) => unknown ? P : never;

// ─── RemoveFromUnion ──────────────────────────────

// ─── Don't: Using `as` casts to remove from a union ──────
//
// BAD: Casting entire unions to `any` or manually re-listing members
// is fragile and silently accepts invalid values.
//   type Status = "loading" | "success" | "error";
//   type WithoutError = Status as any;           // anything goes
//   const s: WithoutError = 123;                 // no error — totally unsafe
//
// Or manual filtering that drifts when the union changes:
//   type WithoutError2 = "loading" | "success";  // forgot to add new members

/**
 * Distributive conditional type that removes U from the union T.
 * Works because conditional types distribute over bare type parameters:
 *   RemoveFromUnion<"a" | "b" | "c", "c">
 *   → ("a" extends "c" ? never : "a") | ("b" extends "c" ? never : "b") | ("c" extends "c" ? never : "c")
 *   → "a" | "b"
 */
export type RemoveFromUnion<T, U> = T extends U ? never : T;

// ─── CheckForBadArgs ──────────────────────────────

// ─── Don't: Using `any` return type instead of typed extraction ──────
//
// BAD: A function that returns `any` hides type errors instead of catching them.
//   function extract(thing: any): any { return thing; }
//   const result = extract(42);   // result is `any` — no compile-time guarantee
//   result.toUpperCase();          // no error, but crashes at runtime
//
// Conditional types + branded `ErrorMessage` force errors at the TYPE level,
// showing up directly in the IDE before any code runs.

/**
 * Type-level error message using a conditional that resolves to
 * a `never`-based branded type when bad arguments are detected.
 * Useful for producing readable `.buildMessage` style errors in the IDE.
 */
export type ErrorMessage<T extends string> = { __error: T };
export type CheckForBadArgs<T> = T extends string
  ? T
  : ErrorMessage<"Expected a string argument but received something else">;

// ─── Demo ──────────────────────────────

function main(): void {
  // IsString
  const a: IsString<"hello"> = true;
  const b: IsString<42> = false;
  console.log("IsString<string> =", a);
  console.log("IsString<number> =", b);

  // ExtractReturnType
  type NumReturn = ExtractReturnType<() => number>;
  const numVal: NumReturn = 42;
  console.log("ExtractReturnType<() => number> =", numVal);

  type NeverReturn = ExtractReturnType<string>;
  const neverVal: NeverReturn = "not-a-function" as NeverReturn;
  console.log("ExtractReturnType<string> =", neverVal);

  // PropsFrom — clean conditional infer vs dirty `any`
  type CardProps = { title: string; content: string };
  function Card(props: CardProps): null {
    console.log(`Card: ${props.title} — ${props.content}`);
    return null;
  }
  type ExtractedProps = PropsFrom<typeof Card>;
  const cardProps: ExtractedProps = { title: "Hello", content: "World" };
  console.log("PropsFrom<typeof Card> =", JSON.stringify(cardProps));

  // RemoveFromUnion — clean distributive conditional vs fragile `as` cast
  type Status = "loading" | "success" | "error";
  type WithoutError = RemoveFromUnion<Status, "error">;
  const status: WithoutError = "loading";
  console.log("RemoveFromUnion<Status, 'error'> =", status);

  // Distributive proof: remove entire sub-type
  type Mixed = string | number | boolean;
  type OnlyString = RemoveFromUnion<Mixed, string>;
  const onlyString: OnlyString = true;
  console.log("RemoveFromUnion<Mixed, string> =", onlyString);

  // CheckForBadArgs — type-level error message vs `any` return
  type Good = CheckForBadArgs<"valid">;
  const good: Good = "valid";
  console.log("CheckForBadArgs<'valid'> =", good);

  type Bad = CheckForBadArgs<number>;
  const bad: Bad = { __error: "Expected a string argument but received something else" };
  console.log("CheckForBadArgs<number> =", JSON.stringify(bad));
}

main();
