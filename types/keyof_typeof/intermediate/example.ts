/**
 * keyof, typeof, and Indexed Access Types — derive types from runtime values
 * instead of maintaining parallel type definitions that drift apart.
 *
 * Covers: keyof, typeof, indexed access (shallow + nested), typeof import('…'),
 * tuple indexed access, typed Object.keys, and deriving action unions from constants.
 */

// ─── Don't: Hardcoded string literals instead of keyof ──────────────────────────

/**
 * DON'T — Repeating property names as string literals.
 * If User gains a new field, this union won't update.
 * Silent mismatches at runtime.
 */
export type BadUserKeys = "name" | "age" | "email";

interface BadUser {
  name: string;
  age: number;
  email: string;
}

// Someone adds `role: string` to BadUser but forgets BadUserKeys — no compile error.

// ─── Don't: Duplicating the type alongside the value ────────────────────────────

/**
 * DON'T — Writing the same shape twice: once as a type, once as a value.
 * They can drift apart and TypeScript won't warn you.
 */
export interface Config {
  host: string;
  port: number;
}

export const badConfig: Config = {
  host: "localhost",
  port: 3000,
};

// If you change badConfig to add `debug: true`, the interface won't reflect it
// unless you also edit Config manually.

// ─── Don't: Object.keys loses the specific key type ─────────────────────────────

/**
 * DON'T — `Object.keys()` returns `string[]`, not the specific keys.
 * You lose autocomplete, exhaustiveness checking, and type narrowing.
 */
export function getBadKeys(obj: BadUser): string[] {
  return Object.keys(obj);
}

// The caller just sees `string[]` — no autocomplete, no `"name" | "age" | "email"`.

// ─── Do: keyof — extract keys as a union ────────────────────────────────────────

/**
 * DO — Use `keyof` to derive the key union directly from the interface.
 * Add a field to User → UserKeys updates automatically.
 */
export interface User {
  name: string;
  age: number;
  email: string;
}

export type UserKeys = keyof User; // "name" | "age" | "email"

// ─── Do: typeof — derive type from a value ──────────────────────────────────────

/**
 * DO — Let TypeScript infer the shape from the value itself.
 * The type is always in sync because there's only one source of truth.
 */
export const config = {
  host: "localhost",
  port: 3000,
  debug: false,
} as const;

export type AppConfig = typeof config;
// { readonly host: "localhost"; readonly port: 3000; readonly debug: false }

// ─── Do: Indexed access types — get the type of a property ──────────────────────

/**
 * DO — Use `T[K]` to grab the type of a specific property.
 * Safer than re-declaring it — if User["name"] changes to `number`, this updates.
 */
export type UserName = User["name"]; // string
export type UserAge = User["age"]; // number

// ─── Do: Nested indexed access ──────────────────────────────────────────────────

/**
 * DO — Chain indexed access for nested shapes.
 * Single source of truth for deeply nested config types.
 */
export const deepConfig = {
  db: {
    host: "localhost",
    port: 5432,
  },
  cache: {
    ttl: 3600,
    enabled: true,
  },
} as const;

export type DbHost = (typeof deepConfig)["db"]["host"]; // "localhost"
export type CacheTtl = (typeof deepConfig)["cache"]["ttl"]; // 3600

// ─── Do: typeof import('…') — turn a module into a type ─────────────────────────

/**
 * DO — Derive types from a constants object — single source of truth.
 * In real code, the constants would live in a separate module and you'd use
 * `typeof import('./constants')` to grab every export as a type.
 * Here we simulate that by defining the constants inline and deriving from them.
 */
export const ROUTES = {
  home: "/",
  profile: "/profile",
  settings: "/settings",
} as const;

export type Route = (typeof ROUTES)[keyof typeof ROUTES];
export type RouteKey = keyof typeof ROUTES;

// ─── Do: Tuple indexed access — get union of all elements ───────────────────────

/**
 * DO — `typeof tuple[number]` gives a union of every element's type.
 * Works because number indexing on a tuple covers all positions.
 */
export const roles = ["admin", "editor", "viewer"] as const;

export type Role = (typeof roles)[number]; // "admin" | "editor" | "viewer"

// ─── Do: Derive action type from a constants object ─────────────────────────────

/**
 * DO — Define constants once, derive the Action union automatically.
 * Adding a new constant extends the union — no manual update needed.
 */
export const todoConstants = {
  ADD_TODO: "ADD_TODO",
  REMOVE_TODO: "REMOVE_TODO",
  TOGGLE_TODO: "TOGGLE_TODO",
} as const;

// keyof typeof todoConstants → "ADD_TODO" | "REMOVE_TODO" | "TOGGLE_TODO"
// typeof todoConstants["ADD_TODO"] → "ADD_TODO"
// typeof todoConstants[keyof typeof todoConstants] → "ADD_TODO" | "REMOVE_TODO" | "TOGGLE_TODO"

export type TodoAction = (typeof todoConstants)[keyof typeof todoConstants];
// "ADD_TODO" | "REMOVE_TODO" | "TOGGLE_TODO"

// ─── Do: typedKeys — runtime Object.keys with proper return type ─────────────────

/**
 * DO — A generic helper that returns `(keyof T)[]` instead of `string[]`.
 * Gives you back autocomplete and exhaustiveness checking at the call site.
 */
export function typedKeys<T extends object>(obj: T): (keyof T)[] {
  return Object.keys(obj) as (keyof T)[];
}

// ─── Do: typedEntries — runtime Object.entries with proper types ─────────────────

/**
 * DO — Typed entries so each entry's value has the correct type.
 */
export function typedEntries<T extends object>(obj: T): { [K in keyof T]: [K, T[K]] }[keyof T][] {
  return Object.entries(obj) as {
    [K in keyof T]: [K, T[K]];
  }[keyof T][];
}

// ─── Demo ───────────────────────────────────────────────────────────────────────

function main(): void {
  // keyof in action
  const key: UserKeys = "name";

  // typeof + indexed access
  const host: DbHost = "localhost";
  const ttl: CacheTtl = 3600;

  // Tuple indexed access
  const role: Role = "admin";

  // Derived action type
  const action: TodoAction = "ADD_TODO";

  // typedKeys preserves the key union
  const user: User = { name: "Alice", age: 30, email: "alice@example.com" };
  const keys = typedKeys(user);
  for (const k of keys) {
    const value = user[k];
    console.log(`${String(k)}: ${value}`);
  }

  // typedEntries preserves key + value types
  for (const [k, v] of typedEntries(todoConstants)) {
    console.log(`${k}: ${v}`);
  }

  // Suppress unused warnings — these are demos
  console.log(key, host, ttl, role, action);
}

main();
