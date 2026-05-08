# Mapped Types

> Transform object types by iterating over their keys with mapped type syntax.

## Don't ❌

Using `Record<string, any>` instead of Pick loses which keys are allowed and what types they hold. You get no autocomplete, no excess-property checking, and `any` values.

```ts
const _badPick: Record<string, any> = {
  name: "Alice",
  email: "alice@example.com",
  nme: 42, // no error, key is just `string`
};
```

Manually retyping properties as `readonly` is verbose, error-prone, and silently goes out of sync when the source type changes:

```ts
interface _BadReadonlyPoint {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  // If Point gains a `w` field, you'll never know this is stale.
}
```

`Object.keys()` returns `string[]`, so you lose the union type of the keys:

```ts
const _badKeys = Object.keys({ x: 1, y: 2 } as Point);
// _badKeys: string[] — no autocomplete, unsafe `obj[key]`
```

## Do ✅

Use mapped types to iterate over keys and transform properties precisely:

```ts
// Pick — select specific keys with correct types
type MyPick<T, K extends keyof T> = { [P in K]: T[P] };

// Readonly — apply readonly to every key
type MyReadonly<T> = { readonly [P in keyof T]: T[P] };

// Make all properties optional
type MakeAllOptional<T> = { [P in keyof T]?: T[P] };

// Stringify all property values
type StringifyAll<T> = { [P in keyof T]: string };

// Strongly typed Object.keys
function typedObjectKeys<T extends object>(obj: T): (keyof T)[] {
  return Object.keys(obj) as (keyof T)[];
}
```

## Key Types

| Type | Description |
|------|-------------|
| `MyPick<T, K>` | Reimplementation of `Pick` — select specific keys |
| `MyReadonly<T>` | Reimplementation of `Readonly` — apply readonly to every key |
| `MakeAllOptional<T>` | Maps all properties to optional |
| `StringifyAll<T>` | Maps all property values to `string` |
| `typedObjectKeys(obj)` | Strongly typed `Object.keys` returning `(keyof T)[]` |
| `User` | Base interface used in examples |
| `Point` | Base interface used in examples |

## When to Use

- When transforming all properties of an object type (optional, readonly, stringified)
- When reimplementing built-in utility types like `Pick`, `Partial`, `Readonly`
- When creating strongly typed wrappers around `Object.keys`
- When you need to remap keys with the `as` clause

## When to Avoid

- When a single built-in utility type (`Partial<T>`, `Required<T>`) already does the job
- When the transformation is not key-iterative (use conditional types instead)

## See Also

- `template_literal_types` — key remapping with template literals
- `utility_types_custom` — recursive mapped types like DeepPartial
- `keyof_typeof` — deriving key types from values

Based on Matt Pocock's YouTube videos.
