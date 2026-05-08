import { describe, expect, it } from "vitest";
import { isNumber, isString, processValue } from "./example.js";

describe("isString", () => {
  it("returns true for strings", () => {
    expect(isString("hello")).toBe(true);
    expect(isString("")).toBe(true);
  });

  it("returns false for non-strings", () => {
    expect(isString(42)).toBe(false);
    expect(isString(null)).toBe(false);
    expect(isString(undefined)).toBe(false);
  });
});

describe("isNumber", () => {
  it("returns true for numbers", () => {
    expect(isNumber(42)).toBe(true);
    expect(isNumber(0)).toBe(true);
    expect(isNumber(3.14)).toBe(true);
  });

  it("returns false for non-numbers", () => {
    expect(isNumber("hello")).toBe(false);
    expect(isNumber(null)).toBe(false);
  });
});

describe("processValue", () => {
  it("uppercases strings", () => {
    expect(processValue("hello")).toBe("HELLO");
  });

  it("formats numbers to 2 decimal places", () => {
    expect(processValue(42)).toBe("42.00");
    expect(processValue(Math.PI)).toBe("3.14");
  });

  it("converts other values to string", () => {
    expect(processValue(null)).toBe("null");
    expect(processValue(undefined)).toBe("undefined");
    expect(processValue(true)).toBe("true");
  });
});
