import { describe, expect, it } from "vitest";
import type {
  Address,
  Company,
  DeepPartial,
  DeepReadonly,
  FrozenPoint,
  LooseAutocomplete,
  Mutable,
  RequiredWithUndefined,
  Theme,
  UserProfile,
} from "./example.js";
import { buildConfig, createUser, freezeConfig, setTheme, thawPoint } from "./example.js";

// ─── Type-level assertion helper ────────────────────────────────

type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── DeepPartial ────────────────────────────────────────────────

describe("DeepPartial", () => {
  it("makes top-level properties optional", () => {
    const partial: DeepPartial<UserProfile> = {};
    expect(partial).toEqual({});
  });

  it("allows setting only a single top-level field", () => {
    const partial: DeepPartial<UserProfile> = { name: "Alice" };
    expect(partial.name).toBe("Alice");
  });

  it("makes nested objects deeply optional", () => {
    const partial: DeepPartial<UserProfile> = {
      company: { name: "Acme" },
    };
    expect(partial.company?.name).toBe("Acme");
    // address is completely optional — no need to provide it
    expect(partial.company?.address).toBeUndefined();
  });

  it("allows deep nesting with only the fields you need", () => {
    const partial: DeepPartial<UserProfile> = {
      metadata: { preferences: { theme: "dark" } },
    };
    expect(partial.metadata?.preferences?.theme).toBe("dark");
  });

  it("makes array of deeply partial elements", () => {
    const partial: DeepPartial<Company> = {
      tags: ["tech"],
    };
    expect(partial.tags).toEqual(["tech"]);
  });

  it("leaves primitive values as optional primitives", () => {
    const partial: DeepPartial<Address> = { city: "NY" };
    expect(partial.city).toBe("NY");
    expect(partial.street).toBeUndefined();
  });

  it("preserves functions without making them optional or recursive", () => {
    interface WithFn {
      callback: (x: number) => string;
      value: number;
    }
    const fn = (x: number) => String(x);
    const partial: DeepPartial<WithFn> = { callback: fn };
    expect(partial.callback?.(42)).toBe("42");
  });
});

// ─── createUser (uses DeepPartial) ──────────────────────────────

describe("createUser", () => {
  it("creates a user with defaults when no input given", () => {
    const user = createUser();
    expect(user.id).toBe(0);
    expect(user.name).toBe("");
    expect(user.metadata.preferences.theme).toBe("light");
  });

  it("overrides only provided top-level fields", () => {
    const user = createUser({ name: "Alice", email: "alice@test.com" });
    expect(user.name).toBe("Alice");
    expect(user.email).toBe("alice@test.com");
    expect(user.id).toBe(0);
  });

  it("overrides deeply nested fields", () => {
    const user = createUser({
      company: { name: "Acme", address: { city: "NY" } },
      metadata: { preferences: { theme: "dark", language: "fr" } },
    });
    expect(user.company.name).toBe("Acme");
    expect(user.company.address.city).toBe("NY");
    expect(user.company.address.street).toBe("");
    expect(user.metadata.preferences.theme).toBe("dark");
    expect(user.metadata.preferences.language).toBe("fr");
  });
});

// ─── LooseAutocomplete ──────────────────────────────────────────

describe("LooseAutocomplete", () => {
  it("accepts known literal values", () => {
    const a: LooseAutocomplete<Theme> = "light";
    const b: LooseAutocomplete<Theme> = "dark";
    const c: LooseAutocomplete<Theme> = "system";
    expect([a, b, c]).toEqual(["light", "dark", "system"]);
  });

  it("accepts arbitrary string values not in the union", () => {
    const custom: LooseAutocomplete<Theme> = "midnight-blue";
    expect(custom).toBe("midnight-blue");
  });

  it("is assignable to string", () => {
    const val: LooseAutocomplete<Theme> = "ocean";
    const str: string = val;
    expect(typeof str).toBe("string");
  });

  it("known values flow through at runtime", () => {
    const values: LooseAutocomplete<Theme>[] = ["light", "dark", "custom"];
    expect(values.filter((v) => v === "light")).toEqual(["light"]);
  });
});

// ─── setTheme (uses LooseAutocomplete) ──────────────────────────

describe("setTheme", () => {
  it("returns message for known theme", () => {
    expect(setTheme("dark")).toBe("Theme set to: dark");
  });

  it("returns message for custom theme", () => {
    expect(setTheme("solarized")).toBe("Theme set to: solarized");
  });
});

// ─── RequiredWithUndefined ──────────────────────────────────────

