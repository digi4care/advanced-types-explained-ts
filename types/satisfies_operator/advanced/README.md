# The `satisfies` Operator

> Validate a value conforms to a type without widening — keep your literal types intact.

## Don't ❌

Type annotation (`:`) widens everything — `config.home.method` becomes the full union `"GET" | "POST" | "PUT" | "DELETE"`, not `"GET"`:

```ts
const _routeConfigAnnotated: Record<string, RouteConfig> = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
};
// _routeConfigAnnotated.home.method is "GET" | "POST" | "PUT" | "DELETE"
// You CANNOT narrow it back without a type assertion
```

`as const` alone preserves literals but does NOT validate against a broader type. A typo like `paht` instead of `path` passes silently:

```ts
const _routeConfigConst = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { paht: "/dashboard", method: "GET", requiresAuth: false }, // typo!
} as const;
```

Using `any` throws away ALL type safety — no autocomplete, no error checking:

```ts
const _routeConfigAny: any = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { paht: "/dashboard", methd: "GET", requiresAuth: 42 },
};
```

## Do ✅

`satisfies` checks conformance BUT preserves the exact inferred type where the target type allows it:

```ts
const routeConfig = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
} satisfies Record<string, RouteConfig>;
// routeConfig.home.method is "GET" — literal preserved!
```

`as const satisfies` combines validation AND full literal preservation:

```ts
const routeConfigConst = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
} as const satisfies Record<string, RouteConfig>;
// routeConfigConst.home.path is '/' (readonly literal) — not string!
```

Validated config pattern — strict key checking:

```ts
type AppRoutes = "home" | "dashboard" | "login" | "logout";
const appRouteConfig = {
  home: { path: "/", method: "GET", requiresAuth: false },
  dashboard: { path: "/dashboard", method: "GET", requiresAuth: true },
  login: { path: "/auth/login", method: "POST", requiresAuth: false },
  logout: { path: "/auth/logout", method: "POST", requiresAuth: true },
} as const satisfies Record<AppRoutes, RouteConfig>;
```

## Key Types

| Type | Description |
|------|-------------|
| `RouteConfig` | Interface: `{ path, method, requiresAuth }` |
| `EventMap` | Type: `Record<string, { payload, async }>` |
| `AppRoutes` | Union of valid route names |
| `routeConfig` | Config validated with `satisfies` — literals preserved |
| `routeConfigConst` | Config validated with `as const satisfies` — full literals |
| `appRouteConfig` | Strict key-checked config — exactly AppRoutes keys |
| `eventMap` | Event map validated with `as const satisfies EventMap` |
| `getPath<K>(route)` | Get typed path from appRouteConfig |
| `isAsyncEvent(name)` | Check if event is async |
| `getEventPayload<E>(name)` | Get typed payload from eventMap |

## When to Use

- When you want validation without losing literal types
- When `as const` alone doesn't catch typos or missing fields
- When annotation (`:`) widens types you need to keep precise
- When combining with `as const` for both validation and full literal preservation

## When to Avoid

- When annotation is fine because you don't need literal types downstream
- When the type is simple and `as const` alone provides sufficient safety

## See Also

- `const_assertions` — `as const` for literal type preservation
- `keyof_typeof` — deriving types from const values
- `mapped_types` — mapped type syntax used with satisfies patterns

Based on Matt Pocock's YouTube videos.
