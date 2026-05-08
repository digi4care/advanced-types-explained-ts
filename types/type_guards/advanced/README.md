# Type Guards

> Narrow types safely with `is`, `asserts`, `in`, and `never` instead of `as` casts and `any`.

## Don't ❌

Using `as` tells TypeScript to shut up. It can hide real mismatches with no runtime check:

```ts
export function dirtyParse(input: unknown): { name: string; age: number } {
  return input as { name: string; age: number }; // No validation at all
}
```

Non-null assertion (`!`) is a lie — the value might actually be null:

```ts
export class DirtySDK {
  loggedInUserId: string | undefined;
  getUserProfile(): string {
    return `user:${this.loggedInUserId!}`; // If called before login(), undefined
  }
}
```

Using `any` parameters means no narrowing, no autocomplete, no compile-time checks:

```ts
export function dirtyProcess(value: any): any {
  return value.toUpperCase(); // anything goes
}
```

## Do ✅

Use user-defined type guards, assertion functions, and `in` narrowing:

```ts
// Type guard with `is` — narrows the type in the true branch
export function isString(val: unknown): val is string {
  return typeof val === "string";
}

// Type guard for object shapes
export function isNamedObject(val: unknown): val is { name: string } {
  return typeof val === "object" && val !== null && "name" in val;
}

// Assertion function — throws or narrows
export function assertDefined<T>(val: T | undefined | null, message?: string): asserts val is T {
  if (val === undefined || val === null) throw new Error(message ?? "Expected defined");
}

// Exhaustive check with never
export function assertNever(x: never): never {
  throw new Error(`Unhandled member: ${JSON.stringify(x)}`);
}

// Class assertion functions — no `!` needed
export class CleanSDK {
  loggedInUserId: string | undefined;
  assertIsLoggedIn(): asserts this is this & { loggedInUserId: string } {
    if (this.loggedInUserId === undefined) throw new Error("Not logged in");
  }
  getUserProfile(): string {
    this.assertIsLoggedIn();
    return `user:${this.loggedInUserId}`; // narrowed, no `!`
  }
}
```

## Key Types

| Type | Description |
|------|-------------|
| `isString(val)` | Type guard: narrows `unknown` to `string` |
| `isNamedObject(val)` | Type guard: checks for `{ name: string }` shape |
| `assertDefined(val)` | Assertion: throws if undefined/null, narrows otherwise |
| `assertString(val)` | Assertion: throws if not string |
| `assertNever(x)` | Exhaustiveness check for switch statements |
| `CleanSDK` | Class using `asserts this is` to narrow properties |
| `getResponseInfo(response)` | Narrows discriminated union with `type` check |
| `handleStatus(status)` | Exhaustive switch with `never` default |
| `safeParse(input)` | Runtime validation instead of `as` assertion |
| `ApiResponse` | Discriminated union: `{ type: "success" } | { type: "error" }` |
| `Status` | Union: `"loading" | "success" | "error"` |

## When to Use

- When narrowing `unknown` or `any` to specific types at runtime
- When class properties need type-safe narrowing without `!`
- When exhaustiveness checking is required in switch statements
- When replacing `as` casts with actual runtime validation

## When to Avoid

- When `typeof` or `instanceof` in a simple `if` is sufficient
- When the type is already known (no narrowing needed)

## See Also

- `discriminated_unions` — type guards pair with discriminated union narrowing
- `branded_types` — type guards for branded primitive validation
- `satisfies_operator` — structural validation without runtime guards

Based on Matt Pocock's YouTube videos.
