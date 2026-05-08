# Generics Advanced

> Generic functions, constraints, defaults, curried generics, and inference for precise type relationships.

## Don't ❌

Using `any` erases all type information. The return type `any & { id: string }` simplifies to `any`, so callers get no autocomplete and no type checking:

```ts
function addIdToObject(obj: any): any & { id: string } {
  return { ...obj, id: crypto.randomUUID() };
}
const result = addIdToObject({ name: "Alice" });
result.namme; // no error — typo compiles
```

Using `Record<string, unknown>` accepts any key string and returns `unknown`, losing the key→value relationship:

```ts
function getValue(obj: Record<string, unknown>, key: string): unknown {
  return obj[key];
}
```

Duplicating type parameters instead of using defaults is noisy and error-prone:

```ts
// Without a default, every call site must repeat the full expression
type UserKeys = Extract<keyof ApiRoutes, `${"getUser"}${string}`>; // repeated everywhere
```

## Do ✅

Use generic constraints to link parameters, defaults to DRY signatures, and curried generics to lock types across calls:

```ts
// Generic function with inference — return type preserves original shape
function addIdToObject<T>(obj: T): T & { id: string } {
  return { ...obj, id: crypto.randomUUID() };
}

// Linked parameters via constraints — key must exist on object
function getValue<TObj, TKey extends keyof TObj>(obj: TObj, key: TKey): TObj[TKey] {
  return obj[key];
}

// Chained key constraints for nested access
function getDeepValue<T, K1 extends keyof T, K2 extends keyof T[K1]>(
  obj: T, firstKey: K1, secondKey: K2,
): T[K1][K2] {
  return obj[firstKey][secondKey];
}

// Default generic — usable with zero generics in the common case
type ExtractKeysWithPrefix<TObj, TPrefix extends string = ""> =
  TObj extends Record<string, unknown> ? Extract<keyof TObj, `${TPrefix}${string}`> : never;

// Generic with default type parameter
function createSet<T = string>(): {
  add: (item: T) => void;
  has: (item: T) => boolean;
  values: () => T[];
} { /* ... */ }

// Curried generic — locks TKey across calls
function makeKeyRemover<TKeys extends string>(
  ...keys: TKeys[]
): <TObj extends Record<TKeys, unknown>>(obj: TObj) => Omit<TObj, TKeys> { /* ... */ }
```

## Key Types

| Type | Description |
|------|-------------|
| `addIdToObject<T>(obj)` | Adds `id` while preserving the original type |
| `getValue<TObj, TKey>(obj, key)` | Type-safe property access with linked parameters |
| `getDeepValue<T, K1, K2>(obj, k1, k2)` | Chained key constraints for nested access |
| `ExtractKeysWithPrefix<TObj, TPrefix>` | Extracts keys matching a prefix pattern |
| `createSet<T>()` | Generic factory with `T = string` default |
| `makeKeyRemover<TKeys>(...keys)` | Curried generic that locks keys across calls |

## When to Use

- When the return type depends on the input type's shape
- When linking multiple generic parameters via `extends keyof`
- When defaults can simplify common call sites
- When currying generics to control inference scope

## When to Avoid

- When a simple generic like `identity<T>(val: T): T` is sufficient
- When function overloads express the mapping more precisely than a generic formula

## See Also

- `function_overloads` — when overloads beat generics for fixed mappings
- `infer_keyword` — extracting types within generic constraints
- `conditional_types` — conditional logic within generic types

Based on Matt Pocock's YouTube videos.
