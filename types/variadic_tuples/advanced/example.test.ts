import { describe, expect, it } from "vitest";
import type {
  Concat,
  DropFirst,
  DropLast,
  First,
  Last,
  TupleLength,
  TupleToObject,
} from "./example.js";
import { asConst } from "./example.js";

// ─── Type-level helpers for assertions ──────────────────────────────

/** Assert that two types are exactly equal (compiles only when they match). */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── TupleLength ──────────────────────────────

describe("TupleLength", () => {
  it("returns literal 3 for a 3-element tuple", () => {
    const check: AssertEqual<TupleLength<readonly [string, number, boolean]>, 3> = ok;
    expect(check).toBe(true);
  });

  it("returns literal 4 for a 4-element tuple", () => {
    const check: AssertEqual<TupleLength<readonly [1, 2, 3, 4]>, 4> = ok;
    expect(check).toBe(true);
  });

  it("returns literal 0 for empty tuple", () => {
    const check: AssertEqual<TupleLength<readonly []>, 0> = ok;
    expect(check).toBe(true);
  });

  it("returns literal 1 for single-element tuple", () => {
    const check: AssertEqual<TupleLength<readonly [string]>, 1> = ok;
    expect(check).toBe(true);
  });

  it("returns number for generic array (non-tuple)", () => {
    const check: AssertEqual<TupleLength<string[]>, number> = ok;
    expect(check).toBe(true);
  });

  it("returns literal length for readonly as const tuple at runtime", () => {
    const tuple = ["a", "b", "c"] as const;
    type Len = TupleLength<typeof tuple>;
    const check: AssertEqual<Len, 3> = ok;
    expect(check).toBe(true);
    expect(tuple.length).toBe(3);
  });
});

// ─── First ──────────────────────────────

describe("First", () => {
  it("extracts the first element type from a string tuple", () => {
    const check: AssertEqual<First<readonly ["a", "b", "c"]>, "a"> = ok;
    expect(check).toBe(true);
  });

  it("extracts the first element type from a mixed tuple", () => {
    const check: AssertEqual<First<readonly [string, number, boolean]>, string> = ok;
    expect(check).toBe(true);
  });

  it("extracts the first element type from a single-element tuple", () => {
    const check: AssertEqual<First<readonly [42]>, 42> = ok;
    expect(check).toBe(true);
  });

  it("returns never for empty tuple", () => {
    const check: AssertEqual<First<readonly []>, never> = ok;
    expect(check).toBe(true);
  });
});

// ─── Last ──────────────────────────────

describe("Last", () => {
  it("extracts the last element type from a string tuple", () => {
    const check: AssertEqual<Last<readonly ["a", "b", "c"]>, "c"> = ok;
    expect(check).toBe(true);
  });

  it("extracts the last element type from a mixed tuple", () => {
    const check: AssertEqual<Last<readonly [string, number, boolean]>, boolean> = ok;
    expect(check).toBe(true);
  });

  it("extracts the last element type from a single-element tuple", () => {
    const check: AssertEqual<Last<readonly [42]>, 42> = ok;
    expect(check).toBe(true);
  });

  it("returns never for empty tuple", () => {
    const check: AssertEqual<Last<readonly []>, never> = ok;
    expect(check).toBe(true);
  });
});

// ─── DropFirst ──────────────────────────────

describe("DropFirst", () => {
  it("removes the first element from a 3-element tuple", () => {
    const check: AssertEqual<DropFirst<readonly [1, 2, 3]>, [2, 3]> = ok;
    expect(check).toBe(true);
  });

  it("removes the first element from a string tuple", () => {
    const check: AssertEqual<DropFirst<readonly ["a", "b", "c"]>, ["b", "c"]> = ok;
    expect(check).toBe(true);
  });
  it("returns empty tuple when dropping from single-element tuple", () => {
    const check: AssertEqual<DropFirst<readonly [42]>, []> = ok;
    expect(check).toBe(true);
  });

  it("returns never for empty tuple", () => {
    const check: AssertEqual<DropFirst<readonly []>, never> = ok;
    expect(check).toBe(true);
  });
});

