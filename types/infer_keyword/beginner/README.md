# Infer Keyword

Capture a type from a pattern using `infer` inside conditional types.

## What is `infer`?

`infer` lets you **extract** a type from within a larger type — like destructuring,
but at the type level.

```ts
// Value destructuring: pull `x` out of an object
const { x } = { x: 42, y: 99 };

// Type "destructuring": pull `R` out of a function type
type MyReturnType<T> = T extends (...args: any[]) => infer R ? R : never;
//                                                    ^^^^^^ capture R here
```

`infer R` introduces a new type variable `R`. It's only available inside the
`true` branch of the conditional — it doesn't exist outside.

## Key Types

| Concept | Syntax | What it does |
|---|---|---|
| `infer` in conditional | `T extends X ? infer R : never` | Capture a type from pattern X |
| MyReturnType | `T extends (...args: any[]) => infer R ? R : never` | Extract return type from function |
| MyArrayElement | `T extends (infer E)[] ? E : never` | Extract element type from array |
| Scoped variable | `infer R` only in true branch | R is unavailable outside the conditional |

## Don't / Do Summary

| Don't | Do | Why |
|---|---|---|
| Cast to `any` to read return type | `infer R` in conditional | Preserves exact type instead of erasing to `any` |
| Manually duplicate element types | `infer E` from array pattern | Single source of truth; adapts when array type changes |

## Key Insight

`infer` is a **type-level wildcard**. You say "I don't know what this part is,
but capture it and give it a name." TypeScript fills in the actual type when it
matches the pattern. If the pattern doesn't match, you fall through to `never`.
