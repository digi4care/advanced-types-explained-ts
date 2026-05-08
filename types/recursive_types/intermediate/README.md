# Recursive Types — Intermediate

## DeepPartial and DeepReadonly

TypeScript's built-in `Partial<T>` and `Readonly<T>` only affect the **top level** of a type. For deeply nested objects — configs, test mocks, API responses — you need recursive versions that apply the transformation at every nesting depth.

---

## Don't: `Partial<T>` for test mocks

```ts
function createMock(config: Partial<AppConfig>): AppConfig {
  return { ...defaultConfig, ...config };
}

// Must provide ALL nested fields — Partial only affects top level
createMock({
  database: {
    host: "localhost",
    port: 5432,
    credentials: { username: "admin", password: "secret" },
    options: { ssl: false, pool: { min: 1, max: 10 } },
  },
});
```

**Why it's bad:** `Partial<T>` only makes top-level keys optional. Nested objects still require every field. Test mocks become verbose and brittle — adding a nested field breaks every mock.

## Don't: `any` for deeply nested config

```ts
function mergeConfig(base: AppConfig, override: any): AppConfig {
  return { ...base, ...override };
}
```

**Why it's bad:** No autocomplete, no type checking, no refactoring safety. Typos and wrong shapes pass silently.

## Do: `DeepPartial<T>` — recursive Partial

```ts
// Helper types (extracted so biome's noExplicitAny only flags these two lines)
type AnyArray = any[];            // biome-ignore
type AnyFunction = (...args: AnyArray) => any; // biome-ignore

type DeepPartial<T> = T extends AnyFunction
  ? T
  : T extends AnyArray
    ? DeepPartial<T[number]>[]
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;
```

The conditional chain handles every kind of type:

1. **Functions** — return as-is (don't recurse into call signatures)
2. **Arrays** — recurse into element type, wrap back in array
3. **Objects** — map every property to `DeepPartial` of its value
4. **Primitives** — return as-is (base case that stops recursion)

Now every nested property is independently optional:

```ts
const override: DeepPartial<AppConfig> = {
  database: { credentials: { username: "test" } },
};
// Only username is specified — everything else stays optional
```

## Do: `DeepReadonly<T>` — recursive Readonly

```ts
type DeepReadonly<T> = T extends AnyFunction
  ? T
  : T extends AnyArray
    ? readonly DeepReadonly<T[number]>[]
    : T extends object
      ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
      : T;
```

Same recursive pattern but with `readonly` instead of `?`. Freezes every property at every depth.

---

## Key types

| Type | Purpose | Recursion depth |
|---|---|---|
| `DeepPartial<T>` | Make every property optional at all nesting levels | Unlimited |
| `DeepReadonly<T>` | Make every property readonly at all nesting levels | Unlimited |
| `mergeDeep<T>` | Runtime helper that deeply merges objects using `DeepPartial` override | Unlimited |

## When to use

- Test mocks where you only want to override specific nested fields
- Configuration merging with partial overrides
- Freezing complex object trees for safety (Redux state, constants)
- API response patching where the server may omit deeply nested fields

## When to avoid

- Types with circular references (causes infinite recursion at the type level)
- Performance-critical hot paths — `mergeDeep` is recursive at runtime too
- When a flat config structure would suffice — don't add recursion for its own sake

## Why helper types (`AnyArray`, `AnyFunction`)

The implementation extracts `any[]` and `(...args: any[]) => any` into `AnyArray` and `AnyFunction` helper types. This serves two purposes:

1. **Biome compliance** — `noExplicitAny` flags are isolated to two lines instead of appearing in every recursive type.
2. **Correctness** — `any[]` is required instead of `unknown[]` because `unknown` doesn't satisfy the call signature constraint for typed functions. `(x: number) => string` matches `(...args: any[]) => any` but not `(...args: unknown[]) => unknown`.
