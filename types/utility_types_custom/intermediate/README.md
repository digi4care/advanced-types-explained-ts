# Custom Utility Types: DeepPartial, DeepReadonly, Mutable

Intermediate utility types for deep object transformations.

## Don't / Do

### Don't — `Partial<T>` for deep optionality

```ts
interface Config {
  settings: { theme: string; lang: string };
}

// ❌ Only `settings?` becomes optional — `theme` and `lang` stay required
function update(patch: Partial<Config>) {}
update({ settings: { theme: "dark" } }); // Error: missing `lang`
```

`Partial<T>` uses `{ [K in keyof T]?: T[K] }` — it wraps `T[K]` directly, so nested properties remain untouched.

### Don't — Manual `readonly` on every property

```ts
// ❌ Forgets `readonly` on `notifications` — compiles, but not truly frozen
interface Frozen {
  readonly name: string;
  readonly settings: {
    readonly theme: string;
    notifications: boolean;
  };
}
```

Manual annotation is error-prone and goes stale when fields are added.

### Do — Recursive utility types

```ts
// ✅ Automatic deep optionality
type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends Array<infer U>
    ? Array<DeepPartial<U>>
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

// ✅ Automatic deep immutability
type DeepReadonly<T> = /* same chain, but with `readonly` modifier */;

// ✅ Strip readonly in one level
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
```

## Key Types

| Type | What it does | Recursion | Key modifier |
|---|---|---|---|
| `DeepPartial<T>` | Makes all properties optional at every depth | Yes | `?` (optional) |
| `DeepReadonly<T>` | Makes all properties readonly at every depth | Yes | `readonly` |
| `Mutable<T>` | Strips `readonly` from top-level properties | No (single level) | `-readonly` |

### Decision chain (DeepPartial / DeepReadonly)

```
T extends function  → keep T as-is
T extends Array<U>  → wrap element type recursively
T extends object    → recurse into each property
otherwise           → keep T (primitive)
```

### `-readonly` modifier

The `-readonly` prefix in a mapped type **removes** the `readonly` modifier. This is the mirror of the `+readonly` (which is what plain `readonly` means). Combined with `keyof T`, it strips readonly from every property in one pass.

## When to Use

- Configuration objects with deeply nested optional overrides
- Freezing API responses or state objects immutably at every level
- Un-freezing a `Readonly<>`-wrapped type for internal mutation
- Form state where only changed fields are sent to the server

## When to Avoid

- Types with `Map`, `Set`, `Date`, or class instances — these need special handling beyond the basic chain
- Performance-critical hot paths where recursive types slow compilation on huge interfaces
- When a single-level `Partial<T>` or `Readonly<T>` already suffices
