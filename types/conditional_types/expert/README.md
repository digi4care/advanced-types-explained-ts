# Expert: Conditional Types — Distribution, Homomorphism & Type-Level Errors

## Distributive Conditional Types

When TypeScript encounters `T extends U ? X : Y` where `T` is a **bare type parameter`, it **distributes** the conditional across each union member independently:

```typescript
type ToArray<T> = T extends unknown ? T[] : never;
type Result = ToArray<string | number>; // string[] | number[]
```

This is powerful for per-member transformations but dangerous for whole-type checks:

```typescript
// ❌ Distribution traps
type IsNever<T> = T extends never ? true : false;
type X = IsNever<never>; // never — NOT true!

// ✅ Prevent distribution with [T] extends [U]
type IsNeverFixed<T> = [T] extends [never] ? true : false;
type Y = IsNeverFixed<never>; // true ✓
```

**Why `[T]` works:** TypeScript only distributes when the checked type is a bare generic parameter. Wrapping in a tuple makes it a single-element tuple type, preventing distribution.

## Homomorphic Mapped Types

TypeScript recognizes `{ [K in keyof T]: T[K] }` as **homomorphic** — it preserves `readonly`, optional (`?`), and even `unique symbol` modifiers from `T`.

Key rules:
- `{ [K in keyof T]: T[K] }` — homomorphic, preserves all modifiers
- `{ [K in keyof T as K]: T[K] }` — NOT homomorphic, `as` breaks the pattern
- `-readonly` and `?`/`-?` modifiers only work in homomorphic forms
- Built-in utilities (`Partial`, `Required`, `Readonly`) all use homomorphic mapping

## Type-Level Error Messages

Instead of letting conditionals resolve to `never` (producing unhelpful errors), use branded error types:

```typescript
type ErrorMessage<T extends string> = { readonly __error: T };
type ValidateString<T> = T extends string
  ? T
  : ErrorMessage<`Expected string but got ${ExtractTypeName<T> & string}`>;

// Error: Type 'number' is not assignable to type '{ __error: "Expected string but got number" }'
//        ^^^ Clear, actionable message!
```

## When Distribution Helps vs Hurts

| Goal | Pattern | Why |
|---|---|---|
| Remove members from union | `T extends U ? never : T` (distributed) | Per-member filtering |
| Transform each member | `T extends unknown ? Wrap<T> : never` | Per-member mapping |
| Check if type is `never` | `[T] extends [never]` | Must prevent distribution |
| Exact equality check | `[T] extends [U] ? [U] extends [T] ? ...` | Must prevent distribution |
| Detect union type | Compare `[T] extends [T]` vs `T extends T` | Mixed distribution |

## Key Takeaways

| Concept | Don't | Do |
|---|---|---|
| Never check | `T extends never ? ...` | `[T] extends [never] ? ...` |
| Exact equality | `T extends U ? U extends T ? ...` | `[T] extends [U] ? [U] extends [T] ? ...` |
| Preserve modifiers | `{ [K in keyof T as K]: T[K] }` | `{ [K in keyof T]: T[K] }` |
| Type errors | Resolve to `never` | Branded `ErrorMessage<T>` |
