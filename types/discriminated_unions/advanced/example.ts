/**
 * Discriminated Unions — using a common `type` (or `status`) discriminant field
 * to let TypeScript narrow union members at compile time.
 *
 * Based on Matt Pocock's videos on state machines, event dispatch,
 * and exhaustive matching with `never`.
 */

// ─── Don't: Loose event types with `any` payload ──────────────────────────────

/**
 * DON'T — Using `type: string` and `payload: any`.
 *
 * Why it's bad:
 * - No autocomplete for event type — you must memorize valid strings.
 * - No payload safety — TypeScript cannot verify the shape.
 * - Runtime `as` casts everywhere, which silently hide mismatches.
 */
export type BadEvent = {
  type: string;
  payload: any;
};

/** Every call compiles — even nonsensical ones. */
function handleBadEvent(_event: BadEvent): void {}

// These all "work" — and all are wrong:
handleBadEvent({ type: "login", payload: { userId: "abc" } });
handleBadEvent({ type: "login", payload: "whoops a string" });
handleBadEvent({ type: "nonsense", payload: null });

// ─── Don't: Optional-everything bag ──────────────────────────────

/**
 * DON'T — Single object with all possible fields as optional.
 *
 * Why it's bad:
 * - Nothing prevents `userId` + `error` being set simultaneously.
 * - Consumer must check every field — no narrowing.
 * - Adding a new event means adding more optional fields, not a new union member.
 */
export type BagEvent = {
  type: string;
  userId?: string;
  name?: string;
  error?: string;
};

/** You can pass contradictory data and TypeScript won't complain. */
const _bag: BagEvent = { type: "login", userId: "u1", error: "broke" };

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

// ─── Do: EventMap pattern — discriminated union ──────────────────────────────

/**
 * DO — Define events as a discriminated union with `type` as the discriminant.
 *
 * Why it's better:
 * - TypeScript narrows to the correct member inside `switch` / `if`.
 * - Payload shape is locked to the event type — impossible to mismatch.
 * - Adding a new event is adding a union member, not mutating an existing type.
 * - Full autocomplete on `type` and on narrowed `payload`.
 */
export type EventMap =
  | { type: "login"; payload: { userId: string } }
  | { type: "logout" }
  | { type: "updateName"; payload: { name: string } }
  | { type: "error"; payload: { message: string; code: number } };

/** Typed handler — TypeScript narrows `event.payload` in each branch. */
export function handleEvent(event: EventMap): string {
  switch (event.type) {
    case "login":
      return `user:${event.payload.userId}`;
    case "logout":
      return "logged out";
    case "updateName":
      return `name:${event.payload.name}`;
    case "error":
      return `error:${event.payload.code}:${event.payload.message}`;
  }
}

// ─── Do: ExtractPayload — conditional type for payload extraction ──────────────

/**
 * DO — Generic helper that extracts the payload for a given event type.
 *
 * Uses a conditional type to look up the right member of the discriminated union.
 * If the event has no payload (e.g. "logout"), resolves to `undefined`.
 *
 * Why it's better:
 * - Callers never touch `payload` directly — they go through this type.
 * - Changing the union automatically updates every extraction site.
 */
export type ExtractPayload<TUnion extends { type: string }, TType extends TUnion["type"]> =
  Extract<TUnion, { type: TType }> extends { payload: infer P } ? P : undefined;

/** Usage: ExtractPayload<EventMap, "login"> → { userId: string } */
export type LoginPayload = ExtractPayload<EventMap, "login">;
export type LogoutPayload = ExtractPayload<EventMap, "logout">;

// ─── Do: sendEvent — generic dispatcher with conditional payload ──────────────

/**
 * DO — Generic `sendEvent` that requires payload only when the event type has one.
 *
 * Uses named tuples so IDE tooltips say `payload:` instead of `args[0]`.
 * When the event has no payload (e.g. "logout"), calling with extra args is a
 * type error.
 *
 * Why it's better:
 * - `sendEvent("login", { userId: "abc" })` — required payload, type-checked.
 * - `sendEvent("logout")` — no payload allowed.
 * - Impossible to send the wrong payload shape for the wrong event type.
 */
export function sendEvent<TType extends EventMap["type"]>(
  ...args: ExtractPayload<EventMap, TType> extends undefined
    ? [type: TType]
    : [type: TType, payload: ExtractPayload<EventMap, TType>]
): EventMap {
  if (args.length === 1) {
    return { type: args[0] } as EventMap;
  }
  return { type: args[0], payload: args[1] } as EventMap;
}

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

// ─── Demo ──────────────────────────────────────────────────────────────────────

function main(): void {
  // EventMap — autocomplete and narrowing
  const loginEvent: EventMap = { type: "login", payload: { userId: "u1" } };
  console.log(handleEvent(loginEvent));

  // sendEvent — payload required for "login", forbidden for "logout"
  const e1 = sendEvent("login", { userId: "u42" });
  const e2 = sendEvent("logout");
  console.log(handleEvent(e1), handleEvent(e2));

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
}

main();
