# Union & Intersection Types

Learn how to combine types with `|` (union) and `&` (intersection), and use discriminated unions to make impossible states unrepresentable.

## Why Unions and Intersections?

Real data comes in variants: a response is either success or error, a shape is circle or square, a value is string or number. Union types let the type system express "one of these." Intersection types let you compose types: an Admin IS a BaseUser AND has admin fields.

## Key Types

| Concept | Syntax | What it does |
|---|---|---|
| Union | `A \| B` | Value is type A OR type B |
| Intersection | `A & B` | Value has all properties of A AND B |
| Discriminated union | `{ kind: "a" } \| { kind: "b" }` | Shared literal field for narrowing |
| `never` | `never` | Type of values that never occur |
| Literal union | `"success" \| "error"` | Only specific values accepted |

## Don't / Do Summary

| Don't | Do | Why |
|---|---|---|
| `any` for multi-type values | `string \| number` | TypeScript tracks which type at each point |
| `as string` casts | `typeof` narrowing | `as` lies; narrowing proves |
| Optional fields for variants | Discriminated union | Impossible states become unrepresentable |
| `role: string` | `role: "admin"` | Literal types catch typos at compile time |

## Key Insight

A discriminated union uses a **shared literal property** (the discriminant) to tell TypeScript which branch of the union a value belongs to. Once you check `response.status`, TypeScript knows exactly which fields exist — no `as` casting needed.
