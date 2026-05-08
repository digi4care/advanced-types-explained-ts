# Generics Advanced (Beginner)

Link function parameters together using type constraints so the type system
tracks relationships between inputs and outputs.

## Key Concepts

| Concept | Syntax | What it does |
|---|---|---|
| Type intersection | `T & { id: string }` | Combines T with extra properties |
| Keyof constraint | `TKey extends keyof TObj` | TKey must be a key that exists on TObj |
| Indexed access | `TObj[TKey]` | Looks up the value type for that key |
| Inference | `getValue(obj, "name")` | TypeScript fills in TObj and TKey from arguments |

## Don't / Do Summary

| Don't | Do | Why |
|---|---|---|
| `(obj: any): any` | `<T>(obj: T): T & { id: string }` | Preserves the input shape instead of erasing it |
| `Record<string, unknown>` + `string` key → `unknown` | `<TObj, TKey extends keyof TObj>(obj, key): TObj[TKey]` | Links key to the object so return type matches |

## How Constraints Link Parameters

`getValue` has two type parameters: `TObj` and `TKey extends keyof TObj`.

1. TypeScript infers `TObj` from the first argument — it captures the full object shape.
2. `keyof TObj` produces a union of every key on that object (e.g. `"name" | "age"`).
3. `TKey extends keyof TObj` means TKey must be one of those keys — nothing else compiles.
4. `TObj[TKey]` looks up the value type for that specific key, so the return type is exact.

## Why `any` Loses Information

`any` opts out of the type system. When a function accepts and returns `any`,
every property access on the result is also `any`. Typos compile silently,
renames break at runtime, and autocomplete shows nothing. Generics keep the
type system engaged — the compiler tracks the shape through the function.
