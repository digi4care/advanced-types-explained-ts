import { describe, expect, it } from "vitest";
import { getMessage, type IsNumber, type IsString } from "./example.js";

// ─── Type-level assertion helper ──────────────────────────────
// AssertEqual<T, U> resolves to `true` only when T and U are exactly
// the same type. Assign it to `true` — if the types differ, you get
// a compile error (never is not assignable to true).

type AssertEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? true : never) : never;

const ok: true = true;

// ─── IsString ──────────────────────────────

describe("IsString", () => {
  it("returns true for string", () => {
    const check: AssertEqual<IsString<string>, true> = ok;
    expect(check).toBe(true);
  });

  it("returns false for number", () => {
    const check: AssertEqual<IsString<number>, false> = ok;
    expect(check).toBe(true);
  });

  it("returns false for boolean", () => {
    const check: AssertEqual<IsString<boolean>, false> = ok;
    expect(check).toBe(true);
  });

  it("returns false for object", () => {
    const check: AssertEqual<IsString<{ name: string }>, false> = ok;
    expect(check).toBe(true);
  });
});

// ─── IsNumber ──────────────────────────────

describe("IsNumber", () => {
  it("returns true for number literal", () => {
    const check: AssertEqual<IsNumber<42>, true> = ok;
    expect(check).toBe(true);
  });

  it("returns true for number", () => {
    const check: AssertEqual<IsNumber<number>, true> = ok;
    expect(check).toBe(true);
  });

  it("returns false for boolean", () => {
    const check: AssertEqual<IsNumber<boolean>, false> = ok;
    expect(check).toBe(true);
  });

  it("returns false for string", () => {
    const check: AssertEqual<IsNumber<string>, false> = ok;
    expect(check).toBe(true);
  });
});

// ─── getMessage (runtime function with conditional-style overloads) ──

describe("getMessage", () => {
  it("returns correct type and value for string input", () => {
    const result = getMessage("hello");
    // The type system knows this is `String: ${string}`, not just `string`
    const _typed: `String: ${string}` = result;
    expect(result).toBe("String: hello");
  });

  it("returns correct type and value for number input", () => {
    const result = getMessage(42);
    // The type system knows this is `Number: ${number}`, not just `string`
    const _typed: `Number: ${number}` = result;
    expect(result).toBe("Number: 42");
  });
});
