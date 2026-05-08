import { describe, expect, it } from "vitest";
import type { AssertEqual } from "../../test-utils.js";
import {
  createUser,
  type DeepPartial,
  type DeepReadonly,
  type Mutable,
  type User,
} from "./example.js";

// Helper for runtime type assertions
function assertType<T>(_value: AssertEqual<T, true>): void {}

describe("DeepPartial<T>", () => {
  it("makes top-level properties optional", () => {
    type Input = { a: string; b: number };
    type Result = DeepPartial<Input>;
    // Both absent is valid
    const _both: Result = {};
    expect(_both).toEqual({});
  });

  it("makes nested object properties optional", () => {
    type Input = { nested: { x: number; y: number } };
    type Result = DeepPartial<Input>;
    // Can provide just nested.x without nested.y
    const _partial: Result = { nested: { x: 1 } };
    expect(_partial.nested?.x).toBe(1);
  });

  it("handles arrays by making element types deep partial", () => {
    type Input = { items: Array<{ id: number; label: string }> };
    type Result = DeepPartial<Input>;
    const _value: Result = { items: [{ id: 1 }] };
    expect(_value.items?.[0]?.id).toBe(1);
  });

  it("preserves function types as-is", () => {
    type Input = { callback: (x: number) => string };
    type Result = DeepPartial<Input>;
    // callback becomes optional at top level, but its type is unchanged
    const _fn: Result["callback"] = undefined as Result["callback"];
    expect(_fn).toBeUndefined();
  });

  it("leaves primitives as-is (just optional wrapper)", () => {
    type Result = DeepPartial<{ n: number; s: string }>;
    const _val: Result = { n: 42, s: "hi" };
    expect(_val.n).toBe(42);
  });

  it("type-level: deeply optional User profile", () => {
    type Patch = DeepPartial<User>;
    const _ok: Patch = {
      profile: { preferences: { theme: "light" } },
    };
    expect(_ok.profile?.preferences?.theme).toBe("light");
  });
});

describe("DeepReadonly<T>", () => {
  it("makes top-level properties readonly", () => {
    type Result = DeepReadonly<{ a: string; b: number }>;
    const _val: Result = { a: "x", b: 1 };
    // _val.a = "y"; // would be a type error
    expect(_val.a).toBe("x");
  });

  it("makes nested properties readonly", () => {
    type Result = DeepReadonly<{ nested: { x: number } }>;
    const _val: Result = { nested: { x: 1 } };
    // _val.nested.x = 2; // type error
    expect(_val.nested.x).toBe(1);
  });

  it("uses ReadonlyArray for arrays", () => {
    type Result = DeepReadonly<{ items: string[] }>;
    const _val: Result = { items: ["a", "b"] as readonly string[] };
    // _val.items.push("c"); // type error — ReadonlyArray
    expect(_val.items[0]).toBe("a");
  });

  it("preserves function types", () => {
    type Input = { fn: (x: number) => string };
    type Result = DeepReadonly<Input>;
    const _fn: Result["fn"] = (x) => String(x);
    expect(_fn(5)).toBe("5");
  });
});

describe("Mutable<T>", () => {
  it("strips readonly from top-level properties", () => {
    type Frozen = { readonly a: string; readonly b: number };
    type Result = Mutable<Frozen>;
    // Verify it's not readonly — assignable to mutable object
    const _val: Result = { a: "x", b: 1 };
    _val.a = "y";
    _val.b = 2;
    expect(_val.a).toBe("y");
    expect(_val.b).toBe(2);
  });

  it("is single-level only — does NOT recurse", () => {
    type Nested = { readonly outer: { readonly inner: string } };
    type Result = Mutable<Nested>;
    // `outer` is now mutable, but `inner` is still readonly
    const _val: Result = { outer: { inner: "x" } };
    _val.outer = { inner: "y" }; // OK — outer is mutable
    // _val.outer.inner = "z";   // Error — inner still readonly
    expect(_val.outer.inner).toBe("y");
  });

  it("type-level assertion: Mutable removes readonly", () => {
    type Frozen = { readonly x: number };
    type Unfrozen = Mutable<Frozen>;
    // If Unfrozen is { x: number } (no readonly), this compiles:
    type _check = AssertEqual<Unfrozen, { x: number }>;
    assertType<_check>(true);
    expect(true).toBe(true);
  });
});

describe("createUser", () => {
  it("creates a user with all defaults", () => {
    const user = createUser();
    expect(user.profile.name).toBe("Anonymous");
    expect(user.profile.preferences.theme).toBe("dark");
    expect(user.profile.preferences.language).toBe("en");
    expect(user.tags).toEqual([]);
  });

  it("deeply merges partial input", () => {
    const user = createUser({
      profile: { preferences: { theme: "light" } },
    });
    expect(user.profile.name).toBe("Anonymous");
    expect(user.profile.preferences.theme).toBe("light");
    expect(user.profile.preferences.language).toBe("en");
  });

  it("accepts full overrides", () => {
    const user = createUser({
      id: "custom-id",
      profile: {
        name: "Alice",
        email: "alice@example.com",
        preferences: { theme: "light", language: "fr" },
      },
      tags: ["admin"],
    });
    expect(user.id).toBe("custom-id");
    expect(user.profile.name).toBe("Alice");
    expect(user.profile.preferences.language).toBe("fr");
    expect(user.tags).toEqual(["admin"]);
  });
});
