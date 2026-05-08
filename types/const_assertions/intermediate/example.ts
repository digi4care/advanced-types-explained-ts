/**
 * Const Assertions — `as const`, deriving types from values, single source of truth.
 * Based on Matt Pocock's YouTube videos on literal types, const inference, and typeof imports.
 *
 * Key idea: TypeScript _widens_ string/number/boolean literals by default.
 * `as const` tells TypeScript "freeze these literals exactly" — no widening.
 * Combined with `typeof`, you derive union types from runtime values.
 * Change the value in one place, the type updates everywhere.
 */

// ─── Don't: string[] for fixed lists — loses literal types ─────────
//
// TypeScript infers `['admin', 'user', 'moderator']` as `string[]`.
// The literal information is gone. No autocomplete. No exhaustiveness checks.
// You can push any string into this array and TS won't complain.

const dirtyRoles = ["admin", "user", "moderator"];
// typeof dirtyRoles → string[]
// No autocomplete on dirtyRoles[0], no protection against typos.

// The type is detached from the value — DRY violation:
type DirtyRole = "admin" | "user" | "moderator";
// If you add "superadmin" to dirtyRoles but forget DirtyRole, no error.

function assignDirtyRole(_userId: string, _role: DirtyRole): any {
  // ...
}

// This compiles — "superadmin" isn't in DirtyRole, but the array doesn't enforce it:
dirtyRoles.push("superadmin"); // No error on the array
// assignDirtyRole("u1", "superadmin"); // Error — but the array already accepted it

// ─── Don't: Repeating type literals manually (DRY violation) ───────
//
// Defining a union type AND an array with the same values is a maintenance trap.
// Add a new value to one but not the other? Silent divergence.
// The ManualRole type below must be manually kept in sync with dirtyRoles.
// If someone adds "guest" to dirtyRoles but forgets to update the union,
// no compile error catches the divergence. Two sources of truth.

const _manualRoleCheck: "admin" | "user" | "moderator" = dirtyRoles[0] as
  | "admin"
  | "user"
  | "moderator";
void _manualRoleCheck;
void assignDirtyRole;

// ─── Don't: `as string` to widen types — throws away literal info ──
//
// Sometimes AI "fixes" a type error by widening. This discards the useful
// literal information that `as const` would preserve.

function getDirtyConfig(): Record<string, any> {
  return {
    theme: "dark" as string, // Widened — loses "dark" literal
    version: 1 as number, // Widened — loses `1` literal
    features: ["search", "notifications"] as string[], // Widened — loses tuple literals
  };
}

// No autocomplete for theme — it's just `string`, not `"dark"`.
const _dirtyConfig = getDirtyConfig();
void _dirtyConfig;

// ─── Do: `as const` preserves literal types deep down ──────────────
//
// Adding `as const` makes TypeScript infer the narrowest possible type:
// - Strings stay as string literals ("admin", not string)
// - Numbers stay as number literals (1, not number)
// - Arrays become readonly tuples (not mutable arrays)
// - Objects become deeply readonly

const ROLES = ["admin", "user", "moderator"] as const;
// typeof ROLES → readonly ["admin", "user", "moderator"]
// ROLES[0] → "admin" (literal), not string

// The type is derived FROM the value — single source of truth:
type Role = (typeof ROLES)[number];
// Role = "admin" | "user" | "moderator"
// Add a new role to ROLES → the type updates automatically.

// ─── Do: Deriving types from const objects ─────────────────────────
//
// `as const` works on objects too. Derive union types from keys or values.

const ROUTES = {
  home: "/",
  about: "/about",
  contact: "/contact",
  blog: "/blog",
} as const;
// typeof ROUTES → { readonly home: "/"; readonly about: "/about"; ... }

// Route names — derived from keys:
type RouteName = keyof typeof ROUTES;
// "home" | "about" | "contact" | "blog"

// Route paths — derived from values:
type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];
// "/" | "/about" | "/contact" | "/blog"

// ─── Do: `satisfies` + `as const` — best of both worlds ────────────
//
// `as const` alone: preserves literals but doesn't check the shape.
// `satisfies` alone: checks shape but widens types.
// Together: type checking AND literal preservation.

type RouteConfig = {
  path: string;
  requiresAuth: boolean;
};

const APP_ROUTES = {
  home: { path: "/", requiresAuth: false },
  dashboard: { path: "/dashboard", requiresAuth: true },
  profile: { path: "/profile", requiresAuth: true },
  login: { path: "/login", requiresAuth: false },
} as const satisfies Record<string, RouteConfig>;
// Shape is checked against Record<string, RouteConfig>
// But types are still literal: APP_ROUTES.home.path is "/", not string

