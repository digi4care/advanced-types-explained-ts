/**
 * The `satisfies` Operator — validate without widening.
 *
 * `satisfies` checks that a value conforms to a type WITHOUT replacing the
 * inferred type. This is the key difference from type annotations (`:`),
 * which widen everything. Combined with `as const`, you get validation AND
 * full literal preservation.
 */

// ─── Domain types ────────────────────────────────────────────────

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

type RouteConfig = {
  path: string;
  method: HttpMethod;
  requiresAuth: boolean;
};

// `: Record<string, RouteConfig>` makes TypeScript REPLACE the inferred type.
// You lose literal string types — `config.home.method` becomes the full union
// `"GET" | "POST" | "PUT" | "DELETE"`, not `"GET"`.
// You also lose autocomplete for specific values and can't narrow in switch.
const _annotatedConfig: Record<string, RouteConfig> = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
};

// PROBLEM: method is widened to the full union, not the literal "GET"
// const _wantLiteral: "GET" = _annotatedConfig.home.method; // Error!
// You CANNOT narrow it back — the literal information is gone.

// ─── Don't: `as const` alone — preserves literals but no validation ──
// `as const` locks down literal types but does NOT validate structure.
// A typo like `paht` instead of `path` passes silently — no error at all.

const _constOnlyConfig = {
  home: { paht: "/", method: "GET" as const, requiresAuth: false },
  //            ^^^^ typo — no error! `as const` doesn't validate shape.
  dashboard: { path: "/dashboard", method: "GET" as const, requiresAuth: true },
} as const;
// This compiles cleanly despite the typo. No type error at all.

// ─── Don't: Using `any` to bypass type checking ──────────────────
// Throws away ALL safety. No autocomplete, no validation, no refactoring.

const _anyConfig: any = {
  home: { paht: "/", method: "GOT", requiresAuth: "maybe" },
  // All wrong, zero errors. The worst of all worlds.
};

// ─── Do: `satisfies` — validate without replacing the type ────────
// `satisfies` checks conformance BUT preserves the exact inferred type
// where the target type allows it. Method literals are preserved because
// the union "GET"|"POST"|... accepts the narrower "GET".

const routeConfig = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
  users: { path: "/users", method: "GET", requiresAuth: true },
} satisfies Record<string, RouteConfig>;

// routeConfig.home.method is "GET" — literal preserved!
// routeConfig.home.requiresAuth is false — literal preserved!
// routeConfig.home.path is string — widened because RouteConfig.path is string.
// Key names ("home", "dashboard", etc.) are preserved as literal strings.

// TypeScript catches structural errors:
// const _bad = {
//   home: { paht: "/", method: "GET", requiresAuth: false },
// } satisfies Record<string, RouteConfig>;
// ~~~ Error: Object literal may only specify known properties, 'paht' does not exist

// ─── Do: `as const satisfies` — validation AND full literal preservation ─
// Combine both: `as const` locks down ALL literals (including path strings),
// `satisfies` validates against the broader type.
// Best of both worlds.

const constRouteConfig = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
} as const satisfies Record<string, RouteConfig>;

// constRouteConfig.home.path is '/' (readonly literal) — not string!
// constRouteConfig.home.method is 'GET' (readonly literal) — not the union!
// constRouteConfig is also deeply readonly — can't reassign properties.

// ─── Do: Validated config pattern — strict key checking ──────────
// Define expected keys as a union, then use satisfies to enforce them.
// This catches missing AND extra keys while keeping literal types.

type AppRoute = "home" | "dashboard" | "login" | "profile";

const appConfig = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
  profile: { path: "/profile", method: "GET", requiresAuth: true },
} as const satisfies Record<AppRoute, RouteConfig>;

// appConfig has EXACTLY the keys in AppRoute — no more, no less.
// Adding an extra key or missing one is a compile error.
// All values are readonly literals validated against RouteConfig.

// ─── Helper functions ─────────────────────────────────────────────

/** Get the path for a route. Preserves literal type when possible. */
function getPath<K extends keyof typeof routeConfig>(route: K): (typeof routeConfig)[K]["path"] {
  return routeConfig[route].path;
}

/** Get the HTTP method for a route. Returns the literal when possible. */
function getMethod<K extends keyof typeof routeConfig>(
  route: K,
): (typeof routeConfig)[K]["method"] {
  return routeConfig[route].method;
}

/** Check if a route requires authentication. Returns the literal boolean. */
function getRequiresAuth<K extends keyof typeof routeConfig>(
  route: K,
): (typeof routeConfig)[K]["requiresAuth"] {
  return routeConfig[route].requiresAuth;
}

/** Get the path from the strictly-keyed config. */
function getAppPath(route: AppRoute): string {
  return appConfig[route].path;
}

/** Check if a strictly-keyed route requires auth. */
function isAuthRequired(route: AppRoute): boolean {
  return appConfig[route].requiresAuth;
}

/** List all routes that require authentication. */
function getAuthRoutes(): AppRoute[] {
  return (Object.keys(appConfig) as AppRoute[]).filter((key) => appConfig[key].requiresAuth);
}

// ─── Demo ─────────────────────────────────────────────────────────

function main(): void {
  // satisfies preserves literals
  console.log("Home method:", routeConfig.home.method);
  // "GET" — literal type, not the full union

  // as const satisfies preserves path literals too
  console.log("Home path:", constRouteConfig.home.path);
  // "/" — readonly literal, not string

  // Validated config — exact keys enforced
  console.log("Dashboard auth:", appConfig.dashboard.requiresAuth);
  // true — literal boolean

  // Helper functions return precise types
  console.log("Home path via helper:", getPath("home"));
  console.log("Login method via helper:", getMethod("login"));
  console.log("Auth required for login:", getRequiresAuth("login"));
  console.log("Auth routes:", getAuthRoutes());
}

main();

export {
  type AppRoute,
  appConfig,
  constRouteConfig,
  getAppPath,
  getAuthRoutes,
  getMethod,
  getPath,
  getRequiresAuth,
  type HttpMethod,
  isAuthRequired,
  type RouteConfig,
  routeConfig,
};
