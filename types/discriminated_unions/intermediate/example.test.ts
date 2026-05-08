import { describe, expect, it } from "vitest";
import {
  type ErrorPayload,
  type EventMap,
  type ExtractPayload,
  handleEvent,
  type LoginPayload,
  type LogoutPayload,
  sendEvent,
} from "./example.js";

// ─── Type-level helpers for assertions ──────────────────────────────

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
    const event: EventMap = {
      type: "error",
      payload: { message: "fail", code: 500 },
    };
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

  it("extracts error payload with multiple fields", () => {
    const _check: AssertEqual<ErrorPayload, { message: string; code: number }> = ok;
    expect(_check).toBe(true);
  });

  it("works directly with inline usage", () => {
    type UpdateNamePayload = ExtractPayload<EventMap, "updateName">;
    const _check: AssertEqual<UpdateNamePayload, { name: string }> = ok;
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

  it("creates error event with message and code", () => {
    const event = sendEvent("error", { message: "crash", code: 503 });
    expect(event).toEqual({
      type: "error",
      payload: { message: "crash", code: 503 },
    });
  });

  it("returns valid EventMap values", () => {
    const events: EventMap[] = [
      sendEvent("login", { userId: "u99" }),
      sendEvent("logout"),
      sendEvent("updateName", { name: "Test" }),
      sendEvent("error", { message: "x", code: 1 }),
    ];
    const results = events.map(handleEvent);
    expect(results).toEqual(["user:u99", "logged out", "name:Test", "error:1:x"]);
  });
});
