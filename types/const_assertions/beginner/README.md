# Const Assertions — Beginner

## What is `as const`?

`as const` tells TypeScript: "treat these values as exact literals, not as widened types."

Without it, TypeScript **widens** literals to their base types:

```ts
const roles = ["admin", "user"];       // string[]
const config = { host: "localhost" };  // { host: string }
```

With `as const`, TypeScript preserves the exact values:

```ts
const roles = ["admin", "user"] as const;       // readonly ["admin", "user"]
const config = { host: "localhost" } as const;  // { readonly host: "localhost" }
```

## Why does widening matter?

Widened types accept invalid values without error:

```ts
const roles = ["admin", "user"];
roles.push("anything"); // no error — string[] accepts every string
```

With `as const`, the array becomes `readonly` and preserves literal types — the type system now matches your intent.

## Deriving union types from const arrays

The pattern `(typeof arr)[number]` extracts a union of all element types:

```ts
const ROLES = ["admin", "user"] as const;
type Role = (typeof ROLES)[number]; // "admin" | "user"
```

This gives you a **single source of truth**: the array defines the values, and the type is derived from it. No risk of the type and value drifting apart.

## Key concepts

- `as const` on arrays → `readonly` tuple with literal element types
- `as const` on objects → deeply `readonly` with literal property types
- `(typeof x)[number]` → derive a union from a const array's elements
