/**
 * The `satisfies` Operator — validate without widening.
 * Based on Matt Pocock's YouTube videos on TypeScript 4.9+ satisfies operator.
 *
 * Key insight: `satisfies` checks that a value conforms to a type WITHOUT
 * widening the inferred type MORE than necessary. Annotation (`:`) replaces
 * the inferred type entirely; `satisfies` only validates it.
 */

// ─── Domain types ────────────────────────────────────────────────

interface RouteConfig {
  path: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  requiresAuth: boolean;
}

type EventMap = Record<string, { payload: unknown; async: boolean }>;

// ─── Don't: Type annotation widens everything ────────────────────
// `: Record<string, RouteConfig>` makes TypeScript REPLACE the inferred type.
// You lose literal string types — `config.home.method` becomes the full union
// `"GET" | "POST" | "PUT" | "DELETE"`, not `"GET"`.
// You also lose autocomplete for specific values and can't narrow in switch.

const _routeConfigAnnotated: Record<string, RouteConfig> = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
};

// PROBLEM: method is widened to the full union, not "GET"
const _widenedMethod: "GET" | "POST" | "PUT" | "DELETE" = _routeConfigAnnotated.home.method;
// You CANNOT narrow it back without a type assertion:
// const _wantLiteral: "GET" = _routeConfigAnnotated.home.method; // Error!

// ─── Don't: `as const` alone — no validation ─────────────────────
// `as const` preserves literals but does NOT validate against a broader type.
// A typo like `paht` instead of `path` passes silently — no error at all.
// The object is accepted as-is with wrong property names.

const _routeConfigConst = {
  home: { path: "/", method: "GET", requiresAuth: false },
  // Typo below: `paht` instead of `path` — NO compile error with as const!
  dashboard: { paht: "/dashboard", method: "GET", requiresAuth: false },
} as const;

// ─── Don't: Using `any` to silence type errors ───────────────────
// This throws away ALL type safety. No autocomplete, no error checking,
// no refactoring support. The worst of all worlds.

const _routeConfigAny: any = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { paht: "/dashboard", methd: "GET", requiresAuth: 42 },
  // ↑ No errors. Typos, wrong types, missing fields — all pass silently.
};

// ─── Do: `satisfies` — validate without replacing the type ────────
// `satisfies` checks conformance BUT preserves the exact inferred type
// where the target type allows it. Method literals are preserved because
// the union "GET"|"POST"|... accepts the narrower "GET".

const routeConfig = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
} satisfies Record<string, RouteConfig>;

// routeConfig.home.method is "GET" — literal preserved!
// routeConfig.home.requiresAuth is false — literal preserved!
// routeConfig.home.path is string — widened because RouteConfig.path is string.
// The key names ("home", "dashboard", "login") are preserved as literal strings.

// TypeScript catches typos at the STRUCTURE level:
// const _bad = {
//   home: { paht: "/", method: "GET", requiresAuth: false },
// } satisfies Record<string, RouteConfig>;
//                     ^^^^ Error: Object literal may only specify known properties

// ─── Do: `as const satisfies` — validation AND full literal preservation ─
// Combine both: `as const` locks down ALL literals (including path strings),
// `satisfies` validates against the broader type.
// This gives you the best of both worlds.

const routeConfigConst = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
} as const satisfies Record<string, RouteConfig>;

// routeConfigConst.home.path is '/' (readonly literal) — not string!
// routeConfigConst.home.method is 'GET' (readonly literal) — not the union!
// routeConfigConst is also deeply readonly — can't reassign properties.

// ─── Do: Validated config pattern — strict key checking ──────────
// Define the expected keys as a union, then use satisfies to enforce them.
// This catches missing AND extra route names while keeping literal types.

type AppRoutes = "home" | "dashboard" | "login" | "logout";

const appRouteConfig = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
  logout: { path: "/auth/logout", method: "POST", requiresAuth: true },
} as const satisfies Record<AppRoutes, RouteConfig>;

// appRouteConfig has EXACTLY the keys in AppRoutes — no more, no less.
// Adding an extra key or missing one is a compile error.
// All values are readonly literals validated against RouteConfig.

function getPath<K extends AppRoutes>(route: K): (typeof appRouteConfig)[K]["path"] {
  return appRouteConfig[route].path;
}

// ─── Do: Event map satisfies — validate event structure ───────────
// Define events, validate structure with satisfies, keep literal types
// for type-safe event handling.

const eventMap = {
  userCreated: { payload: { id: "user-1", name: "Alice" }, async: true },
  userUpdated: {
    payload: { id: "user-2", changes: { role: "admin" } },
    async: true,
  },
  pageViewed: { payload: { url: "/home", timestamp: 1234567890 }, async: false },
} as const satisfies EventMap;

// satisfies validates: every value has `payload` and `async`.
// `as const` preserves the exact payload shapes for each event.

type EventName = keyof typeof eventMap;

function isAsyncEvent(name: EventName): boolean {
  return eventMap[name].async;
}

function getEventPayload<E extends EventName>(name: E): (typeof eventMap)[E]["payload"] {
  return eventMap[name].payload;
}

// ─── Helper functions for testing ─────────────────────────────────

function getRoutePath(routeName: string): string | undefined {
  if (routeName in routeConfig) {
    return routeConfig[routeName as keyof typeof routeConfig].path;
  }
  return undefined;
}

function getRouteMethod(routeName: string): string | undefined {
  if (routeName in routeConfig) {
    return routeConfig[routeName as keyof typeof routeConfig].method;
  }
  return undefined;
}

function requiresAuth(routeName: string): boolean | undefined {
  if (routeName in routeConfig) {
    return routeConfig[routeName as keyof typeof routeConfig].requiresAuth;
  }
  return undefined;
}

function getAppRoutePath<K extends AppRoutes>(route: K): string {
  return appRouteConfig[route].path;
}

// ─── Demo ─────────────────────────────────────────────────────────

function main(): void {
  console.log("Home path:", routeConfig.home.path);
  console.log("Home method:", routeConfig.home.method);
  console.log("Is home method 'GET':", routeConfig.home.method === "GET");

  console.log("Const home path:", routeConfigConst.home.path);
  console.log("App dashboard path:", appRouteConfig.dashboard.path);

  console.log("userCreated is async:", isAsyncEvent("userCreated"));
  console.log("pageViewed is async:", isAsyncEvent("pageViewed"));

  const created = getEventPayload("userCreated");
  console.log("userCreated payload has id:", "id" in created);

  console.log("getAppRoutePath('home'):", getAppRoutePath("home"));
  console.log("getPath('home'):", getPath("home"));
  console.log("getPath('dashboard'):", getPath("dashboard"));
}

main();

export {
  type AppRoutes,
  appRouteConfig,
  type EventMap,
  eventMap,
  getAppRoutePath,
  getEventPayload,
  getPath,
  getRouteMethod,
  getRoutePath,
  isAsyncEvent,
  type RouteConfig,
  requiresAuth,
  routeConfig,
  routeConfigConst,
};
