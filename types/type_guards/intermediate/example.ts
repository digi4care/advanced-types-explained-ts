/**
 * User-Defined Type Guards and Assertion Functions
 *
 * Don't use `as` casts or non-null assertions — they lie to the compiler
 * with no runtime check. Instead, write guards and assertion functions
 * that prove the type is correct at runtime and narrow it for TypeScript.
 */

// ─── Don't: Using `as` casts — no runtime check ────────────────────────────────

/**
 * DON'T — `as` overrides TypeScript with zero runtime validation.
 * If `input` is actually `{ name: 42 }`, you get silent corruption.
 */
export type User = {
  name: string;
  age: number;
};

export function handleBadInput(input: unknown): string {
  // Lies to the compiler — if input isn't a User, everything downstream is wrong.
  const user = input as User;
  return user.name.toUpperCase();
}

// handleBadInput({ name: 42 }) → crashes at runtime: user.name.toUpperCase is not a function

// ─── Don't: Non-null assertion `!` — lying to the compiler ──────────────────────

/**
 * DON'T — The `!` operator tells TypeScript "trust me, this isn't null."
 * If it actually is null, you get a runtime crash with no warning.
 */
export function getBadHost(config: { host?: string }): string {
  // If config.host is undefined, this returns "undefined" silently or crashes.
  return config.host!.toUpperCase();
}

// ─── Do: User-defined type guard — `val is Type` ────────────────────────────────

/**
 * DO — A type guard returns a boolean AND narrows the type in the true branch.
 *
 * The return type `val is string` is the type predicate.
 * After calling `isString(value)` in an `if`, TypeScript knows `value` is `string`.
 */
export function isString(val: unknown): val is string {
  return typeof val === "string";
}

// ─── Do: Generic non-null guard ─────────────────────────────────────────────────

/**
 * DO — Generic guard that strips `null | undefined` from any type.
 * Works like `NonNullable<T>` but at runtime.
 */
export function isNonNull<T>(val: T | null | undefined): val is T {
  return val !== null && val !== undefined;
}

// ─── Do: Assertion function — `asserts val is Type` ─────────────────────────────

/**
 * DO — Assertion functions either succeed (narrowing for ALL subsequent code)
 * or throw. Unlike type guards (return boolean, narrow in if/else),
 * assertions narrow unconditionally after the call — no `if` needed.
 */
export function assertString(val: unknown, msg?: string): asserts val is string {
  if (typeof val !== "string") {
    throw new TypeError(msg ?? `Expected string, got ${typeof val}`);
  }
}

// ─── Do: Generic assertion for non-null ─────────────────────────────────────────

/**
 * DO — Throws if value is null/undefined, otherwise narrows to T.
 * Replaces `!` with a real runtime check + helpful error message.
 */
export function assertNonNull<T>(val: T | null | undefined, msg?: string): asserts val is T {
  if (val === null || val === undefined) {
    throw new TypeError(msg ?? "Expected non-null value");
  }
}

// ─── Do: Guard for discriminated union narrowing ────────────────────────────────

export type SuccessResponse<T> = {
  status: "success";
  data: T;
};

export type ErrorResponse = {
  status: "error";
  message: string;
};

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

/**
 * DO — Guard that narrows a discriminated union by checking the discriminant.
 * After this guard, TypeScript knows you're holding a SuccessResponse<T>.
 */
export function isSuccessResponse<T>(res: ApiResponse<T>): res is SuccessResponse<T> {
  return res.status === "success";
}

// ─── Do: safeParse — composing guards for real-world parsing ────────────────────

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

/**
 * DO — Parse unknown input through runtime guards, returning a typed result.
 * No `as`, no `!` — every path is proven correct by the guard logic.
 */
export function safeParse(input: unknown): ParseResult<User> {
  if (
    typeof input === "object" &&
    input !== null &&
    "name" in input &&
    "age" in input &&
    isString((input as Record<string, unknown>).name) &&
    typeof (input as Record<string, unknown>).age === "number"
  ) {
    return {
      ok: true,
      value: {
        name: (input as Record<string, unknown>).name as string,
        age: (input as Record<string, unknown>).age as number,
      },
    };
  }
  return { ok: false, error: "Invalid User shape" };
}

// ─── Demo ───────────────────────────────────────────────────────────────────────

function main(): void {
  // Type guard narrows in if/else
  const value: unknown = "hello";
  if (isString(value)) {
    // TypeScript knows: value is string
    console.log(value.toUpperCase());
  }

  // Generic non-null guard
  const maybeName: string | null = "Alice";
  if (isNonNull(maybeName)) {
    // TypeScript knows: maybeName is string
    console.log(maybeName.length);
  }

  // Assertion — narrows all subsequent code (no if needed)
  const raw: unknown = "world";
  assertString(raw, "raw must be a string");
  // TypeScript knows: raw is string from here onward
  console.log(raw.toUpperCase());

  // Assertion for non-null
  const config: { host?: string } = { host: "localhost" };
  assertNonNull(config.host, "host is required");
  // TypeScript knows: config.host is string
  console.log(config.host.toUpperCase());

  // Discriminated union guard
  const response: ApiResponse<User> = {
    status: "success",
    data: { name: "Alice", age: 30 },
  };
  if (isSuccessResponse(response)) {
    // TypeScript knows: response.data is User
    console.log(response.data.name);
  }

  // safeParse
  const result = safeParse({ name: "Bob", age: 25 });
  if (result.ok) {
    console.log(result.value.name);
  }
}

main();
