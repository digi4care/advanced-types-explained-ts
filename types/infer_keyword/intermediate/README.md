# Infer Keyword

> Use `infer` inside conditional types to extract inner types from generic containers like tuples, Promises, and arrays.

## Don't ❌

`T[0]` on unknown arrays returns `T | undefined` — no guarantee it's a tuple, no compile-time proof the value exists:

```ts
type DirtyFirst<T> = T extends unknown[] ? T[0] : never;
// For `string[]`, gives `string | undefined` — not the first element's type.
```

`as ExpectedType` to unwrap promises lies to the compiler — if the Promise's resolved type changes, the cast still compiles silently:

```ts
const result = (await fetchData()) as { id: number };
// API changes to { id: string } → cast still compiles, runtime break.
```

## Do ✅

`infer` inside a conditional `extends` clause pattern-matches and captures the inner type:

```ts
type FirstElement<T> = T extends [infer First, ...any[]] ? First : never;
// FirstElement<[number, string]> → number

type LastElement<T> = T extends [...any[], infer Last] ? Last : never;
// LastElement<[number, string]> → string

type ExtractPromiseValue<T> = T extends Promise<infer V> ? V : T;
// ExtractPromiseValue<Promise<number>> → number
// ExtractPromiseValue<string> → string (passthrough)

type ExtractArrayElement<T> = T extends Array<infer U> ? U : never;
// ExtractArrayElement<string[]> → string

// Chained infer — deep extraction:
type PromiseArrayElement<T> = T extends Promise<infer V>
  ? V extends Array<infer U> ? U : never
  : never;
// PromiseArrayElement<Promise<number[]>> → number

// Multiple infer positions in one conditional:
type TupleHeadTail<T> = T extends [infer Head, ...infer Tail]
  ? { head: Head; tail: Tail }
  : never;
// TupleHeadTail<[1, 2, 3]> → { head: 1; tail: [2, 3] }
```

## Key Types

| Type | Description |
|------|-------------|
| `FirstElement<T>` | Extracts first element type from tuple; `never` for non-tuples |
| `LastElement<T>` | Extracts last element type from tuple; `never` for non-tuples |
| `ExtractPromiseValue<T>` | Unwraps `Promise<V>` to `V`; passthrough for non-Promises |
| `ExtractArrayElement<T>` | Unwraps `Array<U>` to `U`; `never` for non-arrays |
| `PromiseArrayElement<T>` | Chained infer: unwraps Promise then array element type |
| `TupleHeadTail<T>` | Extracts both head and tail from a tuple in one step |

## When to Use

- When extracting types from generic containers (tuples, Promises, arrays, Maps)
- When building utility types that unwrap or decompose container types
- When you need to pattern-match on type structure in conditional types

## When to Avoid

- When `Awaited<T>` (built-in) already does the job for simple Promise unwrapping
- When the container type is known at design time — just use it directly
- When `infer` adds complexity without benefit (e.g., single-level extraction from a known type)

## See Also

- `conditional_types` — the foundation `infer` builds on
- `variadic_tuples` — tuple spreading patterns that pair well with `infer`
- `mapped_types` — transforming types after extraction

Based on Matt Pocock's YouTube videos.
