import { describe, expect, it } from "vitest";
import type { ExtractKeysWithPrefix } from "./example.js";
import { addIdToObject, createSet, getDeepValue, getValue, makeKeyRemover } from "./example.js";

// ─── addIdToObject ──────────────────────────────

describe("addIdToObject", () => {
  it("adds an id to the object and preserves other properties", () => {
    const result = addIdToObject({ name: "Alice", age: 30 });

    expect(result.name).toBe("Alice");
    expect(result.age).toBe(30);
    expect(typeof result.id).toBe("string");
    expect(result.id).toHaveLength(36); // UUID v4 format
  });

  it("returns a new object without mutating the original", () => {
    const original = { x: 1 };
    const result = addIdToObject(original);

    expect(result).not.toBe(original);
    expect(original).toEqual({ x: 1 });
  });

  it("infers the return type as T & { id: string }", () => {
    const result = addIdToObject({ title: "doc", pages: 5 });

    // Type-level: result.title and result.pages must exist
    const _title: string = result.title;
    const _pages: number = result.pages;
    const _id: string = result.id;
    expect(_id).toBeDefined();

    expect(_title).toBe("doc");
    expect(_pages).toBe(5);
  });
});

// ─── getValue ──────────────────────────────

describe("getValue", () => {
  it("returns the value at the given key", () => {
    const obj = { a: 1, b: "hello", c: true };

    expect(getValue(obj, "a")).toBe(1);
    expect(getValue(obj, "b")).toBe("hello");
    expect(getValue(obj, "c")).toBe(true);
  });

  it("narrows the return type based on the key", () => {
    const obj = { count: 42, label: "test" };

    const count: number = getValue(obj, "count");
    const label: string = getValue(obj, "label");

    expect(count).toBe(42);
    expect(label).toBe("test");
  });

  it("works with nested objects", () => {
    const obj = { nested: { x: 10 } };

    const nested = getValue(obj, "nested");
    expect(nested).toEqual({ x: 10 });
  });
});

// ─── getDeepValue ──────────────────────────────

describe("getDeepValue", () => {
  const config = {
    database: { host: "localhost", port: 5432 },
    cache: { host: "redis", ttl: 300 },
  } as const;

  it("accesses a deeply nested value by two keys", () => {
    expect(getDeepValue(config, "database", "host")).toBe("localhost");
    expect(getDeepValue(config, "database", "port")).toBe(5432);
    expect(getDeepValue(config, "cache", "host")).toBe("redis");
    expect(getDeepValue(config, "cache", "ttl")).toBe(300);
  });

  it("returns the correct narrow type for const assertion", () => {
    const host: "localhost" = getDeepValue(config, "database", "host");
    const ttl: 300 = getDeepValue(config, "cache", "ttl");

    expect(host).toBe("localhost");
    expect(ttl).toBe(300);
  });

  it("works with mutable nested objects", () => {
    const data = { user: { name: "Frank", score: 88 } };

    expect(getDeepValue(data, "user", "name")).toBe("Frank");
    expect(getDeepValue(data, "user", "score")).toBe(88);
  });
});

// ─── ExtractKeysWithPrefix ──────────────────────────────

describe("ExtractKeysWithPrefix", () => {
  it("filters keys by prefix", () => {
    type Routes = {
      getUser: string;
      getUserById: string;
      createUser: string;
      deleteUser: string;
      healthCheck: string;
    };

    type UserRoutes = ExtractKeysWithPrefix<Routes, "getUser">;

    // getUser and getUserById both start with "getUser"
    const routes: UserRoutes[] = ["getUser", "getUserById"];
    expect(routes).toContain("getUser");
    expect(routes).toContain("getUserById");
  });

  it("returns all keys when default prefix (empty string) is used", () => {
    type Api = {
      getUser: string;
      createUser: string;
      deleteUser: string;
    };

    type AllKeys = ExtractKeysWithPrefix<Api>;

    const keys: AllKeys[] = ["getUser", "createUser", "deleteUser"];
    expect(keys).toHaveLength(3);
  });

  it("returns never when no keys match the prefix", () => {
    type Api = {
      getUser: string;
      createUser: string;
    };

    type Matched = ExtractKeysWithPrefix<Api, "delete">;
    // This type resolves to never, so no value can be assigned.
    // We verify the type resolves correctly by checking it is never.
    type AssertNever = Matched extends never ? true : false;
    const _check: AssertNever = true;
    expect(_check).toBe(true);
  });
});

// ─── createSet ──────────────────────────────

describe("createSet", () => {
  it("creates a string set by default", () => {
    const set = createSet();
    set.add("hello");
    set.add("world");

    expect(set.has("hello")).toBe(true);
    expect(set.has("missing")).toBe(false);
    expect(set.values()).toEqual(["hello", "world"]);
  });

  it("creates a number set when generic is specified", () => {
    const set = createSet<number>();
    set.add(10);
    set.add(20);

    expect(set.has(10)).toBe(true);
    expect(set.values()).toEqual([10, 20]);
  });

  it("creates a set for a union type", () => {
    const set = createSet<"a" | "b" | "c">();
    set.add("a");
    set.add("c");

    expect(set.has("a")).toBe(true);
    expect(set.has("b")).toBe(false);
    expect(set.values()).toEqual(["a", "c"]);
  });

  it("deduplicates values", () => {
    const set = createSet<string>();
    set.add("x");
    set.add("x");

    expect(set.values()).toEqual(["x"]);
  });
});

// ─── makeKeyRemover ──────────────────────────────

describe("makeKeyRemover", () => {
  it("removes specified keys from an object", () => {
    const removeNameAge = makeKeyRemover("name", "age");
    const result = removeNameAge({ name: "Bob", age: 25, email: "bob@test.com" });

    expect(result).toEqual({ email: "bob@test.com" });
  });

  it("does not remove keys that were not specified", () => {
    const removeEmail = makeKeyRemover("email");
    const result = removeEmail({ name: "Carol", email: "carol@test.com", active: true });

    expect(result).toEqual({ name: "Carol", active: true });
  });

  it("locks the key type from the first call", () => {
    const remover = makeKeyRemover("a", "b");
    const result = remover({ a: 1, b: 2, c: 3, d: 4 });

    expect(result).toEqual({ c: 3, d: 4 });
  });

  it("returns a new object without mutating the original", () => {
    const removeX = makeKeyRemover("x");
    const original = { x: 1, y: 2 };
    const result = removeX(original);

    expect(result).toEqual({ y: 2 });
    expect(original).toEqual({ x: 1, y: 2 });
  });
});
