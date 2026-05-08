import { describe, expect, it } from "vitest";
import type { First, Last, TupleLength } from "./example.js";
import { asConst } from "./example.js";

// Type-level assertion helper
type AssertEqual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

const assertType = <T extends true>(_value: T): void => {};

// ── TupleLength ─────────────────────────────────────────────────────────

describe("TupleLength", () => {
  it("extracts literal length of a 2-element tuple", () => {
    assertType<AssertEqual<TupleLength<readonly [1, "hello"]>, 2>>(true);
  });

  it("extracts literal length of a 3-element tuple", () => {
    assertType<AssertEqual<TupleLength<[string, number, boolean]>, 3>>(true);
  });

  it("extracts length 0 for empty tuple", () => {
    assertType<AssertEqual<TupleLength<readonly []>, 0>>(true);
  });

  it("extracts length of a single-element tuple", () => {
    assertType<AssertEqual<TupleLength<[string]>, 1>>(true);
  });

  it("returns number for a non-tuple array", () => {
    assertType<AssertEqual<TupleLength<string[]>, number>>(true);
  });
});

// ── First ───────────────────────────────────────────────────────────────

describe("First", () => {
  it("extracts first element of a mixed tuple", () => {
    assertType<AssertEqual<First<readonly [1, "hello"]>, 1>>(true);
  });

  it("extracts first element of a homogeneous tuple", () => {
    assertType<AssertEqual<First<["a", "b", "c"]>, "a">>(true);
  });

  it("extracts first element of a single-element tuple", () => {
    assertType<AssertEqual<First<[42]>, 42>>(true);
  });

  it("returns never for empty tuple", () => {
    assertType<AssertEqual<First<readonly []>, never>>(true);
  });

  it("extracts from tuple with type unions", () => {
    assertType<AssertEqual<First<[string | number, boolean]>, string | number>>(true);
  });
});

// ── Last ────────────────────────────────────────────────────────────────

describe("Last", () => {
  it("extracts last element of a mixed tuple", () => {
    assertType<AssertEqual<Last<readonly [1, "hello"]>, "hello">>(true);
  });

  it("extracts last element of a 3-element tuple", () => {
    assertType<AssertEqual<Last<["a", "b", "c"]>, "c">>(true);
  });

  it("extracts last element of a single-element tuple", () => {
    assertType<AssertEqual<Last<[42]>, 42>>(true);
  });

  it("returns never for empty tuple", () => {
    assertType<AssertEqual<Last<readonly []>, never>>(true);
  });

  it("extracts from a long tuple", () => {
    assertType<AssertEqual<Last<[1, 2, 3, 4, "end"]>, "end">>(true);
  });
});

// ── asConst runtime helper ──────────────────────────────────────────────

describe("asConst", () => {
  it("preserves literal tuple types", () => {
    const result = asConst([1, "hello"] as const);
    assertType<AssertEqual<typeof result, readonly [1, "hello"]>>(true);
    expect(result).toEqual([1, "hello"]);
  });

  it("preserves length at runtime", () => {
    const result = asConst(["a", "b", "c"] as const);
    expect(result).toHaveLength(3);
  });

  it("works with empty tuple", () => {
    const result = asConst([] as const);
    assertType<AssertEqual<typeof result, readonly []>>(true);
    expect(result).toEqual([]);
  });
});

// ── Combined operations ─────────────────────────────────────────────────

describe("combined tuple operations", () => {
  it("TupleLength, First, Last on the same tuple type", () => {
    type T = readonly [boolean, number, string];

    assertType<AssertEqual<TupleLength<T>, 3>>(true);
    assertType<AssertEqual<First<T>, boolean>>(true);
    assertType<AssertEqual<Last<T>, string>>(true);
  });

  it("works with a const assertion through asConst", () => {
    const coords = asConst([0, 0] as const);
    type Coords = typeof coords;

    assertType<AssertEqual<TupleLength<Coords>, 2>>(true);
    assertType<AssertEqual<First<Coords>, 0>>(true);
    assertType<AssertEqual<Last<Coords>, 0>>(true);
  });
});
