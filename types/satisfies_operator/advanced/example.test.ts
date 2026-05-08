import { describe, expect, it } from "vitest";
import {
  appRouteConfig,
  eventMap,
  getAppRoutePath,
  getEventPayload,
  getPath,
  getRouteMethod,
  getRoutePath,
  isAsyncEvent,
  requiresAuth,
  routeConfig,
  routeConfigConst,
} from "./example.js";

// ─── Type-level assertion helper ─────────────────────────────────

type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── routeConfig — satisfies preserves what it can ────────────────

describe("routeConfig — satisfies preserves literal types where possible", () => {
  it("widens path to string (because RouteConfig.path is string)", () => {
    // satisfies widens `path` to match RouteConfig.path: string
    const _typeCheck: AssertEqual<typeof routeConfig.home.path, string> = ok;
    expect(_typeCheck).toBe(true);
    expect(routeConfig.home.path).toBe("/");
  });

  it("preserves literal method (because 'GET' fits the union)", () => {
    // satisfies preserves 'GET' because it's a member of the union type
    const _typeCheck: AssertEqual<typeof routeConfig.home.method, "GET"> = ok;
    expect(_typeCheck).toBe(true);
    expect(routeConfig.home.method).toBe("GET");
  });

  it("preserves literal method for login as POST", () => {
    const _typeCheck: AssertEqual<typeof routeConfig.login.method, "POST"> = ok;
    expect(_typeCheck).toBe(true);
    expect(routeConfig.login.method).toBe("POST");
  });

  it("preserves boolean literal for requiresAuth", () => {
    const _check1: AssertEqual<typeof routeConfig.home.requiresAuth, false> = ok;
    const _check2: AssertEqual<typeof routeConfig.dashboard.requiresAuth, true> = ok;
    expect(_check1).toBe(true);
    expect(routeConfig.home.requiresAuth).toBe(false);
    expect(_check2).toBe(true);
    expect(routeConfig.dashboard.requiresAuth).toBe(true);
  });

  it("preserves key names as literal strings", () => {
    // With annotation, keys would be `string`. With satisfies, they're literal.
    const _check: AssertEqual<keyof typeof routeConfig, "home" | "dashboard" | "login"> = ok;
    expect(_check).toBe(true);
    expect(Object.keys(routeConfig)).toEqual(["home", "dashboard", "login"]);
  });

  it("validates the structure conforms to RouteConfig", () => {
    const keys = Object.keys(routeConfig) as (keyof typeof routeConfig)[];
    for (const key of keys) {
      const route = routeConfig[key];
      expect(route).toHaveProperty("path");
      expect(route).toHaveProperty("method");
      expect(route).toHaveProperty("requiresAuth");
      expect(["GET", "POST", "PUT", "DELETE"]).toContain(route.method);
    }
  });
});

// ─── routeConfigConst — as const satisfies preserves ALL literals ─

describe("routeConfigConst — as const satisfies preserves ALL literals", () => {
  it("preserves path as literal '/' (not string!)", () => {
    // as const + satisfies keeps the literal even though RouteConfig.path is string
    const _typeCheck: AssertEqual<typeof routeConfigConst.home.path, "/"> = ok;
    expect(_typeCheck).toBe(true);
    expect(routeConfigConst.home.path).toBe("/");
  });

  it("preserves method as literal", () => {
    const _typeCheck: AssertEqual<typeof routeConfigConst.home.method, "GET"> = ok;
    expect(_typeCheck).toBe(true);
    expect(routeConfigConst.home.method).toBe("GET");
  });

  it("preserves login method as literal POST", () => {
    const _typeCheck: AssertEqual<typeof routeConfigConst.login.method, "POST"> = ok;
    expect(_typeCheck).toBe(true);
    expect(routeConfigConst.login.method).toBe("POST");
  });

  it("preserves boolean literal for requiresAuth", () => {
    const _check1: AssertEqual<typeof routeConfigConst.home.requiresAuth, false> = ok;
    expect(_check1).toBe(true);
    const _check2: AssertEqual<typeof routeConfigConst.dashboard.requiresAuth, true> = ok;
    expect(_check2).toBe(true);
    expect(routeConfigConst.home.requiresAuth).toBe(false);
    expect(routeConfigConst.dashboard.requiresAuth).toBe(true);
  });

  it("has all three routes", () => {
    expect(Object.keys(routeConfigConst)).toEqual(["home", "dashboard", "login"]);
  });
});

