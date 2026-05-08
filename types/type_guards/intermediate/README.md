# User-Defined Type Guards and Assertion Functions

> Replace unsafe `as` casts and `!` assertions with runtime-proven type guards and assertion functions.

## Don't ❌

Using `as` casts — no runtime validation, silent corruption if the shape is wrong:

```ts
const user = input as User; // if input is { name: 42 }, everything breaks downstream
```

Using non-null assertion `!` — lying to the compiler, crashes at runtime:

```ts
return config.host!.toUpperCase(); // crashes when host is undefined
```

## Do ✅

Write user-defined type guards (`val is Type`) and assertion functions (`asserts val is Type`):

```ts
// Type guard — returns boolean, narrows in if/else branches
function isString(val: unknown): val is string {
  return typeof val === "string";
}

// Generic guard — strips null | undefined
function isNonNull<T>(val: T | null | undefined): val is T {
  return val !== null && val !== undefined;
}

// Assertion — either succeeds (narrows for all subsequent code) or throws
function assertString(val: unknown, msg?: string): asserts val is string {
  if (typeof val !== "string") {
    throw new TypeError(msg ?? `Expected string, got ${typeof val}`);
  }
}

// Generic assertion — replaces ! with a real check
function assertNonNull<T>(val: T | null | undefined, msg?: string): asserts val is T {
  if (val === null || val === undefined) {
    throw new TypeError(msg ?? "Expected non-null value");
  }
}

// Guard for discriminated union narrowing
function isSuccessResponse<T>(res: ApiResponse<T>): res is SuccessResponse<T> {
  return res.status === "success";
}
```

**Key distinction:**
- **Type guards** return `boolean` and narrow inside `if/else` — use when you want to handle both branches.
- **Assertion functions** either succeed (narrowing all subsequent code) or throw — use when invalid state is unrecoverable.

## Key Types

| Type / Function | Description |
|-----------------|-------------|
| `isString(val)` | Type guard: `val is string` — narrows in if/else |
| `isNonNull<T>(val)` | Generic guard: `val is T` — strips null/undefined |
| `assertString(val)` | Assertion: `asserts val is string` — throws or narrows |
| `assertNonNull<T>(val)` | Generic assertion: `asserts val is T` — replaces `!` |
| `isSuccessResponse<T>(res)` | Discriminated union guard for `ApiResponse<T>` |
| `safeParse(input)` | Composes guards to parse unknown → `ParseResult<User>` |
| `ApiResponse<T>` | Discriminated union: `SuccessResponse<T> \| ErrorResponse` |
| `ParseResult<T>` | Result type: `{ ok: true; value: T } \| { ok: false; error: string }` |

## When to Use

- When receiving `unknown` input from external sources (API, localStorage, postMessage)
- When you need to narrow discriminated unions at runtime
- When `as` casts or `!` feel wrong — replace them with proven checks
- When writing parser/validator layers at system boundaries

## When to Avoid

- When built-in narrowing (`typeof`, `instanceof`, `in`) is sufficient
- When `zod` or similar schema libraries already handle parsing
- When the type is already known and no runtime check is needed

## See Also

- `type_narrowing` — built-in narrowing with typeof, instanceof, in, truthiness
- `discriminated_unions` — pattern for union types with a common discriminant field
- `generics_advanced` — generic constraints and conditional types for guard composition

Based on Matt Pocock's YouTube videos.
