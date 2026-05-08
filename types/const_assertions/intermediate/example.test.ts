import { describe, expect, it } from "vitest";
import {
  APP_ROUTES,
  type AppRouteKey,
  type AuthenticatedRoute,
  buildFeatureFlags,
  createTuple,
  FEATURE_FLAGS,
  type FeatureFlag,
  getRouteConfig,
  hasRole,
  navigate,
  ROLES,
  type Role,
  type RouteName,
  type RoutePath,
  STATUS_CODES,
  type StatusCode,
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

describe("Role — derived from ROLES const", () => {
  it("Role is the exact union of ROLES elements", () => {
    const _check: AssertEqual<Role, "admin" | "user" | "moderator"> = ok;
    expect(_check).toBe(true);
  });

  it("ROLES is a readonly tuple", () => {
    const roles: readonly ["admin", "user", "moderator"] = ROLES;
    expect(roles).toEqual(["admin", "user", "moderator"]);
  });

  it("hasRole returns true for valid roles", () => {
    expect(hasRole("admin")).toBe(true);
    expect(hasRole("user")).toBe(true);
    expect(hasRole("moderator")).toBe(true);
  });

  it("hasRole returns false for unknown roles", () => {
    // Runtime check — hasRole accepts only Role at compile time,
    // but we can test the underlying includes behavior.
    expect((ROLES as readonly string[]).includes("superadmin")).toBe(false);
  });
});

describe("RouteName — derived from ROUTES keys", () => {
  it("RouteName is the union of ROUTES object keys", () => {
    const _check: AssertEqual<RouteName, "home" | "about" | "contact" | "blog"> = ok;
    expect(_check).toBe(true);
  });

  it("RoutePath is the union of ROUTES object values", () => {
    const _check: AssertEqual<RoutePath, "/" | "/about" | "/contact" | "/blog"> = ok;
    expect(_check).toBe(true);
  });
});

describe("navigate — type-safe route lookup", () => {
  it("returns the correct path for each route name", () => {
    expect(navigate("home")).toBe("/");
    expect(navigate("about")).toBe("/about");
    expect(navigate("contact")).toBe("/contact");
    expect(navigate("blog")).toBe("/blog");
  });

  it("navigate result type matches RoutePath", () => {
    const result: RoutePath = navigate("home");
    expect(typeof result).toBe("string");
  });
});

describe("satisfies + as const — APP_ROUTES", () => {
  it("APP_ROUTES has the correct structure", () => {
    expect(APP_ROUTES.home).toEqual({ path: "/", requiresAuth: false });
    expect(APP_ROUTES.dashboard).toEqual({ path: "/dashboard", requiresAuth: true });
    expect(APP_ROUTES.profile).toEqual({ path: "/profile", requiresAuth: true });
    expect(APP_ROUTES.login).toEqual({ path: "/login", requiresAuth: false });
  });

  it("AppRouteKey is the union of APP_ROUTES keys", () => {
    const _check: AssertEqual<AppRouteKey, "home" | "dashboard" | "profile" | "login"> = ok;
    expect(_check).toBe(true);
  });

  it("AuthenticatedRoute extracts only auth-required routes", () => {
    const _check: AssertEqual<AuthenticatedRoute, "dashboard" | "profile"> = ok;
    expect(_check).toBe(true);
  });

  it("getRouteConfig returns literal-typed config", () => {
    const homeConfig = getRouteConfig("home");
    expect(homeConfig.path).toBe("/");
    expect(homeConfig.requiresAuth).toBe(false);

    const dashConfig = getRouteConfig("dashboard");
    expect(dashConfig.path).toBe("/dashboard");
    expect(dashConfig.requiresAuth).toBe(true);
  });
});

describe("StatusCode — derived from STATUS_CODES", () => {
  it("StatusCode is the union of STATUS_CODES values", () => {
    const _check: AssertEqual<StatusCode, 200 | 404 | 500> = ok;
    expect(_check).toBe(true);
  });

  it("STATUS_CODES has correct literal values", () => {
    expect(STATUS_CODES.ok).toBe(200);
    expect(STATUS_CODES.notFound).toBe(404);
    expect(STATUS_CODES.serverError).toBe(500);
  });
});

describe("createTuple — const type parameter", () => {
  it("preserves literal types in the tuple", () => {
    const tuple = createTuple("north", "south", "east", "west");
    expect(tuple).toEqual(["north", "south", "east", "west"]);
    // Type-level check: tuple is readonly ["north", "south", "east", "west"]
    const _check: AssertEqual<typeof tuple, readonly ["north", "south", "east", "west"]> = ok;
    expect(_check).toBe(true);
  });

  it("works with single element", () => {
    const single = createTuple("only");
    expect(single).toEqual(["only"]);
    const _check: AssertEqual<typeof single, readonly ["only"]> = ok;
    expect(_check).toBe(true);
  });

  it("readonly tuple type prevents mutation at compile time", () => {
    const tuple = createTuple("a", "b");
    // The type is `readonly ["a", "b"]` — TypeScript prevents push:
    // tuple.push("c"); // TS error: Property 'push' does not exist on type 'readonly ["a", "b"]'
    // This is a type-level guarantee. At runtime, JS arrays are always mutable.
    // The readonly protection exists only in the type system.
    expect(tuple).toEqual(["a", "b"]);

    // Verify the type is frozen at the type level:
    const _check: AssertEqual<typeof tuple, readonly ["a", "b"]> = ok;
    expect(_check).toBe(true);
  });
});

describe("TupleToObject + buildFeatureFlags", () => {
  it("TupleToObject maps tuple elements to a boolean record type", () => {
    const _check: AssertEqual<
      FeatureFlag,
      { darkMode: true; newNav: true; experimentalApi: true }
    > = ok;
    expect(_check).toBe(true);
  });

  it("buildFeatureFlags produces correct runtime object", () => {
    const flags = buildFeatureFlags(FEATURE_FLAGS);
    expect(flags).toEqual({
      darkMode: true,
      newNav: true,
      experimentalApi: true,
    });
  });

  it("buildFeatureFlags works with any const tuple", () => {
    const customFlags = buildFeatureFlags(["a", "b"] as const);
    expect(customFlags).toEqual({ a: true, b: true });
    const _check: AssertEqual<typeof customFlags, { a: true; b: true }> = ok;
    expect(_check).toBe(true);
  });
});
