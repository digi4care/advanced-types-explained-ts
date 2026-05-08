import { describe, expect, it } from "vitest";
import type {
  AppConfig,
  DeepPartial,
  DeepReadonly,
  DeepRequired,
  JsonType,
  PathOf,
  TupleToObject,
} from "./example.js";
import { createConfig, DEFAULT_CONFIG, deepFreeze, mergeConfig } from "./example.js";

// ─── Type-level assertion helpers ──────────────────────────────────────────────

type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── DeepPartial type tests ────────────────────────────────────────────────────

describe("DeepPartial", () => {
  it("makes top-level keys optional", () => {
    type Input = { a: string; b: number };
    type Expected = { a?: string; b?: number };
    const _check: AssertEqual<DeepPartial<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("makes nested objects recursively optional", () => {
    type Input = { db: { host: string; port: number } };
    type Expected = { db?: { host?: string; port?: number } };
    const _check: AssertEqual<DeepPartial<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("handles deeply nested objects", () => {
    type Input = {
      a: { b: { c: { d: string } } };
    };
    type Expected = {
      a?: { b?: { c?: { d?: string } } };
    };
    const _check: AssertEqual<DeepPartial<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("preserves arrays as DeepPartial arrays", () => {
    type Input = { items: Array<{ id: number; name: string }> };
    type Expected = { items?: Array<{ id?: number; name?: string }> };
    const _check: AssertEqual<DeepPartial<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("leaves primitives untouched", () => {
    const _s: AssertEqual<DeepPartial<string>, string> = ok;
    const _n: AssertEqual<DeepPartial<number>, number> = ok;
    const _b: AssertEqual<DeepPartial<boolean>, boolean> = ok;
    expect(_s).toBe(true);
    expect(_n).toBe(true);
    expect(_b).toBe(true);
  });

  it("leaves functions untouched", () => {
    type Fn = (x: number) => string;
    const _check: AssertEqual<DeepPartial<Fn>, Fn> = ok;
    expect(_check).toBe(true);
  });

  it("handles mixed nested structures", () => {
    type Input = {
      name: string;
      settings: {
        enabled: boolean;
        tags: string[];
      };
    };
    type Got = DeepPartial<Input>;
    // All of these should compile without error:
    const _valid1: Got = {};
    const _valid2: Got = { name: "test" };
    const _valid3: Got = { settings: { enabled: true } };
    const _valid4: Got = { settings: { tags: ["a"] } };
    expect(_valid1).toEqual({});
    expect(_valid2).toEqual({ name: "test" });
    expect(_valid3).toEqual({ settings: { enabled: true } });
    expect(_valid4).toEqual({ settings: { tags: ["a"] } });
  });
});

// ─── DeepReadonly type tests ───────────────────────────────────────────────────

describe("DeepReadonly", () => {
  it("makes top-level keys readonly", () => {
    type Input = { a: string; b: number };
    type Expected = { readonly a: string; readonly b: number };
    const _check: AssertEqual<DeepReadonly<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("recursively freezes nested objects", () => {
    type Input = { db: { host: string; port: number } };
    type Expected = { readonly db: { readonly host: string; readonly port: number } };
    const _check: AssertEqual<DeepReadonly<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("handles arrays as ReadonlyArray", () => {
    type Input = { items: string[] };
    type Expected = { readonly items: ReadonlyArray<string> };
    const _check: AssertEqual<DeepReadonly<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("leaves functions untouched", () => {
    type Fn = () => void;
    const _check: AssertEqual<DeepReadonly<Fn>, Fn> = ok;
    expect(_check).toBe(true);
  });
});

// ─── DeepRequired type tests ───────────────────────────────────────────────────

describe("DeepRequired", () => {
  it("removes optional from top-level keys", () => {
    type Input = { a?: string; b?: number };
    type Expected = { a: string; b: number };
    const _check: AssertEqual<DeepRequired<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("recursively removes optional from nested objects", () => {
    type Input = { db?: { host?: string; port?: number } };
    type Expected = { db: { host: string; port: number } };
    const _check: AssertEqual<DeepRequired<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("handles arrays", () => {
    type Input = { items?: Array<{ id?: number }> };
    type Expected = { items: Array<{ id: number }> };
    const _check: AssertEqual<DeepRequired<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });
});

// ─── TupleToObject type tests ──────────────────────────────────────────────────

describe("TupleToObject", () => {
  it("converts a string tuple to a keyed object type", () => {
    type Input = ["a", "b", "c"];
    type Expected = { a: "a"; b: "b"; c: "c" };
    const _check: AssertEqual<TupleToObject<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("works with a single-element tuple", () => {
    type Input = ["only"];
    type Expected = { only: "only" };
    const _check: AssertEqual<TupleToObject<Input>, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("works with const assertion arrays", () => {
    const roles = ["admin", "editor", "viewer"] as const;
    type RoleMap = TupleToObject<typeof roles>;
    const map: RoleMap = { admin: "admin", editor: "editor", viewer: "viewer" };
    expect(map.admin).toBe("admin");
    expect(map.editor).toBe("editor");
    expect(map.viewer).toBe("viewer");
  });
});

// ─── JsonType type tests ───────────────────────────────────────────────────────

describe("JsonType", () => {
  it("accepts primitives", () => {
    const s: JsonType = "hello";
    const n: JsonType = 42;
    const b: JsonType = true;
    const nu: JsonType = null;
    expect(s).toBe("hello");
    expect(n).toBe(42);
    expect(b).toBe(true);
    expect(nu).toBeNull();
  });

  it("accepts arrays of JsonType", () => {
    const arr: JsonType = [1, "two", false, null, { key: "value" }];
    expect(Array.isArray(arr)).toBe(true);
  });

  it("accepts nested objects", () => {
    const obj: JsonType = {
      db: { host: "localhost", port: 5432 },
      tags: ["a", "b"],
    };
    expect(typeof obj).toBe("object");
  });
});

// ─── PathOf type tests ─────────────────────────────────────────────────────────

describe("PathOf", () => {
  it("extracts type at a single-level path", () => {
    type Input = { name: string; age: number };
    const _check: AssertEqual<PathOf<Input, "name">, string> = ok;
    expect(_check).toBe(true);
  });

  it("extracts type at a deep dot-separated path", () => {
    const _host: AssertEqual<PathOf<AppConfig, "db.host">, string> = ok;
    const _port: AssertEqual<PathOf<AppConfig, "db.port">, number> = ok;
    const _user: AssertEqual<PathOf<AppConfig, "db.credentials.user">, string> = ok;
    expect(_host).toBe(true);
    expect(_port).toBe(true);
    expect(_user).toBe(true);
  });

  it("returns never for invalid paths", () => {
    const _check: AssertEqual<PathOf<AppConfig, "db.nonexistent">, never> = ok;
    expect(_check).toBe(true);
  });
});

// ─── mergeConfig runtime tests ─────────────────────────────────────────────────

describe("mergeConfig", () => {
  it("returns defaults when no overrides given", () => {
    const config = mergeConfig(DEFAULT_CONFIG, {});
    expect(config.db.host).toBe("localhost");
    expect(config.db.port).toBe(5432);
    expect(config.cache.ttl).toBe(3600);
  });

  it("overrides a deeply nested value", () => {
    const config = mergeConfig(DEFAULT_CONFIG, {
      db: { host: "prod-db.example.com" },
    });
    expect(config.db.host).toBe("prod-db.example.com");
    // Other db fields retain defaults
    expect(config.db.port).toBe(5432);
    expect(config.cache.host).toBe("localhost");
  });

  it("overrides multiple levels deep", () => {
    const config = mergeConfig(DEFAULT_CONFIG, {
      db: { credentials: { user: "prod_admin" } },
    });
    expect(config.db.credentials.user).toBe("prod_admin");
    expect(config.db.credentials.password).toBe("secret"); // default preserved
  });
});

// ─── createConfig runtime tests ────────────────────────────────────────────────

describe("createConfig", () => {
  it("returns defaults with no arguments", () => {
    const config = createConfig();
    expect(config.db.host).toBe("localhost");
    expect(config.queue.name).toBe("tasks");
  });

  it("applies partial overrides", () => {
    const config = createConfig({
      cache: { ttl: 7200 },
      queue: { host: "queue.example.com" },
    });
    expect(config.cache.ttl).toBe(7200);
    expect(config.queue.host).toBe("queue.example.com");
    // Unchanged values keep defaults
    expect(config.cache.host).toBe("localhost");
    expect(config.queue.name).toBe("tasks");
  });
});

// ─── deepFreeze runtime tests ──────────────────────────────────────────────────

describe("deepFreeze", () => {
  it("freezes the top-level object", () => {
    const obj = { a: 1, b: { c: 2 } };
    const frozen = deepFreeze(obj);
    expect(Object.isFrozen(frozen)).toBe(true);
  });

  it("freezes nested objects recursively", () => {
    const obj = { a: { b: { c: "deep" } } };
    const frozen = deepFreeze(obj);
    expect(Object.isFrozen(frozen)).toBe(true);
    expect(Object.isFrozen(frozen.a)).toBe(true);
    expect(Object.isFrozen(frozen.a.b)).toBe(true);
  });

  it("throws when mutating a frozen object in strict mode", () => {
    const obj = { name: "original" };
    const frozen = deepFreeze(obj);
    expect(() => {
      // @ts-expect-error — DeepReadonly prevents this at compile time
      frozen.name = "mutated";
    }).toThrow();
  });
});
