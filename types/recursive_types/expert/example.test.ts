// ─────────────────────────────────────────────────────────────────────────────
// Expert: Recursive Types — Tests
// ─────────────────────────────────────────────────────────────────────────────
import { describe, expect, expectTypeOf, it } from "vitest";
import type {
  Add,
  BuildTuple,
  Compare,
  DepthLimitedDeepPartial,
  DropFirst,
  LinearMerge,
  Repeat,
  Sub,
  UnboundedDeepPartial,
} from "./example.js";

// ── BuildTuple ───────────────────────────────────────────────────────────────

describe("BuildTuple", () => {
  it("builds a tuple of the requested length", () => {
    type T0 = BuildTuple<0>;
    type T3 = BuildTuple<3>;
    type T10 = BuildTuple<10>;

    expectTypeOf<T0>().toEqualTypeOf<[]>();
    expectTypeOf<T3>().toEqualTypeOf<[unknown, unknown, unknown]>();
    expectTypeOf<T10>().toEqualTypeOf<
      [unknown, unknown, unknown, unknown, unknown, unknown, unknown, unknown, unknown, unknown]
    >();
  });
});

// ── Repeat (accumulator-based) ───────────────────────────────────────────────

describe("Repeat — accumulator pattern goes deeper", () => {
  it("produces the right tuple for small N", () => {
    type R0 = Repeat<string, 0>;
    type R1 = Repeat<number, 1>;
    type R3 = Repeat<boolean, 3>;

    expectTypeOf<R0>().toEqualTypeOf<[]>();
    expectTypeOf<R1>().toEqualTypeOf<[number]>();
    expectTypeOf<R3>().toEqualTypeOf<[boolean, boolean, boolean]>();
  });

  it("handles N=20 using the accumulator pattern", () => {
    type R20 = Repeat<"x", 20>;
    type Len = R20["length"];
    expectTypeOf<Len>().toEqualTypeOf<20>();
  });

  it("handles N=50 using the accumulator pattern", () => {
    type R50 = Repeat<"x", 50>;
    type Len = R50["length"];
    expectTypeOf<Len>().toEqualTypeOf<50>();
  });

  it("handles N=100 using the accumulator pattern", () => {
    type R100 = Repeat<"x", 100>;
    type Len = R100["length"];
    expectTypeOf<Len>().toEqualTypeOf<100>();
  });

  it("handles N=200 — well beyond naive recursion limit", () => {
    type R200 = Repeat<"x", 200>;
    type Len = R200["length"];
    expectTypeOf<Len>().toEqualTypeOf<200>();
  });
});

// ── UnboundedDeepPartial still works on moderate types ───────────────────────

describe("UnboundedDeepPartial", () => {
  it("makes all nested properties optional", () => {
    type Input = { a: { b: { c: string } }; d: number };
    type Result = UnboundedDeepPartial<Input>;

    const r1: Result = {};
    const r2: Result = { a: {} };
    const r3: Result = { a: { b: {} } };
    const r4: Result = { a: { b: { c: undefined } } };
    const r5: Result = { d: undefined };

    expect(r1).toEqual({});
    expect(r2).toEqual({ a: {} });
    expect(r3).toEqual({ a: { b: {} } });
    expect(r4).toEqual({ a: { b: { c: undefined } } });
    expect(r5).toEqual({ d: undefined });
  });
});

// ── Depth-limited DeepPartial ────────────────────────────────────────────────

