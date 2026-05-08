import { describe, expect, it } from "vitest";
import {
  type AsyncState,
  assertNever,
  type EventMap,
  type ExtractPayload,
  handleEvent,
  handleExhaustive,
  type LoginPayload,
  type LogoutPayload,
  renderState,
  sendEvent,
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
  it("handles login event", () => {
    const event: EventMap = { type: "login", payload: { userId: "u1" } };
    expect(handleEvent(event)).toBe("user:u1");
  });

  it("handles logout event (no payload)", () => {
    const event: EventMap = { type: "logout" };
    expect(handleEvent(event)).toBe("logged out");
  });

  it("handles updateName event", () => {
    const event: EventMap = { type: "updateName", payload: { name: "Ada" } };
    expect(handleEvent(event)).toBe("name:Ada");
  });

  it("handles error event", () => {
    const event: EventMap = { type: "error", payload: { message: "fail", code: 500 } };
    expect(handleEvent(event)).toBe("error:500:fail");
  });
});

// ─── ExtractPayload ─────────────────────────────────────────────────

describe("ExtractPayload", () => {
  it("extracts payload for event with payload", () => {
    const _check: AssertEqual<LoginPayload, { userId: string }> = ok;
    expect(_check).toBe(true);
  });

  it("resolves to undefined for event without payload", () => {
    const _check: AssertEqual<LogoutPayload, undefined> = ok;
    expect(_check).toBe(true);
  });

  it("extracts error payload", () => {
    type ErrorPayload = ExtractPayload<EventMap, "error">;
    const _check: AssertEqual<ErrorPayload, { message: string; code: number }> = ok;
    expect(_check).toBe(true);
  });
});

// ─── sendEvent ──────────────────────────────────────────────────────

describe("sendEvent", () => {
  it("creates login event with required payload", () => {
    const event = sendEvent("login", { userId: "u1" });
    expect(event).toEqual({ type: "login", payload: { userId: "u1" } });
  });

  it("creates logout event without payload", () => {
    const event = sendEvent("logout");
    expect(event).toEqual({ type: "logout" });
  });

  it("creates updateName event", () => {
    const event = sendEvent("updateName", { name: "Grace" });
    expect(event).toEqual({ type: "updateName", payload: { name: "Grace" } });
  });

  it("creates error event", () => {
    const event = sendEvent("error", { message: "crash", code: 503 });
    expect(event).toEqual({ type: "error", payload: { message: "crash", code: 503 } });
  });
});

// ─── AsyncState / renderState ───────────────────────────────────────

describe("renderState", () => {
  it("renders idle state", () => {
    const state: AsyncState<string> = { status: "idle" };
    expect(renderState(state)).toBe("ready");
  });

  it("renders loading state", () => {
    const state: AsyncState<string> = { status: "loading" };
    expect(renderState(state)).toBe("loading…");
  });

  it("renders success state with data", () => {
    const state: AsyncState<number> = { status: "success", data: 42 };
    expect(renderState(state)).toBe("got:42");
  });

  it("renders error state", () => {
    const state: AsyncState<unknown> = { status: "error", error: new Error("oops") };
    expect(renderState(state)).toBe("failed:oops");
  });
});

// ─── assertNever ────────────────────────────────────────────────────

describe("assertNever", () => {
  it("throws when called at runtime", () => {
    // Cast to bypass compile-time never check — simulates an unhandled case
    expect(() => assertNever("unhandled" as never)).toThrow("Unhandled discriminated union member");
  });
});

// ─── handleExhaustive ───────────────────────────────────────────────

describe("handleExhaustive", () => {
  it("handles all EventMap members", () => {
    expect(handleExhaustive({ type: "login", payload: { userId: "u99" } })).toBe("login:u99");
    expect(handleExhaustive({ type: "logout" })).toBe("logout");
    expect(handleExhaustive({ type: "updateName", payload: { name: "Ada" } })).toBe("name:Ada");
    expect(handleExhaustive({ type: "error", payload: { message: "x", code: 1 } })).toBe("err:1");
  });
});
