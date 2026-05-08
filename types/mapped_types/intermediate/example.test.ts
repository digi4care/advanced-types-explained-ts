import { describe, expect, it } from "vitest";
import {
  type CleanType,
  type FrozenProfile,
  type MakeAllOptional,
  type MakeMutable,
  type MakeMutableAndRequired,
  type MakeReadonly,
  type MakeRequired,
  type MutableConfig,
  makeAllOptional,
  type ResolvedConfig,
  type StringifiedProfile,
  type StringifyAll,
  type UserProfileUpdate,
} from "./example.js";

// ─── Type-level helpers for assertions ──────────────────────────────────────────

/** Assert that two types are exactly equal (compiles only when they match). */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── MakeAllOptional<T> ─────────────────────────────────────────────────────────

describe("MakeAllOptional<T>", () => {
  it("makes every property optional", () => {
    type Input = { name: string; age: number };
    type Result = MakeAllOptional<Input>;
    type Expected = { name?: string; age?: number };

    const _check: AssertEqual<Result, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("produces the same shape as the exported UserProfileUpdate", () => {
    type Expected = { name?: string; age?: number; email?: string };

    const _check: AssertEqual<UserProfileUpdate, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("allows empty objects", () => {
    const update: UserProfileUpdate = {};
    expect(update).toEqual({});
  });

  it("allows partial objects", () => {
    const update: UserProfileUpdate = { name: "Alice", email: "a@b.com" };
    expect(update).toEqual({ name: "Alice", email: "a@b.com" });
  });
});

// ─── StringifyAll<T> ────────────────────────────────────────────────────────────

describe("StringifyAll<T>", () => {
  it("transforms all value types to string", () => {
    type Input = { id: number; active: boolean; label: string };
    type Result = StringifyAll<Input>;
    type Expected = { id: string; active: string; label: string };

    const _check: AssertEqual<Result, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("produces StringifiedProfile with all string values", () => {
    type Expected = { name: string; age: string; email: string };

    const _check: AssertEqual<StringifiedProfile, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("accepts only string values at runtime", () => {
    const profile: StringifiedProfile = {
      name: "Bob",
      age: "25",
      email: "bob@test.com",
    };
    expect(profile.name).toBe("Bob");
    expect(profile.age).toBe("25");
  });
});

// ─── MakeRequired<T> (removes optional with -?) ─────────────────────────────────

describe("MakeRequired<T>", () => {
  it("removes optional from all properties", () => {
    type Input = { host?: string; port?: number };
    type Result = MakeRequired<Input>;
    type Expected = { host: string; port: number };

    const _check: AssertEqual<Result, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("produces ResolvedConfig with all required properties", () => {
    type Expected = { host: string; port: number; debug: boolean };

    const _check: AssertEqual<ResolvedConfig, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("requires all fields at runtime", () => {
    const config: ResolvedConfig = {
      host: "localhost",
      port: 3000,
      debug: false,
    };
    expect(config).toEqual({ host: "localhost", port: 3000, debug: false });
  });
});

// ─── MakeReadonly<T> (adds readonly with +readonly) ─────────────────────────────

describe("MakeReadonly<T>", () => {
  it("adds readonly to all properties", () => {
    type Input = { x: number; y: number };
    type Result = MakeReadonly<Input>;
    type Expected = { readonly x: number; readonly y: number };

    const _check: AssertEqual<Result, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("produces FrozenProfile with all readonly properties", () => {
    type Expected = {
      readonly name: string;
      readonly age: number;
      readonly email: string;
    };

    const _check: AssertEqual<FrozenProfile, Expected> = ok;
    expect(_check).toBe(true);
  });
});

// ─── MakeMutable<T> (removes readonly with -readonly) ───────────────────────────

describe("MakeMutable<T>", () => {
  it("removes readonly from all properties", () => {
    type Input = { readonly a: string; readonly b: number };
    type Result = MakeMutable<Input>;
    type Expected = { a: string; b: number };

    const _check: AssertEqual<Result, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("produces MutableConfig with all mutable properties", () => {
    type Expected = { apiUrl: string; timeout: number; retries: number };

    const _check: AssertEqual<MutableConfig, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("allows mutation at runtime", () => {
    const config: MutableConfig = {
      apiUrl: "https://api.test.com",
      timeout: 5000,
      retries: 3,
    };
    config.timeout = 10000;
    expect(config.timeout).toBe(10000);
  });
});

// ─── MakeMutableAndRequired<T> (combines -readonly and -?) ──────────────────────

describe("MakeMutableAndRequired<T>", () => {
  it("removes both readonly and optional", () => {
    type Input = { readonly id?: number; readonly label?: string };
    type Result = MakeMutableAndRequired<Input>;
    type Expected = { id: number; label: string };

    const _check: AssertEqual<Result, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("produces CleanType that is mutable and required", () => {
    type Expected = { id: number; label: string };

    const _check: AssertEqual<CleanType, Expected> = ok;
    expect(_check).toBe(true);
  });

  it("allows editing at runtime", () => {
    const clean: CleanType = { id: 1, label: "active" };
    clean.id = 2;
    clean.label = "inactive";
    expect(clean).toEqual({ id: 2, label: "inactive" });
  });
});

// ─── Runtime helper: makeAllOptional ────────────────────────────────────────────

describe("makeAllOptional (runtime)", () => {
  it("returns a copy of the object", () => {
    const original = { name: "Alice", age: 30 };
    const result = makeAllOptional(original);
    expect(result).toEqual({ name: "Alice", age: 30 });
    expect(result).not.toBe(original);
  });

  it("strips undefined values", () => {
    const result = makeAllOptional({ name: "Bob", age: undefined });
    expect(result).toEqual({ name: "Bob" });
  });

  it("handles empty objects", () => {
    const result = makeAllOptional({});
    expect(result).toEqual({});
  });

  it("preserves falsy but non-undefined values", () => {
    const result = makeAllOptional({ name: "", age: 0, active: false });
    expect(result).toEqual({ name: "", age: 0, active: false });
  });
});
