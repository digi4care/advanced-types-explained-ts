# Const Assertions

> Use `as const` to preserve literal types, derive types from values, and maintain a single source of truth.

## Don't ❌

`string[]` for fixed lists loses literal types — TypeScript infers `string[]`, not the specific strings. No autocomplete, no exhaustiveness checks:

```ts
const dirtyRoles = ["admin", "user", "moderator"];
// typeof dirtyRoles → string[]
dirtyRoles.push("superadmin"); // No error on the array
```

Repeating type literals alongside values is a DRY violation — they can drift apart silently:

```ts
type DirtyRole = "admin" | "user" | "moderator";
// Add "superadmin" to dirtyRoles but forget DirtyRole → no error
```

`as string` widens types, throwing away useful literal information:

```ts
function getDirtyConfig(): Record<string, any> {
  return { theme: "dark", fontSize: 16 } as Record<string, any>;
}
```

## Do ✅

`as const` preserves literal types deep down — strings stay string literals, numbers stay number literals, arrays become readonly tuples, objects become deeply readonly:

```ts
const ROLES = ["admin", "user", "moderator"] as const;
type Role = (typeof ROLES)[number]; // "admin" | "user" | "moderator"

const ROUTES = {
  home: "/",
  about: "/about",
  contact: "/contact",
  blog: "/blog",
} as const;
type RouteName = keyof typeof ROUTES; // "home" | "about" | "contact" | "blog"
type RoutePath = (typeof ROUTES)[keyof typeof ROUTES]; // "/" | "/about" | "/contact" | "/blog"

// satisfies + as const — type checking AND literal preservation
const APP_ROUTES = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  profile: { path: "/profile", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
} as const satisfies Record<string, RouteConfig>;

// Const type parameters (TS 5.0+) — preserves literals without `as const` at call site
function createTuple<const T extends readonly string[]>(...items: T): T {
  return items;
}

// Tuple-to-object transform
export type TupleToObject<T extends readonly string[]> = {
  [K in T[number]]: true;
};
```

## Key Types

| Type | Description |
|------|-------------|
| `Role` | Derived from `typeof ROLES[number]` — union of role strings |
| `RouteName` | Derived from `keyof typeof ROUTES` — union of route keys |
| `RoutePath` | Derived from `typeof ROUTES[keyof typeof ROUTES]` — union of paths |
| `RouteConfig` | Interface for route configuration objects |
| `AppRouteKey` | Keys from APP_ROUTES constant |
| `AuthenticatedRoute` | Derived: routes where `requiresAuth` is `true` |
| `TupleToObject<T>` | Converts a readonly string tuple into a mapped object with `true` values |
| `StatusCode` | Derived from STATUS_CODES constant |
| `FeatureFlag` | TupleToObject applied to FEATURE_FLAGS |
| `createTuple<const T>(...items)` | Preserves literal types via const type parameter |
| `hasRole<const T>(role)` | Generic lookup preserving literal type |
| `navigate(routeName)` | Type-safe navigation using derived route types |
| `buildFeatureFlags<const T>(flags)` | Builds feature flag object from const tuple |

## When to Use

- When defining fixed lists of values (roles, routes, status codes) that should be types too
- When deriving union types from runtime constants (single source of truth)
- When combining with `satisfies` for both validation and literal preservation
- When using TS 5.0+ const type parameters to avoid `as const` at call sites

## When to Avoid

- When the values are truly dynamic (loaded from API, user input)
- When a simple `string` or `string[]` type is sufficient

## See Also

- `satisfies_operator` — `as const satisfies` combines validation and literal preservation
- `keyof_typeof` — deriving types from values using `keyof` and `typeof`
- `variadic_tuples` — `as const` creates proper tuple types for type-level ops

Based on Matt Pocock's YouTube videos.
