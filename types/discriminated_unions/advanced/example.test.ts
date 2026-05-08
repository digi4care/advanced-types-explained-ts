import { describe, expect, it } from "vitest";
import {
  assertNever,
  type BuiltEventMap,
  type EventMap,
  type EventPayloads,
  type ExtractPayload,
  handleEvent,
  handleExhaustive,
  type LoginPayload,
  type LogoutPayload,
  type NextState,
  renderState,
  type StateStatus,
  sendEvent,
  type TransitionTable,
  transition,
} from "./example.js";

// ─── Type-level helpers for assertions ──────────────────────────────

/** Assert that two types are exactly equal (compiles only when they match). */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── handleEvent ────────────────────────────────────────────────────

describe("handleEvent", () => {
  it("narrows login event", () => {
    const result = handleEvent({ type: "login", payload: { userId: "abc" } });
    expect(result).toBe("user:abc");
  });

  it("handles logout", () => {
    expect(handleEvent({ type: "logout" })).toBe("logged out");
  });

  it("narrows updateName event", () => {
    expect(handleEvent({ type: "updateName", payload: { name: "Ada" } })).toBe("name:Ada");
  });

  it("narrows error event", () => {
    expect(handleEvent({ type: "error", payload: { message: "fail", code: 500 } })).toBe(
      "error:500:fail",
    );
  });
});

// ─── ExtractPayload ─────────────────────────────────────────────────

describe("ExtractPayload", () => {
  it("extracts login payload type", () => {
    type Expected = { userId: string };
    const _check: AssertEqual<LoginPayload, Expected> = true;
    expect(_check).toBe(true);
  });

  it("resolves to undefined for events without payload", () => {
    const _check: AssertEqual<LogoutPayload, undefined> = true;
    expect(_check).toBe(true);
  });

  it("extracts error payload type", () => {
    type ErrorPayload = ExtractPayload<EventMap, "error">;
    type Expected = { message: string; code: number };
    const _check: AssertEqual<ErrorPayload, Expected> = true;
    expect(_check).toBe(true);
  });
});

// ─── sendEvent ──────────────────────────────────────────────────────

describe("sendEvent", () => {
  it("creates a login event with payload", () => {
    const event = sendEvent("login", { userId: "u42" });
    expect(event).toEqual({ type: "login", payload: { userId: "u42" } });
  });

  it("creates a logout event without payload", () => {
    expect(sendEvent("logout")).toEqual({ type: "logout" });
  });

  it("creates an error event with payload", () => {
    expect(sendEvent("error", { message: "crash", code: 500 })).toEqual({
      type: "error",
      payload: { message: "crash", code: 500 },
    });
  });

  it("type-level: sendEvent requires payload for login", () => {
    // @ts-expect-error — missing payload for login
    sendEvent("login");
  });

  it("type-level: sendEvent forbids extra arg for logout", () => {
    // @ts-expect-error — logout has no payload
    sendEvent("logout", {});
  });
});

// ─── AsyncState / renderState ───────────────────────────────────────

describe("renderState", () => {
  it("renders idle state", () => {
    expect(renderState({ status: "idle" })).toBe("ready");
  });

  it("renders loading state", () => {
    expect(renderState({ status: "loading" })).toBe("loading…");
  });

  it("renders success state with data", () => {
    expect(renderState({ status: "success", data: 42 })).toBe("got:42");
  });

  it("renders error state", () => {
    expect(renderState({ status: "error", error: new Error("boom") })).toBe("failed:boom");
  });
});

// ─── assertNever ────────────────────────────────────────────────────

describe("assertNever", () => {
  it("throws when called", () => {
    expect(() => assertNever("x" as never)).toThrow("Unhandled discriminated union member: x");
  });
});

// ─── handleExhaustive ───────────────────────────────────────────────

describe("handleExhaustive", () => {
  it("handles all event types exhaustively", () => {
    expect(handleExhaustive({ type: "login", payload: { userId: "u1" } })).toBe("login:u1");
    expect(handleExhaustive({ type: "logout" })).toBe("logout");
    expect(handleExhaustive({ type: "updateName", payload: { name: "Bob" } })).toBe("name:Bob");
    expect(handleExhaustive({ type: "error", payload: { message: "x", code: 1 } })).toBe("err:1");
  });
});

// ─── Union builder (BuiltEventMap) ──────────────────────────────────

describe("union builder — BuiltEventMap", () => {
  it("BuiltEventMap matches EventMap structure", () => {
    // If this compiles, BuiltEventMap is structurally compatible
    const login: BuiltEventMap = { type: "login", payload: { userId: "u1" } };
    const result = handleEvent(login);
    expect(result).toBe("user:u1");
  });

  it("BuiltEventMap handles events without payloads", () => {
    const logout: BuiltEventMap = { type: "logout" };
    expect(handleEvent(logout)).toBe("logged out");
  });

  it("EventPayloads defines all event shapes", () => {
    type LoginPayload = EventPayloads["login"];
    const _check: AssertEqual<LoginPayload, { userId: string }> = true;
    expect(_check).toBe(true);
  });
});

// ─── Type-safe transitions ──────────────────────────────────────────

describe("type-safe state transitions", () => {
  it("TransitionTable allows idle → loading", () => {
    const next: NextState<"idle"> = "loading";
    expect(next).toBe("loading");
  });

  it("TransitionTable allows loading → success | error", () => {
    type Allowed = TransitionTable["loading"];
    const _check: AssertEqual<Allowed, "success" | "error"> = true;
    expect(_check).toBe(true);
  });

  it("StateStatus is the union of all AsyncState statuses", () => {
    const _check: AssertEqual<StateStatus, "idle" | "loading" | "success" | "error"> = true;
    expect(_check).toBe(true);
  });

  it("transition creates the correct next state", () => {
    const result = transition<string, "idle">("idle", "loading");
    expect(result).toEqual({ status: "loading" });
  });

  it("transition creates success state with data", () => {
    const result = transition<string, "loading">("loading", "success", "payload");
    expect(result).toEqual({ status: "success", data: "payload" });
  });

  it("transition creates error state", () => {
    const err = new Error("oops");
    const result = transition<string, "loading">("loading", "error", undefined, err);
    expect(result.status).toBe("error");
    expect((result as { status: "error"; error: Error }).error.message).toBe("oops");
  });

  it("type-level: transition rejects invalid idle → success", () => {
    // @ts-expect-error — "success" is not assignable to TransitionTable["idle"] ("loading")
    transition<string, "idle">("idle", "success");
  });

  it("type-level: transition rejects invalid loading → idle", () => {
    // @ts-expect-error — "idle" is not assignable to TransitionTable["loading"] ("success" | "error")
    transition<string, "loading">("loading", "idle");
  });
});
