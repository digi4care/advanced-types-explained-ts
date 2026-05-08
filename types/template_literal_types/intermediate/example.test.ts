import { describe, expect, it } from "vitest";
import {
  type AddPrefixToKeys,
  type ApiUser,
  addPrefixedKeys,
  type CleanApiUser,
  type RemovePrefix,
  type RemovePrefixFromKeys,
  removePrefixedKeys,
  stripPrefix,
  type User,
} from "./example.js";

// ─── Type-level assertion helper ─────────────────────────────────

/** Assert two types are exactly equal. Only compiles when T matches Expected. */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── Type-level tests ────────────────────────────────────────────

describe("RemovePrefix — type-level string stripping", () => {
  it("strips matching prefix", () => {
    const _check: AssertEqual<RemovePrefix<"api_name", "api_">, "name"> = ok;
    expect(_check).toBe(true);
  });

  it("returns unchanged when prefix doesn't match", () => {
    const _check: AssertEqual<RemovePrefix<"name", "api_">, "name"> = ok;
    expect(_check).toBe(true);
  });

  it("strips only first occurrence of prefix", () => {
    const _check: AssertEqual<RemovePrefix<"api_api_key", "api_">, "api_key"> = ok;
    expect(_check).toBe(true);
  });

  it("works with empty prefix", () => {
    const _check: AssertEqual<RemovePrefix<"hello", "">, "hello"> = ok;
    expect(_check).toBe(true);
  });

  it("returns empty string when prefix equals the whole string", () => {
    const _check: AssertEqual<RemovePrefix<"api_", "api_">, ""> = ok;
    expect(_check).toBe(true);
  });
});

describe("RemovePrefixFromKeys — type-level key remapping", () => {
  it("strips prefix from all matching keys", () => {
    type Input = { api_name: string; api_email: string };
    type Expected = { name: string; email: string };
    const _check: AssertEqual<RemovePrefixFromKeys<Input, "api_">, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("preserves keys that don't match the prefix", () => {
    type Input = { api_name: string; role: string };
    type Expected = { name: string; role: string };
    const _check: AssertEqual<RemovePrefixFromKeys<Input, "api_">, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("preserves value types exactly", () => {
    type Input = { api_count: number; api_active: boolean; api_label: string };
    type Expected = { count: number; active: boolean; label: string };
    const _check: AssertEqual<RemovePrefixFromKeys<Input, "api_">, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("ApiUser → CleanApiUser equals User", () => {
    const _check: AssertEqual<CleanApiUser, User> = ok;
    expect(_check).toBe(true);
  });
});

describe("AddPrefixToKeys — type-level prefix addition", () => {
  it("prepends prefix to all keys", () => {
    type Input = { name: string; age: number };
    type Expected = { db_name: string; db_age: number };
    const _check: AssertEqual<AddPrefixToKeys<Input, "db_">, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("AddPrefix then RemovePrefix round-trips", () => {
    type Original = { x: string; y: number };
    type Prefixed = AddPrefixToKeys<Original, "p_">;
    type RoundTripped = RemovePrefixFromKeys<Prefixed, "p_">;
    const _check: AssertEqual<RoundTripped, Original> = ok;
    expect(_check).toBe(true);
  });

  it("User → ApiUser has correct shape", () => {
    const _check: AssertEqual<ApiUser, { api_name: string; api_email: string; api_age: number }> =
      ok;
    expect(_check).toBe(true);
  });
});

// ─── Runtime tests ───────────────────────────────────────────────

describe("stripPrefix — runtime string stripping", () => {
  it("strips a matching prefix", () => {
    expect(stripPrefix("api_name", "api_")).toBe("name");
  });

  it("returns unchanged when prefix doesn't match", () => {
    expect(stripPrefix("name", "api_")).toBe("name");
  });

  it("handles empty prefix", () => {
    expect(stripPrefix("hello", "")).toBe("hello");
  });

  it("handles prefix equal to whole string", () => {
    expect(stripPrefix("api_", "api_")).toBe("");
  });
});

describe("removePrefixedKeys — runtime key removal", () => {
  it("strips prefix from all matching keys", () => {
    const input = { api_name: "Alice", api_email: "a@b.com" };
    const result = removePrefixedKeys(input, "api_");
    expect(result).toEqual({ name: "Alice", email: "a@b.com" });
  });

  it("preserves keys that don't match the prefix", () => {
    const input = { api_name: "Alice", role: "admin" };
    const result = removePrefixedKeys(input, "api_");
    expect(result).toEqual({ name: "Alice", role: "admin" });
  });

  it("preserves numeric values", () => {
    const input = { api_count: 42 };
    const result = removePrefixedKeys(input, "api_");
    expect(result).toEqual({ count: 42 });
  });

  it("round-trips with addPrefixedKeys", () => {
    const original = { name: "Bob", age: 25 };
    const prefixed = addPrefixedKeys(original, "ns_");
    const restored = removePrefixedKeys(prefixed, "ns_");
    expect(restored).toEqual(original);
  });
});

describe("addPrefixedKeys — runtime prefix addition", () => {
  it("prepends prefix to all keys", () => {
    const input = { name: "Alice", age: 30 };
    const result = addPrefixedKeys(input, "api_");
    expect(result).toEqual({ api_name: "Alice", api_age: 30 });
  });
});
