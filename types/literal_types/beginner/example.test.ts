import { describe, expect, it } from "vitest";
import type { Direction, HttpError, Role } from "./example.js";
import { assignRole, enableDebug, handleError, move, turn } from "./example.js";

describe("move — string literal union", () => {
  it("accepts a valid direction", () => {
    expect(move("north")).toBe("Moving north");
  });

  it("accepts all four directions", () => {
    const directions: Direction[] = ["north", "south", "east", "west"];
    for (const d of directions) {
      expect(move(d)).toBe(`Moving ${d}`);
    }
  });
});

describe("turn — reuses the same literal type", () => {
  it("turns south", () => {
    expect(turn("south")).toBe("Turning south");
  });
});

describe("handleError — number literal types", () => {
  it("handles 404", () => {
    expect(handleError(404)).toBe("Not Found");
  });

  it("handles 500", () => {
    expect(handleError(500)).toBe("Internal Server Error");
  });

  it("handles all error codes", () => {
    const codes: HttpError[] = [400, 401, 403, 404, 500];
    const expected = [
      "Bad Request",
      "Unauthorized",
      "Forbidden",
      "Not Found",
      "Internal Server Error",
    ];
    for (let i = 0; i < codes.length; i++) {
      expect(handleError(codes[i])).toBe(expected[i]);
    }
  });
});

describe("enableDebug — boolean literal type", () => {
  it("accepts { debug: true }", () => {
    expect(() => enableDebug({ debug: true })).not.toThrow();
  });
});

describe("assignRole — derived from const array", () => {
  it("assigns admin", () => {
    expect(assignRole("admin")).toBe("Assigned: admin");
  });

  it("assigns all roles", () => {
    const roles: Role[] = ["admin", "editor", "viewer"];
    for (const role of roles) {
      expect(assignRole(role)).toBe(`Assigned: ${role}`);
    }
  });
});
