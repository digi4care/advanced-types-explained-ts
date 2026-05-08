import { describe, expect, it } from "vitest";
import { area } from "./example.js";

describe("discriminated unions — beginner", () => {
  it("computes the area of a circle", () => {
    const shape = { kind: "circle" as const, radius: 3 };
    expect(area(shape)).toBeCloseTo(Math.PI * 9);
  });

  it("computes the area of a square", () => {
    const shape = { kind: "square" as const, size: 5 };
    expect(area(shape)).toBe(25);
  });

  it("computes the area of a rectangle", () => {
    const shape = { kind: "rectangle" as const, width: 4, height: 7 };
    expect(area(shape)).toBe(28);
  });
});