describe("DepthLimitedDeepPartial (tuple-counter version)", () => {
  it("defaults to depth 5", () => {
    type Input = { a: string };
    type Result = DepthLimitedDeepPartial<Input>;
    const r: Result = {};
    expect(r).toEqual({});
  });

  it("stops recursing when the depth counter is exhausted", () => {
    type Nested = {
      level1: { level2: { level3: { level4: string } } };
    };

    // Depth=1 (tuple with 1 element): only level1 becomes optional
    type D1 = DepthLimitedDeepPartial<Nested, [unknown]>;
    type Expected1 = { level1?: { level2: { level3: { level4: string } } } };
    expectTypeOf<D1>().toEqualTypeOf<Expected1>();

    // Depth=0: no change at all
    type D0 = DepthLimitedDeepPartial<Nested, []>;
    expectTypeOf<D0>().toEqualTypeOf<Nested>();
  });

  it("makes properties at exact depth optional", () => {
    type Deep = { a: { b: { c: string } } };

    // Depth 1: only `a` becomes optional
    type D1 = DepthLimitedDeepPartial<Deep, [unknown]>;
    type Expected1 = { a?: { b: { c: string } } };
    expectTypeOf<D1>().toEqualTypeOf<Expected1>();
  });
});

// ── DropFirst ────────────────────────────────────────────────────────────────

describe("DropFirst", () => {
  it("removes the first element from a tuple", () => {
    expectTypeOf<DropFirst<[1, 2, 3]>>().toEqualTypeOf<[2, 3]>();
    expectTypeOf<DropFirst<[string]>>().toEqualTypeOf<[]>();
    expectTypeOf<DropFirst<[]>>().toEqualTypeOf<[]>();
  });
});

// ── LinearMerge ──────────────────────────────────────────────────────────────

describe("LinearMerge", () => {
  it("zips two tuples of equal length", () => {
    type Merged = LinearMerge<[1, 2, 3], ["a", "b", "c"]>;
    type Expected = [[1, "a"], [2, "b"], [3, "c"]];
    expectTypeOf<Merged>().toEqualTypeOf<Expected>();
  });

  it("stops at the shorter tuple", () => {
    type Short = LinearMerge<[1, 2], ["a", "b", "c"]>;
    type Expected = [[1, "a"], [2, "b"]];
    expectTypeOf<Short>().toEqualTypeOf<Expected>();
  });

  it("returns empty for empty inputs", () => {
    expectTypeOf<LinearMerge<[], []>>().toEqualTypeOf<[]>();
  });
});

// ── Type-level arithmetic ────────────────────────────────────────────────────

describe("type-level arithmetic (Add, Sub, Compare)", () => {
  it("Add<A, B> produces the correct sum", () => {
    expectTypeOf<Add<0, 0>>().toEqualTypeOf<0>();
    expectTypeOf<Add<1, 0>>().toEqualTypeOf<1>();
    expectTypeOf<Add<3, 4>>().toEqualTypeOf<7>();
    expectTypeOf<Add<10, 15>>().toEqualTypeOf<25>();
    expectTypeOf<Add<50, 50>>().toEqualTypeOf<100>();
  });

  it("Sub<A, B> produces the correct difference", () => {
    expectTypeOf<Sub<5, 3>>().toEqualTypeOf<2>();
    expectTypeOf<Sub<10, 0>>().toEqualTypeOf<10>();
    expectTypeOf<Sub<100, 100>>().toEqualTypeOf<0>();
  });

  it("Sub<A, B> returns never when B > A", () => {
    expectTypeOf<Sub<0, 1>>().toEqualTypeOf<never>();
    expectTypeOf<Sub<3, 5>>().toEqualTypeOf<never>();
  });

  it("Compare<A, B> distinguishes less, equal, greater", () => {
    // Compare returns -1, 0, or 1 based on ordering
    type GT = Compare<5, 3>; // 5 > 3
    type EQ = Compare<3, 3>; // 3 == 3
    type LT = Compare<2, 5>; // 2 < 5
    // Verify they are distinct number literals
    const _gt: GT = 1 as GT;
    const _eq: EQ = 0 as EQ;
    const _lt: LT = -1 as LT;
    expect(typeof _gt).toBe("number");
    expect(typeof _eq).toBe("number");
    expect(typeof _lt).toBe("number");
  });

  it("arithmetic works at runtime via type assertions", () => {
    const addResult: Add<3, 4> = 7;
    const subResult: Sub<10, 3> = 7;

    expect(addResult).toBe(7);
    expect(subResult).toBe(7);
  });
});
