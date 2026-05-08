import { describe, expect, it } from "vitest";
import type {
  CreateRoute,
  ParseSearchParams,
  RemovePrefix,
  RemovePrefixFromKeys,
  Split,
} from "./example.js";
import { parseSearchParams, removePrefixedKeys, stripPrefix } from "./example.js";

// ─── Type-level assertion helper ─────────────────────────────────

/** Assert two types are exactly equal. Only compiles when T matches Expected. */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── RemovePrefix type-level tests ───────────────────────────────

describe("RemovePrefix (type level)", () => {
  it("strips matching prefix", () => {
    const _check: AssertEqual<RemovePrefix<"maps_longitude", "maps_">, "longitude"> = ok;
    expect(_check).toBe(true);
  });

  it("strips user_ prefix", () => {
    const _check: AssertEqual<RemovePrefix<"user_name", "user_">, "name"> = ok;
    expect(_check).toBe(true);
  });

  it("returns unchanged string when prefix doesn't match", () => {
    const _check: AssertEqual<RemovePrefix<"longitude", "maps_">, "longitude"> = ok;
    expect(_check).toBe(true);
  });

  it("strips single character prefix", () => {
    const _check: AssertEqual<RemovePrefix<"_id", "_">, "id"> = ok;
    expect(_check).toBe(true);
  });

  it("handles empty prefix", () => {
    const _check: AssertEqual<RemovePrefix<"anything", "">, "anything"> = ok;
    expect(_check).toBe(true);
  });
});

// ─── RemovePrefixFromKeys type-level tests ───────────────────────

describe("RemovePrefixFromKeys (type level)", () => {
  it("strips prefix from all keys in an object type", () => {
    type Input = { maps_longitude: number; maps_latitude: number; maps_zoom: number };
    type Expected = { longitude: number; latitude: number; zoom: number };
    const _check: AssertEqual<RemovePrefixFromKeys<Input, "maps_">, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("handles mixed prefixed and non-prefixed keys", () => {
    type Input = { api_name: string; version: number };
    type Expected = { name: string; version: number };
    const _check: AssertEqual<RemovePrefixFromKeys<Input, "api_">, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("preserves all value types exactly", () => {
    type Input = { cfg_count: number; cfg_active: boolean; cfg_label: string };
    type Expected = { count: number; active: boolean; label: string };
    const _check: AssertEqual<RemovePrefixFromKeys<Input, "cfg_">, Expected> = ok;
    expect(_check).toBe(true);
  });
});

// ─── Split type-level tests ──────────────────────────────────────

describe("Split (type level)", () => {
  it("splits by ampersand", () => {
    const _check: AssertEqual<Split<"a&b&c", "&">, ["a", "b", "c"]> = ok;
    expect(_check).toBe(true);
  });

  it("splits by slash", () => {
    const _check: AssertEqual<Split<"api/v1/users", "/">, ["api", "v1", "users"]> = ok;
    expect(_check).toBe(true);
  });

  it("returns single-element tuple for no delimiter", () => {
    const _check: AssertEqual<Split<"hello", "&">, ["hello"]> = ok;
    expect(_check).toBe(true);
  });

  it("handles empty string", () => {
    const _check: AssertEqual<Split<"", "&">, [""]> = ok;
    expect(_check).toBe(true);
  });
});

// ─── ParseSearchParams type-level tests ──────────────────────────

describe("ParseSearchParams (type level)", () => {
  it("parses simple key=value pair", () => {
    const _check: AssertEqual<ParseSearchParams<"name=Alice">, { name: "Alice" }> = ok;
    expect(_check).toBe(true);
  });

  it("parses multiple pairs preserving key-value mapping", () => {
    const _check: AssertEqual<
      ParseSearchParams<"name=Alice&age=30">,
      { name: "Alice" } & { age: "30" }
    > = ok;
    expect(_check).toBe(true);
  });

  it("preserves exact value per key (not union of all values)", () => {
    // This is the key test: age must be "30" specifically, not "Alice" | "30"
    type Result = ParseSearchParams<"name=Alice&age=30">;
    const _name: AssertEqual<Result["name"], "Alice"> = ok;
    const _age: AssertEqual<Result["age"], "30"> = ok;
    expect(_name).toBe(true);
    expect(_age).toBe(true);
  });
});

// ─── CreateRoute type-level tests ────────────────────────────────

describe("CreateRoute (type level)", () => {
  it("appends path with leading slash", () => {
    const _check: AssertEqual<CreateRoute<"/api/v1", "/users">, "/api/v1/users"> = ok;
    expect(_check).toBe(true);
  });

  it("adds slash when path lacks one", () => {
    const _check: AssertEqual<CreateRoute<"/api/v1", "posts">, "/api/v1/posts"> = ok;
    expect(_check).toBe(true);
  });

  it("handles nested paths", () => {
    const _check: AssertEqual<
      CreateRoute<"/api/v1", "/users/settings">,
      "/api/v1/users/settings"
    > = ok;
    expect(_check).toBe(true);
  });
});

// ─── stripPrefix runtime tests ───────────────────────────────────

describe("stripPrefix (runtime)", () => {
  it("strips a matching prefix", () => {
    expect(stripPrefix("maps_longitude", "maps_")).toBe("longitude");
  });

  it("returns original when prefix doesn't match", () => {
    expect(stripPrefix("longitude", "maps_")).toBe("longitude");
  });

  it("strips single underscore prefix", () => {
    expect(stripPrefix("_id", "_")).toBe("id");
  });

  it("handles empty prefix", () => {
    expect(stripPrefix("anything", "")).toBe("anything");
  });

  it("handles empty string input", () => {
    expect(stripPrefix("", "prefix_")).toBe("");
  });
});

// ─── removePrefixedKeys runtime tests ────────────────────────────

describe("removePrefixedKeys (runtime)", () => {
  it("strips prefix from all keys", () => {
    const input = { maps_longitude: -73.98, maps_latitude: 40.74, maps_zoom: 12 };
    const result = removePrefixedKeys(input, "maps_");
    expect(result).toEqual({ longitude: -73.98, latitude: 40.74, zoom: 12 });
  });

  it("preserves values exactly", () => {
    const input = { cfg_count: 42, cfg_active: true, cfg_label: "test" };
    const result = removePrefixedKeys(input, "cfg_");
    expect(result).toEqual({ count: 42, active: true, label: "test" });
  });

  it("handles empty object", () => {
    const result = removePrefixedKeys({}, "prefix_");
    expect(result).toEqual({});
  });

  it("leaves non-prefixed keys unchanged", () => {
    const input = { api_name: "hello", version: 2 };
    const result = removePrefixedKeys(input, "api_");
    expect(result).toEqual({ name: "hello", version: 2 });
  });
});

// ─── parseSearchParams runtime tests ─────────────────────────────

describe("parseSearchParams (runtime)", () => {
  it("parses a single key-value pair", () => {
    expect(parseSearchParams("name=Alice")).toEqual({ name: "Alice" });
  });

  it("parses multiple pairs", () => {
    expect(parseSearchParams("name=Alice&age=30")).toEqual({
      name: "Alice",
      age: "30",
    });
  });

  it("returns empty object for empty string", () => {
    expect(parseSearchParams("")).toEqual({});
  });

  it("handles values with equals signs", () => {
    expect(parseSearchParams("url=http://example.com")).toEqual({
      url: "http://example.com",
    });
  });

  it("skips pairs without equals sign", () => {
    expect(parseSearchParams("name=Alice&invalid&age=30")).toEqual({
      name: "Alice",
      age: "30",
    });
  });
});
