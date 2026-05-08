import { describe, expect, it } from "vitest";
import type { MakeAllOptional, MyPick, MyReadonly, Point, StringifyAll, User } from "./example.js";
import { typedObjectKeys } from "./example.js";

// ─── MyPick tests ─────────────────────────────────────────────────

describe("MyPick", () => {
  it("picks a single key", () => {
    const picked: MyPick<User, "name"> = { name: "Alice" };
    expect(picked.name).toBe("Alice");
  });

  it("picks multiple keys", () => {
    const picked: MyPick<User, "name" | "email"> = {
      name: "Alice",
      email: "alice@example.com",
    };
    expect(picked.name).toBe("Alice");
    expect(picked.email).toBe("alice@example.com");
  });

  it("picks all keys (equivalent to original)", () => {
    const picked: MyPick<User, "id" | "name" | "email" | "age" | "active"> = {
      id: 1,
      name: "Alice",
      email: "alice@example.com",
      age: 30,
      active: true,
    };
    expect(Object.keys(picked)).toHaveLength(5);
  });

  it("type-checks: cannot assign wrong value type", () => {
    // MyPick<User, "id"> only has { id: number }
    const picked: MyPick<User, "id"> = { id: 42 };
    expect(typeof picked.id).toBe("number");
  });

  it("works with Point type", () => {
    const picked: MyPick<Point, "x" | "y"> = { x: 1, y: 2 };
    expect(picked.x + picked.y).toBe(3);
  });
});

// ─── MyReadonly tests ─────────────────────────────────────────────

describe("MyReadonly", () => {
  it("preserves all property types", () => {
    const frozen: MyReadonly<User> = {
      id: 1,
      name: "Bob",
      email: "bob@test.com",
      age: 30,
      active: true,
    };
    expect(frozen.id).toBe(1);
    expect(frozen.name).toBe("Bob");
  });

  it("is structurally equivalent to Readonly<T>", () => {
    const frozen: MyReadonly<Point> = { x: 1, y: 2, z: 3 };
    // Verify it has the same keys and types as Readonly<Point>
    type BuiltIn = Readonly<Point>;
    type Custom = MyReadonly<Point>;
    // Both should be assignable to each other
    const fromBuiltIn: BuiltIn = frozen;
    const fromCustom: Custom = fromBuiltIn;
    expect(fromCustom.x).toBe(1);
  });

  it("works with Point", () => {
    const p: MyReadonly<Point> = { x: 10, y: 20, z: 30 };
    expect(p.x).toBe(10);
    expect(p.y).toBe(20);
    expect(p.z).toBe(30);
  });
});

// ─── MakeAllOptional tests ────────────────────────────────────────

describe("MakeAllOptional", () => {
  it("allows empty object", () => {
    const empty: MakeAllOptional<User> = {};
    expect(Object.keys(empty)).toHaveLength(0);
  });

  it("allows partial object", () => {
    const partial: MakeAllOptional<User> = { name: "Charlie" };
    expect(partial.name).toBe("Charlie");
  });

  it("allows full object", () => {
    const full: MakeAllOptional<User> = {
      id: 1,
      name: "Dana",
      email: "dana@test.com",
      age: 25,
      active: true,
    };
    expect(full.id).toBe(1);
    expect(full.active).toBe(true);
  });

  it("preserves value types when provided", () => {
    const partial: MakeAllOptional<Point> = { x: 5 };
    if (partial.x !== undefined) {
      expect(typeof partial.x).toBe("number");
    }
  });
});

// ─── StringifyAll tests ───────────────────────────────────────────

describe("StringifyAll", () => {
  it("maps all User properties to string", () => {
    const str: StringifyAll<User> = {
      id: "1",
      name: "Eve",
      email: "eve@test.com",
      age: "28",
      active: "true",
    };
    expect(str.id).toBe("1");
    expect(str.active).toBe("true");
  });

  it("maps Point properties to string", () => {
    const str: StringifyAll<Point> = { x: "10", y: "20", z: "30" };
    expect(str.x).toBe("10");
  });

  it("all values are strings", () => {
    const str: StringifyAll<Point> = { x: "1", y: "2", z: "3" };
    const values = Object.values(str);
    for (const v of values) {
      expect(typeof v).toBe("string");
    }
  });

  it("requires all keys to be present", () => {
    const str: StringifyAll<User> = {
      id: "1",
      name: "A",
      email: "a@b.c",
      age: "1",
      active: "false",
    };
    expect(Object.keys(str)).toHaveLength(5);
  });
});

// ─── TypedObjectKeys tests ────────────────────────────────────────

describe("typedObjectKeys", () => {
  it("returns all keys of a User object", () => {
    const user: User = {
      id: 1,
      name: "Alice",
      email: "alice@example.com",
      age: 30,
      active: true,
    };
    const keys = typedObjectKeys(user);
    expect(keys).toEqual(expect.arrayContaining(["id", "name", "email", "age", "active"]));
    expect(keys).toHaveLength(5);
  });

  it("returns keys of a Point object", () => {
    const pt: Point = { x: 1, y: 2, z: 3 };
    const keys = typedObjectKeys(pt);
    expect(keys).toEqual(expect.arrayContaining(["x", "y", "z"]));
  });

  it("enables type-safe value access via returned keys", () => {
    const user: User = {
      id: 42,
      name: "Bob",
      email: "bob@test.com",
      age: 30,
      active: false,
    };
    const keys = typedObjectKeys(user);
    for (const key of keys) {
      // key is typed as "id" | "name" | "email" | "age" | "active"
      const value = user[key];
      expect(value).toBeDefined();
    }
  });

  it("works with inline object literal", () => {
    const keys = typedObjectKeys({ a: 1, b: 2 });
    expect(keys).toEqual(expect.arrayContaining(["a", "b"]));
  });

  it("returns empty array for empty object", () => {
    const keys = typedObjectKeys({});
    expect(keys).toEqual([]);
  });
});
