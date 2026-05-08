# Declaration Merging

> Extend interfaces across files, augment globals, and extract types from modules using TypeScript's declaration merging.

## Don't ❌

Importing types everywhere manually — when a new event is added, every consumer must update its imports. Easy to forget one:

```ts
// file: types.ts
export type EventType = "login" | "logout" | "updateProfile";
// file: reducer.ts
import { EventType } from "./types";   // ← must remember this everywhere
// file: logger.ts
// Oops — forgot to import EventType, used a string literal instead
function logEvent(type: string) { ... }
```

Declaring global objects as `any` loses all type safety:

```ts
declare const config: any;
config.database.urll;       // typo — no error
config.nonexistent.thing;   // no error
```

Each reducer defining its own string literal union — no cross-reducer safety:

```ts
type UserAction = "SET_NAME" | "SET_EMAIL";
type OrderAction = "ADD_ITEM" | "REMOVE_ITEM";
// Dispatching "ADD_ITEM" from user-reducer code compiles fine
```

## Do ✅

Use interface merging, global augmentation, module augmentation, and `typeof import`:

```ts
// Interface merging — TypeScript automatically merges declarations
export interface MergedConfig { apiUrl: string; }
export interface MergedConfig { retryCount: number; }
// Result: { apiUrl: string; retryCount: number }

// GlobalReducerEvent pattern — each module adds events via merging
export interface GlobalReducerEvent {}
export interface GlobalReducerEvent { "user/setName": { name: string }; "user/setEmail": { email: string }; }
export interface GlobalReducerEvent { "order/addItem": { itemId: string; qty: number }; "order/removeItem": { itemId: string }; }
export type GlobalReducerEventType = keyof GlobalReducerEvent;

// Module augmentation — extending third-party types
export interface AugmentedRequest extends LibRequest {
  userId?: string;
  userRole?: "admin" | "user";
}

// typeof import — derive union types from a constants module
export const ACTIONS = { SET_NAME: "SET_NAME", SET_EMAIL: "SET_EMAIL", ADD_ITEM: "ADD_ITEM", REMOVE_ITEM: "REMOVE_ITEM" } as const;
export type ActionType = (typeof ACTIONS)[keyof typeof ACTIONS];

// Ambient declaration — typing untyped third-party modules
export function wrapLegacyLib(config: LegacyLibConfig): { init: () => void; getData: (id: string) => Promise<LegacyLibData> } { /* ... */ }

// GlobalThis augmentation — adding typed globals
export function readAppConfig(globalConfig: unknown): AppConfig { /* ... */ }
```

## Key Types

| Type | Description |
|------|-------------|
| `MergedConfig` | Interface merged from multiple declarations |
| `GlobalReducerEvent` | Empty interface that modules extend via declaration merging |
| `GlobalReducerEventMap` | The merged interface mapping event names to payloads |
| `GlobalReducerEventType` | Union of all event names |
| `dispatchGlobalEvent(type, payload)` | Typed dispatcher — only valid event names compile |
| `LibRequest` | Base Request type (simulates Express) |
| `AugmentedRequest` | Extended request with auth fields |
| `handleAugmentedRequest(req)` | Handler using augmented type |
| `ACTIONS` | Constants object — single source of truth |
| `ActionType` | Derived union from ACTIONS constants |
| `ActionHandlers` | Record of handlers keyed by action type |
| `dispatchAction(action, payload)` | Typed action dispatcher |
| `LegacyLibConfig` | Config for simulated untyped module |
| `LegacyLibData` | Data type for simulated untyped module |
| `wrapLegacyLib(config)` | Typed wrapper replacing `any`-typed import |
| `AppConfig` | Global config interface |
| `readAppConfig(globalConfig)` | Safe typed config reader |

## When to Use

- When multiple modules need to contribute to a shared type (event maps, reducer actions)
- When augmenting third-party module types (Express Request, CLI options)
- When typing untyped libraries with ambient declarations
- When deriving types from constants modules with `typeof import`

## When to Avoid

- When a single interface definition in one file is sufficient
- When the merging would create confusing scattered type definitions

## See Also

- `keyof_typeof` — deriving types from values with `keyof` and `typeof`
- `const_assertions` — `as const` for deriving types from constants
- `discriminated_unions` — typed event dispatching patterns

Based on Matt Pocock's YouTube videos.
