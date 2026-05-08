# Mapped Types with Modifier Operators

> Transform every property of a type using mapped types and modifier operators (`+?`, `-?`, `+readonly`, `-readonly`).

## Don't ❌

Manually retyping every property just to make them optional — adding a field to the original requires updating this type too:

```ts
interface UserProfile { name: string; age: number; email: string; }
type BadUserProfileUpdate = { name?: string; age?: number; email?: string };
// Adding `role` to UserProfile requires updating BadUserProfileUpdate — easy to forget
```

Using `Record<string, string>` to force all values to string — loses the key-value relationship and all autocomplete:

```ts
type BadStringified = Record<string, string>;
// Accepts ANY string key — no autocomplete for "name" | "age" | "email"
```

## Do ✅

Use mapped types with modifier operators to transform properties systematically:

```ts
// Make all properties optional (same as Partial<T>)
type MakeAllOptional<T> = { [P in keyof T]?: T[P] };

// Transform all value types to string
type StringifyAll<T> = { [P in keyof T]: string };

// Remove optional modifier (-?)
type MakeRequired<T> = { [P in keyof T]-?: T[P] };

// Remove readonly modifier (-readonly)
type MakeMutable<T> = { -readonly [P in keyof T]: T[P] };

// Add readonly modifier (+readonly)
type MakeReadonly<T> = { +readonly [P in keyof T]: T[P] };

// Combine modifiers: remove both readonly and optional
type MakeMutableAndRequired<T> = { -readonly [P in keyof T]-?: T[P] };
```

## Modifier Operators

| Operator | Effect | Example |
|----------|--------|---------|
| `+?` | Adds optional to each property | `{ name?: string }` from `{ name: string }` |
| `-?` | Removes optional from each property | `{ name: string }` from `{ name?: string }` |
| `+readonly` | Adds readonly to each property | `{ readonly name: string }` from `{ name: string }` |
| `-readonly` | Removes readonly from each property | `{ name: string }` from `{ readonly name: string }` |

## Key Types

| Type | Description |
|------|-------------|
| `MakeAllOptional<T>` | Makes every property optional — equivalent to `Partial<T>` |
| `StringifyAll<T>` | Transforms every value type to `string` |
| `MakeRequired<T>` | Removes `?` from every property — equivalent to `Required<T>` |
| `MakeReadonly<T>` | Adds `readonly` to every property — equivalent to `Readonly<T>` |
| `MakeMutable<T>` | Removes `readonly` from every property |
| `MakeMutableAndRequired<T>` | Removes both `readonly` and `?` in one pass |
| `makeAllOptional(obj)` | Runtime helper — shallow copy stripping `undefined` values |

## When to Use

- When transforming all properties of a type uniformly (serialization, form data, config resolution)
- When building utility types that compose with other mapped types
- When you need to strip or add modifiers that built-in utilities don't combine

## When to Avoid

- When `Partial<T>`, `Required<T>`, or `Readonly<T>` already express your intent clearly
- When only some properties need transformation — use a conditional mapped type or pick instead

## See Also

- `keyof_typeof` — `keyof` and `typeof` used to derive key and value types
- `const_assertions` — `as const` for narrowing literal types
- `template_literals` — template literal types for string manipulation

Based on Matt Pocock's YouTube videos.
