import { describe, expect, it } from "vitest";
import {
  type AppConfig,
  type CacheTtl,
  config,
  type DbHost,
  deepConfig,
  ROUTES,
  type Role,
  type Route,
  type RouteKey,
  roles,
  type TodoAction,
  todoConstants,
  typedEntries,
  typedKeys,
  type User,
  type UserAge,
  type UserKeys,
  type UserName,
} from "./example.js";

// ─── Type-level helpers for assertions ──────────────────────────────────────────

/** Assert that two types are exactly equal (compiles only when they match). */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── keyof ──────────────────────────────────────────────────────────────────────

describe("keyof", () => {
  it("UserKeys is the union of User property names", () => {
    const _check: AssertEqual<UserKeys, "name" | "age" | "email"> = ok;
    expect(_check).toBe(true);
  });

  it("keyof picks up all keys from User", () => {
    const keys: UserKeys[] = ["name", "age", "email"];
    expect(keys).toHaveLength(3);
    expect(keys).toContain("name");
    expect(keys).toContain("age");
    expect(keys).toContain("email");
  });
});

// ─── typeof ─────────────────────────────────────────────────────────────────────

describe("typeof", () => {
  it("AppConfig matches the inferred shape of config", () => {
    const _check: AssertEqual<
      AppConfig,
      { readonly host: "localhost"; readonly port: 3000; readonly debug: false }
    > = ok;
    expect(_check).toBe(true);
  });

  it("config values match the inferred literal types", () => {
    expect(config.host).toBe("localhost");
    expect(config.port).toBe(3000);
    expect(config.debug).toBe(false);
  });
});

// ─── Indexed access types ───────────────────────────────────────────────────────

describe("indexed access types", () => {
  it("UserName extracts the type of User['name']", () => {
    const _check: AssertEqual<UserName, string> = ok;
    expect(_check).toBe(true);
  });

  it("UserAge extracts the type of User['age']", () => {
    const _check: AssertEqual<UserAge, number> = ok;
    expect(_check).toBe(true);
  });
});

// ─── Nested indexed access ──────────────────────────────────────────────────────

describe("nested indexed access", () => {
  it("DbHost is the literal type 'localhost'", () => {
    const _check: AssertEqual<DbHost, "localhost"> = ok;
    expect(_check).toBe(true);
  });

  it("CacheTtl is the literal type 3600", () => {
    const _check: AssertEqual<CacheTtl, 3600> = ok;
    expect(_check).toBe(true);
  });

  it("deepConfig values match", () => {
    expect(deepConfig.db.host).toBe("localhost");
    expect(deepConfig.db.port).toBe(5432);
    expect(deepConfig.cache.ttl).toBe(3600);
    expect(deepConfig.cache.enabled).toBe(true);
  });
});

// ─── Tuple indexed access ───────────────────────────────────────────────────────

describe("tuple indexed access", () => {
  it("Role is the union of all tuple elements", () => {
    const _check: AssertEqual<Role, "admin" | "editor" | "viewer"> = ok;
    expect(_check).toBe(true);
  });

  it("roles contains all expected values", () => {
    expect(roles).toEqual(["admin", "editor", "viewer"]);
  });

  it("every valid Role is assignable", () => {
    const admin: Role = "admin";
    const editor: Role = "editor";
    const viewer: Role = "viewer";
    expect([admin, editor, viewer]).toEqual(["admin", "editor", "viewer"]);
  });
});

// ─── Derive action type from constants ──────────────────────────────────────────

describe("derive action type from constants", () => {
  it("TodoAction is the union of all constant values", () => {
    const _check: AssertEqual<TodoAction, "ADD_TODO" | "REMOVE_TODO" | "TOGGLE_TODO"> = ok;
    expect(_check).toBe(true);
  });

  it("each constant value is a valid TodoAction", () => {
    expect(todoConstants.ADD_TODO).toBe("ADD_TODO");
    expect(todoConstants.REMOVE_TODO).toBe("REMOVE_TODO");
    expect(todoConstants.TOGGLE_TODO).toBe("TOGGLE_TODO");
  });

  it("all TodoAction values are present in the constants object", () => {
    const actions: TodoAction[] = [
      todoConstants.ADD_TODO,
      todoConstants.REMOVE_TODO,
      todoConstants.TOGGLE_TODO,
    ];
    expect(actions).toHaveLength(3);
  });
});

// ─── typedKeys ──────────────────────────────────────────────────────────────────

describe("typedKeys", () => {
  it("returns the correct keys for a User object", () => {
    const user: User = { name: "Alice", age: 30, email: "alice@example.com" };
    const keys = typedKeys(user);
    expect(keys.sort()).toEqual(["age", "email", "name"]);
  });

  it("returns keys for the constants object", () => {
    const keys = typedKeys(todoConstants);
    expect(keys.sort()).toEqual(["ADD_TODO", "REMOVE_TODO", "TOGGLE_TODO"]);
  });

  it("returned keys can index back into the original object", () => {
    const user: User = { name: "Bob", age: 25, email: "bob@test.com" };
    const keys = typedKeys(user);
    // This compiles because keys is (keyof User)[], so user[k] is type-safe
    const values = keys.map((k) => user[k]);
    expect(values.sort()).toEqual([25, "Bob", "bob@test.com"]);
  });
});

// ─── typedEntries ───────────────────────────────────────────────────────────────

describe("typedEntries", () => {
  it("returns typed key-value pairs", () => {
    const entries = typedEntries(todoConstants);
    expect(entries).toHaveLength(3);

    const entryMap = Object.fromEntries(entries.map(([k, v]) => [k, v] as const));
    expect(entryMap.ADD_TODO).toBe("ADD_TODO");
    expect(entryMap.REMOVE_TODO).toBe("REMOVE_TODO");
    expect(entryMap.TOGGLE_TODO).toBe("TOGGLE_TODO");
  });

  it("entries preserve value types for mixed objects", () => {
    const mixed = { count: 42, label: "hello", active: true };
    const entries = typedEntries(mixed);
    expect(entries).toHaveLength(3);

    for (const [key, value] of entries) {
      // key is typed as keyof typeof mixed, value is the corresponding type
      expect(typeof value).not.toBe("undefined");
      expect([key]).toBeDefined();
    }
  });
});

// ─── typeof import simulation (ROUTES) ──────────────────────────────────────

describe("typeof import — derive types from constants object", () => {
  it("ROUTES preserves all literal values", () => {
    expect(ROUTES.home).toBe("/");
    expect(ROUTES.profile).toBe("/profile");
    expect(ROUTES.settings).toBe("/settings");
  });

  it("Route is the union of all route values", () => {
    type Expected = "/" | "/profile" | "/settings";
    const _check: AssertEqual<Route, Expected> = true;
    expect(_check).toBe(true);
  });

  it("RouteKey is the union of all route keys", () => {
    type Expected = "home" | "profile" | "settings";
    const _check: AssertEqual<RouteKey, Expected> = true;
    expect(_check).toBe(true);
  });

  it("ROUTES is deeply readonly", () => {
    // @ts-expect-error — Cannot assign to 'home' because it is a read-only property
    ROUTES.home = "/other";
  });
});
