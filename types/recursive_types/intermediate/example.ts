// ──────────────────────────────────────────────────
// Recursive Types — Intermediate
// DeepPartial<T>, DeepReadonly<T> with function/array handling
// ──────────────────────────────────────────────────

// ── Config interface used in demos ────────────────

interface DatabaseConfig {
  host: string;
  port: number;
  credentials: {
    username: string;
    password: string;
  };
  options: {
    ssl: boolean;
    pool: {
      min: number;
      max: number;
    };
  };
}

interface AppConfig {
  name: string;
  version: string;
  database: DatabaseConfig;
  features: string[];
  logging: {
    level: string;
    transports: { type: string; config: Record<string, string> }[];
  };
}

// ── DON'T: using Partial<T> for test mocks ────────
//
//   function createMock(config: Partial<AppConfig>): AppConfig {
//     return { ...defaultConfig, ...config };
//   }
//
//   const mock = createMock({
//     database: {
//       // Must provide ALL nested fields — Partial only affects top level
//       host: "localhost",
//       port: 5432,
//       credentials: { username: "admin", password: "secret" },
//       options: { ssl: false, pool: { min: 1, max: 10 } },
//     },
//   });
//
// WHY it's bad:
// - `Partial<T>` only makes the *top-level* keys optional.
// - Nested objects still require every single field — defeating the purpose.
// - Test setup becomes verbose and brittle; adding a nested field breaks every mock.
//
// What you get: `{ database?: AppConfig }` — the whole `database` is optional, but
// if you provide it, every field inside must be complete.
// What you need: each nested property optional independently.

// ── DON'T: using `any` for deeply nested config ───
//
//   function mergeConfig(base: AppConfig, _override: any): AppConfig {
//     return { ...base, ..._override };
//   }
//
// WHY it's bad:
// - `any` disables all type checking — typos, wrong shapes, nothing is caught.
// - No autocomplete when writing the override object.
// - Refactoring the Config type won't flag broken overrides.
//
// What the type system sees: "anything is fine".
// What you intended: "a partial version of the config shape".

// ── DO: DeepPartial<T> — recursive Partial ────────

type AnyArray = any[];

type AnyFunction = (...args: AnyArray) => any;

type DeepPartial<T> = T extends AnyFunction
  ? T
  : T extends AnyArray
    ? DeepPartial<T[number]>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

// The conditional chain handles every kind of type:
// 1. Functions → return as-is (don't recurse into call signatures)
// 2. Arrays → recurse into element type, wrap back in array
// 3. Objects → map every property to DeepPartial of its value
// 4. Primitives (string, number, etc.) → return as-is (base case)

// ── DO: DeepReadonly<T> — recursive Readonly ──────

type DeepReadonly<T> = T extends AnyFunction
  ? T
  : T extends AnyArray
    ? readonly DeepReadonly<T[number]>[]
    : T extends object
      ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
      : T;

// Same recursive pattern but `readonly` instead of `?`.
// Freezes every property at every nesting depth.

// ── Runtime helper: mergeDeep ─────────────────────

function mergeDeep<T extends object>(base: T, override: DeepPartial<T>): T {
  const result = { ...base };

  for (const key of Object.keys(override) as (keyof T)[]) {
    const overrideVal = (override as Record<keyof T, unknown>)[key] as DeepPartial<T[keyof T]>;
    const baseVal = base[key];

    if (
      typeof overrideVal === "object" &&
      overrideVal !== null &&
      !Array.isArray(overrideVal) &&
      typeof baseVal === "object" &&
      baseVal !== null &&
      !Array.isArray(baseVal)
    ) {
      result[key] = mergeDeep(baseVal as object, overrideVal as DeepPartial<object>) as T[keyof T];
    } else {
      result[key] = overrideVal as T[keyof T];
    }
  }

  return result;
}

// ── Demo ──────────────────────────────────────────

const defaultConfig: AppConfig = {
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

function main(): void {
  // DeepPartial lets us override only the fields we care about
  const testConfig = mergeDeep(defaultConfig, {
    database: {
      host: "localhost",
      credentials: { username: "test" },
    },
    features: ["auth"],
  });

  console.log("Merged config:", JSON.stringify(testConfig, null, 2));

  // DeepReadonly freezes everything
  type FrozenConfig = DeepReadonly<AppConfig>;
  const frozen: FrozenConfig = defaultConfig as FrozenConfig;
  console.log("Frozen config name:", frozen.name);
  console.log("Frozen db host:", frozen.database.host);

  // Demonstrate that functions are preserved by DeepPartial
  type Handler = (event: string) => void;
  type PartialHandler = DeepPartial<Handler>;
  // PartialHandler is still (event: string) => void — not mangled
  const _handler: PartialHandler = (_event: string) => {};
  console.log("Handler preserved:", typeof _handler === "function");
}

main();

export type { AppConfig, DatabaseConfig, DeepPartial, DeepReadonly };
export { main, mergeDeep };
