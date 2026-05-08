import { describe, expect, it } from "vitest";
import type { Bird, Fish, Shape } from "./example.js";
import {
  describeShape,
  describeValue,
  formatError,
  getArea,
  getLength,
  getName,
  len,
  move,
} from "./example.js";

describe("len — typeof narrowing", () => {
  it("returns length of a string", () => {
    expect(len("hello")).toBe(5);
  });

  it("returns digit count of a number", () => {
    expect(len(42)).toBe(2);
  });

  it("handles single digit", () => {
    expect(len(7)).toBe(1);
  });
});

describe("getName — optional field handling", () => {
  it("returns the name when present", () => {
    expect(getName({ name: "Alice" })).toBe("Alice");
  });

  it("returns default when name is undefined", () => {
    expect(getName({})).toBe("anonymous");
  });
});

describe("describeValue — typeof with multiple branches", () => {
  it("describes a string", () => {
    expect(describeValue("hi")).toBe("string: hi");
  });

  it("describes a number", () => {
    expect(describeValue(42)).toBe("number: 42");
  });

  it("describes a boolean", () => {
    expect(describeValue(true)).toBe("boolean: true");
  });
});

describe("formatError — instanceof narrowing", () => {
  it("extracts message from Error", () => {
    expect(formatError(new Error("oops"))).toBe("oops");
  });

  it("returns string as-is", () => {
    expect(formatError("not found")).toBe("not found");
  });
});

describe("move — `in` operator narrowing", () => {
  it("handles Fish", () => {
    const fish: Fish = { swim: () => "swimming" };
    expect(move(fish)).toBe("swimming");
  });

  it("handles Bird", () => {
    const bird: Bird = { fly: () => "flying" };
    expect(move(bird)).toBe("flying");
  });
});

describe("getLength — truthiness narrowing", () => {
  it("returns string length when non-null", () => {
    expect(getLength("hello")).toBe(5);
  });

  it("returns 0 for null", () => {
    expect(getLength(null)).toBe(0);
  });

  it("returns 0 for empty string", () => {
    expect(getLength("")).toBe(0);
  });
});

describe("getArea — discriminated union narrowing", () => {
  it("calculates circle area", () => {
    const circle: Shape = { type: "circle", radius: 5 };
    expect(getArea(circle)).toBeCloseTo(Math.PI * 25, 10);
  });

  it("calculates rectangle area", () => {
    const rect: Shape = { type: "rectangle", width: 3, height: 4 };
    expect(getArea(rect)).toBe(12);
  });

  it("calculates triangle area", () => {
    const tri: Shape = { type: "triangle", base: 6, height: 3 };
    expect(getArea(tri)).toBe(9);
  });
});

describe("describeShape — switch narrowing", () => {
  it("describes a circle", () => {
    expect(describeShape({ type: "circle", radius: 5 })).toBe("Circle(r=5)");
  });

  it("describes a rectangle", () => {
    expect(describeShape({ type: "rectangle", width: 3, height: 4 })).toBe("Rectangle(3x4)");
  });

  it("describes a triangle", () => {
    expect(describeShape({ type: "triangle", base: 6, height: 3 })).toBe("Triangle(base=6, h=3)");
  });
});
