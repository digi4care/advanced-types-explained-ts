# Discriminated Unions — Beginner

## What is a discriminated union?

A **discriminated union** (also called a **tagged union**) is a union type where every member shares a common field — the **discriminant** — with a unique literal value. TypeScript uses that field to **narrow** the type inside `switch` or `if` branches.

## The discriminant enables narrowing

```ts
type Circle = { kind: "circle"; radius: number };
type Square = { kind: "square"; size: number };
type Shape = Circle | Square;

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      // shape is narrowed to Circle — .radius is safe
      return Math.PI * shape.radius ** 2;
    case "square":
      // shape is narrowed to Square — .size is safe
      return shape.size ** 2;
  }
}
```

Without the literal `kind` field, TypeScript treats every branch the same and cannot narrow.

## Why not a loose type?

| Approach | Narrowing | Contradictory data | Misspelled tag |
|---|---|---|---|
| `{ type: string; payload: any }` | None — `any` everywhere | Accepted silently | No error |
| All-optional fields (`radius?: number`) | None | `{ radius: 5, size: 10 }` compiles | No error |
| Discriminated union with `kind` | Full, per-branch | Impossible — excess fields rejected | Compile error |

The discriminant gives the type system enough information to prove which variant you're handling. That means: no `NaN` at runtime, no contradictory objects, and full autocomplete in each branch.
