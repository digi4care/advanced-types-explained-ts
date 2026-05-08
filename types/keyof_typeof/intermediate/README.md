# Keyof, Typeof, and Indexed Access

> Derive types from runtime values instead of maintaining parallel type definitions that drift apart.

## Don't ❌

Hardcoding string literals instead of using `keyof` — if the interface gains a new field, the union won't update:

```ts
export type BadUserKeys = "name" | "age" | "email";
interface BadUser { name: string; age: number; email: string; }
// Someone adds `role: string` to BadUser but forgets BadUserKeys — no compile error
```

Duplicating the type alongside the value — they can drift apart and TypeScript won't warn you:

```ts
export interface Config { host: string; port: number; }
export const badConfig: Config = { host: "localhost", port: 3000 };
// Change badConfig to add `debug: true` — the interface won't reflect it
```

`Object.keys()` returns `string[]`, not the specific keys — you lose autocomplete and exhaustiveness checking:

```ts
export function getBadKeys(obj: BadUser): string[] {
  return Object.keys(obj);
}
```

## Do ✅

Use `keyof`, `typeof`, and indexed access to derive types from a single source of truth:

```ts
// keyof — extract keys as a union
export interface User { name: string; age: number; email: string; }
export type UserKeys = keyof User; // "name" | "age" | "email"

// typeof — derive type from a value
export const config = { host: "localhost", port: 3000, debug: false } as const;
export type AppConfig = typeof config;

// Indexed access — get the type of a property
export type UserName = User["name"]; // string
export type UserAge = User["age"]; // number

// Nested indexed access
export const deepConfig = {
  db: { host: "localhost", port: 5432 },
  cache: { ttl: 3600, enabled: true },
} as const;
export type DbHost = (typeof deepConfig)["db"]["host"]; // "localhost"

// Tuple indexed access — union of all elements
export const roles = ["admin", "editor", "viewer"] as const;
export type Role = (typeof roles)[number]; // "admin" | "editor" | "viewer"

// Derive action type from constants object
export const todoConstants = {
  ADD_TODO: "ADD_TODO",
  REMOVE_TODO: "REMOVE_TODO",
  TOGGLE_TODO: "TOGGLE_TODO",
} as const;
export type TodoAction = (typeof todoConstants)[keyof typeof todoConstants];

// Typed Object.keys
export function typedKeys<T extends object>(obj: T): (keyof T)[] {
  return Object.keys(obj) as (keyof T)[];
}
```

## Key Types

| Type | Description |
|------|-------------|
| `User` | Base interface for `keyof` examples |
| `UserKeys` | `keyof User` — derived key union |
| `AppConfig` | `typeof config` — type derived from runtime value |
| `UserName` | `User["name"]` — indexed access type |
| `UserAge` | `User["age"]` — indexed access type |
| `DbHost` | `(typeof deepConfig)["db"]["host"]` — nested indexed access |
| `CacheTtl` | `(typeof deepConfig)["cache"]["ttl"]` — nested indexed access |
| `Role` | `(typeof roles)[number]` — tuple indexed access |
| `TodoAction` | Derived action union from constants object |
| `typedKeys<T>(obj)` | Typed `Object.keys` returning `(keyof T)[]` |
| `typedEntries<T>(obj)` | Typed `Object.entries` with correct key-value pairs |

## When to Use

- When deriving key unions from interfaces with `keyof`
- When deriving types from runtime constants with `typeof`
- When accessing nested types with indexed access `T[K]`
- When creating typed `Object.keys` and `Object.entries` wrappers

## When to Avoid

- When a hand-written type is simpler than a derived one
- When the derivation creates unreadable nested expressions

## See Also

- `const_assertions` — `as const` + `typeof` for single source of truth
- `mapped_types` — `keyof` used within mapped type syntax
- `declaration_merging` — `typeof import('…')` for module-level types

Based on Matt Pocock's YouTube videos.
