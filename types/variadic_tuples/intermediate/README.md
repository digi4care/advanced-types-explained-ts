# Variadic Tuples — Basic Tuple Operations

## Don't

### `any[]` for fixed-size arrays

```ts
function getCoords(coords: any[]): [number, number] {
  return [coords[0], coords[1]];
}
getCoords(["oops", true]); // compiles — no positional guarantee
```

**Why it's bad:** `any[]` discards all type information. The compiler cannot verify element types or positions at the call site.

### Losing tuple length

```ts
const arr: number[] = [1, 2, 3];
type Len = (typeof arr)["length"]; // number — not 3
```

**Why it's bad:** Array `.length` is typed as `number`, not a literal. You can't use it for compile-time size checks.

### Index assertions

```ts
function firstBad(arr: any[]): string {
  return arr[0] as string; // lies — arr[0] could be anything
}
```

**Why it's bad:** `as` casts lie to the compiler. If the runtime value doesn't match, you get silent type corruption.

## Do

### `TupleLength<T>` — extract literal length

```ts
type TupleLength<T extends readonly unknown[]> = T["length"];

type Len = TupleLength<readonly [1, "hello", true]>; // 3
```

### `First<T>` — extract first element type

```ts
type First<T extends readonly unknown[]> =
  T extends readonly [infer F, ...unknown[]] ? F : never;

type F = First<readonly [1, "hello"]>; // 1
```

### `Last<T>` — extract last element type

```ts
type Last<T extends readonly unknown[]> =
  T extends readonly [...unknown[], infer L] ? L : never;

type L = Last<readonly [1, "hello"]>; // "hello"
```

### `as const` for literal tuple types

```ts
const pair = [1, "hello"] as const;
// typeof pair is readonly [1, "hello"]
```

**Why it's better:** These utilities leverage TypeScript's tuple type system — `T["length"]` resolves to a literal number, and `infer` in spread patterns (`[infer F, ...unknown[]]` and `[...unknown[], infer L]`) gives precise element types. All checking is compile-time with zero runtime cost.

## Key Types

| Type | Signature | Result |
|------|-----------|--------|
| `TupleLength<T>` | `T extends readonly unknown[] → T["length"]` | Literal number or `number` |
| `First<T>` | `T extends readonly [infer F, ...unknown[]] → F` | First element type or `never` |
| `Last<T>` | `T extends readonly [...unknown[], infer L] → L` | Last element type or `never` |
| `asConst` | `(tuple: T) → T` | Identity function preserving literal types |

## When to use

- Fixed-size coordinate pairs, RGBA tuples, or any positional data
- Extracting metadata from `as const` tuples for routing, validation, or config
- Building higher-order tuple utilities (chunk, zip, reverse)

## When to avoid

- When array length varies at runtime — `TupleLength` only works for compile-time tuples
- When you need runtime type checks — these are type-level only with no emitted code
- For non-tuple arrays (`string[]`), `TupleLength` returns `number`, `First`/`Last` return element type — not useful
