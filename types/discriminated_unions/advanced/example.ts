/**
 * Discriminated Unions — Advanced patterns
 *
 * Builds on the EventMap + ExtractPayload + sendEvent patterns from intermediate.
 * This level introduces:
 * - Runtime `as` casts vs compile-time narrowing (Don't pattern)
 * - State machines with discriminated unions (AsyncState)
 * - Exhaustive matching with `never`
 * - Union builder: derive discriminated unions from a definition map
 * - Type-safe state transitions with mapped types
 */

import { type EventMap, handleEvent } from "../intermediate/example.js";

// Re-export intermediate types so consumers import from a single module
export {
  type EventMap,
  type ExtractPayload,
  handleEvent,
  type LoginPayload,
  type LogoutPayload,
  sendEvent,
} from "../intermediate/example.js";

// ─── Don't: Runtime type guards with `as` casts ──────────────────────────────

/**
 * DON'T — Narrowing with `if` + `as` cast.
 *
 * Why it's bad:
 * - The `as` cast lies to TypeScript — if the payload shape drifts,
 *   you get silent runtime errors.
 * - Every handler site repeats the same guard + cast boilerplate.
 */
export type BadDiscriminatedEvent = {
  type: string;
  payload: unknown;
};

function handleBadDiscriminated(event: BadDiscriminatedEvent): void {
  if (event.type === "login") {
    // Unsafe cast — no compile-time link between type and payload shape
    const payload = event.payload as { userId: string };
    void payload.userId;
  }
}

handleBadDiscriminated({ type: "login", payload: { oops: "wrong shape" } });

// ─── Do: AsyncState — state machine with discriminated union ──────────────────

/**
 * DO — State machine pattern using `status` as the discriminant.
 *
 * Why it's better:
 * - Each state carries exactly the data it needs — no optional soup.
 * - TypeScript narrows to the correct state when you check `status`.
 * - Impossible to represent "loading with error data" or "success without data".
 */
export type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: Error };

/** Render logic uses narrowing — no `as`, no optional chaining on data. */
export function renderState<T>(state: AsyncState<T>): string {
  switch (state.status) {
    case "idle":
      return "ready";
    case "loading":
      return "loading…";
    case "success":
      return `got:${JSON.stringify(state.data)}`;
    case "error":
      return `failed:${state.error.message}`;
  }
}

// ─── Do: Exhaustive match — `never` ensures all cases handled ──────────────────

/**
 * DO — Exhaustiveness check using `never`.
 *
 * If you add a new member to `EventMap` but forget to update the handler,
 * `assertNever` will produce a compile error on the unhandled branch.
 *
 * Why it's better:
 * - Catches missing cases at compile time, not in production.
 * - Works in `switch` default and in `if/else` chains.
 */
export function assertNever(value: never): never {
  throw new Error(`Unhandled discriminated union member: ${value}`);
}

/**
 * Exhaustive handler — every member must have a branch.
 * If EventMap gains a new member, this function won't compile until you add it.
 */
export function handleExhaustive(event: EventMap): string {
  switch (event.type) {
    case "login":
      return `login:${event.payload.userId}`;
    case "logout":
      return "logout";
    case "updateName":
      return `name:${event.payload.name}`;
    case "error":
      return `err:${event.payload.code}`;
    default:
      return assertNever(event);
  }
}

// ─── Do: Union builder — derive discriminated union from a definition map ──────

/**
 * DO — Instead of hand-writing each union member, define payload shapes
 * in a single interface and derive the full discriminated union automatically.
 *
 * Adding a new event means adding one property — the union grows itself.
 * This is the "configuration-driven" approach to discriminated unions.
 */

// Step 1: Define payload shapes per event type
export interface EventPayloads {
  login: { userId: string };
  logout: undefined;
  updateName: { name: string };
  error: { message: string; code: number };
}

// Step 2: Build a single union member — events without payloads get no `payload` field
type EventMember<
  Kind extends keyof EventPayloads,
  Payload = EventPayloads[Kind],
> = Payload extends undefined ? { type: Kind } : { type: Kind; payload: Payload };

// Step 3: Map over all keys to produce the full union
export type BuiltEventMap = {
  [K in keyof EventPayloads]: EventMember<K>;
}[keyof EventPayloads];

// BuiltEventMap is structurally identical to EventMap but derived from EventPayloads.
// Adding a new event only requires editing EventPayloads — nothing else changes.

// ─── Do: Type-safe state transitions ──────────────────────────────────────────

/**
 * DO — Use a mapped type to define which transitions are allowed.
 * The `transition` function only accepts valid next states for the current state.
 * TypeScript rejects impossible transitions at compile time.
 */

export type StateStatus = AsyncState<unknown>["status"]; // "idle" | "loading" | "success" | "error"

/** Maps each state to the set of states it may transition to. */
export type TransitionTable = {
  idle: "loading";
  loading: "success" | "error";
  success: "idle" | "loading";
  error: "idle" | "loading";
};

/** Extract valid next states for a given state — key building block for state machines. */
export type NextState<S extends StateStatus> = TransitionTable[S];

/**
 * Type-safe transition — `nextStatus` must be a valid target for `currentStatus`.
 *
 * transition("idle", "loading")       ✓
 * transition("idle", "success")       ✗ — can't skip loading
 * transition("loading", "error")      ✓
 * transition("error", "idle")         ✓
 */
export function transition<T, S extends StateStatus>(
  _currentStatus: S,
  nextStatus: TransitionTable[S],
  data?: T,
  error?: Error,
): AsyncState<T> {
  const status = nextStatus as StateStatus;
  switch (status) {
    case "idle":
      return { status: "idle" };
    case "loading":
      return { status: "loading" };
    case "success":
      return { status: "success", data: data as T };
    case "error":
      return { status: "error", error: error ?? new Error("unknown") };
  }
}

// ─── Demo ──────────────────────────────────────────────────────────────────────

function main(): void {
  // Re-exported from intermediate — autocomplete and narrowing still work
  const loginEvent: EventMap = { type: "login", payload: { userId: "u1" } };
  console.log(handleEvent(loginEvent));

  // AsyncState — state machine
  const states: AsyncState<number>[] = [
    { status: "idle" },
    { status: "loading" },
    { status: "success", data: 42 },
    { status: "error", error: new Error("boom") },
  ];
  for (const s of states) {
    console.log(renderState(s));
  }

  // Exhaustive match
  console.log(handleExhaustive({ type: "updateName", payload: { name: "Ada" } }));

  // Type-safe transitions
  const loading = transition<string, "idle">("idle", "loading");
  console.log(renderState(loading)); // "loading…"

  const success = transition<string, "loading">("loading", "success", "done");
  console.log(renderState(success)); // "got:\"done\""

  // @ts-expect-error — cannot go from idle to success directly
  transition<string, "idle">("idle", "success");

  // BuiltEventMap — structurally identical to EventMap
  const built: BuiltEventMap = { type: "login", payload: { userId: "u2" } };
  console.log(handleEvent(built));
}

main();
