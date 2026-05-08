/**
 * Recursive Types — type-level recursion for deep transformations.
 * Based on Matt Pocock's YouTube videos: "DEEP PARTIAL in TypeScript",
 * "Transforming a TUPLE to an OBJECT", and "Is +readonly really legal".
 */

// ─── Don't: Using `any` for deeply nested objects ──────────────────────────────

/**
 * BAD: `any` wipes out every type check downstream.
 * If you misspell a nested key, you get no error — only a runtime surprise.
 */
type _BadConfig = any;

/**
 * BAD: `Record<string, any>` is marginally better — at least the top level
 * has string keys — but every value is still `any`, so nested access is unsafe.
 */
type _BadNested = Record<string, any>;

/**
 * BAD: Writing out every level manually. Works for two levels, collapses
 * under its own weight at five. Any structural change must be repeated.
 */
type _ManualConfig = {
  db: { host: string; port: number };
  cache: { host: string; port: number };
  queue: { host: string; port: number };
};

/**
 * BAD: `JSON.parse` returns `any`. Every downstream consumer is untyped.
 */
const _parsed: any = JSON.parse('{"db":{"host":"localhost"}}');

// ─── Do: Recursive type utilities ─────────────────────────────────────────────

// ────────────────────────────────────────────────────────────────────────────────
// DeepPartial<T> — makes every property at every depth optional
// Preserves functions as-is (they stay callable, not turned into objects).
// ────────────────────────────────────────────────────────────────────────────────

/** Sentinel: marks array elements as having been deep-partialed. */
type DeepPartialArray<T> = Array<DeepPartial<T>>;

/** Sentinel: marks map values as having been deep-partialed. */
type DeepPartialMap<K, V> = Map<K, DeepPartial<V>>;

/** Sentinel: marks set elements as having been deep-partialed. */
type DeepPartialSet<T> = Set<DeepPartial<T>>;

/**
 * Recursively makes every property in T optional.
 * - Plain objects → each key optional + recurse on value
 * - Arrays → DeepPartialArray (each element partial)
 * - Maps → DeepPartialMap
 * - Sets → DeepPartialSet
 * - Functions → left untouched
 * - Primitives → left untouched
 */
export type DeepPartial<T> = T extends (...args: any[]) => any
  ? T
  : T extends Map<infer K, infer V>
    ? DeepPartialMap<K, V>
    : T extends Set<infer U>
      ? DeepPartialSet<U>
      : T extends Array<infer U>
        ? DeepPartialArray<U>
        : T extends object
          ? { [K in keyof T]?: DeepPartial<T[K]> }
          : T;

// ────────────────────────────────────────────────────────────────────────────────
// DeepReadonly<T> — recursively freezes every property
// ────────────────────────────────────────────────────────────────────────────────

type DeepReadonlyArray<T> = ReadonlyArray<DeepReadonly<T>>;

type DeepReadonlyMap<K, V> = ReadonlyMap<K, DeepReadonly<V>>;

type DeepReadonlySet<T> = ReadonlySet<DeepReadonly<T>>;

/**
 * Recursively applies `readonly` to every property.
 * After applying, `obj.db.host = "x"` is a compile-time error at any depth.
 */
export type DeepReadonly<T> = T extends (...args: any[]) => any
  ? T
  : T extends Map<infer K, infer V>
    ? DeepReadonlyMap<K, V>
    : T extends Set<infer U>
      ? DeepReadonlySet<U>
      : T extends Array<infer U>
        ? DeepReadonlyArray<U>
        : T extends object
          ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
          : T;

// ────────────────────────────────────────────────────────────────────────────────
// DeepRequired<T> — recursively removes `?` from every property
// ────────────────────────────────────────────────────────────────────────────────

type DeepRequiredArray<T> = Array<DeepRequired<T>>;

/**
 * Recursively makes every optional property required.
 * Useful when you know a partial config has been filled in at runtime
 * (e.g. after merging with defaults) and want the type to reflect that.
 */
export type DeepRequired<T> = T extends (...args: any[]) => any
  ? T
  : T extends Array<infer U>
    ? DeepRequiredArray<U>
    : T extends object
      ? { [K in keyof T]-?: DeepRequired<T[K]> }
      : T;

// ────────────────────────────────────────────────────────────────────────────────
// TupleToObject<T> — converts a tuple's values into an object keyed by those values
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Given a tuple like ["a", "b", "c"], produces { a: "a"; b: "b"; c: "c" }.
 * Uses T[number] to get the union of all tuple elements, then maps over it.
 */
export type TupleToObject<T extends readonly string[]> = {
  [K in T[number]]: K;
};

// ────────────────────────────────────────────────────────────────────────────────
// JsonType — self-referential type for valid JSON values
// Replaces `any` from JSON.parse with an actual type the compiler can check.
// ────────────────────────────────────────────────────────────────────────────────

