# Function Overloads

> Multiple signatures mapping specific inputs to specific outputs when generics can't express the relationship.

## Don't ❌

`any` return type when output depends on input — no autocomplete, no compile-time errors, silent propagation of bugs:

```ts
export function dirtyProcess(input: any): any {
  if (typeof input === "string") return input.length;
  if (typeof input === "number") return input > 0;
  return null;
}
```

Union parameters lose the input→output relationship. Callers get `number | boolean` back even when they pass a string:

```ts
export function unionProcess(input: string | number): number | boolean | null {
  if (typeof input === "string") return input.length;
  if (typeof input === "number") return input > 0;
  return null;
}
```

`as` assertions at every call site — each `as` is a lie that hides breakage:

```ts
export function assertionProcess(input: string | number): number | boolean | null { /* ... */ }
const len = assertionProcess("hello") as number; // lies to the compiler
```

## Do ✅

Function overloads map specific input types to specific output types:

```ts
export function process(input: string): number;
export function process(input: number): boolean;
export function process(input: string | number): number | boolean {
  if (typeof input === "string") return input.length;
  return input > 0;
}
// process("hello") → number (exact)
// process(42) → boolean (exact)
```

`compose()` with overloads chains intermediate types correctly:

```ts
export function compose<A, B>(fn1: (a: A) => B): (a: A) => B;
export function compose<A, B, C>(fn1: (a: A) => B, fn2: (b: B) => C): (a: A) => C;
export function compose<A, B, C, D>(
  fn1: (a: A) => B, fn2: (b: B) => C, fn3: (c: C) => D,
): (a: A) => D;
```

When generics beat overloads — when the relationship IS a simple type-level formula:

```ts
export function identity<T>(val: T): T { return val; }
export function wrap<T>(val: T): { value: T } { return { value: val }; }
```

API ergonomics — convenience overloads:

```ts
export function createShape(kind: "circle", props: { radius: number }): Circle;
export function createShape(kind: "rect", props: { width: number; height: number }): Rectangle;
```

## Key Types

| Type | Description |
|------|-------------|
| `process(input)` | Overloaded: `string→number`, `number→boolean` |
| `compose(...fns)` | Overloaded: chains 1–3 functions with correct intermediate types |
| `identity<T>(val)` | Generic: returns exactly what you pass in |
| `wrap<T>(val)` | Generic: wraps in `{ value: T }` |
| `createShape(kind, props)` | Overloaded: `"circle"→Circle`, `"rect"→Rectangle` |
| `Circle` | Interface: `{ kind: "circle"; radius: number }` |
| `Rectangle` | Interface: `{ kind: "rect"; width: number; height: number }` |

## When to Use

- When the return type depends on the specific input type (not a generic formula)
- When function composition needs correct intermediate types
- When API ergonomics benefit from per-argument-shape return types

## When to Avoid

- When generics express the relationship with a simple formula (`T → T`)
- When a union return type is acceptable at every call site

## See Also

- `generics_advanced` — when generics are the right tool instead of overloads
- `discriminated_unions` — narrowing return types with union inputs
- `variadic_tuples` — type-level operations on function argument tuples

Based on Matt Pocock's YouTube videos.
