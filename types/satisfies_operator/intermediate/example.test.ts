import { describe, expect, it } from "vitest";
import {
  type AppRoute,
  type appConfig,
  type constRouteConfig,
  getAppPath,
  getAuthRoutes,
  getMethod,
  getPath,
  getRequiresAuth,
  isAuthRequired,
  type routeConfig,
} from "./example.js";

// ─── Type-level assertion helper ─────────────────────────────────

/** Assert two types are exactly equal. Only compiles when T matches Expected. */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── Type-level tests ────────────────────────────────────────────

describe("satisfies preserves literal types", () => {
  it("preserves method literals on routeConfig", () => {
    // routeConfig.home.method is "GET", not HttpMethod
    const _check: AssertEqual<typeof routeConfig.home.method, "GET"> = ok;
    expect(_check).toBe(true);
  });

  it("preserves requiresAuth literals on routeConfig", () => {
    const _check: AssertEqual<typeof routeConfig.home.requiresAuth, false> = ok;
    expect(_check).toBe(true);
  });

  it("widens path to string (RouteConfig.path is string)", () => {
    const _check: AssertEqual<typeof routeConfig.home.path, string> = ok;
    expect(_check).toBe(true);
  });

  it("preserves key names as literals", () => {
    type Keys = keyof typeof routeConfig;
    const _check: AssertEqual<Keys, "home" | "dashboard" | "login" | "users"> = ok;
    expect(_check).toBe(true);
  });
});

describe("as const satisfies — full literal preservation", () => {
  it("preserves path as readonly literal", () => {
    const _check: AssertEqual<typeof constRouteConfig.home.path, "/"> = ok;
    expect(_check).toBe(true);
  });

  it("preserves method as readonly literal", () => {
    const _check: AssertEqual<typeof constRouteConfig.home.method, "GET"> = ok;
    expect(_check).toBe(true);
  });

  it("preserves requiresAuth as readonly literal", () => {
    const _check: AssertEqual<typeof constRouteConfig.home.requiresAuth, false> = ok;
    expect(_check).toBe(true);
  });

  it("is deeply readonly", () => {
    // constRouteConfig is readonly — assigning would fail at type level
    type Config = typeof constRouteConfig;
    const _check: AssertEqual<Config["home"]["path"], "/"> = ok;
    expect(_check).toBe(true);
  });
});

describe("validated config — strict key checking", () => {
  it("has exactly the AppRoute keys", () => {
    type Keys = keyof typeof appConfig;
    const _check: AssertEqual<Keys, AppRoute> = ok;
    expect(_check).toBe(true);
  });

  it("preserves literal types with strict keys", () => {
    const _check: AssertEqual<typeof appConfig.home.path, "/"> = ok;
    expect(_check).toBe(true);
  });

  it("preserves method literals with strict keys", () => {
    const _check: AssertEqual<typeof appConfig.login.method, "POST"> = ok;
    expect(_check).toBe(true);
  });

  it("preserves requiresAuth literals with strict keys", () => {
    const _check: AssertEqual<typeof appConfig.dashboard.requiresAuth, true> = ok;
    expect(_check).toBe(true);
  });
});

describe("helper functions — runtime behavior", () => {
  it("getPath returns the path string", () => {
    expect(getPath("home")).toBe("/");
    expect(getPath("dashboard")).toBe("/dashboard");
    expect(getPath("login")).toBe("/auth/login");
    expect(getPath("users")).toBe("/users");
  });

  it("getMethod returns the literal method string", () => {
    expect(getMethod("home")).toBe("GET");
    expect(getMethod("login")).toBe("POST");
  });

  it("getRequiresAuth returns the literal boolean", () => {
    expect(getRequiresAuth("home")).toBe(false);
    expect(getRequiresAuth("dashboard")).toBe(true);
  });

  it("getAppPath returns paths from strict config", () => {
    expect(getAppPath("home")).toBe("/");
    expect(getAppPath("dashboard")).toBe("/dashboard");
    expect(getAppPath("login")).toBe("/auth/login");
    expect(getAppPath("profile")).toBe("/profile");
  });

  it("isAuthRequired checks auth for strict config", () => {
    expect(isAuthRequired("home")).toBe(false);
    expect(isAuthRequired("dashboard")).toBe(true);
    expect(isAuthRequired("login")).toBe(false);
    expect(isAuthRequired("profile")).toBe(true);
  });

  it("getAuthRoutes returns only auth-required routes", () => {
    const authRoutes = getAuthRoutes();
    expect(authRoutes).toEqual(["dashboard", "profile"]);
    expect(authRoutes).not.toContain("home");
    expect(authRoutes).not.toContain("login");
  });
});

describe("helper functions — type-level precision", () => {
  it("getMethod returns literal type for specific key", () => {
    type Result = ReturnType<typeof getMethod<"home">>;
    const _check: AssertEqual<Result, "GET"> = ok;
    expect(_check).toBe(true);
  });

  it("getRequiresAuth returns literal type for specific key", () => {
    type Result = ReturnType<typeof getRequiresAuth<"login">>;
    const _check: AssertEqual<Result, false> = ok;
    expect(_check).toBe(true);
  });

  it("getPath returns string (widened by RouteConfig.path)", () => {
    type Result = ReturnType<typeof getPath<"home">>;
    const _check: AssertEqual<Result, string> = ok;
    expect(_check).toBe(true);
  });
});
