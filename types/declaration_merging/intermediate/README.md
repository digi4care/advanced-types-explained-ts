# Declaration Merging — Intermediate

> Use interface merging, module augmentation, and `typeof import` to build type-safe extensible systems.

## Don't ❌

Re-declaring config types in every file — violates DRY, types diverge silently when one copy falls behind:

```ts
type LocalConfigA = { apiUrl: string; timeout: number };
type LocalConfigB = { apiUrl: string; timeout: number; retries: number };
// Already out of sync
```

Using `any` for global configuration — no autocomplete, no safety, any property accepted:

```ts
let globalConfig: any = {};
globalConfig = { apiUrl: 123, timeout: "slow" }; // no error but wrong
```

Each module defining its own event name union — no cross-module safety, easy to misspell:

```ts
type AuthEventsA = "auth/LOGIN" | "auth/LOGOUT";
type CartEventsA = "cart/ADD" | "cart/REMOVE";
// Adding a new event means updating every file
```

## Do ✅

Interface merging — TypeScript automatically merges all declarations with the same name:

```ts
interface AppConfig { apiUrl: string; timeout: number; }
interface AppConfig { retries: number; debug: boolean; }
// Merged: { apiUrl, timeout, retries, debug }
```

GlobalReducerEvent pattern — empty interface in shared types, each module adds events:

```ts
interface GlobalReducerEvent {}
interface GlobalReducerEvent { "auth/LOGIN": { userId: string }; "auth/LOGOUT": undefined; }
interface GlobalReducerEvent { "cart/ADD": { productId: string; quantity: number }; }
type GlobalEventName = keyof GlobalReducerEvent; // auto-derived union
```

Module augmentation — re-declare an interface to add properties to existing types:

```ts
interface BaseRequest { url: string; method: "GET" | "POST"; headers: Record<string, string>; }
interface BaseRequest { auth?: { token: string; userId: string }; }
interface BaseRequest { retryConfig?: { maxRetries: number; delayMs: number }; }
```

`typeof import` to derive unions from a single source of truth:

```ts
const EVENT_STATUS = { pending: "pending", success: "success", failure: "failure" } as const;
type EventStatus = (typeof EVENT_STATUS)[keyof typeof EVENT_STATUS];
```

## Key Types

| Type | Description |
|------|-------------|
| `AppConfig` | Merged interface — properties from all declarations combine |
| `GlobalReducerEvent` | Extensible event map — modules add entries via merging |
| `GlobalEventName` | `keyof GlobalReducerEvent` — auto-derived event name union |
| `GlobalEventPayload<T>` | Extracts payload type for a given event name |
| `dispatchGlobalEvent(event, payload)` | Type-safe dispatch — event + payload pair enforced |
| `BaseRequest` | Augmented interface — base + auth + retry config merged |
| `handleRequest(req)` | Narrows on merged optional properties |
| `EventStatus` | `typeof EVENT_STATUS` — derived from constant values |

## When to Use

- When multiple modules need to contribute to a shared type (event maps, config)
- When you want to extend a third-party library's types via `declare module`
- When deriving unions from a single constant object (`typeof` + `keyof`)

## When to Avoid

- When a single declaration is clearer — merging is invisible and can surprise readers
- When composition (intersection types, extends) is more explicit for the use case
- For private/internal types where merging adds no value

## See Also

- `const_assertions` — `as const` used with `typeof` derivation
- `mapped_types` — transforming merged interfaces
- `keyof_typeof` — deriving type from values

Based on Matt Pocock's YouTube videos.
