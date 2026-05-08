import { describe, expect, it } from "vitest";
import {
  type AppConfig,
  appConfig,
  type BaseRequest,
  createRequest,
  dispatchGlobalEvent,
  EVENT_STATUS,
  type EventStatus,
  type GlobalEventName,
  type GlobalEventPayload,
  handleRequest,
} from "./example.js";

// ─── Type-level helpers for assertions ──────────────────────────────

type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── AppConfig (interface merging) ──────────────────────────────────

describe("AppConfig (merged interface)", () => {
  it("has all merged properties", () => {
    expect(appConfig.apiUrl).toBe("https://api.example.com");
    expect(appConfig.timeout).toBe(5000);
    expect(appConfig.retries).toBe(3);
    expect(appConfig.debug).toBe(false);
  });

  it("type check: merged AppConfig has all four properties", () => {
    type Actual = AppConfig;
    type Expected = {
      apiUrl: string;
      timeout: number;
      retries: number;
      debug: boolean;
    };
    const _check: AssertEqual<Actual, Expected> = ok;
    void _check;
  });
});

// ─── GlobalReducerEvent (extensible event system) ───────────────────

describe("GlobalReducerEvent (extensible events)", () => {
  it("dispatches auth/LOGIN with correct payload", () => {
    const result = dispatchGlobalEvent("auth/LOGIN", { userId: "u1" });
    expect(result.event).toBe("auth/LOGIN");
    expect(result.payload).toEqual({ userId: "u1" });
  });

  it("dispatches auth/LOGOUT with undefined payload", () => {
    const result = dispatchGlobalEvent("auth/LOGOUT", undefined);
    expect(result.event).toBe("auth/LOGOUT");
    expect(result.payload).toBeUndefined();
  });

  it("dispatches cart/ADD with product and quantity", () => {
    const result = dispatchGlobalEvent("cart/ADD", {
      productId: "p1",
      quantity: 3,
    });
    expect(result.event).toBe("cart/ADD");
    expect(result.payload).toEqual({ productId: "p1", quantity: 3 });
  });

  it("dispatches cart/REMOVE with product id", () => {
    const result = dispatchGlobalEvent("cart/REMOVE", { productId: "p2" });
    expect(result.event).toBe("cart/REMOVE");
    expect(result.payload).toEqual({ productId: "p2" });
  });

  it("type check: GlobalEventName is the union of all event names", () => {
    type Actual = GlobalEventName;
    type Expected = "auth/LOGIN" | "auth/LOGOUT" | "cart/ADD" | "cart/REMOVE";
    const _check: AssertEqual<Actual, Expected> = ok;
    void _check;
  });

  it("type check: auth/LOGIN payload is { userId: string }", () => {
    type Actual = GlobalEventPayload<"auth/LOGIN">;
    type Expected = { userId: string };
    const _check: AssertEqual<Actual, Expected> = ok;
    void _check;
  });

  it("type check: auth/LOGOUT payload is undefined", () => {
    type Actual = GlobalEventPayload<"auth/LOGOUT">;
    type Expected = undefined;
    const _check: AssertEqual<Actual, Expected> = ok;
    void _check;
  });

  it("type check: cart/ADD payload has productId and quantity", () => {
    type Actual = GlobalEventPayload<"cart/ADD">;
    type Expected = { productId: string; quantity: number };
    const _check: AssertEqual<Actual, Expected> = ok;
    void _check;
  });

  it("type check: cart/REMOVE payload has productId", () => {
    const _removePayload: AssertEqual<
      GlobalEventPayload<"cart/REMOVE">,
      { productId: string }
    > = ok;
    void _removePayload;
  });
});

// ─── BaseRequest (module augmentation simulation) ───────────────────

describe("BaseRequest (augmented interface)", () => {
  it("creates a basic request without optional fields", () => {
    const req = createRequest("/api/test", "GET");
    expect(req.url).toBe("/api/test");
    expect(req.method).toBe("GET");
    expect(req.headers).toEqual({});
    expect(req.auth).toBeUndefined();
    expect(req.retryConfig).toBeUndefined();
  });

  it("creates a request with auth", () => {
    const req = createRequest("/api/data", "POST", {
      auth: { token: "tok", userId: "u1" },
    });
    expect(req.auth).toEqual({ token: "tok", userId: "u1" });
  });

  it("creates a request with retry config", () => {
    const req = createRequest("/api/data", "PUT", {
      retryConfig: { maxRetries: 5, delayMs: 200 },
    });
    expect(req.retryConfig).toEqual({ maxRetries: 5, delayMs: 200 });
  });

  it("handleRequest returns basic format for plain request", () => {
    const req = createRequest("/api/test", "GET");
    expect(handleRequest(req)).toBe("GET /api/test");
  });

  it("handleRequest includes auth info", () => {
    const req = createRequest("/api/data", "GET", {
      auth: { token: "t", userId: "u99" },
    });
    expect(handleRequest(req)).toBe("GET /api/data (auth: u99)");
  });

  it("handleRequest includes retry info", () => {
    const req = createRequest("/api/data", "POST", {
      retryConfig: { maxRetries: 3, delayMs: 100 },
    });
    expect(handleRequest(req)).toBe("POST /api/data (retries: 3)");
  });

  it("type check: BaseRequest has all merged properties", () => {
    type Actual = BaseRequest;
    type Expected = {
      url: string;
      method: "GET" | "POST" | "PUT" | "DELETE";
      headers: Record<string, string>;
      auth?: { token: string; userId: string };
      retryConfig?: { maxRetries: number; delayMs: number };
    };
    const _check: AssertEqual<Actual, Expected> = ok;
    void _check;
  });
});

// ─── EventStatus (typeof import derived union) ──────────────────────

describe("EventStatus (typeof derived union)", () => {
  it("has all status values", () => {
    expect(EVENT_STATUS.pending).toBe("pending");
    expect(EVENT_STATUS.success).toBe("success");
    expect(EVENT_STATUS.failure).toBe("failure");
  });

  it("type check: EventStatus is the literal union of status values", () => {
    type Actual = EventStatus;
    type Expected = "pending" | "success" | "failure";
    const _check: AssertEqual<Actual, Expected> = ok;
    void _check;
  });
});
