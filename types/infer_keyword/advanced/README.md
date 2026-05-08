# Infer Keyword

> Extract and transform types using `infer` within conditional types.

## Don't ❌

Using `any` to capture return types loses all type safety. If the function signature changes, this silently compiles with wrong types:

```ts
function badGetReturnType(_fn: (...args: any[]) => any): any { /* ... */ }
const result: any = badGetReturnType(getString); // no compile-time check
```

Using indexed access `[0]` on unknown arrays returns `undefined | T` — no `never` for empty arrays:

```ts
type BadFirst<T> = T extends unknown[] ? T[0] : never;
// string[] → string | undefined, not string
```

Using `as ExpectedType` to unwrap promises bypasses the actual resolved type. If the promise changes, the cast still compiles:

```ts
const value = (await promise) as string; // hides type changes
```

Using `as ExpectedType` for deep object access has no validation — if the structure changes, the cast still compiles:

```ts
(obj as { user: { address: { city: string } } }).user.address.city
```

## Do ✅

Use `infer` within conditional types to extract types precisely:

```ts
// Extract return type
type MyReturnType<T> = T extends (...args: any[]) => infer R ? R : T;

// Extract first element of a tuple
type FirstElement<T> = T extends [infer First, ...any[]] ? First : never;

// Unwrap Promise<T>
type ExtractPromiseValue<T> = T extends Promise<infer V> ? V : T;

// Extract parameter types as a tuple
type GetFunctionParams<T> = T extends (...args: infer P) => any ? P : never;

// Deep object path access with template literal + infer
type GetFromDeepObject<T, Path extends string> =
  Path extends `${infer Key}.${infer Rest}`
    ? Key extends keyof T ? GetFromDeepObject<T[Key], Rest> : never
    : Path extends keyof T ? T[Path] : never;

// Check for never
type IsNever<T> = [T] extends [never] ? true : false;
```

## Key Types

| Type | Description |
|------|-------------|
| `MyReturnType<T>` | Extracts the return type of a function using `infer R` |
| `FirstElement<T>` | Extracts first element type from a tuple pattern |
| `ExtractPromiseValue<T>` | Unwraps `Promise<T>` to get the inner type |
| `GetFunctionParams<T>` | Extracts parameter types as a tuple |
| `GetFromDeepObject<T, Path>` | Resolves a dot-separated path through a nested type |
| `IsNever<T>` | True if T is exactly `never` (uses `[T] extends [never]` trick) |

## When to Use

- When extracting return types, parameter types, or promise values
- When parsing dot-separated paths through nested objects
- When you need to pattern-match against type structure
- When building type-level utilities that decompose types

## When to Avoid

- When `keyof` or indexed access gives you what you need directly
- When the type is already simple and doesn't need decomposition

## See Also

- `conditional_types` — `infer` lives inside conditional type branches
- `template_literal_types` — template literal `infer` for string parsing
- `generics_advanced` — generic constraints that use inferred types

Based on Matt Pocock's YouTube videos.
