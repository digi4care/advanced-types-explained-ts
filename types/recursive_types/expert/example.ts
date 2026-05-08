// ─────────────────────────────────────────────────────────────────────────────
// Expert: Recursive Types — Depth Limits, Accumulators, Type-Level Arithmetic
// ─────────────────────────────────────────────────────────────────────────────
// TypeScript's type checker enforces a hard instantiation-depth limit (~50).
// Each recursive step creates a *new* type instantiation. Once you exceed the
// limit the compiler emits TS2589 "Type instantiation is excessively deep…"
// or silently resolves to `never` / the constraint.
//
// This file shows what breaks, why, and how to go further.
// ─────────────────────────────────────────────────────────────────────────────

// ── Helper ───────────────────────────────────────────────────────────────────

/**
 * Build a tuple of length `N` filled with `unknown`.
 * Foundational "number → tuple" conversion used by type-level arithmetic
 * and depth-safe recursion patterns.
 */
export type BuildTuple<N extends number, T extends unknown[] = []> = T["length"] extends N
  ? T
  : BuildTuple<N, [...T, unknown]>;

// ─────────────────────────────────────────────────────────────────────────────
// 1. Don't: Naive recursion that hits depth limits early
// ─────────────────────────────────────────────────────────────────────────────
//
// ❌ The following would NOT compile — TS2589 at definition time.
//    Each step resolves `N[-1]` (a conditional on `number`), then creates a
//    new NaiveRepeat instantiation. TypeScript counts every nested
//    instantiation toward its global depth counter (~50). The extra cost from
//    the subtraction trick means you blow through it faster than expected.
//
//    type NaiveRepeat<T, N extends number> = N extends 0
//      ? []
//      : [T, ...NaiveRepeat<T, [-1] & any>];
//
//    // Even small N like 15 would fail:
//    type Fail = NaiveRepeat<string, 15>; // TS2589
//
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// 2. Do: Accumulator-based recursion — go deeper, stay linear
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ✅ `Repeat<T, N, Acc>` — accumulator pattern.
 *
 * WHY this goes deeper:
 *   The accumulator carries partial state through the recursion.  At each step
 *   we check `Acc['length'] extends N` (a single structural comparison — no
 *   extra conditional from subtraction), then produce *one* new instantiation.
 *   This keeps the per-step cost at ~1 instantiation instead of 2+, letting
 *   you reach N ≈ 999 before hitting tuple-size limits.
 */
export type Repeat<T, N extends number, Acc extends T[] = []> = Acc["length"] extends N
  ? Acc
  : Repeat<T, N, [...Acc, T]>;

// ─────────────────────────────────────────────────────────────────────────────
// 3. Don't: Unconstrained DeepPartial on wide/deep types
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A wide + deep synthetic type to stress-test recursive utilities.
 * Each level has 5 properties, nesting 5 levels deep → ~5⁵ = 3125 leaf
 * properties that each need their own conditional instantiation.
 */
export type HugeWideType = {
  a: {
    b: {
      c: {
        d: {
          e: string;
          f: number;
          g: boolean;
          h: null;
          i: undefined;
        };
        j: string;
        k: number;
        l: boolean;
        m: null;
      };
      n: string;
      o: number;
      p: boolean;
      q: null;
    };
    r: string;
    s: number;
    t: boolean;
    u: null;
  };
  v: string;
  w: number;
  x: boolean;
  y: null;
};

/**
 * ❌ Unbounded `DeepPartial` — recursively visits *every* property at *every*
 *    depth, creating one conditional instantiation per leaf.
 *
 * WHY this is slow / errors on huge types:
 *   For a type with thousands of properties across many levels, the compiler
 *   must evaluate a conditional for each leaf.  Each branch may produce a
 *   union (`T | undefined`), and the total can exceed TS's internal
 *   representation limit.
 */
export type UnboundedDeepPartial<T> = T extends Function
  ? T
  : T extends object
    ? { [K in keyof T]?: UnboundedDeepPartial<T[K]> }
    : T;

// ─────────────────────────────────────────────────────────────────────────────
// 4. Do: Depth-limited recursive types
// ─────────────────────────────────────────────────────────────────────────────

/** Drop the first element of a tuple (used as a "decrement" on depth counter). */
export type DropFirst<T extends unknown[]> = T extends [unknown, ...infer Rest] ? Rest : [];

/**
 * ✅ `DepthLimitedDeepPartial<T, Depth>` — stops recursing after `Depth`
 *    levels using a tuple counter.
 *
 * WHY this avoids blowup:
 *   By shrinking the `Depth` tuple on each recursion and bailing to `T` when
 *   it's empty, the total number of instantiations is bounded by
 *   `O(properties × Depth)`.  For Depth=5 on a wide type that's manageable.
 */
export type DepthLimitedDeepPartial<
  T,
  Depth extends unknown[] = BuildTuple<5>,
> = Depth["length"] extends 0
  ? T
  : T extends Function
    ? T
    : T extends object
      ? { [K in keyof T]?: DepthLimitedDeepPartial<T[K], DropFirst<Depth>> }
      : T;

// ─────────────────────────────────────────────────────────────────────────────
// 5. Don't: Recursive types that produce exponential instantiations
// ─────────────────────────────────────────────────────────────────────────────
//
// ❌ The following "pairwise merge" evaluates TWO recursive branches per level:
//
//    type ExponentialMerge<A extends unknown[], B extends unknown[]> =
//      A extends [infer AH, ...infer ATail]
//        ? B extends [infer BH, ...infer BTail]
//          ? [[AH, BH], ...ExponentialMerge<ATail, BTail>,
//             ...ExponentialMerge<ATail, BTail>]   // ← 2× recursive call!
//          : []
//        : [];
//
//    At depth d, this evaluates 2^d instantiations.  At depth 20 → over
//    a million instantiations.  The compiler chokes long before that.
//
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// 6. Do: Linear recursive patterns
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ✅ `LinearMerge<A, B>` — only *one* recursive call per step.
 *
 * WHY this is O(n):
 *   Each level destructures exactly one element from `A` and one from `B`,
 *   then recurses once.  Total instantiations = max(|A|, |B|) + 1 — linear.
 */
export type LinearMerge<
  A extends unknown[],
  B extends unknown[],
  Acc extends unknown[] = [],
> = A extends [infer AHead, ...infer ATail]
  ? B extends [infer BHead, ...infer BTail]
    ? LinearMerge<ATail, BTail, [...Acc, [AHead, BHead]]>
    : Acc
  : Acc;

// ─────────────────────────────────────────────────────────────────────────────
// 7. Practical: Type-level arithmetic via tuple lengths
// ─────────────────────────────────────────────────────────────────────────────

/**
 * `Add<A, B>` — adds two non-negative integers at the type level.
 * Strategy: convert A and B to tuples, concatenate, read `.length`.
 */
export type Add<A extends number, B extends number> = [
  ...BuildTuple<A>,
  ...BuildTuple<B>,
]["length"];

/**
 * `Sub<A, B>` — subtracts B from A (returns `never` if B > A).
 */
export type Sub<A extends number, B extends number> =
  BuildTuple<A> extends [...BuildTuple<B>, ...infer Rest] ? Rest["length"] : never;

/**
 * `Compare<A, B>` — returns 1 if A > B, 0 if A = B, -1 if A < B.
 */
export type Compare<A extends number, B extends number> =
  Sub<A, B> extends never ? (Sub<B, A> extends never ? 0 : -1) : Sub<B, A> extends never ? 1 : 0;
