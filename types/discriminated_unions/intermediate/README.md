# Discriminated Unions — Intermediate

> Combine literal discriminants with conditional types to build type-safe event systems.

## Don't ❌

Loose event types with `any` payload — `type: string` prevents narrowing, `payload: any` disables checking:

```ts
export type BadEvent = { type: string; payload: any };
// Every call compiles, even nonsensical ones
```

Optional everything bag — all fields optional means contradictory data is allowed:

```ts
export type BagEvent = { type?: string; userId?: string; error?: string };
// Both userId AND error set — TypeScript doesn't complain
```

## Do ✅

Use a discriminated union with literal `type` strings and combine with conditional types:

```ts
export type EventMap =
  | { type: "login"; payload: { userId: string } }
  | { type: "logout" }
  | { type: "updateName"; payload: { name: string } }
  | { type: "error"; payload: { message: string; code: number } };

// ExtractPayload — conditional type for payload extraction
export type ExtractPayload<TUnion extends { type: string }, TType extends TUnion["type"]> =
  Extract<TUnion, { type: TType }> extends { payload: infer P } ? P : undefined;

// sendEvent — conditional parameter list
export function sendEvent<TType extends EventMap["type"]>(
  ...args: ExtractPayload<EventMap, TType> extends undefined
    ? [type: TType]
    : [type: TType, payload: ExtractPayload<EventMap, TType>]
): EventMap { ... }
```

## Key Types

| Type | Description |
|------|-------------|
| `EventMap` | Discriminated union with `type` as discriminant |
| `ExtractPayload<TUnion, TType>` | Conditional type extracting payload for a given event type |
| `LoginPayload` | `{ userId: string }` — extracted from EventMap |
| `LogoutPayload` | `undefined` — logout has no payload |
| `handleEvent(event)` | Narrows union by discriminant in switch |
| `sendEvent(...args)` | Conditional parameter list based on payload existence |

## When to Use

- When building event dispatchers with typed payloads
- When using `Extract` + `infer` to build reusable payload lookups
- When conditional parameter lists enforce correct call signatures

## When to Avoid

- When a simple union without payloads suffices
- When the event system is too complex for a single discriminated union

## See Also

- `conditional_types` — distributive conditionals used in ExtractPayload
- `type_guards` — runtime narrowing with `is` and `asserts`
- `satisfies_operator` — validating event map structure

Based on Matt Pocock's YouTube videos.
