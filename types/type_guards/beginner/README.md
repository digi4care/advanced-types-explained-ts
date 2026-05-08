# Type Guards (Beginner)

## What are type guards?

Type guards are functions that **narrow** a type within a branch. They use the `is` keyword in the return type to tell TypeScript: "if this function returns true, you can trust the argument is this type."

```ts
function isString(val: unknown): val is string {
  return typeof val === "string";
}
```

When you call `isString(something)` in an `if` block, TypeScript narrows `something` from `unknown` to `string` inside that block.

## The `is` keyword

`val is string` is a **type predicate**. It goes in the return type position and does two things:

1. Documents that the function is a type check
2. Tells the compiler to narrow the type when the function returns `true`

## `as` vs `is`

| Approach    | Runtime check? | Type-safe? |
| ----------- | -------------- | ---------- |
| `val as string` | No         | No — lies to the compiler |
| `isString(val)` | Yes        | Yes — compiler trusts the return |

`as` forces TypeScript to treat a value as a type without any runtime verification. If the value is wrong, you get a runtime error — but TypeScript won't warn you.

Type guards combine a real runtime check with compile-time narrowing. The function checks at runtime, and the `is` keyword tells the compiler to narrow the type.

## When to use

- When you receive `unknown` values (API responses, parsed JSON, user input)
- When you need the same type check in multiple places
- When you want TypeScript to narrow types in `if`/`else` branches
