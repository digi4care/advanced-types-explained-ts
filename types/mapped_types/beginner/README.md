# Mapped Types — Beginner

## What is a mapped type?

A mapped type loops over the keys of one type and produces a new type by transforming each property. The core syntax:

```ts
type MyMapped<T> = {
  [P in keyof T]: T[P];
};
```

- `keyof T` produces a union of every key in T (`"id" | "name" | "email"` for `User`).
- `[P in ...]` iterates each key, binding it to `P` one at a time.
- `T[P]` looks up the value type for the current key.

The result is a **new object type** built key-by-key from the original.

## Why not just retype manually?

Manually writing `readonly id: number; readonly name: string; ...` works — until the source type changes. Adding a field to `User` means hunting down every manual copy and updating it. Miss one and your "readonly" version silently diverges. The compiler won't warn you because both shapes are still valid types.

A mapped type avoids this entirely: it **derives** from the source, so it is always in sync by construction.

## The three patterns in this example

| Type | Modifier | Effect |
|---|---|---|
| `MyReadonly<T>` | `readonly` before `[P in keyof T]` | Every property becomes read-only |
| `MyPartial<T>` | `?` after the key | Every property becomes optional |
| `MyPick<T, K>` | iterates `K` (a subset of `keyof T`) instead of `keyof T` | Only selected keys appear in the result |

## Key takeaway

`[P in keyof T]` is a loop, not magic. You can prefix it with `readonly`, suffix the key with `?`, or narrow the keys you iterate. The type system does the repetition for you — no copy-paste, no drift.
