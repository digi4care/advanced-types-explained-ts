import { describe, expect, it } from "vitest";
import type { Admin, ApiResponse, Shape } from "./example.js";
import { area, createAdmin, exhaustiveArea, format, handleResponse, shout } from "./example.js";

describe("format — union parameter", () => {
  it("returns the string as-is when given a string", () => {
    expect(format("hello")).toBe("hello");
  });

  it("formats a number to 2 decimal places", () => {
    expect(format(Math.PI)).toBe("3.14");
  });

  it("formats an integer", () => {
    expect(format(42)).toBe("42.00");
  });
});

describe("shout — typeof narrowing", () => {
  it("uppercases a string", () => {
    expect(shout("hey")).toBe("HEY");
  });

  it("stringifies a number", () => {
    expect(shout(42)).toBe("42");
  });
});

describe("handleResponse — discriminated union", () => {
  it("returns data from a success response", () => {
    const ok: ApiResponse = { status: "success", data: "done" };
    expect(handleResponse(ok)).toBe("done");
  });

  it("returns error from an error response", () => {
    const err: ApiResponse = { status: "error", error: "not found" };
    expect(handleResponse(err)).toBe("not found");
  });
});

describe("createAdmin — intersection type", () => {
  it("creates an admin with all fields", () => {
    const admin = createAdmin("Alice");
    expect(admin.name).toBe("Alice");
    expect(admin.role).toBe("admin");
    expect(admin.permissions).toEqual(["read", "write", "delete"]);
    expect(admin.id).toBeDefined();
  });

  it("has the correct type shape", () => {
    const admin: Admin = createAdmin("Bob");
    expect(typeof admin.id).toBe("string");
    expect(admin.role).toBe("admin");
  });
});

describe("area — discriminated union with switch", () => {
  it("calculates circle area", () => {
    const circle: Shape = { kind: "circle", radius: 5 };
    expect(area(circle)).toBeCloseTo(Math.PI * 25, 10);
  });

  it("calculates square area", () => {
    const square: Shape = { kind: "square", size: 4 };
    expect(area(square)).toBe(16);
  });
});

describe("exhaustiveArea — never exhaustiveness check", () => {
  it("handles circle", () => {
    expect(exhaustiveArea({ kind: "circle", radius: 1 })).toBeCloseTo(Math.PI, 10);
  });

  it("handles square", () => {
    expect(exhaustiveArea({ kind: "square", size: 3 })).toBe(9);
  });
});
