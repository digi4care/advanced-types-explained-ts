import { describe, expect, it } from "vitest";
import {
  type ApiResponse,
  assertDefined,
  assertNever,
  assertString,
  CleanSDK,
  DirtySDK,
  dirtyParse,
  getResponseInfo,
  handleStatus,
  isNamedObject,
  isString,
  type Status,
  safeParse,
} from "./example.js";

// ─── Don't: Type assertions hide bugs ──────────────────────────────

describe("dirtyParse (anti-pattern)", () => {
  it("returns garbage when input is wrong — no validation", () => {
    // `as` doesn't validate — it lies to TypeScript.
    const result = dirtyParse("not an object");
    // Runtime value is a string, but the type says it's { name, age }.
    // Accessing .name gives undefined, not a string.
    expect(typeof result).toBe("string");
  });

  it("returns the actual object when it happens to match", () => {
    const result = dirtyParse({ name: "Alice", age: 30 });
    expect(result).toEqual({ name: "Alice", age: 30 });
  });
});

describe("DirtySDK (anti-pattern)", () => {
  it("returns undefined as a string when not logged in", () => {
    const sdk = new DirtySDK();
    // No login — loggedInUserId is undefined.
    // The `!` hides it, so we get "user:undefined" instead of a type error.
    const profile = sdk.getUserProfile();
    expect(profile).toBe("user:undefined");
  });

  it("works correctly after login", () => {
    const sdk = new DirtySDK();
    sdk.login("abc");
    expect(sdk.getUserProfile()).toBe("user:abc");
  });
});

// ─── Do: Type guards narrow safely ──────────────────────────────

describe("isString", () => {
  it("returns true for strings", () => {
    expect(isString("hello")).toBe(true);
  });

  it("returns false for numbers", () => {
    expect(isString(42)).toBe(false);
  });

  it("returns false for null", () => {
    expect(isString(null)).toBe(false);
  });

  it("returns false for undefined", () => {
    expect(isString(undefined)).toBe(false);
  });

  it("returns false for objects", () => {
    expect(isString({})).toBe(false);
  });

  it("narrows the type in the true branch", () => {
    const val: unknown = "hello";
    if (isString(val)) {
      // TypeScript knows val is string here — toUpperCase is safe.
      expect(val.toUpperCase()).toBe("HELLO");
    } else {
      // Should not reach here.
      expect.unreachable("Expected val to be a string");
    }
  });
});

describe("isNamedObject", () => {
  it("returns true for objects with a name property", () => {
    expect(isNamedObject({ name: "Alice" })).toBe(true);
  });

  it("returns false for objects without name", () => {
    expect(isNamedObject({ age: 30 })).toBe(false);
  });

  it("returns false for null", () => {
    expect(isNamedObject(null)).toBe(false);
  });

  it("returns false for strings", () => {
    expect(isNamedObject("Alice")).toBe(false);
  });

  it("narrows to { name: string } in the true branch", () => {
    const val: unknown = { name: "Bob", extra: 123 };
    if (isNamedObject(val)) {
      expect(val.name).toBe("Bob");
    }
  });
});

// ─── Do: Assertion functions ──────────────────────────────

describe("assertDefined", () => {
  it("does not throw for defined values", () => {
    expect(() => assertDefined("hello")).not.toThrow();
  });

  it("does not throw for falsy but defined values", () => {
    expect(() => assertDefined(0)).not.toThrow();
    expect(() => assertDefined("")).not.toThrow();
    expect(() => assertDefined(false)).not.toThrow();
  });

  it("throws for undefined", () => {
    expect(() => assertDefined(undefined)).toThrow("Expected value to be defined");
  });

  it("throws for null", () => {
    expect(() => assertDefined(null)).toThrow("Expected value to be defined");
  });

  it("throws with custom message", () => {
    expect(() => assertDefined(undefined, "Custom error")).toThrow("Custom error");
  });

  it("narrows the type after the call", () => {
    const val: string | undefined = "exists";
    assertDefined(val);
    // TypeScript knows val is string here — .length is safe without `!`.
    expect(val.length).toBe(6);
  });
});

