# Branded Types

> Nominal typing in TypeScript via intersection brands to prevent string/number mixups.

## Don't ❌

Type aliases are structurally identical — TypeScript treats them all as plain `string`, so they are interchangeable:

```ts
type UserIdAlias = string;
type OrderIdAlias = string;

function getUserByAlias(id: UserIdAlias): string { return `user:${id}`; }
const orderIdAlias: OrderIdAlias = "ord-123";
getUserByAlias(orderIdAlias); // compiles! Silent bug.
```

Using `as` to pretend a raw string is a branded type has no runtime check — you can brand garbage:

```ts
type UserIdAs = string & { __brand: "UserIdAs" };
const _fakeId = "not-even-valid" as UserIdAs;
```

## Do ✅

Use `Brand<T, B>` to create nominal types with factory functions and validation:

```ts
// Brand creates a nominal type by intersecting a primitive with a unique marker
export type Brand<T, B extends string> = T & { readonly __brand: B };

export type UserId = Brand<string, "UserId">;
export type OrderId = Brand<string, "OrderId">;
export type Email = Brand<string, "Email">;
export type USD = Brand<number, "USD">;
export type EUR = Brand<number, "EUR">;

// Factory functions with validation
export function createUserId(value: string): UserId {
  if (!value.startsWith("user-"))
    throw new Error(`Invalid UserId: must start with "user-", got "${value}"`);
  return value as UserId;
}

// Type guards for runtime narrowing
export function isUserId(value: string): value is UserId {
  return value.startsWith("user-");
}

// Domain functions that only accept branded inputs
export function addUSD(a: USD, b: USD): USD { return (a + b) as USD; }
export function usdToEur(amount: USD, rate: number): EUR { return (amount * rate) as EUR; }
```

## Key Types

| Type | Description |
|------|-------------|
| `Brand<T, B>` | Creates a nominal type by intersecting T with a unique brand marker |
| `UserId` | Branded string for user identifiers |
| `OrderId` | Branded string for order identifiers (incompatible with UserId) |
| `Email` | Branded string with format validation |
| `USD` | Branded number for US Dollar amounts |
| `EUR` | Branded number for Euro amounts |
| `createUserId(value)` | Factory: validates and creates a UserId |
| `createOrderId(value)` | Factory: validates and creates an OrderId |
| `createEmail(value)` | Factory: validates and creates an Email |
| `createUSD(value)` | Factory: creates a USD amount |
| `createEUR(value)` | Factory: creates a EUR amount |
| `isUserId(value)` | Type guard: checks and narrows to UserId |
| `isOrderId(value)` | Type guard: checks and narrows to OrderId |
| `isEmail(value)` | Type guard: checks and narrows to Email |
| `getUser(id)` | Domain function requiring UserId |
| `getOrder(id)` | Domain function requiring OrderId |
| `addUSD(a, b)` | Safe arithmetic: only accepts USD |
| `addEUR(a, b)` | Safe arithmetic: only accepts EUR |
| `usdToEur(amount, rate)` | Currency conversion: USD → EUR |

## When to Use

- When different domain IDs (UserId, OrderId) must not be interchangeable
- When currency amounts must not be mixed across types
- When you need nominal typing in TypeScript's structural type system
- When factory functions should validate before branding

## When to Avoid

- When the type alias distinction is purely documentation (no runtime risk of mixup)
- When generic IDs are intentional (e.g., a generic `getId<T>` function)

## See Also

- `type_guards` — type guards pair with branded types for runtime narrowing
- `discriminated_unions` — alternative approach to ensuring type-safe data
- `const_assertions` — `as const` for literal type preservation

Based on Matt Pocock's YouTube videos.
