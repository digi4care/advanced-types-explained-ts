# The `satisfies` Operator

> Use `satisfies` to validate a value against a type without widening the inferred type.

## Don't ❌

Type annotation (`: Type`) replaces the inferred type entirely — you lose literal information:

```ts
const config: Record<string, RouteConfig> = {
  home: { path: "/", method: "GET", requiresAuth: false },
};
// config.home.method → HttpMethod (widened), not "GET" (literal)
```

`as const` alone preserves literals but doesn't validate structure — typos pass silently:

```ts
const config = {
  home: { paht: "/", method: "GET" as const }, // typo — no error
} as const;
```

`any` throws away all type safety — no autocomplete, no validation, no refactoring:

```ts
const config: any = { home: { paht: "/", method: "GOT" } }; // no errors
```

## Do ✅

`satisfies` validates conformance but preserves the exact inferred type where the target allows:

```ts
const routeConfig = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
} satisfies Record<string, RouteConfig>;
// routeConfig.home.method → "GET" (literal preserved!)
```

`as const satisfies` gives both validation AND full literal preservation:

```ts
const constRouteConfig = {
  home: { path: "/", method: "GET", requiresAuth: false },
} as const satisfies Record<string, RouteConfig>;
// constRouteConfig.home.path → "/" (readonly literal, not string!)
```

Validated config pattern — define expected keys as a union for exact key checking:

```ts
type AppRoute = "home" | "dashboard" | "login" | "profile";

const appConfig = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
  profile: { path: "/profile", method: "GET", requiresAuth: true },
} as const satisfies Record<AppRoute, RouteConfig>;
// Must have exactly these 4 keys — missing or extra keys are errors.
```

## Key Types

| Type | Description |
|------|-------------|
| `RouteConfig` | Shape: `{ path: string; method: HttpMethod; requiresAuth: boolean }` |
| `HttpMethod` | Union: `"GET" \| "POST" \| "PUT" \| "DELETE"` |
| `AppRoute` | Union of valid route key names |
| `typeof routeConfig` | Inferred with `satisfies` — method/auth literals preserved, path widened |
| `typeof constRouteConfig` | Inferred with `as const satisfies` — all literals preserved, deeply readonly |
| `typeof appConfig` | Strictly keyed config — exact AppRoute keys, all literals preserved |
| `getPath(route)` | Returns path for a route key |
| `getMethod(route)` | Returns literal method for a route key |
| `getRequiresAuth(route)` | Returns literal boolean for a route key |
| `getAppPath(route)` | Returns path from strict config |
| `isAuthRequired(route)` | Checks if a strict-keyed route requires auth |
| `getAuthRoutes()` | Lists all routes requiring authentication |

## When to Use

- When you need to validate a value's shape without losing type precision
- When combining with `as const` for validation + full literal preservation
- When defining config objects that should match a known schema
- When enforcing exact key sets with `Record<KeyUnion, Config>` pattern

## When to Avoid

- When the value's type doesn't matter beyond conformance (plain `: Type` is fine)
- When values are dynamic or loaded at runtime (validation happens at compile time)
- When you need the variable to be assignable to the broader type (use `: Type` instead)

## See Also

- `const_assertions` — `as const` for literal preservation
- `keyof_typeof` — deriving types from values
- `discriminated_unions` — narrowing based on discriminant properties

Based on Matt Pocock's YouTube videos.
