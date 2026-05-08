import { describe, expect, expectTypeOf, it } from "vitest";
import type {
  CollectReturnTypes,
  ConstrainedFnParams,
  DeepUnwrapPromise,
  ExtractAllPromises,
  FnInfo,
  ParseFunction,
  StringArrayElements,
  TupleToUnion,
} from "./example.js";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Utility: assert that a type is exactly `never`. */
type IsNever<T> = [T] extends [never] ? true : false;

// ──────────────────────────────────────────────────────────────────────────────

describe("Expert: Infer Keyword — Multiple Positions, Constraints, Accumulation", () => {
  // ── 2. Multiple infer in one conditional ──────────────────────────────────

  it("FnInfo captures params and return from a single conditional", () => {
    type Fn = (x: string, y: number) => boolean;
    type Info = FnInfo<Fn>;

    expectTypeOf<Info>().toEqualTypeOf<{
      params: [string, number];
      return: boolean;
    }>();
  });

  it("FnInfo handles zero-arg functions", () => {
    type Fn = () => void;
    type Info = FnInfo<Fn>;

    expectTypeOf<Info>().toEqualTypeOf<{ params: []; return: void }>();
  });

  it("FnInfo returns never for non-function types", () => {
    type Info = FnInfo<string>;
    const check: IsNever<Info> = true;
    expect(check).toBe(true);
  });

  // ── 4. infer constraints narrow matching ──────────────────────────────────

  it("ConstrainedFnParams extracts params tuple from a function", () => {
    type Params = ConstrainedFnParams<(a: string, b: number) => void>;
    expectTypeOf<Params>().toEqualTypeOf<[string, number]>();
  });

  it("ConstrainedFnParams returns never for non-functions", () => {
    type Params = ConstrainedFnParams<string>;
    const check: IsNever<Params> = true;
    expect(check).toBe(true);
  });

  it("StringArrayElements extracts from string arrays only", () => {
    type Result = StringArrayElements<["hello", "world"]>;
    expectTypeOf<Result>().toEqualTypeOf<"hello" | "world">();
  });

  it("StringArrayElements rejects non-string arrays", () => {
    type Result = StringArrayElements<[1, 2, 3]>;
    const check: IsNever<Result> = true;
    expect(check).toBe(true);
  });

  type _BadConstraint = StringArrayElements<number[]>;

  // ── 6. Recursive infer accumulation ───────────────────────────────────────

  it("ExtractAllPromises unwraps nested Promises into a union", () => {
    type Input = Promise<Promise<number>>;
    type Result = ExtractAllPromises<Input>;
    expectTypeOf<Result>().toEqualTypeOf<number>();
  });

  it("ExtractAllPromises collects from a union of Promises", () => {
    type Input = Promise<string> | Promise<number>;
    type Result = ExtractAllPromises<Input>;
    expectTypeOf<Result>().toEqualTypeOf<string | number>();
  });

  it("ExtractAllPromises collects from object properties", () => {
    type Input = { a: Promise<string>; b: Promise<number> };
    type Result = ExtractAllPromises<Input>;
    expectTypeOf<Result>().toEqualTypeOf<string | number>();
  });

  // ── 8. Type-level data structures from infer captures ─────────────────────

  it("ParseFunction builds a structured object from function signature", () => {
    type Fn = (x: string, y: number, z: boolean) => object;
    type Parsed = ParseFunction<Fn>;

    expectTypeOf<Parsed>().toEqualTypeOf<{
      first: string;
      rest: [number, boolean];
      return: object;
    }>();
  });

  it("ParseFunction handles single-arg functions", () => {
    type Fn = (only: number) => string;
    type Parsed = ParseFunction<Fn>;

    expectTypeOf<Parsed>().toEqualTypeOf<{
      first: number;
      rest: [];
      return: string;
    }>();
  });

  it("ParseFunction still matches zero-arg functions due to TS callback compatibility", () => {
    type Parsed = ParseFunction<() => void>;
    // TS treats () => void as assignable to (first: any, ...rest: any[]) => any
    // due to callback parameter compatibility — so Parsed is NOT never.
    const check: IsNever<Parsed> = false;
    expect(check).toBe(false);
  });

  // ── DeepUnwrapPromise ─────────────────────────────────────────────────────

  it("DeepUnwrapPromise strips all Promise layers", () => {
    type Result = DeepUnwrapPromise<Promise<Promise<Promise<number>>>>;
    expectTypeOf<Result>().toEqualTypeOf<number>();
  });

  it("DeepUnwrapPromise returns T for non-Promise types", () => {
    type Result = DeepUnwrapPromise<string>;
    expectTypeOf<Result>().toEqualTypeOf<string>();
  });

  // ── TupleToUnion ──────────────────────────────────────────────────────────

  it("TupleToUnion converts tuple elements to a union", () => {
    type Result = TupleToUnion<[1, "two", true]>;
    expectTypeOf<Result>().toEqualTypeOf<1 | "two" | true>();
  });

  it("TupleToUnion returns never for empty tuple", () => {
    type Result = TupleToUnion<[]>;
    const check: IsNever<Result> = true;
    expect(check).toBe(true);
  });

  // ── CollectReturnTypes ────────────────────────────────────────────────────

  it("CollectReturnTypes gathers return types from a tuple of functions", () => {
    type Fns = [() => string, () => number, () => boolean];
    type Result = CollectReturnTypes<Fns>;
    expectTypeOf<Result>().toEqualTypeOf<string | number | boolean>();
  });

  it("CollectReturnTypes returns never for empty tuple", () => {
    type Result = CollectReturnTypes<[]>;
    const check: IsNever<Result> = true;
    expect(check).toBe(true);
  });
});
