/**
 * Custom Utility Types — building your own recursive and autocomplete-friendly types.
 * Based on Matt Pocock's YouTube videos on DeepPartial, LooseAutocomplete, and refactoring-friendly types.
 */

// ─── Domain types used in examples ──────────────────────────────

interface Address {
  street: string;
  city: string;
  zip: string;
}

interface Company {
  name: string;
  address: Address;
  tags: string[];
}

interface UserProfile {
  id: number;
  name: string;
  email: string;
  company: Company;
  metadata: {
    createdAt: string;
    updatedAt: string;
    preferences: {
      theme: "light" | "dark";
      language: string;
    };
  };
}

type Theme = "light" | "dark" | "system";

// ─── Don't: Using Partial<T> for test mocks ────────────────────
// Partial<T> only makes the top level optional. Nested objects still
// require ALL their fields. This forces you to provide deep boilerplate
// in every test, or reach for `as any` — defeating type safety.

// With Partial<UserProfile>, you STILL must provide all nested fields:
//   const mock: Partial<UserProfile> = {
//     company: { name: "Acme", address: { street: "1 Main", city: "NY", zip: "10001" }, tags: [] }
//     // ^ address is required even though you only care about company.name
//   };

// ─── Do: DeepPartial<T> — recursively optional ─────────────────
// Recursively applies Partial at every level of nesting.
// Arrays become optional arrays of DeepPartial elements.
// Functions are left untouched (you usually want real functions in mocks).

export type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends ReadonlyArray<infer U>
    ? Array<DeepPartial<U>>
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

// Now you can provide only what your test needs:
// const mock = createUser({ company: { name: "Acme" } });
// No need to fill in address, tags, metadata, or preferences.

function createUser(user: DeepPartial<UserProfile> = {}): UserProfile {
  return {
    id: user.id ?? 0,
    name: user.name ?? "",
    email: user.email ?? "",
    company: {
      name: user.company?.name ?? "",
      address: {
        street: user.company?.address?.street ?? "",
        city: user.company?.address?.city ?? "",
        zip: user.company?.address?.zip ?? "",
      },
      tags: user.company?.tags ?? [],
    },
    metadata: {
      createdAt: user.metadata?.createdAt ?? "",
      updatedAt: user.metadata?.updatedAt ?? "",
      preferences: {
        theme: user.metadata?.preferences?.theme ?? "light",
        language: user.metadata?.preferences?.language ?? "en",
      },
    },
  };
}

// ─── Don't: Using string for theme values ──────────────────────
// `string` gives zero autocomplete. You have to remember valid values.
// function setTheme_BAD(theme: string): void { ... }

// ─── Do: LooseAutocomplete<T> — autocomplete + arbitrary values ─
// You get IDE autocomplete for known values ("light", "dark", "system")
// but can also pass any string without type errors.
// Perfect for APIs that accept a known set + user-defined values.

export type LooseAutocomplete<T extends string> = T | (string & {});

function setTheme(theme: LooseAutocomplete<Theme>): string {
  return `Theme set to: ${theme}`;
}

// ─── Don't: Using ? for optional props during refactoring ───────
// When you add a new required prop to an interface, `?` makes it
// optional — TypeScript won't flag call sites that are missing it.
// You silently get `undefined` at runtime with no compile error.

// ─── Do: RequiredWithUndefined<T> — required but allows undefined ─
// Makes every property required, but each can be explicitly set to `undefined`.
// During refactoring, adding a new field forces every call site to acknowledge it.
// Callers must write `newField: undefined` instead of silently omitting it.

export type RequiredWithUndefined<T> = {
  [K in keyof T as K]: T[K] | undefined;
};

interface ConfigStrict {
  apiUrl: string;
  timeout: number;
  retries: number;
}

function buildConfig(input: RequiredWithUndefined<ConfigStrict>): {
  apiUrl: string;
  timeout: number;
  retries: number;
} {
  return {
    apiUrl: input.apiUrl ?? "",
    timeout: input.timeout ?? 5000,
    retries: input.retries ?? 3,
  };
}

// ─── DeepReadonly<T> — recursively freezes all properties ───────

export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends ReadonlyArray<infer U>
    ? ReadonlyArray<DeepReadonly<U>>
    : T extends object
      ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
      : T;

function freezeConfig(config: DeepReadonly<Company>): DeepReadonly<Company> {
  return config;
}

// ─── Mutable<T> — strips readonly from all properties ───────────

export type Mutable<T> = {
  -readonly [K in keyof T]: T[K];
};

interface FrozenPoint {
  readonly x: number;
  readonly y: number;
}

function thawPoint(p: Mutable<FrozenPoint>): { x: number; y: number } {
  return { ...p };
}

// ─── Demo ───────────────────────────────────────────────────────

function main(): void {
  // DeepPartial: provide only what you need
  const minimal = createUser({ name: "Alice", company: { name: "Acme" } });
  console.log(minimal.name, minimal.company.name);

  // LooseAutocomplete: autocomplete + custom values
  console.log(setTheme("dark"));
  console.log(setTheme("midnight-blue"));

  // RequiredWithUndefined: explicit refactoring
  const cfg = buildConfig({
    apiUrl: "https://api.example.com",
    timeout: undefined,
    retries: undefined,
  });
  console.log(cfg.timeout, cfg.retries);

  // DeepReadonly: deeply frozen
  const frozen = freezeConfig({
    name: "Acme",
    address: { street: "1 Main", city: "NY", zip: "10001" },
    tags: ["tech", "startup"],
  });
  console.log(frozen.name, frozen.tags[0]);

  // Mutable: thaw readonly
  const pt = thawPoint({ x: 1, y: 2 });
  pt.x = 10;
  console.log(pt.x, pt.y);
}

main();

export {
  type Address,
  buildConfig,
  type Company,
  createUser,
  type FrozenPoint,
  freezeConfig,
  setTheme,
  type Theme,
  thawPoint,
  type UserProfile,
};
