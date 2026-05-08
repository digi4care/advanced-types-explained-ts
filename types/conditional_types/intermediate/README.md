# Conditional Types — Distributive Conditionals

> Use distributive conditional types to filter and transform unions at the type level. `never` is the secret weapon — it vanishes from unions.

## Don't ❌

Manually listing union members to exclude one is fragile — it drifts when the source union changes:

```ts
type Status = "pending" | "active" | "completed" | "error" | "archived";
// Fragile: every time Status changes, this must change too
type DirtyNonErrorStatus = "pending" | "active" | "completed" | "archived";
// Add "timeout" to Status but forget DirtyNonErrorStatus → silent divergence
```

Using `as any` to bypass union narrowing loses all type safety — you can assign literally anything:

```ts
function dirtyExclude(status: any): any {
  if (status === "error") return null;
  return status;
}
// dirtyExclude(42) → no error. Return type is `any` — caller learns nothing.
```

## Do ✅

Distributive conditional types break a union into individual members, check each independently, and collect results. `never` members vanish from the resulting union:

```ts
/** Remove all members from union T that extend U. */
type RemoveFromUnion<T, U> = T extends U ? never : T;

type Status = "pending" | "active" | "completed" | "error" | "archived";
type NonErrorStatus = RemoveFromUnion<Status, "error">;
// "pending" | "active" | "completed" | "archived"

/** Remove all members from T that extend string. */
type FilterString<T> = T extends string ? never : T;

type MixedEvent = "click" | "hover" | 404 | 500 | true | null;
type NonStringEvent = FilterString<MixedEvent>;
// 404 | 500 | true | null

/** Keep only members from union T that extend U. */
type KeepOnly<T, U> = T extends U ? U : never;

type OnlyErrorStatus = KeepOnly<Status, "error">;
// "error"
```

Distribution only happens on **naked** type parameters — `T` alone, not `[T]` or `T & something`.

## Key Types

| Type | Description |
|------|-------------|
| `RemoveFromUnion<T, U>` | Distributive conditional: removes union members extending `U` |
| `FilterString<T>` | Strips all `string`-extending members from a union |
| `KeepOnly<T, U>` | Keeps only members extending `U` (complement of `RemoveFromUnion`) |
| `KeepStrings<T>` | Keeps only string members from a mixed union |
| `ExtractMember<T, U>` | Custom `Extract` — keeps members assignable to `U` |
| `Status` | Demo union: `"pending" \| "active" \| "completed" \| "error" \| "archived"` |
| `MixedEvent` | Demo mixed union: strings, numbers, boolean, null |
| `NonErrorStatus` | `RemoveFromUnion<Status, "error">` — all statuses except `"error"` |
| `NonStringEvent` | `FilterString<MixedEvent>` — non-string event members |
| `createFilteredStatus()` | Runtime validation: returns status if valid and not excluded |

## When to Use

- When you need to filter a union type by removing or keeping specific members
- When building type-safe APIs that exclude certain variants from broader unions
- When deriving sub-unions from a source union (single source of truth, no manual duplication)
- When replacing `Exclude<T, U>` / `Extract<T, U>` with custom logic

## When to Avoid

- When the built-in `Exclude<T, U>` or `Extract<T, U>` already do what you need
- When you need non-distributive behavior (wrap in a tuple: `[T] extends [U] ? X : Y`)
- When operating on non-union types (distribution only matters for unions)

## See Also

- `conditional_types/advanced` — `infer` keyword, recursive conditionals, template literal conditionals
- `mapped_types` — combining conditionals with mapped types for object transforms
- `discriminated_unions` — narrowing unions by discriminant property

Based on Matt Pocock's YouTube videos.
