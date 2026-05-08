/**
 * Type Guards — narrowing types safely with `is`, `asserts`, `in`, and `never`.
 * Based on Matt Pocock's YouTube videos on assertion functions and solving the `any` problem.
 */

// ─── Don't: Type assertions hide bugs ──────────────────────────────

/**
 * Using `as` tells TypeScript to shut up. It can hide real mismatches.
 * The value might not be what you claim — no runtime check, no safety net.
 */
export function dirtyParse(input: unknown): { name: string; age: number } {
  // No validation at all — if input is a string or null, this explodes at runtime
  // but TypeScript believes it's safe because of `as`.
  return input as { name: string; age: number };
}

/**
 * Non-null assertion (`!`) is a lie — the value might actually be null.
 * Every `!` is a promise to TypeScript that you've checked… but you haven't.
 */
export class DirtySDK {
  loggedInUserId: string | undefined;

  login(id: string): void {
    this.loggedInUserId = id;
  }

  getUserProfile(): string {
    // If called before login(), this.loggedInUserId is undefined.
    // The `!` hides that — you get "undefined" as a string at runtime.
    return `user:${this.loggedInUserId!}`;
  }

  updateProfile(_data: string): void {
    // Same lie — no guarantee the user is logged in.
    console.log(`Updating profile for ${this.loggedInUserId!}`);
  }
}

/**
 * Using `any` parameters means no narrowing, no autocomplete, no compile-time checks.
 * The return type is also `any`, so errors propagate silently through the call chain.
 */
export function dirtyProcess(value: any): any {
  // TypeScript can't help you here — anything goes.
  return value.toUpperCase();
}

// ─── Do: Type guards narrow safely ──────────────────────────────

/**
 * User-defined type guard with `is`: TypeScript narrows the type in the true branch.
 * The return type `val is string` tells the compiler: "if this returns true, val is a string".
 */
export function isString(val: unknown): val is string {
  return typeof val === "string";
}

/**
 * Type guard for plain objects with a specific shape.
 * Using `in` operator to check for property existence narrows union types.
 */
export function isNamedObject(val: unknown): val is { name: string } {
  return (
    typeof val === "object" &&
    val !== null &&
    "name" in val &&
    typeof (val as Record<string, unknown>).name === "string"
  );
}

/**
 * Assertion function with `asserts`: throws if the condition fails,
 * and narrows the type for all code that follows.
 * Unlike a type guard (returns boolean), this either succeeds or throws.
 */
export function assertDefined<T>(val: T | undefined | null, message?: string): asserts val is T {
  if (val === undefined || val === null) {
    throw new Error(message ?? "Expected value to be defined");
  }
}

/**
 * Assertion function that checks a value is a string.
 * After calling this, TypeScript knows the value is a string.
 */
export function assertString(val: unknown): asserts val is string {
  if (typeof val !== "string") {
    throw new Error(`Expected string, got ${typeof val}`);
  }
}

/**
 * Exhaustive check with `never`: ensures all union members are handled in a switch.
 * If someone adds a new member to the union, TypeScript will error on the missing case.
 */
export function assertNever(x: never): never {
  throw new Error(`Unhandled discriminated union member: ${JSON.stringify(x)}`);
}

// ─── Do: Class assertion functions ──────────────────────────────

/**
 * Clean SDK using `asserts this is` to narrow class properties.
 * After calling `assertIsLoggedIn()`, TypeScript knows `loggedInUserId` is a string.
 * No `!` needed — the type system tracks the narrowed state.
 */
export class CleanSDK {
  loggedInUserId: string | undefined;

  /**
   * Assertion function on `this`. After calling this method, TypeScript narrows
   * `this.loggedInUserId` from `string | undefined` to `string` in the calling scope.
   */
  assertIsLoggedIn(): asserts this is this & { loggedInUserId: string } {
    if (this.loggedInUserId === undefined) {
      throw new Error("User must be logged in");
    }
  }

  login(id: string): void {
    this.loggedInUserId = id;
  }

  getUserProfile(): string {
    this.assertIsLoggedIn();
    // After assertIsLoggedIn(), loggedInUserId is narrowed to `string`.
    // No `!` — TypeScript knows it's defined.
    return `user:${this.loggedInUserId}`;
  }

  updateProfile(data: string): void {
    this.assertIsLoggedIn();
    // Safe access — no non-null assertion needed.
    console.log(`Updating profile for ${this.loggedInUserId}: ${data}`);
  }
}

// ─── Do: Narrowing with `in` operator for discriminated unions ──────────────────────────────

type SuccessResponse = { type: "success"; data: string };
type ErrorResponse = { type: "error"; message: string };
export type ApiResponse = SuccessResponse | ErrorResponse;

/**
 * Using `in` to distinguish union members by checking for unique properties.
 * TypeScript narrows the union based on which properties exist.
 */
export function getResponseInfo(response: ApiResponse): string {
  if (response.type === "success") {
    // TypeScript knows: response is SuccessResponse
    return response.data;
  }
  // TypeScript knows: response is ErrorResponse
  return response.message;
}

/**
 * Using exhaustive check with `never` to guarantee all cases are handled.
 * If you add a new variant to ApiResponse, this function will fail to compile
 * until you add a case for it.
 */
export type Status = "loading" | "success" | "error";

export function handleStatus(status: Status): string {
  switch (status) {
    case "loading":
      return "Loading...";
    case "success":
      return "Done!";
    case "error":
      return "Something went wrong";
    default:
      // If Status gets a new member, `status` is no longer `never` here,
      // and TypeScript will error — forcing you to handle the new case.
      return assertNever(status);
  }
}

/**
 * Safe parse with runtime validation instead of `as` assertion.
 * Uses type guards to verify the shape before returning.
 */
export function safeParse(input: unknown): { name: string; age: number } {
  if (typeof input !== "object" || input === null) {
    throw new Error("Expected an object");
  }
  if (!("name" in input) || typeof input.name !== "string") {
    throw new Error("Expected name to be a string");
  }
  if (!("age" in input) || typeof input.age !== "number") {
    throw new Error("Expected age to be a number");
  }
  return { name: input.name, age: input.age };
}

// ─── Demo ──────────────────────────────

function main(): void {
  // Type guards narrow unknown safely
  const unknown: unknown = "hello";
  if (isString(unknown)) {
    console.log("isString narrowed:", unknown.toUpperCase());
  }

  // Assertion functions throw or narrow
  const maybeVal: string | undefined = "exists";
  assertDefined(maybeVal);
  console.log("assertDefined narrowed:", maybeVal.length);

  // Class assertion functions
  const sdk = new CleanSDK();
  sdk.login("user-123");
  console.log("getUserProfile:", sdk.getUserProfile());

  // Discriminated union narrowing
  const response: ApiResponse = { type: "success", data: "It worked!" };
  console.log("response:", getResponseInfo(response));

  // Exhaustive check
  console.log("status:", handleStatus("loading"));

  // Safe parse
  const parsed = safeParse({ name: "Alice", age: 30 });
  console.log("parsed:", JSON.stringify(parsed));
}

main();
