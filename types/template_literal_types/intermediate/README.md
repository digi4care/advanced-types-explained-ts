# Template Literal Types

> Use template literal types with conditional inference and key remapping to transform object keys at the type level.

## Don't ❌

Manually retyping every key is brittle — if the API adds or renames a field, you must update both types. One missed key = silent `undefined` at runtime:

```ts
type DirtyApiUser = { api_name: string; api_email: string; api_age: number };
// Must manually create and maintain a separate clean type:
type DirtyCleanUser = { name: string; email: string; age: number };
// Add api_role to one but forget the other → no compile error
```

`Record<string, any>` when transforming keys loses ALL type information — no autocomplete, no compile-time errors on typos:

```ts
function removePrefixDirty(obj: Record<string, any>, prefix: string): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    const cleanKey = key.startsWith(prefix) ? key.slice(prefix.length) : key;
    result[cleanKey] = value;
  }
  return result; // type info gone — result.emaill compiles (undefined at runtime)
}
```

## Do ✅

`RemovePrefix<S, P>` — conditional + template literal: if S starts with P, extract the remainder; otherwise return S unchanged:

```ts
type RemovePrefix<S extends string, P extends string> =
  S extends `${P}${infer Rest}` ? Rest : S;
// RemovePrefix<"api_name", "api_"> → "name"
// RemovePrefix<"name", "api_">     → "name" (unchanged)
```

`RemovePrefixFromKeys<T, P>` — mapped type with key remapping: the `as` clause remaps each key through RemovePrefix while preserving values:

```ts
type RemovePrefixFromKeys<T, P extends string> = {
  [K in keyof T as RemovePrefix<K & string, P>]: T[K];
};
```

`AddPrefixToKeys<T, P>` — prepend a prefix to all keys (no conditional needed, just template composition):

```ts
type AddPrefixToKeys<T, P extends string> = {
  [K in keyof T as `${P}${K & string}`]: T[K];
};
```

## Key Types

| Type | Description |
|------|-------------|
| `RemovePrefix<S, P>` | Strips prefix P from string S using template literal inference |
| `RemovePrefixFromKeys<T, P>` | Mapped type that strips prefix P from all keys of T |
| `AddPrefixToKeys<T, P>` | Mapped type that prepends prefix P to all keys of T |
| `stripPrefix(str, prefix)` | Runtime string prefix stripping |
| `removePrefixedKeys(obj, prefix)` | Runtime key prefix removal, typed as `RemovePrefixFromKeys<T, P>` |
| `addPrefixedKeys(obj, prefix)` | Runtime key prefix addition, typed as `AddPrefixToKeys<T, P>` |

## When to Use

- When transforming API response shapes with prefixed/namespaced keys
- When building type-safe adapters between different naming conventions (snake_case ↔ camelCase at key level)
- When you need compile-time guarantees that key transformations are correct
- When combining conditional types with mapped types for object shape transforms

## When to Avoid

- When keys are truly dynamic and unknown at compile time
- When a simple runtime transform with loose typing is sufficient
- When the transformation is too complex for template literal patterns (deeply nested structures)

## See Also

- `mapped_types` — mapped types with key remapping are the foundation
- `conditional_types` — the conditional check in RemovePrefix
- `infer_keyword` — `infer Rest` extracts the template literal suffix

Based on Matt Pocock's YouTube videos.
