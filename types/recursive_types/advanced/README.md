# Recursive Types

> Type-level recursion for deep transformations — DeepPartial, DeepReadonly, DeepRequired, and path-based access.

## Don't ❌

Using `any` for deeply nested objects wipes out every type check downstream. If you misspell a nested key, you get no error — only a runtime surprise:

```ts
type _BadConfig = any;
// config.databse.host — no error, just runtime undefined
```

`Record<string, any>` is marginally better — at least the top level has string keys — but every value is still `any`:

```ts
type _BadNested = Record<string, any>;
```

Writing out every level manually works for two levels, collapses under its own weight at five:

```ts
type _ManualConfig = {
  db: { host: string; port: number };
  cache: { ttl: number; enabled: boolean };
  // ... every new level must be repeated
};
```

`JSON.parse` returns `any`. Every downstream consumer is untyped:

```ts
const _parsed: any = JSON.parse('{"db":{"host":"localhost"}}');
```

## Do ✅

Use recursive type utilities that transform at every depth:

```ts
// DeepPartial — makes every property at every depth optional
export type DeepPartial<T> = T extends (...args: any[]) => any
  ? T
  : T extends Map<infer K, infer V>
    ? Map<K, DeepPartial<V>>
    : T extends Set<infer U>
      ? Set<DeepPartial<U>>
      : T extends Array<infer U>
        ? Array<DeepPartial<U>>
        : T extends object
          ? { [K in keyof T]?: DeepPartial<T[K]> }
          : T;

// DeepReadonly — recursively freezes every property
export type DeepReadonly<T> = T extends (...args: any[]) => any
  ? T
  : T extends Map<infer K, infer V>
    ? ReadonlyMap<K, DeepReadonly<V>>
    : T extends Set<infer U>
      ? ReadonlySet<DeepReadonly<U>>
      : T extends Array<infer U>
        ? ReadonlyArray<DeepReadonly<U>>
        : T extends object
          ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
          : T;

// DeepRequired — recursively removes `?` from every property
export type DeepRequired<T> = T extends (...args: any[]) => any
  ? T
  : T extends Array<infer U>
    ? Array<DeepRequired<U>>
    : T extends object
      ? { [K in keyof T]-?: DeepRequired<T[K]> }
      : T;

// TupleToObject — convert tuple values to object keyed by those values
export type TupleToObject<T extends readonly string[]> = {
  [K in T[number]]: K;
};

// JsonType — self-referential type for valid JSON values
export type JsonType = string | number | boolean | null | JsonType[] | { [key: string]: JsonType };

// PathOf — extract type at a dot-separated path
export type PathOf<T, P extends string> = P extends `${infer Head}.${infer Tail}`
  ? Head extends keyof T ? PathOf<T[Head], Tail> : never
  : P extends keyof T ? T[P] : never;
```

## Key Types

| Type | Description |
|------|-------------|
| `DeepPartial<T>` | Recursively makes every property optional at every depth |
| `DeepReadonly<T>` | Recursively applies `readonly` at every depth |
| `DeepRequired<T>` | Recursively removes `?` from every property |
| `TupleToObject<T>` | Converts a tuple's values into an object keyed by those values |
| `JsonType` | Self-referential type for valid JSON values |
| `PathOf<T, P>` | Extracts the type at a dot-separated path string |
| `AppConfig` | Practical config interface used in examples |
| `mergeConfig(base, override)` | Deep-merges a partial override into a full config |
| `createConfig(override)` | Creates config by overriding only what differs from defaults |
| `deepFreeze(obj)` | Runtime companion to `DeepReadonly` — freezes object recursively |

## When to Use

- When test mocks need deep partial inputs without boilerplate
- When config objects need deep merging with partial overrides
- When freezing object graphs deeply at both type and runtime level
- When parsing JSON with type safety using `JsonType` instead of `any`

## When to Avoid

- When a single-level `Partial<T>` or `Readonly<T>` is sufficient
- When the type is flat (no nesting)

## See Also

- `utility_types_custom` — similar recursive utilities (DeepPartial, DeepReadonly, Mutable)
- `mapped_types` — the mapped type syntax powering recursion
- `infer_keyword` — `infer` used within recursive type branches

Based on Matt Pocock's YouTube videos.