export type JsonType = string | number | boolean | null | JsonType[] | { [key: string]: JsonType };

// ────────────────────────────────────────────────────────────────────────────────
// PathOf<T, P> — extract the type at a dot-separated path string
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Resolves a dot-separated path through a nested object type.
 * PathOf<Config, "db.host"> → string
 * Uses template literal inference to split on "." and recurse.
 */
export type PathOf<T, P extends string> = P extends `${infer Head}.${infer Tail}`
  ? Head extends keyof T
    ? PathOf<T[Head], Tail>
    : never
  : P extends keyof T
    ? T[P]
    : never;

// ────────────────────────────────────────────────────────────────────────────────
// Practical example: typed config with DeepPartial for overrides
// ────────────────────────────────────────────────────────────────────────────────

export interface AppConfig {
  db: {
    host: string;
    port: number;
    name: string;
    credentials: {
      user: string;
      password: string;
    };
  };
  cache: {
    host: string;
    port: number;
    ttl: number;
  };
  queue: {
    host: string;
    port: number;
    name: string;
  };
}

/** Sensible defaults so the caller only overrides what they need. */
export const DEFAULT_CONFIG: AppConfig = {
  db: {
    host: "localhost",
    port: 5432,
    name: "app",
    credentials: { user: "admin", password: "secret" },
  },
  cache: { host: "localhost", port: 6379, ttl: 3600 },
  queue: { host: "localhost", port: 5672, name: "tasks" },
};

/**
 * Deep-merges a partial override into a full config.
 * DeepPartial lets callers provide just `{ db: { host: "prod-db" } }`
 * without being forced to spell out every nested key.
 */
export function mergeConfig(base: AppConfig, override: DeepPartial<AppConfig>): AppConfig {
  return deepMerge(structuredClone(base), override) as AppConfig;
}

/** Recursively merges override into target, mutating target. */
function deepMerge<T extends object>(target: T, override: DeepPartial<T>): T {
  for (const key of Object.keys(override) as (keyof T & string)[]) {
    const val = override[key as keyof typeof override] as DeepPartial<T[keyof T]>;
    if (
      val !== null &&
      val !== undefined &&
      typeof val === "object" &&
      !Array.isArray(val) &&
      typeof target[key] === "object" &&
      target[key] !== null
    ) {
      deepMerge(target[key] as object, val as DeepPartial<object>);
    } else {
      (target as Record<string, unknown>)[key] = val as T[keyof T];
    }
  }
  return target;
}

/** Convenience: create a config by overriding only what differs from defaults. */
export function createConfig(override: DeepPartial<AppConfig> = {}): AppConfig {
  return mergeConfig(DEFAULT_CONFIG, override);
}

// ────────────────────────────────────────────────────────────────────────────────
// DeepFreeze — runtime companion to DeepReadonly
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Recursively freezes an object at runtime so mutations throw in strict mode.
 * The return type is DeepReadonly<T>, matching the compile-time guarantee.
 */
export function deepFreeze<T extends object>(obj: T): DeepReadonly<T> {
  for (const key of Object.keys(obj) as (keyof T)[]) {
    const value = obj[key];
    if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
      deepFreeze(value as object);
    }
  }
  return Object.freeze(obj) as DeepReadonly<T>;
}

// ────────────────────────────────────────────────────────────────────────────────
// Demo
// ────────────────────────────────────────────────────────────────────────────────

function main(): void {
  // DeepPartial: only override what you need
  const config = createConfig({
    db: { host: "prod-db.example.com", credentials: { user: "prod_admin" } },
  });
  console.log(config.db.host); // "prod-db.example.com"
  console.log(config.cache.host); // "localhost" (default preserved)

  // DeepReadonly: compile-time immutability
  const _frozen = deepFreeze(config);
  // frozen.db.host = "hacked"; // ← TypeError at runtime, error at compile time

  // TupleToObject: tuple → keyed object
  const roles = ["admin", "editor", "viewer"] as const;
  type RoleMap = TupleToObject<typeof roles>;
  // RoleMap = { admin: "admin"; editor: "editor"; viewer: "viewer" }
  const roleMap: RoleMap = { admin: "admin", editor: "editor", viewer: "viewer" };
  console.log(roleMap);

  // PathOf: extract type at a path
  type DbHost = PathOf<AppConfig, "db.host">; // string
  type DbCredUser = PathOf<AppConfig, "db.credentials.user">; // string
  const _host: DbHost = "localhost";
  const _user: DbCredUser = "admin";
  console.log(_host, _user);

  // JsonType: replace JSON.parse's `any` with a real type
  const data: JsonType = JSON.parse('{"db":{"host":"localhost"}}');
  console.log(typeof data); // "object" — and every field is JsonType, not any
}

main();
