import { describe, expect, it } from "vitest";
import { first, logLength, longestString, pair } from "./example.js";

describe("first — generic array access", () => {
  it("returns the first element of a number array", () => {
    expect(first([1, 2, 3])).toBe(1);
  });

  it("returns the first element of a string array", () => {
    expect(first(["a", "b", "c"])).toBe("a");
  });

  it("returns undefined for an empty array", () => {
    expect(first([] as number[])).toBeUndefined();
  });

  it("preserves element type (not any)", () => {
    const result = first(["hello"]);
    // TypeScript knows this is string | undefined, not any
    if (result !== undefined) {
      expect(result.toUpperCase()).toBe("HELLO");
    }
  });
});

describe("longestString — constrained generic", () => {
  it("returns the longer string", () => {
    expect(longestString("hello", "hi")).toBe("hello");
  });

  it("returns the first when equal length", () => {
    expect(longestString("abc", "xyz")).toBe("abc");
  });

  it("works with literal types", () => {
    const result = longestString("typescript", "ts");
    expect(result).toBe("typescript");
  });
});

describe("pair — multiple type parameters", () => {
  it("creates a typed tuple from two different types", () => {
    const result = pair("age", 25);
    expect(result).toEqual(["age", 25]);
  });

  it("works with same types", () => {
    const result = pair("hello", "world");
    expect(result).toEqual(["hello", "world"]);
  });

  it("works with boolean and null", () => {
    const result = pair(true, null);
    expect(result).toEqual([true, null]);
  });
});

describe("logLength — constrained to HasLength", () => {
  it("returns length of a string", () => {
    expect(logLength("hello")).toBe(5);
  });

  it("returns length of an array", () => {
    expect(logLength([1, 2, 3])).toBe(3);
  });

  it("returns length of an empty string", () => {
    expect(logLength("")).toBe(0);
  });
});
