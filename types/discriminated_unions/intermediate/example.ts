/**
 * Discriminated Unions — EventMap with conditional types
 *
 * Combines discriminated unions + conditional types + conditional parameter lists.
 * Build an event system where TypeScript knows which events need payloads
 * and what shape each payload must be.
 *
 * Based on Matt Pocock's videos on discriminated unions and conditional types.
 */

// ─── Don't: Loose event types with `any` payload ──────────────────────────────
//
// `type: string` means TypeScript treats every string as valid — no autocomplete,
// no narrowing. `payload: any` disables all type checking on the payload.
// The result: every call compiles, even nonsensical ones.

export type BadEvent = {
  type: string;
  payload: any;
};

function handleBadEvent(_event: BadEvent): void {}

// These all compile — and all are wrong:
handleBadEvent({ type: "login", payload: { userId: "abc" } });
handleBadEvent({ type: "login", payload: "whoops a string" });
handleBadEvent({ type: "nonsense", payload: null });

// ─── Don't: Optional everything bag ──────────────────────────────────────────
//
// All fields optional means TypeScript can't enforce any relationship
// between them. You can set `userId` AND `error` simultaneously — which
// represents contradictory data. Nothing at compile time catches this.

export type BagEvent = {
  type?: string;
  userId?: string;
  name?: string;
  error?: string;
};

// Contradictory: both userId and error set — TypeScript doesn't complain
const _badBag: BagEvent = { type: "login", userId: "u1", error: "broke" };
void _badBag;

// Also valid: completely empty object — every field is optional
const _emptyBag: BagEvent = {};
void _emptyBag;

// ─── Do: EventMap — discriminated union with `type` as discriminant ───────────
//
// Each event is a separate union member with a literal `type` string.
// TypeScript narrows to the correct member inside switch/if.
// Payload shape is locked to event type — impossible to mismatch.

export type EventMap =
  | { type: "login"; payload: { userId: string } }
  | { type: "logout" }
  | { type: "updateName"; payload: { name: string } }
  | { type: "error"; payload: { message: string; code: number } };

// ─── Do: handleEvent — narrowing by discriminant ──────────────────────────────
//
// Inside each case branch, TypeScript knows the exact shape of `event`.
// No `as` casts, no optional chaining — direct property access is safe.

export function handleEvent(event: EventMap): string {
  switch (event.type) {
    case "login":
      // TypeScript knows: event.payload is { userId: string }
      return `user:${event.payload.userId}`;
    case "logout":
      // TypeScript knows: no payload property exists
      return "logged out";
    case "updateName":
      return `name:${event.payload.name}`;
    case "error":
      return `error:${event.payload.code}:${event.payload.message}`;
  }
}

// ─── Do: ExtractPayload — conditional type for payload extraction ─────────────
//
// Uses Extract<TUnion, { type: TType }> to narrow to the matching union member,
// then `infer P` to pull out the payload type. Events without a `payload`
// property resolve to `undefined`.
//
// This is the key intermediate insight: combining Extract (built-in utility)
// with infer (type-level extraction) to build a reusable lookup.

export type ExtractPayload<TUnion extends { type: string }, TType extends TUnion["type"]> =
  Extract<TUnion, { type: TType }> extends { payload: infer P } ? P : undefined;

// ExtractPayload<EventMap, "login">       → { userId: string }
// ExtractPayload<EventMap, "logout">      → undefined
// ExtractPayload<EventMap, "error">       → { message: string; code: number }

export type LoginPayload = ExtractPayload<EventMap, "login">;
export type LogoutPayload = ExtractPayload<EventMap, "logout">;
export type ErrorPayload = ExtractPayload<EventMap, "error">;

// ─── Do: sendEvent — conditional parameter list ──────────────────────────────
//
// The function signature uses a conditional type on the rest parameter:
// - If ExtractPayload resolves to undefined → only the type string is needed.
// - Otherwise → type string + correctly-typed payload are required.
//
// This means sendEvent("logout") compiles but sendEvent("logout", {}) is an error.
// And sendEvent("login", { userId: "abc" }) compiles but sendEvent("login") does not.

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

// ─── Demo ──────────────────────────────────────────────────────────────────────

function main(): void {
  // EventMap — literal types give autocomplete and narrowing
  const loginEvent: EventMap = { type: "login", payload: { userId: "u1" } };
  console.log(handleEvent(loginEvent)); // "user:u1"

  // sendEvent — payload required for "login", forbidden for "logout"
  const e1 = sendEvent("login", { userId: "u42" });
  const e2 = sendEvent("logout");
  const e3 = sendEvent("error", { message: "crash", code: 500 });
  console.log(handleEvent(e1)); // "user:u42"
  console.log(handleEvent(e2)); // "logged out"
  console.log(handleEvent(e3)); // "error:500:crash"

  // ExtractPayload type-level lookups
  type LP = LoginPayload; // { userId: string }
  type LO = LogoutPayload; // undefined
  type EP = ErrorPayload; // { message: string; code: number }
  // Prove they exist (unused but type-checked)
  const _lp: LP = { userId: "x" };
  const _ep: EP = { message: "y", code: 1 };
  void _lp;
  void _ep;
  void {} as LO;
}

main();
