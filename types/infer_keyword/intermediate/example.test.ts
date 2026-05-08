import { describe, expect, it } from "vitest";
import type {
  ExtractArrayElement,
  ExtractPromiseValue,
  FirstElement,
  LastElement,
  PromiseArrayElement,
  TupleHeadTail,
} from "./example.js";

// ─── Type-level assertion helper ─────────────────────────────────

/** Assert two types are exactly equal. Only compiles when T matches Expected. */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── FirstElement<T> ─────────────────────────────────────────────

describe("FirstElement<T>", () => {
  it("extracts first element from a multi-element tuple", () => {
    type Result = AssertEqual<FirstElement<[number, string, boolean]>, number>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("extracts the only element from a single-element tuple", () => {
    type Result = AssertEqual<FirstElement<[string]>, string>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("returns never for a non-tuple array", () => {
    type Result = AssertEqual<FirstElement<string[]>, never>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("returns never for an empty tuple", () => {
    type Result = AssertEqual<FirstElement<[]>, never>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("extracts an object type from a tuple", () => {
    type Result = AssertEqual<FirstElement<[{ id: number }, string]>, { id: number }>;
    const check: Result = ok;
    expect(check).toBe(true);
  });
});

// ─── LastElement<T> ──────────────────────────────────────────────

describe("LastElement<T>", () => {
  it("extracts last element from a multi-element tuple", () => {
    type Result = AssertEqual<LastElement<[number, string, boolean]>, boolean>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("extracts the only element from a single-element tuple", () => {
    type Result = AssertEqual<LastElement<[string]>, string>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("returns never for a non-tuple array", () => {
    type Result = AssertEqual<LastElement<number[]>, never>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("returns never for an empty tuple", () => {
    type Result = AssertEqual<LastElement<[]>, never>;
    const check: Result = ok;
    expect(check).toBe(true);
  });
});

// ─── ExtractPromiseValue<T> ──────────────────────────────────────

describe("ExtractPromiseValue<T>", () => {
  it("unwraps Promise<number> to number", () => {
    type Result = AssertEqual<ExtractPromiseValue<Promise<number>>, number>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("unwraps Promise with object type", () => {
    type Result = AssertEqual<
      ExtractPromiseValue<Promise<{ id: string; name: string }>>,
      { id: string; name: string }
    >;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("passes through non-Promise types unchanged", () => {
    type Result = AssertEqual<ExtractPromiseValue<string>, string>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("passes through object types unchanged", () => {
    type Result = AssertEqual<ExtractPromiseValue<{ x: number }>, { x: number }>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("unwraps Promise<void>", () => {
    type Result = AssertEqual<ExtractPromiseValue<Promise<void>>, void>;
    const check: Result = ok;
    expect(check).toBe(true);
  });
});

// ─── ExtractArrayElement<T> ──────────────────────────────────────

describe("ExtractArrayElement<T>", () => {
  it("unwraps string[] to string", () => {
    type Result = AssertEqual<ExtractArrayElement<string[]>, string>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("unwraps Array<object> to the element type", () => {
    type Result = AssertEqual<ExtractArrayElement<Array<{ id: number }>>, { id: number }>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("returns never for non-array types", () => {
    type Result = AssertEqual<ExtractArrayElement<number>, never>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("unwraps readonly arrays", () => {
    type Result = AssertEqual<ExtractArrayElement<readonly number[]>, number>;
    const check: Result = ok;
    expect(check).toBe(true);
  });
});

// ─── PromiseArrayElement<T> ──────────────────────────────────────

describe("PromiseArrayElement<T>", () => {
  it("unwraps Promise<number[]> to number", () => {
    type Result = AssertEqual<PromiseArrayElement<Promise<number[]>>, number>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("returns never when inner type is not an array", () => {
    type Result = AssertEqual<PromiseArrayElement<Promise<string>>, never>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("returns never for non-Promise types", () => {
    type Result = AssertEqual<PromiseArrayElement<number[]>, never>;
    const check: Result = ok;
    expect(check).toBe(true);
  });
});

// ─── TupleHeadTail<T> ────────────────────────────────────────────

describe("TupleHeadTail<T>", () => {
  it("extracts head and tail from a 3-element tuple", () => {
    type Result = AssertEqual<TupleHeadTail<[1, 2, 3]>, { head: 1; tail: [2, 3] }>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("returns tail as empty tuple for a single-element tuple", () => {
    type Result = AssertEqual<TupleHeadTail<["only"]>, { head: "only"; tail: [] }>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("returns never for empty tuple", () => {
    type Result = AssertEqual<TupleHeadTail<[]>, never>;
    const check: Result = ok;
    expect(check).toBe(true);
  });

  it("returns never for non-tuple array", () => {
    type Result = AssertEqual<TupleHeadTail<string[]>, never>;
    const check: Result = ok;
    expect(check).toBe(true);
  });
});