describe("RequiredWithUndefined", () => {
  it("requires all keys to be present, allows undefined", () => {
    const config: RequiredWithUndefined<{ apiUrl: string; timeout?: number }> = {
      apiUrl: "https://api.example.com",
      timeout: undefined,
    };
    expect(config.apiUrl).toBe("https://api.example.com");
    expect(config.timeout).toBeUndefined();
  });

  it("allows actual values for previously optional fields", () => {
    const config: RequiredWithUndefined<{ a: string; b?: number }> = {
      a: "hello",
      b: 42,
    };
    expect(config.b).toBe(42);
  });

  it("makes previously required fields accept undefined too", () => {
    const config: RequiredWithUndefined<{ x: string }> = {
      x: undefined,
    };
    expect(config.x).toBeUndefined();
  });

  it("type-checks: non-optional field becomes T | undefined", () => {
    type Input = { x: string };
    type Result = RequiredWithUndefined<Input>;
    // RequiredWithUndefined adds | undefined and removes optionality
    const val: Result = { x: undefined };
    expect(val.x).toBeUndefined();
    const val2: Result = { x: "hello" };
    expect(val2.x).toBe("hello");
  });

  it("type-checks: optional field becomes T | undefined", () => {
    type Input = { y?: number };
    type Result = RequiredWithUndefined<Input>;
    const val: Result = { y: undefined };
    expect(val.y).toBeUndefined();
    const val2: Result = { y: 42 };
    expect(val2.y).toBe(42);
  });

  it("RequiredWithUndefined makes props accept undefined", () => {
    type Input = { name: string; age: number; required: boolean };
    type Expected = {
      name: string | undefined;
      age: number | undefined;
      required: boolean | undefined;
    };
    const _check: AssertEqual<RequiredWithUndefined<Input>, Expected> = ok;
    void _check;
  });
});

// ─── buildConfig (uses RequiredWithUndefined) ───────────────────

describe("buildConfig", () => {
  it("uses defaults when values are undefined", () => {
    const config = buildConfig({
      apiUrl: "https://api.example.com",
      timeout: undefined,
      retries: undefined,
    });
    expect(config.apiUrl).toBe("https://api.example.com");
    expect(config.timeout).toBe(5000);
    expect(config.retries).toBe(3);
  });

  it("uses provided values", () => {
    const config = buildConfig({
      apiUrl: "https://api.example.com",
      timeout: 1000,
      retries: 5,
    });
    expect(config.timeout).toBe(1000);
    expect(config.retries).toBe(5);
  });
});

// ─── DeepReadonly ───────────────────────────────────────────────

describe("DeepReadonly", () => {
  it("makes all properties deeply readonly", () => {
    type Frozen = DeepReadonly<Company>;
    const company: Frozen = {
      name: "Acme",
      address: { street: "1 Main", city: "NY", zip: "10001" },
      tags: ["tech"],
    };
    expect(company.name).toBe("Acme");
    expect(company.address.street).toBe("1 Main");
    expect(company.tags[0]).toBe("tech");
  });

  it("preserves functions without adding readonly", () => {
    interface WithFn {
      fn: () => number;
      val: number;
    }
    const fn = () => 42;
    const frozen: DeepReadonly<WithFn> = { fn, val: 1 };
    expect(frozen.fn()).toBe(42);
  });

  it("type-checks: nested objects are readonly", () => {
    type Frozen = DeepReadonly<{ nested: { x: number } }>;
    type Expected = { readonly nested: { readonly x: number } };
    const check: AssertEqual<Frozen, Expected> = ok;
    expect(check).toBe(true);
  });

  it("handles ReadonlyArray elements recursively", () => {
    type Frozen = DeepReadonly<{ items: Array<{ name: string }> }>;
    const data: Frozen = { items: [{ name: "a" }] };
    expect(data.items[0].name).toBe("a");
  });
});

// ─── freezeConfig (uses DeepReadonly) ───────────────────────────

describe("freezeConfig", () => {
  it("returns company data unchanged", () => {
    const result = freezeConfig({
      name: "Acme",
      address: { street: "1 Main", city: "NY", zip: "10001" },
      tags: ["tech", "startup"],
    });
    expect(result.name).toBe("Acme");
    expect(result.address.city).toBe("NY");
    expect(result.tags).toEqual(["tech", "startup"]);
  });
});

// ─── Mutable ────────────────────────────────────────────────────

describe("Mutable", () => {
  it("removes readonly from all properties", () => {
    type Thawed = Mutable<FrozenPoint>;
    const point: Thawed = { x: 1, y: 2 };
    point.x = 10;
    point.y = 20;
    expect(point.x).toBe(10);
    expect(point.y).toBe(20);
  });

  it("type-checks: Mutable removes all readonly modifiers", () => {
    type Frozen = { readonly a: string; readonly b: number };
    type Thawed = Mutable<Frozen>;
    type Expected = { a: string; b: number };
    const check: AssertEqual<Thawed, Expected> = ok;
    expect(check).toBe(true);
  });
});

// ─── thawPoint (uses Mutable) ───────────────────────────────────

describe("thawPoint", () => {
  it("returns a mutable copy", () => {
    const point = thawPoint({ x: 1, y: 2 });
    expect(point.x).toBe(1);
    expect(point.y).toBe(2);
  });
});
