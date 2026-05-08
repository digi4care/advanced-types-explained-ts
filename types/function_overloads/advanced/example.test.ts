import { describe, expect, it } from "vitest";
import {
  assertionProcess,
  compose,
  createShape,
  dirtyProcess,
  identity,
  process,
  unionProcess,
  wrap,
} from "./example.js";

// ─── Don't: `any` return type ──────────────────────────────

describe("dirtyProcess (anti-pattern)", () => {
  it("returns any — no type safety at compile time", () => {
    // The implementation is correct at runtime, but the type system can't verify usage.
    expect(dirtyProcess("hello")).toBe(5);
    expect(dirtyProcess(42)).toBe(true);
    expect(dirtyProcess(true)).toBe(null);
  });
});

// ─── Don't: Union params lose input→output relationship ──────────────────────────────

describe("unionProcess (anti-pattern)", () => {
  it("returns number|boolean|null for every call — no narrowing", () => {
    // Both calls return `number | boolean | null` — caller must narrow manually.
    const stringResult = unionProcess("hello");
    const numberResult = unionProcess(42);

    expect(stringResult).toBe(5);
    expect(numberResult).toBe(true);
  });
});

// ─── Don't: `as` assertions at every call site ──────────────────────────────

describe("assertionProcess (anti-pattern)", () => {
  it("requires assertions at call sites to get specific types", () => {
    // Without overloads, callers must do:
    //   const len = assertionProcess("hello") as number;
    //   const bool = assertionProcess(42) as boolean;
    // Each `as` is a promise that can break silently.
    expect(assertionProcess("hello")).toBe(5);
    expect(assertionProcess(42)).toBe(true);
  });
});

// ─── Do: Function overloads ──────────────────────────────

describe("process (overloaded)", () => {
  it("returns number when given string", () => {
    const result: number = process("hello");
    expect(result).toBe(5);
  });

  it("returns boolean when given number", () => {
    const result: boolean = process(42);
    expect(result).toBe(true);
  });

  it("returns false for non-positive numbers", () => {
    expect(process(0)).toBe(false);
    expect(process(-1)).toBe(false);
  });

  it("computes string length correctly", () => {
    expect(process("")).toBe(0);
    expect(process("abc")).toBe(3);
  });
});

// ─── Do: compose() with overloads ──────────────────────────────

describe("compose (overloaded)", () => {
  const addOne = (n: number): number => n + 1;
  const numToString = (n: number): string => String(n);
  const stringToLen = (s: string): number => s.length;
  const double = (n: number): number => n * 2;

  it("compose(fn) returns a function with matching signature", () => {
    const fn = compose(addOne);
    // Type: (a: number) => number
    expect(fn(5)).toBe(6);
    expect(fn(0)).toBe(1);
  });

  it("compose(f, g) chains types: number → string", () => {
    const fn = compose(addOne, numToString);
    // Type: (a: number) => string
    expect(fn(5)).toBe("6");
    expect(fn(0)).toBe("1");
  });

  it("compose(f, g, h) chains types: number → string → number", () => {
    const fn = compose(addOne, numToString, stringToLen);
    // Type: (a: number) => number
    // addOne(9)=10, numToString(10)="10", stringToLen("10")=2
    expect(fn(9)).toBe(2);
    // addOne(0)=1, numToString(1)="1", stringToLen("1")=1
    expect(fn(0)).toBe(1);
  });

  it("compose with different functions still chains correctly", () => {
    const fn = compose(double, addOne);
    // double(3)=6, addOne(6)=7
    expect(fn(3)).toBe(7);
  });

  it("three-arg compose with doubling", () => {
    const fn = compose(addOne, double, numToString);
    // addOne(3)=4, double(4)=8, numToString(8)="8"
    expect(fn(3)).toBe("8");
  });
});

// ─── Do: When generics beat overloads ──────────────────────────────

describe("identity (generic)", () => {
  it("returns the same value unchanged", () => {
    expect(identity("hello")).toBe("hello");
    expect(identity(42)).toBe(42);
    expect(identity(true)).toBe(true);
  });

  it("preserves the type — no overloads needed", () => {
    const str: string = identity("test");
    const num: number = identity(99);
    expect(str).toBe("test");
    expect(num).toBe(99);
  });
});

describe("wrap (generic)", () => {
  it("wraps any value in an object", () => {
    expect(wrap("hello")).toEqual({ value: "hello" });
    expect(wrap(42)).toEqual({ value: 42 });
  });
});

// ─── Do: createShape overloads ──────────────────────────────

describe("createShape (overloaded)", () => {
  it("creates a circle with correct type", () => {
    const circle = createShape("circle", { radius: 5 });
    expect(circle).toEqual({ kind: "circle", radius: 5 });
    expect(circle.kind).toBe("circle");
  });

  it("creates a rectangle with correct type", () => {
    const rect = createShape("rect", { width: 10, height: 20 });
    expect(rect).toEqual({ kind: "rect", width: 10, height: 20 });
    expect(rect.kind).toBe("rect");
  });
});
