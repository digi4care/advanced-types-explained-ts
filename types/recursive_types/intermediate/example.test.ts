import { describe, expect, it } from "vitest";
import type { AppConfig, DeepPartial, DeepReadonly } from "./example.js";
import { mergeDeep } from "./example.js";

// Type-level assertion helper — compiles only when T and U match exactly
type AssertEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? true : false) : false;

// ── Type-level checks ─────────────────────────────

it("DeepPartial makes top-level keys optional", () => {
  type Input = { name: string; age: number };
  type Result = DeepPartial<Input>;

  // Both fields should be optional
  const _a: Result = {};
  const _b: Result = { name: "Alice" };
  const _c: Result = { age: 30 };
  const _d: Result = { name: "Bob", age: 25 };

  expect(_d).toEqual({ name: "Bob", age: 25 });
});

it("DeepPartial makes nested keys optional recursively", () => {
  type Input = {
    db: {
      host: string;
      port: number;
      creds: { user: string; pass: string };
    };
  };
  type Result = DeepPartial<Input>;

  // Can provide just one nested field
  const _partial: Result = {
    db: { creds: { user: "admin" } },
  };

  type Expected = {
    db?: {
      host?: string;
      port?: number;
      creds?: { user?: string; pass?: string };
    };
  };

  type Check = AssertEqual<Result, Expected>;
  const _check: Check = true;
  expect(_check).toBe(true);
  expect(_partial.db?.creds?.user).toBe("admin");
});

it("DeepPartial preserves functions as-is", () => {
  type Input = {
    handler: (x: number) => string;
    name: string;
  };
  type Result = DeepPartial<Input>;

  // handler should still be a function type, not mangled
  const fn = (x: number) => String(x);
  const _a: Result = { handler: fn };
  expect(_a.handler?.(42)).toBe("42");
});

it("DeepPartial handles arrays by making elements partial", () => {
  type Input = {
    items: { id: number; label: string }[];
  };
  type Result = DeepPartial<Input>;

  // Array elements should be partially applicable
  const _a: Result = {
    items: [{ id: 1 }, { label: "test" }, {}],
  };

  expect(_a.items?.[0]?.id).toBe(1);
  expect(_a.items?.[1]?.label).toBe("test");
});

it("DeepPartial leaves primitives unchanged", () => {
  type Result = DeepPartial<string>;
  type Check = AssertEqual<Result, string>;
  const _check: Check = true;
  expect(_check).toBe(true);
});

it("DeepReadonly makes top-level keys readonly", () => {
  type Input = { name: string; age: number };
  type Result = DeepReadonly<Input>;
  type Expected = { readonly name: string; readonly age: number };
  type Check = AssertEqual<Result, Expected>;
  const _check: Check = true;
  expect(_check).toBe(true);
});

it("DeepReadonly makes nested keys readonly recursively", () => {
  type Input = {
    db: {
      host: string;
      creds: { user: string; pass: string };
    };
  };
  type Result = DeepReadonly<Input>;
  type Expected = {
    readonly db: {
      readonly host: string;
      readonly creds: { readonly user: string; readonly pass: string };
    };
  };
  type Check = AssertEqual<Result, Expected>;
  const _check: Check = true;
  expect(_check).toBe(true);
});

it("DeepReadonly makes array elements readonly", () => {
  type Input = { items: string[] };
  type Result = DeepReadonly<Input>;
  type Expected = { readonly items: readonly string[] };
  type Check = AssertEqual<Result, Expected>;
  const _check: Check = true;
  expect(_check).toBe(true);
});

it("DeepReadonly preserves functions as-is", () => {
  type Input = { handler: (x: number) => string };
  type Result = DeepReadonly<Input>;
  // handler itself is readonly, but its type is preserved
  const fn = (x: number) => String(x);
  const _a: Result = { handler: fn };
  expect(_a.handler(42)).toBe("42");
});

// ── Runtime tests ─────────────────────────────────

describe("mergeDeep", () => {
  const base: AppConfig = {
    name: "my-app",
    version: "1.0.0",
    database: {
      host: "prod-db.example.com",
      port: 5432,
      credentials: { username: "app_user", password: "prod-secret" },
      options: { ssl: true, pool: { min: 2, max: 20 } },
    },
    features: ["auth", "billing"],
    logging: {
      level: "info",
      transports: [{ type: "console", config: { colorize: "true" } }],
    },
  };

  it("overrides top-level primitive fields", () => {
    const result = mergeDeep(base, { name: "test-app" });
    expect(result.name).toBe("test-app");
    expect(result.version).toBe("1.0.0");
  });

  it("deeply merges nested objects", () => {
    const result = mergeDeep(base, {
      database: { host: "localhost", credentials: { username: "test" } },
    });
    expect(result.database.host).toBe("localhost");
    expect(result.database.credentials.username).toBe("test");
    // Unoverridden nested fields preserved
    expect(result.database.port).toBe(5432);
    expect(result.database.credentials.password).toBe("prod-secret");
    expect(result.database.options.ssl).toBe(true);
  });

  it("replaces arrays entirely", () => {
    const result = mergeDeep(base, { features: ["auth"] });
    expect(result.features).toEqual(["auth"]);
  });

  it("returns a new object without mutating inputs", () => {
    const original = structuredClone(base);
    mergeDeep(base, { name: "changed" });
    expect(base).toEqual(original);
  });
});
