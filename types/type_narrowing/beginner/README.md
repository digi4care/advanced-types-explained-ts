# Type Narrowing

Learn how to narrow types from a wide union to a specific type using built-in guards — no `as` casting needed.

## Why Narrowing?

When a value has type `string | number`, you can't call `.toUpperCase()` on it — TypeScript doesn't know which type it is. Narrowing is how you prove to TypeScript which branch of the union you're in, so it grants access to type-specific methods.

## Key Types

| Concept | Syntax | What it does |
|---|---|---|
| typeof guard | `typeof x === "string"` | Narrows to primitive type |
| instanceof | `x instanceof Error` | Narrows to class type |
| `in` operator | `"swim" in animal` | Narrows by property existence |
| Truthiness | `if (val)` | Excludes null/undefined (and 0, "", false) |
| Discriminant | `switch (shape.type)` | Narrows by literal property value |

## Don't / Do Summary

| Don't | Do | Why |
|---|---|---|
| `as string` | `typeof x === "string"` | `as` lies; typeof proves |
| `user.name!` | `user.name ?? "default"` | `!` removes null without checking |
| `if (x)` on unions | `typeof` or discriminant | Truthiness drops falsy values unexpectedly |
| Cast to force narrow | Type guard to verify narrow | Prove it, don't assert it |

## Key Insight

Narrowing is **control flow analysis**. TypeScript follows every if/switch/ternary
and tracks what type the variable must be in each branch. You don't tell it the
type — you prove it with a check, and TypeScript verifies your proof.
