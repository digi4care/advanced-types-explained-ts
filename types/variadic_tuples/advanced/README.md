# Variadic Tuples

> Type-level operations on fixed-length tuples using indexed access, conditional `infer`, spread types, and `as const`.

## Don't ❌

Using `any[]` for fixed-size arrays loses positional type info — the compiler thinks any position can be anything:

```ts
export function _badGetCoords(coords: any[]): [number, number] {
  return [coords[0], coords[1]]; // coords[0] is `any`
}
```

Index assertions — lying to the compiler:

```ts
export function _badFirstElement(arr: string[]): string {
  return arr[0] as string; // runtime crash if arr is empty
}
```

Losing tuple length — `number[]` has length `number`, not a literal:

```ts
type BadLength = number[]["length"]; // number — useless
```

## Do ✅

Use tuple indexed access, `infer`, and spread types for precise type-level operations:

```ts
// Tuple Length as a Literal Type
export type TupleLength<T extends readonly any[]> = T["length"];
// TupleLength<[string, number, boolean]> → 3

// Extract first element type with infer
export type First<T extends readonly any[]> =
  T extends readonly [infer F, ...any[]] ? F : never;

// Extract last element type with infer
export type Last<T extends readonly any[]> =
  T extends readonly [...any[], infer L] ? L : never;

// Remove first element
export type DropFirst<T extends readonly any[]> =
  T extends readonly [unknown, ...infer R] ? R : never;

// Remove last element
export type DropLast<T extends readonly any[]> =
  T extends readonly [...infer R, unknown] ? R : never;

// Concatenate two tuple types
export type Concat<A extends readonly any[], B extends readonly any[]> = [...A, ...B];

// Convert tuple members to a mapped object
export type TupleToObject<T extends readonly string[]> = {
  [K in T[number]]: K;
};

// as const helper preserves literal types
export function asConst<T extends readonly any[]>(tuple: T): T {
  return tuple;
}
```

## Key Types

| Type | Description |
|------|-------------|
| `TupleLength<T>` | Extracts the exact literal length of a tuple |
| `First<T>` | Extracts first element type using `infer` |
| `Last<T>` | Extracts last element type using `infer` |
| `DropFirst<T>` | Removes first element from a tuple type |
| `DropLast<T>` | Removes last element from a tuple type |
| `Concat<A, B>` | Concatenates two tuple types using spread |
| `TupleToObject<T>` | Converts tuple members to a mapped object keyed by values |
| `asConst(tuple)` | Helper that preserves literal tuple types |
| `DemoTupleLength` | Demo alias for `TupleLength` |

## When to Use

- When extracting specific element types from fixed-length tuples
- When manipulating tuple types (drop, concat, split) at the type level
- When you need exact tuple length as a literal number
- When converting tuple members to object types

## When to Avoid

- When a simple array type (`T[]`) is sufficient for the use case
- When the position of elements doesn't matter

## See Also

- `const_assertions` — `as const` creates proper tuple types
- `infer_keyword` — `infer` used in tuple pattern matching
- `recursive_types` — recursive type patterns that work with tuples

Based on Matt Pocock's YouTube videos.