// ─── DropLast ──────────────────────────────

describe("DropLast", () => {
  it("removes the last element from a 3-element tuple", () => {
    const check: AssertEqual<DropLast<readonly [1, 2, 3]>, [1, 2]> = ok;
    expect(check).toBe(true);
  });

  it("removes the last element from a string tuple", () => {
    const check: AssertEqual<DropLast<readonly ["a", "b", "c"]>, ["a", "b"]> = ok;
    expect(check).toBe(true);
  });

  it("returns empty tuple when dropping from single-element tuple", () => {
    const check: AssertEqual<DropLast<readonly [42]>, []> = ok;
    expect(check).toBe(true);
  });

  it("returns never for empty tuple", () => {
    const check: AssertEqual<DropLast<readonly []>, never> = ok;
    expect(check).toBe(true);
  });
});

// ─── Concat ──────────────────────────────

describe("Concat", () => {
  it("concatenates two number tuples", () => {
    const check: AssertEqual<Concat<readonly [1, 2], readonly [3, 4]>, [1, 2, 3, 4]> = ok;
    expect(check).toBe(true);
  });

  it("concatenates tuples of different types", () => {
    const check: AssertEqual<
      Concat<readonly [string], readonly [number, boolean]>,
      [string, number, boolean]
    > = ok;
    expect(check).toBe(true);
  });

  it("concatenates with empty left tuple", () => {
    const check: AssertEqual<Concat<readonly [], readonly [1, 2]>, [1, 2]> = ok;
    expect(check).toBe(true);
  });

  it("concatenates with empty right tuple", () => {
    const check: AssertEqual<Concat<readonly [1, 2], readonly []>, [1, 2]> = ok;
    expect(check).toBe(true);
  });

  it("concatenates two empty tuples", () => {
    const check: AssertEqual<Concat<readonly [], readonly []>, []> = ok;
    expect(check).toBe(true);
  });
});

// ─── TupleToObject ──────────────────────────────

describe("TupleToObject", () => {
  it("converts a string tuple to a key-value object", () => {
    type Result = TupleToObject<readonly ["name", "age", "email"]>;
    const check: AssertEqual<Result, { name: "name"; age: "age"; email: "email" }> = ok;
    expect(check).toBe(true);
  });

  it("converts a single-element tuple", () => {
    type Result = TupleToObject<readonly ["id"]>;
    const check: AssertEqual<Result, { id: "id" }> = ok;
    expect(check).toBe(true);
  });

  it("converts an empty tuple to an empty object", () => {
    type Result = TupleToObject<readonly []>;
    const check: AssertEqual<Result, {}> = ok;
    expect(check).toBe(true);
  });

  it("works at runtime — keys match tuple members", () => {
    const keys = ["open", "close", "pending"] as const;
    type StatusObj = TupleToObject<typeof keys>;
    // Build the object from the type
    const statuses: StatusObj = { open: "open", close: "close", pending: "pending" };
    expect(Object.keys(statuses)).toEqual(["open", "close", "pending"]);
    expect(statuses.open).toBe("open");
  });
});

// ─── asConst helper ──────────────────────────────

describe("asConst", () => {
  it("preserves literal tuple types", () => {
    const result = asConst(["development", 3000, true] as const);
    expect(result).toEqual(["development", 3000, true]);
    expect(result.length).toBe(3);
  });

  it("preserves literal types for length checking", () => {
    const tuple = asConst([1, 2, 3, 4, 5] as const);
    type Len = TupleLength<typeof tuple>;
    const check: AssertEqual<Len, 5> = ok;
    expect(check).toBe(true);
    expect(tuple.length).toBe(5);
  });

  it("preserves empty tuple", () => {
    const empty = asConst([] as const);
    type Len = TupleLength<typeof empty>;
    const check: AssertEqual<Len, 0> = ok;
    expect(check).toBe(true);
    expect(empty).toEqual([]);
  });
});