// Derive the route key union:
type AppRouteKey = keyof typeof APP_ROUTES;

// Derive only authenticated routes at the type level:
type AuthenticatedRoute = {
  [K in AppRouteKey]: (typeof APP_ROUTES)[K]["requiresAuth"] extends true ? K : never;
}[AppRouteKey];
// "dashboard" | "profile"

// ─── Do: typeof import — turn a module into a type ─────────────────
//
// You can derive types from an entire module's exports using
// `typeof import('./module')`. This is the ultimate single source of truth:
// the module IS the type definition.

// For this example, we define a self-referencing pattern.
// In practice you'd do: type Constants = typeof import('./constants')

/** A mini "constants module" embedded here for demonstration. */
const STATUS_CODES = {
  ok: 200,
  notFound: 404,
  serverError: 500,
} as const;

type StatusCode = (typeof STATUS_CODES)[keyof typeof STATUS_CODES];
// 200 | 404 | 500

// ─── Do: Const type parameters (TS 5.0+) ──────────────────────────
//
// Generic functions widen their arguments. `<const T>` preserves literals
// without requiring `as const` at the call site.

/**
 * Creates a readonly tuple from the arguments, preserving literal types.
 * Without `<const>`, `createTuple("a", "b")` → mutable tuple `["a", "b"]`.
 * With `<const>`, it becomes `readonly ["a", "b"]` — deeply immutable.
 */
function createTuple<const T extends readonly string[]>(...items: T): T {
  return items;
}

/**
 * Generic lookup: finds a role in the ROLES array.
 * `<const T extends string>` preserves the literal type of the input,
 * so `hasRole("admin")` narrows T to `"admin"` rather than `string`.
 * Without `const`, T would still be `"admin"` (literal inference), but
 * `const` guarantees it even in complex call chains.
 */
function hasRole<const T extends string>(role: T): boolean {
  return (ROLES as readonly string[]).includes(role);
}

// ─── Do: Tuple-to-object transform ─────────────────────────────────
//
// `as const` creates proper tuples, which enable mapped-type transforms
// that aren't possible with `string[]`.

/** Convert a readonly tuple of strings into a mapped object type with true values. */
type TupleToObject<T extends readonly string[]> = {
  [K in T[number]]: true;
};

const FEATURE_FLAGS = ["darkMode", "newNav", "experimentalApi"] as const;
type FeatureFlag = TupleToObject<typeof FEATURE_FLAGS>;
// { darkMode: true; newNav: true; experimentalApi: true }

/** Runtime helper: build a feature flag object from a const tuple. */
function buildFeatureFlags<const T extends readonly string[]>(flags: T): TupleToObject<T> {
  return Object.fromEntries(flags.map((f) => [f, true])) as TupleToObject<T>;
}

// ─── Do: Type-safe navigation using derived route types ────────────
//
// Real-world pattern: define routes once, derive everything else.

/**
 * Navigates to a route by name. Only accepts valid route names.
 * Invalid names are a compile-time error, not a runtime surprise.
 */
function navigate(routeName: RouteName): RoutePath {
  return ROUTES[routeName];
}

/**
 * Type-safe config lookup: only accepts keys from APP_ROUTES.
 */
function getRouteConfig<K extends AppRouteKey>(key: K): (typeof APP_ROUTES)[K] {
  return APP_ROUTES[key];
}

// ─── Demo ──────────────────────────────────────────────────────────

function main(): void {
  // Role derivation — single source of truth
  console.log("Roles:", ROLES);
  console.log("Role type example:", hasRole("admin")); // true
  // hasRole("superadmin"); // Compile error — not in Role union

  // Route navigation — autocomplete on route names
  console.log("Navigate to about:", navigate("about")); // "/about"
  // navigate("pricing"); // Compile error — "pricing" not in RouteName

  // Const type parameters — literals preserved at call site
  const tuple = createTuple("north", "south", "east", "west");
  console.log("Tuple:", tuple); // readonly ["north", "south", "east", "west"]
  // typeof tuple → readonly ["north", "south", "east", "west"]

  // Feature flags
  const flags = buildFeatureFlags(FEATURE_FLAGS);
  console.log("Feature flags:", flags); // { darkMode: true, newNav: true, experimentalApi: true }

  // satisfies + as const
  const homeConfig = getRouteConfig("home");
  console.log("Home config:", homeConfig); // { path: "/", requiresAuth: false }
  // homeConfig.path is "/" (literal), not string

  // Status codes — derived from const object
  console.log("OK status:", STATUS_CODES.ok); // 200
}

main();

export {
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
  ROUTES,
  type Role,
  type RouteConfig,
  type RouteName,
  type RoutePath,
  STATUS_CODES,
  type StatusCode,
  type TupleToObject,
};