describe("assertString", () => {
  it("does not throw for strings", () => {
    expect(() => assertString("hello")).not.toThrow();
  });

  it("throws for numbers", () => {
    expect(() => assertString(42)).toThrow("Expected string, got number");
  });

  it("throws for null", () => {
    expect(() => assertString(null)).toThrow("Expected string, got object");
  });

  it("throws for undefined", () => {
    expect(() => assertString(undefined)).toThrow("Expected string, got undefined");
  });

  it("narrows unknown to string after the call", () => {
    const val: unknown = "test";
    assertString(val);
    // TypeScript knows val is string here.
    expect(val.toUpperCase()).toBe("TEST");
  });
});

// ─── Do: assertNever exhaustive check ──────────────────────────────

describe("assertNever", () => {
  it("throws when called at runtime (should never happen in correct code)", () => {
    // Simulate what happens if a new union member slips through.
    expect(() => assertNever("unexpected" as never)).toThrow(
      "Unhandled discriminated union member",
    );
  });
});

// ─── Do: Class assertion functions ──────────────────────────────

describe("CleanSDK", () => {
  it("throws when calling getUserProfile before login", () => {
    const sdk = new CleanSDK();
    expect(() => sdk.getUserProfile()).toThrow("User must be logged in");
  });

  it("throws when calling updateProfile before login", () => {
    const sdk = new CleanSDK();
    expect(() => sdk.updateProfile("data")).toThrow("User must be logged in");
  });

  it("returns correct profile after login", () => {
    const sdk = new CleanSDK();
    sdk.login("user-42");
    expect(sdk.getUserProfile()).toBe("user:user-42");
  });

  it("allows updateProfile after login", () => {
    const sdk = new CleanSDK();
    sdk.login("user-99");
    // Should not throw — assertion passes.
    expect(() => sdk.updateProfile("new data")).not.toThrow();
  });
});

// ─── Do: Discriminated union narrowing ──────────────────────────────

describe("getResponseInfo", () => {
  it("extracts data from success response", () => {
    const response: ApiResponse = { type: "success", data: "It worked!" };
    expect(getResponseInfo(response)).toBe("It worked!");
  });

  it("extracts message from error response", () => {
    const response: ApiResponse = { type: "error", message: "Something failed" };
    expect(getResponseInfo(response)).toBe("Something failed");
  });
});

describe("handleStatus", () => {
  it("handles loading", () => {
    expect(handleStatus("loading")).toBe("Loading...");
  });

  it("handles success", () => {
    expect(handleStatus("success")).toBe("Done!");
  });

  it("handles error", () => {
    expect(handleStatus("error")).toBe("Something went wrong");
  });

  it("covers all Status values exhaustively", () => {
    const statuses: Status[] = ["loading", "success", "error"];
    const results = statuses.map(handleStatus);
    expect(results).toEqual(["Loading...", "Done!", "Something went wrong"]);
  });
});

// ─── Do: Safe parse with runtime validation ──────────────────────────────

describe("safeParse", () => {
  it("parses a valid object", () => {
    const result = safeParse({ name: "Alice", age: 30 });
    expect(result).toEqual({ name: "Alice", age: 30 });
  });

  it("throws for non-objects", () => {
    expect(() => safeParse("string")).toThrow("Expected an object");
    expect(() => safeParse(42)).toThrow("Expected an object");
    expect(() => safeParse(null)).toThrow("Expected an object");
  });

  it("throws when name is missing or not a string", () => {
    expect(() => safeParse({ age: 30 })).toThrow("Expected name to be a string");
    expect(() => safeParse({ name: 123, age: 30 })).toThrow("Expected name to be a string");
  });

  it("throws when age is missing or not a number", () => {
    expect(() => safeParse({ name: "Alice" })).toThrow("Expected age to be a number");
    expect(() => safeParse({ name: "Alice", age: "30" })).toThrow("Expected age to be a number");
  });
});
