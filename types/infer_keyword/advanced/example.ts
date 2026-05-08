/**
 * Infer Keyword — extract and transform types using `infer` in conditional types.
 * Based on Matt Pocock's YouTube video "Infer is easier than you think"
 * and "Our first look at INFER - Type Challenges #4".
 */

/** True if T is exactly `never` */
type IsNever<T> = [T] extends [never] ? true : false;

// ─── MyReturnType ──────────────────────────────

// ─── Don't: Using `any` to capture return types ──────
// Cast the function to `any` and call it, losing all type safety.
// If the function signature changes, this silently compiles with wrong types.
function badGetReturnType(_fn: (...args: any[]) => any): any {
  return undefined as any;
}
// type R = ReturnType<typeof someFunc> — but done with `any`:
// const result: any = badGetReturnType(getString); // no compile-time check

// ─── Do: Extract return type with `infer` ──────
// `infer R` captures the return type in the conditional branch.
// If T is not a function, falls back to T itself.
type MyReturnType<T> = T extends (...args: any[]) => infer R ? R : T;

// ─── FirstElement ──────────────────────────────

// ─── Don't: Using indexed access `[0]` on unknown arrays ──────
// `T[number]` or `T[0]` on `unknown[]` returns `undefined | T` —
// no `never` for empty arrays, no guarantee the array is a tuple.
// type BadFirst<T> = T extends unknown[] ? T[0] : never; // string[] → string | undefined
// Also loses literal types: `[42, "hi"]` gives `42 | "hi" | undefined`, not `42`.

// ─── Do: Extract first element with `infer` in a tuple pattern ──────
// `infer First` inside a tuple pattern `[First, ...rest]` captures
// exactly the first element's type. Returns `never` for non-tuples.
type FirstElement<T> = T extends [infer First, ...any[]] ? First : never;

// ─── ExtractPromiseValue ──────────────────────────────

// ─── Don't: Using `as ExpectedType` to unwrap promises ──────
// Casting `(await promise) as string` bypasses the actual resolved type.
// If the promise changes from `Promise<string>` to `Promise<number>`,
// the cast still compiles — you get runtime errors instead of compile-time ones.

// ─── Do: Unwrap Promise<T> with `infer` ──────
// `infer V` inside `Promise<V>` extracts the inner type.
// Non-Promise types pass through unchanged.
// Works one level at a time — chain for recursive unwrap.
type ExtractPromiseValue<T> = T extends Promise<infer V> ? V : T;

// ─── GetFunctionParams ──────────────────────────────

// ─── Don't: Using `any` or `Function` to accept any function ──────
// `type BadParams<T> = T extends Function ? any[] : never`
// Returns `any[]` for every function — you lose the parameter names,
// counts, and types. Zero type safety at call sites.

// ─── Do: Extract parameter types as a tuple with `infer P` ──────
// `infer P` inside `(...args: infer P)` captures the parameter tuple.
// Produces `never` for non-functions, exact types otherwise.
type GetFunctionParams<T> = T extends (...args: infer P) => any ? P : never;

// ─── GetFromDeepObject ──────────────────────────────

// ─── Don't: Using `as ExpectedType` for deep object access ──────
// `(obj as { user: { address: { city: string } } }).user.address.city`
// No validation — if the object structure changes, the cast still compiles.
// You're lying to the compiler and it can't catch the lie.

// ─── Do: Recursively walk the path with template literal + `infer` ──────
// `${infer Key}.${infer Rest}` splits the path at each dot.
// `Key extends keyof T` validates each segment against the actual object.
// Invalid paths return `never` — the type system tells you it's wrong.
type GetFromDeepObject<T, Path extends string> = Path extends `${infer Key}.${infer Rest}`
  ? Key extends keyof T
    ? GetFromDeepObject<T[Key], Rest>
    : never
  : Path extends keyof T
    ? T[Path]
    : never;
// ─── Demo ──────────────────────────────

function main(): void {
  // MyReturnType
  const getString = (): string => "hello";
  const getNumber = (): number => 42;
  const getArray = (): boolean[] => [true, false];

  type R1 = MyReturnType<typeof getString>; // string
  type R2 = MyReturnType<typeof getNumber>; // number
  type R3 = MyReturnType<typeof getArray>; // boolean[]

  const _r1: R1 = "test";
  const _r2: R2 = 100;
  const _r3: R3 = [true];

  console.log("MyReturnType results:", typeof _r1, typeof _r2, Array.isArray(_r3));

  // FirstElement
  type F1 = FirstElement<[string, number, boolean]>; // string
  type F2 = FirstElement<[42, "hello", true]>; // 42 (literal)
  type F3 = FirstElement<string[]>; // never — not a tuple

  const _f1: F1 = "first";
  const _f2: F2 = 42;
  const _f3_check: IsNever<F3> = true;

  console.log("FirstElement<string[]> is never:", _f3_check);
  console.log("FirstElement results:", _f1, _f2);

  // ExtractPromiseValue
  type P1 = ExtractPromiseValue<Promise<string>>; // string
  type P2 = ExtractPromiseValue<Promise<number[]>>; // number[]
  type P3 = ExtractPromiseValue<string>; // string (no Promise)
  type P4 = ExtractPromiseValue<Promise<Promise<number>>>; // Promise<number> (one level only)

  const _p1: P1 = "unwrapped";
  const _p2: P2 = [1, 2, 3];
  const _p3: P3 = "plain";
  const _p4: P4 = Promise.resolve(42);

  console.log("ExtractPromiseValue results:", _p1, _p2, _p3, _p4);

  // GetFunctionParams
  const greet = (name: string, age: number): string => `${name} is ${age}`;
  const add = (a: number, b: number, c: number): number => a + b + c;
  const noArgs = (): void => {};

  type G1 = GetFunctionParams<typeof greet>; // [string, number]
  type G2 = GetFunctionParams<typeof add>; // [number, number, number]
  type G3 = GetFunctionParams<typeof noArgs>; // []

  const _g1: G1 = ["Alice", 30];
  const _g2: G2 = [1, 2, 3];
  const _g3: G3 = [];

  console.log("GetFunctionParams results:", _g1, _g2, _g3);

  // GetFromDeepObject
  type DeepObj = {
    user: {
      name: string;
      address: {
        city: string;
        zip: number;
      };
    };
    meta: {
      tags: string[];
    };
  };

  type D1 = GetFromDeepObject<DeepObj, "user.name">; // string
  type D2 = GetFromDeepObject<DeepObj, "user.address.city">; // string
  type D3 = GetFromDeepObject<DeepObj, "user.address.zip">; // number
  type D4 = GetFromDeepObject<DeepObj, "meta.tags">; // string[]
  type D5 = GetFromDeepObject<DeepObj, "user">; // { name: string; address: { city: string; zip: number } }
  type D6 = GetFromDeepObject<DeepObj, "user.missing">; // never

  const _d1: D1 = "Alice";
  const _d2: D2 = "NYC";
  const _d3: D3 = 10001;
  const _d4: D4 = ["ts", "infer"];
  const _d5: D5 = { name: "Alice", address: { city: "NYC", zip: 10001 } };

  console.log("GetFromDeepObject results:", _d1, _d2, _d3, _d4, _d5);

  // Type assertion: D6 should be never
  const _d6_check: IsNever<D6> = true;
  console.log("Invalid path returns never:", _d6_check);
}

main();

export type {
  ExtractPromiseValue,
  FirstElement,
  GetFromDeepObject,
  GetFunctionParams,
  IsNever,
  MyReturnType,
};
