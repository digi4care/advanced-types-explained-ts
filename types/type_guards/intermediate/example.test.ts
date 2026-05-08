import { describe, expect, it } from "vitest";
import {
  type ApiResponse,
  assertNonNull,
  assertString,
  getBadHost,
  handleBadInput,
  isNonNull,
  isString,
  isSuccessResponse,
  safeParse,
  type User,
} from "./example.js";

// ─── Type-level helpers for assertions ──────────────────────────────────────────

/** Assert that two types are exactly equal (compiles only when they match). */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── isString ───────────────────────────────────────────────────────────────────

describe("isString", () => {
  it("returns true for strings", () => {
    expect(isString("hello")).toBe(true);
    expect(isString("")).toBe(true);
  });

  it("returns false for non-strings", () => {
    expect(isString(42)).toBe(false);
    expect(isString(null)).toBe(false);
    expect(isString(undefined)).toBe(false);
    expect(isString({})).toBe(false);
  });

  it("narrows the type in the true branch", () => {
    const val: unknown = "hello";
    if (isString(val)) {
      const _check: AssertEqual<typeof val, string> = ok;
      expect(val.toUpperCase()).toBe("HELLO");
      expect(_check).toBe(true);
    }
  });
});

// ─── isNonNull ──────────────────────────────────────────────────────────────────

describe("isNonNull", () => {
  it("returns true for non-null values", () => {
    expect(isNonNull("hello")).toBe(true);
    expect(isNonNull(0)).toBe(true);
    expect(isNonNull(false)).toBe(true);
    expect(isNonNull({})).toBe(true);
  });

  it("returns false for null and undefined", () => {
    expect(isNonNull(null)).toBe(false);
    expect(isNonNull(undefined)).toBe(false);
  });

  it("narrows the type, stripping null and undefined", () => {
    const val: string | null = "hello";
    if (isNonNull(val)) {
      const _check: AssertEqual<typeof val, string> = ok;
      expect(val.length).toBe(5);
      expect(_check).toBe(true);
    }
  });

  it("narrows with generic types", () => {
    const val: number | undefined = 42;
    if (isNonNull(val)) {
      const _check: AssertEqual<typeof val, number> = ok;
      expect(val.toFixed(0)).toBe("42");
      expect(_check).toBe(true);
    }
  });
});

// ─── assertString ───────────────────────────────────────────────────────────────

describe("assertString", () => {
  it("does not throw for strings", () => {
    expect(() => assertString("hello")).not.toThrow();
    expect(() => assertString("")).not.toThrow();
  });

  it("throws TypeError for non-strings", () => {
    expect(() => assertString(42)).toThrow(TypeError);
    expect(() => assertString(null)).toThrow(TypeError);
    expect(() => assertString(undefined)).toThrow(TypeError);
  });

  it("uses custom message when provided", () => {
    expect(() => assertString(42, "need a string!")).toThrow("need a string!");
  });

  it("includes type info in default message", () => {
    expect(() => assertString(42)).toThrow(/Expected string, got number/);
  });

  it("narrows the type after assertion", () => {
    const val: unknown = "world";
    assertString(val);
    const _check: AssertEqual<typeof val, string> = ok;
    expect(val.toUpperCase()).toBe("WORLD");
    expect(_check).toBe(true);
  });
});

// ─── assertNonNull ──────────────────────────────────────────────────────────────

describe("assertNonNull", () => {
  it("does not throw for non-null values", () => {
    expect(() => assertNonNull("hello")).not.toThrow();
    expect(() => assertNonNull(0)).not.toThrow();
    expect(() => assertNonNull(false)).not.toThrow();
  });

  it("throws TypeError for null", () => {
    expect(() => assertNonNull(null)).toThrow(TypeError);
  });

  it("throws TypeError for undefined", () => {
    expect(() => assertNonNull(undefined)).toThrow(TypeError);
  });

  it("uses custom message when provided", () => {
    expect(() => assertNonNull(null, "required field")).toThrow("required field");
  });

  it("narrows the type, stripping null and undefined", () => {
    const val: string | null = "hello";
    assertNonNull(val);
    const _check: AssertEqual<typeof val, string> = ok;
    expect(val.length).toBe(5);
    expect(_check).toBe(true);
  });

  it("narrows generic types", () => {
    const val: number | undefined = 42;
    assertNonNull(val);
    const _check: AssertEqual<typeof val, number> = ok;
    expect(val.toFixed(0)).toBe("42");
    expect(_check).toBe(true);
  });
});

// ─── isSuccessResponse ─────────────────────────────────────────────────────────

describe("isSuccessResponse", () => {
  it("returns true for success responses", () => {
    const res: ApiResponse<string> = { status: "success", data: "ok" };
    expect(isSuccessResponse(res)).toBe(true);
  });

  it("returns false for error responses", () => {
    const res: ApiResponse<string> = {
      status: "error",
      message: "failed",
    };
    expect(isSuccessResponse(res)).toBe(false);
  });

  it("narrows to SuccessResponse in the true branch", () => {
    const res: ApiResponse<User> = {
      status: "success",
      data: { name: "Alice", age: 30 },
    };
    if (isSuccessResponse(res)) {
      const _check: AssertEqual<typeof res, { status: "success"; data: User }> = ok;
      expect(res.data.name).toBe("Alice");
      expect(_check).toBe(true);
    }
  });

  it("narrows to ErrorResponse in the false branch", () => {
    const res: ApiResponse<User> = {
      status: "error",
      message: "not found",
    };
    if (!isSuccessResponse(res)) {
      const _check: AssertEqual<typeof res, { status: "error"; message: string }> = ok;
      expect(res.message).toBe("not found");
      expect(_check).toBe(true);
    }
  });
});

// ─── safeParse ──────────────────────────────────────────────────────────────────

describe("safeParse", () => {
  it("parses a valid User object", () => {
    const result = safeParse({ name: "Alice", age: 30 });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toEqual({ name: "Alice", age: 30 });
    }
  });

  it("rejects missing fields", () => {
    const result = safeParse({ name: "Alice" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("Invalid User shape");
    }
  });

  it("rejects wrong types", () => {
    const result = safeParse({ name: 42, age: "thirty" });
    expect(result.ok).toBe(false);
  });

  it("rejects null input", () => {
    const result = safeParse(null);
    expect(result.ok).toBe(false);
  });

  it("rejects non-object input", () => {
    const result = safeParse("not an object");
    expect(result.ok).toBe(false);
  });
});

// ─── Don't patterns: demonstrating bad behavior ─────────────────────────────────

describe("don't patterns (unsafe casts)", () => {
  it("handleBadInput crashes on wrong shape at runtime", () => {
    // The `as User` cast compiles but crashes at runtime
    expect(() => handleBadInput(42)).toThrow();
  });

  it("getBadHost crashes when host is undefined", () => {
    // The `!` assertion compiles but crashes when host is missing
    expect(() => getBadHost({})).toThrow();
  });
});
