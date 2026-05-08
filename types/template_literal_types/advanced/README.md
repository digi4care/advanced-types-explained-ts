# Template Literal Types

> Use string templates, `infer`, and key remapping to parse strings and transform object keys at the type level.

## Don't ❌

Parsing URL params with `any` works at runtime but throws away ALL type information. No autocomplete, no compile-time errors when you misspell a key.

```ts
function parseParamsDirty(search: string): Record<string, any> {
  return Object.fromEntries(new URLSearchParams(search));
}
const _dirtyResult = parseParamsDirty("name=Alice&age=30");
_dirtyResult.latitdue; // no error, just undefined at runtime
```

Removing prefixes with `as any` manually picks keys and asserts the result. Easy to miss a key, no autocomplete:

```ts
interface ApiLocationDirty {
  maps_longitude: number;
  maps_latitude: number;
  maps_zoom: number;
}
function removePrefixDirty(obj: ApiLocationDirty): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    result[key.replace("maps_", "")] = value;
  }
  return result;
}
```

## Do ✅

Use template literal types with `infer` to parse and transform strings at the type level:

```ts
// Strip a prefix from a string
type RemovePrefix<T extends string, P extends string> =
  T extends `${P}${infer Rest}` ? Rest : T;
// RemovePrefix<"maps_longitude", "maps_"> → "longitude"

// Remap all keys to strip a prefix
type RemovePrefixFromKeys<T, P extends string> = {
  [K in keyof T as RemovePrefix<K & string, P>]: T[K];
};

// Split a string by delimiter
type Split<S extends string, D extends string> =
  S extends `${infer Head}${D}${infer Tail}` ? [Head, ...Split<Tail, D>] : [S];

// Parse search params into typed tuple pairs
type ParseSearchParams<Q extends string> =
  Q extends `${infer K}=${infer V}&${infer Rest}`
    ? [[K, V extends `${infer Val}&${string}` ? Val : V], ...ParseSearchParams<Rest>]
    : Q extends `${infer K}=${infer V}` ? [[K, V]] : never;

// Build typed route strings
type CreateRoute<Base extends string, Path extends string> =
  Path extends `/${string}` ? `${Base}${Path}` : `${Base}/${Path}`;
```

## Key Types

| Type | Description |
|------|-------------|
| `RemovePrefix<T, P>` | Strips prefix P from string T using template literal inference |
| `RemovePrefixFromKeys<T, P>` | Maps over all keys of T, stripping prefix P from each key name |
| `Split<S, D>` | Recursively splits string S by delimiter D into a tuple |
| `ParseSearchParams<Q>` | Parses a query string into typed `[key, value]` pairs |
| `CreateRoute<Base, Path>` | Constrains a route string to start with a base path |
| `parseSearchParams(search)` | Runtime URL search string parser with typed output |
| `removePrefixedKeys(obj, prefix)` | Runtime key prefix removal with type-safe return |
| `stripPrefix(str, prefix)` | Runtime prefix stripping helper |

## When to Use

- When parsing URL parameters or query strings with type safety
- When transforming object key names (stripping prefixes, changing casing)
- When building type-safe route strings
- When you need to split or match string patterns at the type level

## When to Avoid

- When simple string literal unions suffice (no parsing needed)
- When the transformation is purely runtime (no type-level benefit)

## See Also

- `mapped_types` — key remapping uses mapped type syntax
- `infer_keyword` — template literals often pair with `infer`
- `conditional_types` — template literal checks are conditional types

Based on Matt Pocock's YouTube videos.
