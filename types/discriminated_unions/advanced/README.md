# Discriminated Unions

> Use a common discriminant field (`type` or `status`) to let TypeScript narrow union members at compile time.

## Don't ❌

Using `type: string` and `payload: any` — no autocomplete for event type, no payload safety:

```ts
export type BadEvent = { type: string; payload: any };

// These all compile — and all are wrong:
handleBadEvent({ type: "login", payload: { userId: "abc" } });
handleBadEvent({ type: "login", payload: "whoops a string" });
handleBadEvent({ type: "nonsense", payload: null });
```

Single object with all possible fields as optional — nothing prevents contradictory data:

```ts
export type BagEvent = { type: string; userId?: string; name?: string; error?: string };
const _bag: BagEvent = { type: "login", userId: "u1", error: "broke" };
```

Narrowing with `if` + `as` cast — the cast lies to TypeScript:

```ts
export type BadDiscriminatedEvent = { type: string; payload: unknown };
function handleBadDiscriminated(event: BadDiscriminatedEvent): void {
  if (event.type === "login") {
    const payload = event.payload as { userId: string }; // unsafe cast
    void payload.userId;
  }
}
handleBadDiscriminated({ type: "login", payload: { oops: "wrong shape" } });
```

## Do ✅

Define events as a discriminated union with `type` as the discriminant:

```ts
export type EventMap =
  | { type: "login"; payload: { userId: string } }
  | { type: "logout" }
  | { type: "updateName"; payload: { name: string } }
  | { type: "error"; payload: { message: string; code: number } };

// TypeScript narrows to the correct member in switch/if
export function handleEvent(event: EventMap): string {
  switch (event.type) {
    case "login": return `user:${event.payload.userId}`;
    case "logout": return "logged out";
    case "updateName": return `name:${event.payload.name}`;
    case "error": return `error:${event.payload.code}:${event.payload.message}`;
  }
}
```

Extract payloads with conditional types and use `never` for exhaustive matching:

```ts
export type ExtractPayload<TUnion extends { type: string }, TType extends TUnion["type"]> =
  Extract<TUnion, { type: TType }> extends { payload: infer P } ? P : undefined;

// State machine pattern
export type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: Error };

// Exhaustiveness check with never
export function assertNever(value: never): never {
  throw new Error(`Unhandled discriminated union member: ${value}`);
}
```

## Key Types

| Type | Description |
|------|-------------|
| `EventMap` | Discriminated union of event types with typed payloads |
| `ExtractPayload<TUnion, TType>` | Conditionally extracts payload for a given event type |
| `AsyncState<T>` | State machine pattern with `status` discriminant |
| `assertNever(value)` | Exhaustiveness check using `never` |
| `handleEvent(event)` | Typed handler with narrowing in each branch |
| `sendEvent(...args)` | Generic dispatcher that requires payload only when needed |
| `handleExhaustive(event)` | Exhaustive handler — all members must have a branch |
| `LoginPayload` | Extracted payload: `{ userId: string }` |
| `LogoutPayload` | Extracted payload: `undefined` |

## When to Use

- When modeling state machines (idle, loading, success, error)
- When defining event systems with typed payloads
- When you need exhaustive matching — `never` ensures all cases are handled
- When dispatching events with conditional payload requirements

## When to Avoid

- When a simple optional field would suffice (no state machine needed)
- When there's only one variant and no branching logic

## See Also

- `type_guards` — narrowing with `is`, `asserts`, and `in` |
| `conditional_types` — `ExtractPayload` uses conditional types with `infer`
- `generics_advanced` — conditional payload requirements in `sendEvent`

Based on Matt Pocock's YouTube videos.
