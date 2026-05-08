# Literal Types

Learn how to restrict types to specific values — exact strings, numbers, and booleans — instead of accepting anything.

## Why Literal Types?

`string` accepts any string. `number` accepts any number. But in real code, most values should only be specific ones: `"north" | "south"`, `404 | 500`, `true`. Literal types let the type system enforce exactly which values are valid.

## Key Types

| Concept | Syntax | What it does |
|---|---|---|
| String literal | `"north" \| "south"` | Only those exact strings compile |
| Number literal | `400 \| 404 \| 500` | Only those exact numbers compile |
| Boolean literal | `true` | Only `true` compiles (not `false`) |
| Widening | `let x = "hi"` → `string` | TypeScript generalizes for mutable bindings |
| Narrow | `const x = "hi"` → `"hi"` | TypeScript preserves the literal for const |
| `as const` | `[...] as const` | Preserves literal types in arrays/objects |

## Don't / Do Summary

| Don't | Do | Why |
|---|---|---|
| `string` for fixed options | `"north" \| "south" \| ...` | Catches typos at compile time |
| Duplicate unions everywhere | `type Direction = "north" \| ...` | Single source of truth |
| `number` for status codes | `400 \| 404 \| 500` | Only valid codes compile |
| `string[]` for fixed lists | `as const` + `typeof` | Derives union from values |

## Key Insight

`let` widens (string), `const` narrows ("hello"). When you need literals in
an array or object, `as const` forces narrow mode. Derive union types from
const values with `typeof` — single source of truth, zero duplication.
