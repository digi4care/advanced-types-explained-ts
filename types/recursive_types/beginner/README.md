# Recursive Types — Beginner

## What is a recursive type?

A **recursive type** is a type that references itself in its own definition — just like a recursive function calls itself.

```ts
// Recursive function
function factorial(n: number): number {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

// Recursive type — JsonType appears inside its own definition
type JsonType =
  | string
  | number
  | boolean
  | null
  | JsonType[]              // array of JsonType
  | { [key: string]: JsonType }; // object with JsonType values
```

The recursion stops when a value matches one of the non-recursive branches (`string`, `number`, `boolean`, `null`). This mirrors how a recursive function stops at a base case.

## Why `any` is dangerous for nested data

`JSON.parse` returns `any`. That means the type system is **blind** to what's inside:

```ts
const data: any = JSON.parse('{"name": "Alice"}');
data.nm.toUpperCase(); // typo — compiles fine, crashes at runtime
```

With `JsonType`, the compiler at least knows which kinds of values are legal. You can't accidentally pass a `Date` or `Set` where `JsonType` is expected.

## TupleToObject

`TupleToObject` isn't recursive — it's a mapped type over tuple elements — but it demonstrates how TypeScript can derive types from data:

```ts
type TupleToObject<T extends readonly string[]> = {
  [K in T[number]]: K;
};

// Usage
type Keys = TupleToObject<readonly ["status", "error", "data"]>;
// { readonly status: "status"; readonly error: "error"; readonly data: "data" }
```

Instead of typing out every key-value pair by hand, the type is derived from the tuple automatically. Add or rename a tuple element and the type updates for free.

## Key takeaways

1. **Recursive types** model self-similar data (JSON, trees, nested configs).
2. **`any` silences the compiler** — use specific types like `JsonType` instead.
3. **Derived types** (like `TupleToObject`) eliminate manual duplication between runtime data and type declarations.
