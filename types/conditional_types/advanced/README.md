# Conditional Types

> Use `extends` checks, `infer`, and `never` to perform type-level logic and branching.

## Don't ❌

Using `any` to extract props or return types defeats the purpose of generics. You lose all autocomplete, refactoring support, and catch-time safety.

```ts
// BAD: no relationship to the component at all
type DirtyProps = any;
function extractProps(thing: any): any { return thing; }
const p = extractProps(Card); // p is `any` — no checks, no safety
```

Casting entire unions to `any` or manually re-listing members is fragile and silently accepts invalid values:

```ts
type Status = "loading" | "success" | "error";
type WithoutError = Status as any;           // anything goes
const s: WithoutError = 123;                 // no error — totally unsafe
```

A function that returns `any` hides type errors instead of catching them:

```ts
function extract(thing: any): any { return thing; }
const result = extract(42);   // result is `any` — no compile-time guarantee
result.toUpperCase();          // no error, but crashes at runtime
```

## Do ✅

Use conditional types with `extends`, `infer`, and `never` to express type-level logic precisely:

```ts
// Simple conditional check
type IsString<T> = T extends string ? true : false;

// Extract return type with infer
type ExtractReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

// Extract props from a function component
type PropsFrom<T> = T extends (props: infer P) => unknown ? P : never;

// Distributive conditional removes from union
type RemoveFromUnion<T, U> = T extends U ? never : T;
// RemoveFromUnion<"a" | "b" | "c", "c"> → "a" | "b"

// Type-level error message
type ErrorMessage<T extends string> = { __error: T };
type CheckForBadArgs<T> = T extends string
  ? T
  : ErrorMessage<"Expected a string argument but received something else">;
```

## Key Types

| Type | Description |
|------|-------------|
| `IsString<T>` | Returns `true` if T is `string`, `false` otherwise |
| `ExtractReturnType<T>` | Extracts the return type of a function using `infer`, or `never` |
| `PropsFrom<T>` | Extracts the props type from a React-style function component |
| `RemoveFromUnion<T, U>` | Distributive conditional that removes U from the union T |
| `ErrorMessage<T>` | Branded type for type-level error messages |
| `CheckForBadArgs<T>` | Returns T if string, otherwise a type-level error |

## When to Use

- When you need type-level branching (if/else at the type level)
- When extracting types from functions using `infer`
- When filtering union members with distributive conditionals
- When creating type-level error messages for invalid generic arguments

## When to Avoid

- When a simple generic constraint (`T extends string`) is sufficient
- When `keyof` or indexed access would solve the problem directly

## See Also

- `infer_keyword` — deeper dive into `infer` patterns
- `mapped_types` — combining conditionals with mapped types
- `discriminated_unions` — narrowing with conditional types

Based on Matt Pocock's YouTube videos.
