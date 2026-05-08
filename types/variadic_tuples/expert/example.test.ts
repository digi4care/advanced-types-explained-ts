import { describe, expect, it } from "vitest";
import type {
  BuildTuple,
  Every,
  Filter,
  Flatten,
  LengthOf,
  Reverse,
  Subtract,
  TupleAdd,
  Zip,
} from "./example.js";

// ─── Type-level helpers for assertions ──────────────────────────────

type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── Reverse ──────────────────────────────

describe("Reverse", () => {
  it("reverses a simple tuple", () => {
    type R = Reverse<[1, 2, 3]>;
    const _check: AssertEqual<R, [3, 2, 1]> = ok;
    expect(true).toBe(true);
  });

  it("reverses a mixed-type tuple", () => {
    type R = Reverse<[string, number, boolean]>;
    const _check: AssertEqual<R, [boolean, number, string]> = ok;
    expect(true).toBe(true);
  });

  it("handles empty tuple", () => {
    type R = Reverse<[]>;
    const _check: AssertEqual<R, []> = ok;
    expect(true).toBe(true);
  });

  it("handles single-element tuple", () => {
    type R = Reverse<[42]>;
    const _check: AssertEqual<R, [42]> = ok;
    expect(true).toBe(true);
  });

  it("preserves readonly input but returns mutable tuple", () => {
    type R = Reverse<readonly ["a", "b"]>;
    const _check: AssertEqual<R, ["b", "a"]> = ok;
    expect(true).toBe(true);
  });
});

// ─── Filter ──────────────────────────────

describe("Filter", () => {
  it("filters numbers from a mixed tuple", () => {
    type F = Filter<readonly [1, "a", 2, "b", 3], number>;
    const _check: AssertEqual<F, [1, 2, 3]> = ok;
    expect(true).toBe(true);
  });

  it("preserves literal types within the filter criterion", () => {
    type F = Filter<readonly [1, 2, 3, 4, 5], 1 | 3 | 5>;
    const _check: AssertEqual<F, [1, 3, 5]> = ok;
    expect(true).toBe(true);
  });

  it("returns empty tuple when no elements match", () => {
    type F = Filter<readonly ["a", "b", "c"], number>;
    const _check: AssertEqual<F, []> = ok;
    expect(true).toBe(true);
  });

  it("returns all elements when all match", () => {
    type F = Filter<readonly [1, 2, 3], number>;
    const _check: AssertEqual<F, [1, 2, 3]> = ok;
    expect(true).toBe(true);
  });

  it("handles empty tuple", () => {
    type F = Filter<readonly [], number>;
    const _check: AssertEqual<F, []> = ok;
    expect(true).toBe(true);
  });
});

// ─── Zip ──────────────────────────────

describe("Zip", () => {
  it("zips two equal-length tuples", () => {
    type Z = Zip<[1, 2, 3], ["a", "b", "c"]>;
    const _check: AssertEqual<Z, [[1, "a"], [2, "b"], [3, "c"]]> = ok;
    expect(true).toBe(true);
  });

  it("truncates to shorter tuple when lengths differ", () => {
    type Z = Zip<[1, 2, 3], ["a", "b"]>;
    const _check: AssertEqual<Z, [[1, "a"], [2, "b"]]> = ok;
    expect(true).toBe(true);
  });

  it("handles empty tuples", () => {
    type Z = Zip<[], [1, 2]>;
    const _check: AssertEqual<Z, []> = ok;
    expect(true).toBe(true);
  });

  it("zips single-element tuples", () => {
    type Z = Zip<[boolean], [string]>;
    const _check: AssertEqual<Z, [[boolean, string]]> = ok;
    expect(true).toBe(true);
  });
});

// ─── Tuple arithmetic ──────────────────────────────

describe("TupleAdd / LengthOf / BuildTuple / Subtract", () => {
  it("TupleAdd concatenates and LengthOf returns literal sum", () => {
    type Sum = LengthOf<TupleAdd<[1, 2], [3, 4, 5]>>;
    const _check: AssertEqual<Sum, 5> = ok;
    expect(true).toBe(true);
  });

  it("BuildTuple creates a tuple of the right length", () => {
    type T3 = BuildTuple<3>;
    const _check: AssertEqual<T3["length"], 3> = ok;
    expect(true).toBe(true);
  });

  it("Subtract computes literal difference", () => {
    type Diff = Subtract<7, 3>;
    const _check: AssertEqual<Diff, 4> = ok;
    expect(true).toBe(true);
  });

  it("Subtract with zero returns the same number", () => {
    type Diff = Subtract<5, 0>;
    const _check: AssertEqual<Diff, 5> = ok;
    expect(true).toBe(true);
  });

  it("LengthOf on a concrete tuple returns a literal", () => {
    type L = LengthOf<["a", "b", "c", "d"]>;
    const _check: AssertEqual<L, 4> = ok;
    expect(true).toBe(true);
  });
});

// ─── Flatten ──────────────────────────────

describe("Flatten", () => {
  it("flattens a tuple of tuples", () => {
    type F = Flatten<[[1, 2], [3], [4, 5, 6]]>;
    const _check: AssertEqual<F, [1, 2, 3, 4, 5, 6]> = ok;
    expect(true).toBe(true);
  });

  it("handles empty outer tuple", () => {
    type F = Flatten<[]>;
    const _check: AssertEqual<F, []> = ok;
    expect(true).toBe(true);
  });
});

// ─── Every ──────────────────────────────

describe("Every", () => {
  it("returns true when all elements extend U", () => {
    type E = Every<[1, 2, 3], number>;
    const _check: AssertEqual<E, true> = ok;
    expect(true).toBe(true);
  });

  it("returns false when some elements do not extend U", () => {
    type E = Every<[1, "a", 3], number>;
    const _check: AssertEqual<E, false> = ok;
    expect(true).toBe(true);
  });

  it("returns true for empty tuple (vacuous truth)", () => {
    type E = Every<[], number>;
    const _check: AssertEqual<E, true> = ok;
    expect(true).toBe(true);
  });
});

// ─── @ts-expect-error proofs ──────────────────────────────

describe("type error proofs", () => {
  it("Reverse result has correct order — wrong order fails", () => {
    type R = Reverse<[1, 2, 3]>;
    // @ts-expect-error — [1, 2, 3] is not [3, 2, 1]
    const _wrong: R = [1, 2, 3];
    void _wrong;
  });

  it("Filter result is not the original tuple", () => {
    type F = Filter<readonly [1, "a", 2], number>;
    // @ts-expect-error — [1, "a", 2] is not [1, 2]
    const _wrong: F = [1, "a", 2] as const;
    void _wrong;
  });

  it("Zip result is not a flat tuple", () => {
    type Z = Zip<[1, 2], ["a", "b"]>;
    // @ts-expect-error — [1, "a", 2, "b"] is not [[1,"a"],[2,"b"]]
    const _wrong: Z = [1, "a", 2, "b"];
    void _wrong;
  });

  it("Subtract result is exact, not just any number", () => {
    type D = Subtract<5, 2>;
    // @ts-expect-error — 99 is not 3
    const _wrong: D = 99;
    void _wrong;
  });
});
