# Custom Utility Types

> Build your own recursive and autocomplete-friendly utility types when built-ins fall short.

## Don't ❌

Using `Partial<T>` for test mocks only makes the top level optional. Nested objects still require ALL their fields, forcing you to provide deep boilerplate or reach for `as any`:

```ts
// With Partial<UserProfile>, you STILL must provide all nested fields:
const mock: Partial<UserProfile> = {
  company: { name: "Acme", address: { street: "1 Main", city: "NY", zip: "10001" }, tags: [] }
  // ^ address is required even though you only care about company.name
};
```

Using `string` for theme values gives zero autocomplete:

```ts
function setTheme_BAD(theme: string): void { ... }
```

Using `?` for optional props during refactoring silently gets `undefined` with no compile error:

```ts
// When you add a new required prop to an interface, `?` makes it
// optional — TypeScript won't flag call sites that are missing it.
```

## Do ✅

Build custom utility types for recursive optionality, autocomplete with escape hatches, and refactoring safety:

```ts
// DeepPartial — recursively optional at every level
export type DeepPartial<T> = T extends (...args: any[]) => any
  ? T
  : T extends ReadonlyArray<infer U>
    ? Array<DeepPartial<U>>
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

// LooseAutocomplete — autocomplete + arbitrary values
export type LooseAutocomplete<T extends string> = T | (string & {});

// RequiredWithUndefined — required but allows undefined
export type RequiredWithUndefined<T> = {
  [K in keyof T as K]: T[K] | undefined;
};

// DeepReadonly — recursively freezes all properties
export type DeepReadonly<T> = T extends (...args: any[]) => any
  ? T
  : T extends ReadonlyArray<infer U>
    ? ReadonlyArray<DeepReadonly<U>>
    : T extends object
      ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
      : T;

// Mutable — strips readonly from all properties
export type Mutable<T> = { -readonly [K in keyof T]: T[K] };
```

## Key Types

| Type | Description |
|------|-------------|
| `DeepPartial<T>` | Recursively applies `Partial` at every nesting level |
| `LooseAutocomplete<T>` | Autocomplete for known values + accepts any string |
| `RequiredWithUndefined<T>` | Every property required but each can be `undefined` |
| `DeepReadonly<T>` | Recursively applies `readonly` at every level |
| `Mutable<T>` | Strips `readonly` from all properties |
| `createUser(user)` | Factory using `DeepPartial` for test-friendly defaults |
| `buildConfig(input)` | Config builder using `RequiredWithUndefined` |
| `freezeConfig(config)` | Returns `DeepReadonly` config |
| `setTheme(theme)` | Theme setter using `LooseAutocomplete` |

## When to Use

- When `Partial<T>` doesn't go deep enough for test mocks or config overrides
- When you need autocomplete plus an escape hatch for arbitrary string values
- When refactoring requires call sites to acknowledge new fields explicitly
- When freezing config objects deeply at the type level

## When to Avoid

- When built-in utility types (`Partial`, `Readonly`, `Required`) are sufficient
- When the type is flat (no nesting) and `Partial` works fine

## See Also

- `recursive_types` — deeper recursive type patterns including `DeepRequired`
- `mapped_types` — the mapped type syntax that powers these utilities
- `const_assertions` — `as const` for readonly guarantees

Based on Matt Pocock's YouTube videos.
