import { describe, expect, it } from "vitest";
import type { JsonType, ResponseKeyMap, TupleToObject } from "./example.js";
import { asJson, responseKeys } from "./example.js";

// Type-level assertion helper — compiles only when T and U match exactly
type AssertEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? true : false) : false;

// ── Type-level checks ─────────────────────────

it("TupleToObject maps tuple values to an object type", () => {
  type Input = readonly ["a", "b"];
  type Result = TupleToObject<Input>;
  type Expected = { readonly a: "a"; readonly b: "b" };

  const _check: AssertEqual<Result, Expected> = true;
  expect(_check).toBe(true);
});

it("TupleToObject works with a single-element tuple", () => {
  type Result = TupleToObject<readonly ["only"]>;
  type Expected = { readonly only: "only" };

  const _check: AssertEqual<Result, Expected> = true;
  expect(_check).toBe(true);
});

it("ResponseKeyMap matches the responseKeys tuple", () => {
  type Expected = { readonly status: "status"; readonly error: "error"; readonly data: "data" };

  const _check: AssertEqual<ResponseKeyMap, Expected> = true;
  expect(_check).toBe(true);
});

it("JsonType accepts every valid JSON primitive", () => {
  const str: JsonType = "hello";
  const num: JsonType = 42;
  const bool: JsonType = true;
  const nul: JsonType = null;

  expect([str, num, bool, nul]).toEqual(["hello", 42, true, null]);
});

it("JsonType accepts arrays of JsonType", () => {
  const arr: JsonType = [1, "two", false, null];

  expect(Array.isArray(arr)).toBe(true);
  expect(arr).toEqual([1, "two", false, null]);
});

it("JsonType accepts nested objects", () => {
  const obj: JsonType = {
    name: "Alice",
    scores: [95, 87, 92],
    meta: { active: true, tags: ["admin"] },
  };

  expect(obj).toEqual({
    name: "Alice",
    scores: [95, 87, 92],
    meta: { active: true, tags: ["admin"] },
  });
});

// ── Runtime tests ─────────────────────────────

describe("asJson", () => {
  it("returns the value unchanged", () => {
    const value: JsonType = { x: 1, y: [2, 3] };
    expect(asJson(value)).toBe(value);
  });

  it("accepts deeply nested valid JSON", () => {
    const nested: JsonType = {
      a: { b: { c: [1, null, { d: true }] } },
    };
    expect(asJson(nested)).toEqual({ a: { b: { c: [1, null, { d: true }] } } });
  });
});

it("responseKeys is a readonly tuple", () => {
  expect(responseKeys).toEqual(["status", "error", "data"]);
});