// ─── appRouteConfig — validated config with exact keys ────────────

describe("appRouteConfig — validated config pattern", () => {
  it("has exactly the AppRoutes keys", () => {
    const keys = Object.keys(appRouteConfig).sort();
    expect(keys).toEqual(["dashboard", "home", "login", "logout"]);
  });

  it("getPath returns literal types for each route", () => {
    const _check: AssertEqual<ReturnType<typeof getPath<"home">>, "/"> = ok;
    expect(_check).toBe(true);
    expect(getPath("home")).toBe("/");
    expect(getPath("dashboard")).toBe("/dashboard");
    expect(getPath("login")).toBe("/auth/login");
    expect(getPath("logout")).toBe("/auth/logout");
  });

  it("getAppRoutePath returns the correct path string", () => {
    expect(getAppRoutePath("home")).toBe("/");
    expect(getAppRoutePath("dashboard")).toBe("/dashboard");
    expect(getAppRoutePath("login")).toBe("/auth/login");
    expect(getAppRoutePath("logout")).toBe("/auth/logout");
  });

  it("preserves literal types for each route", () => {
    const _check1: AssertEqual<typeof appRouteConfig.home.path, "/"> = ok;
    const _check2: AssertEqual<typeof appRouteConfig.logout.method, "POST"> = ok;
    const _check3: AssertEqual<typeof appRouteConfig.dashboard.requiresAuth, true> = ok;
    expect(_check1).toBe(true);
    expect(_check2).toBe(true);
    expect(_check3).toBe(true);
  });
});

// ─── eventMap — event map satisfies ───────────────────────────────

describe("eventMap — event map satisfies", () => {
  it("validates structure: every event has payload and async", () => {
    const names = Object.keys(eventMap) as (keyof typeof eventMap)[];
    for (const name of names) {
      const event = eventMap[name];
      expect(event).toHaveProperty("payload");
      expect(event).toHaveProperty("async");
      expect(typeof event.async).toBe("boolean");
    }
  });

  it("isAsyncEvent returns correct values", () => {
    expect(isAsyncEvent("userCreated")).toBe(true);
    expect(isAsyncEvent("userUpdated")).toBe(true);
    expect(isAsyncEvent("pageViewed")).toBe(false);
  });

  it("getEventPayload returns typed payloads", () => {
    const userCreated = getEventPayload("userCreated");
    expect(userCreated).toHaveProperty("id");
    expect(userCreated).toHaveProperty("name");

    const pageViewed = getEventPayload("pageViewed");
    expect(pageViewed).toHaveProperty("url");
    expect(pageViewed).toHaveProperty("timestamp");
  });

  it("preserves literal async values", () => {
    const _check1: AssertEqual<typeof eventMap.userCreated.async, true> = ok;
    const _check2: AssertEqual<typeof eventMap.pageViewed.async, false> = ok;
    expect(_check1).toBe(true);
    expect(_check2).toBe(true);
  });
});

// ─── Helper functions ─────────────────────────────────────────────

describe("getRoutePath", () => {
  it("returns path for known routes", () => {
    expect(getRoutePath("home")).toBe("/");
    expect(getRoutePath("dashboard")).toBe("/dashboard");
    expect(getRoutePath("login")).toBe("/auth/login");
  });

  it("returns undefined for unknown routes", () => {
    expect(getRoutePath("nonexistent")).toBeUndefined();
  });
});

describe("getRouteMethod", () => {
  it("returns method for known routes", () => {
    expect(getRouteMethod("home")).toBe("GET");
    expect(getRouteMethod("login")).toBe("POST");
  });

  it("returns undefined for unknown routes", () => {
    expect(getRouteMethod("nonexistent")).toBeUndefined();
  });
});

describe("requiresAuth", () => {
  it("returns auth requirement for known routes", () => {
    expect(requiresAuth("home")).toBe(false);
    expect(requiresAuth("dashboard")).toBe(true);
  });

  it("returns undefined for unknown routes", () => {
    expect(requiresAuth("nonexistent")).toBeUndefined();
  });
});
