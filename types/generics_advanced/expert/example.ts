/**
 * Generics Advanced — Expert: inference manipulation, generic slot pattern,
 * higher-kinded type emulation, NoInfer.
 */

// ─── Don't: Fighting inference with type assertions ──────────────────────────────

// TS widens literal types during generic inference unless you constrain them.
// Here, `key` is inferred as `string`, not `"firstName"`.
// The return type of `createRoute("firstName")` is `{ key: string }` — the literal is lost.
// You *could* assert `as "firstName"` at the call site, but that's fragile and duplicative.
function createRouteBad(key: string): { key: string } {
  return { key };
}

// ─── Do: Constraining generics to force literal inference ──────────────────────────────

// Adding `T extends string` tells TS "this is a narrow string literal, don't widen it."
// WHY: When a generic is constrained to `string`, TS infers the *literal* type of the
// argument (e.g. `"firstName"`) instead of widening to `string`.
function createRoute<T extends string>(key: T): { key: T } {
  return { key };
}

// ─── Don't: Losing generic relationships across function calls ──────────────────────────────

// Each method call re-introduces its own generic scope, so `T` from the first call
// doesn't carry into subsequent calls. The builder loses track of the original type.
// After `createBadBuilder<{ name: string }>()`, calling `.transform()` sees T=unknown
// because the generic is not threaded through the returned methods.
interface BadBuilder<T> {
  transform<U>(fn: (val: T) => U): BadBuilder<U>;
  build(): T;
}

function createBadBuilder<T>(): BadBuilder<T> {
  const value: any = undefined;
  return {
    transform<U>(_fn: (val: T) => U): BadBuilder<U> {
      return createBadBuilder<U>();
    },
    build(): T {
      return value;
    },
  };
}

// ─── Do: Generic slot pattern (curried generics) ──────────────────────────────

// The outer function captures T in a "slot". The inner functions all reference that
// same T, so the type relationship is preserved across every method call.
// This works because TS evaluates the outer generic immediately and closes over it.
interface Builder<T> {
  set<V extends keyof T>(key: V, value: T[V]): Builder<T>;
  transform<U>(fn: (val: T) => U): Builder<U>;
  build(): T;
}

function createBuilderInternal<T>(initialState?: any): Builder<T> {
  let state: any = initialState;
  const builder: Builder<T> = {
    set<V extends keyof T>(key: V, value: T[V]): Builder<T> {
      state = { ...state, [key]: value };
      return builder;
    },
    transform<U>(fn: (val: T) => U): Builder<U> {
      return createBuilderInternal<U>(fn(state as T));
    },
    build(): T {
      return state as T;
    },
  };
  return builder;
}

function createBuilder<T>(): Builder<T> {
  return createBuilderInternal<T>();
}

// ─── Don't: Trying to pass types as parameters (HKT) ──────────────────────────────

// TypeScript does not support higher-kinded types. You cannot write `F<T>` where F
// is a type parameter — F must be a concrete type, not a variable.
// This does not compile:
//   type MapType<T, F> = F<T>;  // Error: F is not generic

// ─── Do: HKT emulation with defunctionalization ──────────────────────────────

// TypeScript doesn't support higher-kinded types (HKTs) — you can't write `F<T>` where
// F is a type parameter. The workaround is "defunctionalization": encode each type-level
// function as a generic type alias, then use a conditional "interpreter" to apply it.

// Step 1: Define type-level functions as generic type aliases.
type IdentityFn<A> = A;
type ArrayFn<A> = ReadonlyArray<A>;
type MaybeFn<A> = A | null;

// Step 2: Assign each function a unique "kind" string.
type HKTKind = "identity" | "array" | "maybe";

// Step 3: The interpreter applies the right function based on the kind.
type Evaluate<K extends HKTKind, A> = K extends "identity"
  ? IdentityFn<A>
  : K extends "array"
    ? ArrayFn<A>
    : K extends "maybe"
      ? MaybeFn<A>
      : never;

// Usage: Evaluate<"identity", string> = string, Evaluate<"array", number> = number[]
// HKT mapping function — runtime returns identity, types are the point
function hktMap<K extends HKTKind>(_kind: K) {
  return <A>(val: A): Evaluate<K, A> => {
    // Runtime is illustrative — the type-level behavior is the point.
    return val as any;
  };
}

// ─── Don't: Letting TS infer from the wrong parameter ──────────────────────────────

// In `merge`, TS infers T from `a` and U from `b`. But if you want `b` to be
// constrained by `a`'s type, inference from both sides can produce unexpected unions.
// The type of `result.bad` is `string | number` — not what you'd expect from a "merge."
function mergeBad<T, U>(a: T, b: U): T & U {
  return { ...a, ...b } as T & U;
}

// Even worse: when you want to prevent inference from a parameter entirely.
// Here, `fallback` influences T's inference, widening the result.
function _firstOrFallbackBad<T>(arr: T[], fallback: T): T {
  return arr.length > 0 ? arr[0] : fallback;
}

// ─── Do: Inference manipulation with NoInfer ──────────────────────────────

// NoInfer<T> (TS 5.4+) tells TS "don't use this parameter to infer T."
// This forces inference to come only from the primary source (the array),
// while the fallback must still match T — it just can't widen it.
function firstOrFallback<T>(arr: T[], fallback: NoInfer<T>): T {
  return arr.length > 0 ? arr[0] : fallback;
}

// Alternative pre-5.4 technique: use `T & Record<never, never>` to suppress
// inference from a parameter without completely breaking the constraint.
type NoInferLegacy<T> = T & Record<never, never>;

function firstOrFallbackLegacy<T>(arr: T[], fallback: NoInferLegacy<T>): T {
  return arr.length > 0 ? arr[0] : fallback;
}

// Constrain U to extend T while preserving extra properties from `b`.
// The constraint `U extends T` ensures `b` is a subtype of `a`, so all of `a`'s
// properties are present in `b` (possibly overridden), and any extra props on `b`
// flow into the return type `T & U`.
function mergeWithConstraint<T extends Record<string, unknown>, U extends T>(a: T, b: U): T & U {
  return { ...a, ...b };
}

// ─── Demo ──────────────────────────────

function main(): void {
  // Literal inference: key is typed as `"firstName"`, not `string`
  const route = createRoute("firstName");
  void (route.key satisfies "firstName");

  // Generic slot pattern: T carries through all method calls
  const user = createBuilder<{ name: string; age: number }>()
    .set("name", "Alice")
    .set("age", 30)
    .build();
  void (user.name satisfies string);

  // HKT emulation
  void (hktMap("array")(42) satisfies readonly number[]);
  void (hktMap("identity")("hello") satisfies string);

  // NoInfer: fallback doesn't widen the type
  void (firstOrFallback([1, 2, 3], 0) satisfies number);
}

main();

export type { ArrayFn, BadBuilder, Builder, Evaluate, HKTKind, IdentityFn, MaybeFn, NoInferLegacy };
export {
  createBadBuilder,
  createBuilder,
  createRoute,
  createRouteBad,
  firstOrFallback,
  firstOrFallbackLegacy,
  hktMap,
  mergeBad,
  mergeWithConstraint,
};
