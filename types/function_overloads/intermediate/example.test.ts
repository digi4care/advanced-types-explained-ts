import { describe, expect, it } from "vitest";
import { createShape, process, type Shape } from "./example.js";

type AssertEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? true : false) : false;

describe("function overloads", () => {
  describe("process", () => {
    it("returns number for string input", () => {
      const result = process("hello");
      expect(result).toBe(5);

      // Type-level assertion: process("hello") is number
      const _check: AssertEqual<typeof result, number> = true;
      expect(_check).toBe(true);
    });

    it("returns boolean for number input", () => {
      const result = process(42);
      expect(result).toBe(true);

      const _check: AssertEqual<typeof result, boolean> = true;
      expect(_check).toBe(true);
    });

    it("returns false for zero", () => {
      expect(process(0)).toBe(false);
    });

    it("returns false for negative", () => {
      expect(process(-1)).toBe(false);
    });

    it("returns length of empty string", () => {
      expect(process("")).toBe(0);
    });
  });

  describe("createShape", () => {
    it("creates a circle with correct type", () => {
      const shape = createShape("circle", { radius: 5 });
      expect(shape).toEqual({ kind: "circle", radius: 5 });

      const _check: AssertEqual<typeof shape, { kind: "circle"; radius: number }> = true;
      expect(_check).toBe(true);
    });

    it("creates a rectangle with correct type", () => {
      const shape = createShape("rectangle", { width: 10, height: 4 });
      expect(shape).toEqual({ kind: "rectangle", width: 10, height: 4 });

      const _check: AssertEqual<
        typeof shape,
        { kind: "rectangle"; width: number; height: number }
      > = true;
      expect(_check).toBe(true);
    });

    it("creates a triangle with correct type", () => {
      const shape = createShape("triangle", { base: 6, height: 3 });
      expect(shape).toEqual({ kind: "triangle", base: 6, height: 3 });

      const _check: AssertEqual<typeof shape, { kind: "triangle"; base: number; height: number }> =
        true;
      expect(_check).toBe(true);
    });

    it("produces values assignable to Shape union", () => {
      const circle: Shape = createShape("circle", { radius: 1 });
      const rect: Shape = createShape("rectangle", { width: 2, height: 3 });
      const tri: Shape = createShape("triangle", { base: 4, height: 5 });

      expect([circle, rect, tri].map((s) => s.kind)).toEqual(["circle", "rectangle", "triangle"]);
    });
  });
});
