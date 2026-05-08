# Branded Types — Intermediate

Nominal typing on top of TypeScript's structural system using `Brand<T, B>`.

## Don't

### Type aliases for domain IDs

```ts
type UserId = string;
type OrderId = string;
```

`UserId` and `OrderId` are **structurally identical** — TypeScript treats them as the same type. Passing an `OrderId` where a `UserId` is expected compiles without error. The domain boundary is imaginary.

### `as` casts to brand values

```ts
const id = "garbage" as UserId;
```

No validation, no guardrails. You can stamp any string as any brand. The type system trusts you, but you should not trust yourself.

## Do

### `Brand<T, B extends string>`

```ts
type Brand<T, B extends string> = T & { readonly __brand: B };
type UserId = Brand<string, "UserId">;
type OrderId = Brand<string, "OrderId">;
```

Intersects the base type with a unique readonly marker. TypeScript's structural checker sees different `__brand` values as incompatible — `UserId` and `OrderId` are now distinct types.

### Factory functions

```ts
function createUserId(value: string): UserId {
  if (!value.startsWith("user-")) throw new Error("Invalid UserId");
  return value as UserId;
}
```

The **only** way to produce a branded value. Validates the format first, then brands. Callers cannot bypass the check.

### Domain functions with branded parameters

```ts
function getUser(id: UserId): User | null { ... }
function getOrder(id: OrderId): Order | null { ... }
```

Passing an `OrderId` to `getUser` is a compile-time error. The domain boundary is enforced by the type system.

## Key Types

| Type / Function | Purpose |
|---|---|
| `Brand<T, B>` | Intersects `T` with a unique `__brand` marker for nominal typing |
| `UserId` | Branded string for user identifiers |
| `OrderId` | Branded string for order identifiers |
| `createUserId(value)` | Validates `user-` prefix, returns `UserId` or throws |
| `createOrderId(value)` | Validates `order-` prefix, returns `OrderId` or throws |
| `isUserId(value)` | Type guard — narrows `string` to `UserId` |
| `isOrderId(value)` | Type guard — narrows `string` to `OrderId` |

## When to Use

- Domain identifiers that must not be mixed (user IDs, order IDs, tenant IDs)
- API boundaries where receiving the wrong ID type is a bug
- Anywhere you want the type system to catch "wrong kind of string" errors

## When to Avoid

- Single-domain code where all IDs are the same kind — adds ceremony with no benefit
- Performance-hot paths — the brand intersection adds no runtime cost, but factory functions add validation overhead
- When you need serialization transparency — branded types may confuse generic JSON serializers
