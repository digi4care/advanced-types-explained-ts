# Generics Advanced — Linked Parameters & Deep Nesting

**Level:** Intermediate
**Topic:** `TKey extends keyof TObj` linked params, `getDeepValue` 2-level nesting

---

## Don't

### No relationship between key and value

```ts
function getBadValue(obj: any, key: string): any {
  return obj[key];
}
```

**Why it's bad:**
- `key` is `string` — typos like `"usrname"` compile without error.
- Return type is `any` — the caller gets zero type information.
- Every downstream consumer spreads `any` into the codebase.

### `Record<string, unknown>` parameter

```ts
function getRecordValue(obj: Record<string, unknown>, key: string): unknown {
  return obj[key];
}
```

**Why it's bad:**
- Accepts every string key — no autocomplete, no validation.
- Returns `unknown` — every caller must narrow with type assertions.
- The relationship "key X yields value type Y" is completely lost.

### Unconstrained setter

```ts
function setBadValue(obj: any, key: string, value: any): void {
  obj[key] = value;
}
```

**Why it's bad:**
- No constraint between key and value — `setBadValue(user, "age", "not a number")` compiles.
- Silently corrupts data shape.

---

## Do

### Linked getter — `TKey extends keyof TObj`

```ts
function getValue<TObj, TKey extends keyof TObj>(
  obj: TObj,
  key: TKey,
): TObj[TKey] {
  return obj[key];
}
```

**Why it's better:**
- `TKey` is constrained to actual keys of `TObj` — autocomplete works, typos are caught.
- Return type `TObj[TKey]` is the **exact** value type for that key.
- TypeScript infers everything from the arguments — no manual annotation needed.

### Linked setter — value constrained to key's type

```ts
function setValue<TObj, TKey extends keyof TObj>(
  obj: TObj,
  key: TKey,
  value: TObj[TKey],
): void {
  obj[key] = value;
}
```

**Why it's better:**
- The constraint flows both ways: key → correct value type.
- `setValue(user, "age", "not a number")` is a **compile error**.

### 2-level deep access — chained constraints

```ts
function getDeepValue<
  T,
  K1 extends keyof T,
  K2 extends keyof T[K1],
>(obj: T, k1: K1, k2: K2): T[K1][K2] {
  return obj[k1][k2];
}
```

**Why it's better:**
- `K1` must be a key of `T`. `K2` must be a key of `T[K1]`.
- Each constraint builds on the previous — invalid paths are compile errors.
- Return type `T[K1][K2]` is the exact nested value type.

---

## Key Types

| Type / Pattern | Purpose |
|---|---|
| `TKey extends keyof TObj` | Constrains `TKey` to actual keys of `TObj` |
| `TObj[TKey]` | Indexed access — the value type at that key |
| `K1 extends keyof T` | First-level key constraint |
| `K2 extends keyof T[K1]` | Second-level key constraint, built on `T[K1]` |
| `T[K1][K2]` | Chained indexed access — the nested value type |

---

## When to Use

- Utility functions that access or set properties by key (pluck, pick, update).
- Generic getters/setters where the return or value type depends on the key argument.
- Nested data access (config objects, API responses, form state).

## When to Avoid

- When you only have one known key — a direct property access (`obj.name`) is simpler.
- Deep nesting beyond 2–3 levels — consider a path-based utility like `dot-prop` instead.
- When the object type is truly dynamic (`Record<string, T>`) and key validation isn't needed.
