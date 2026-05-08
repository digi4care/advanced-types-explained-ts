/**
 * Branded Types — nominal typing in TypeScript via intersection brands.
 * Based on Matt Pocock's teachings on preventing string/number mixups with branded primitives.
 */

// ─── Don't: Type aliases are structurally identical ──────────────────────────────

/**
 * DON'T: Using `type` aliases for domain IDs.
 * TypeScript treats all of these as plain `string` — they are interchangeable.
 * You can pass an OrderId where a UserId is expected and the compiler won't complain.
 */
type UserIdAlias = string;
type OrderIdAlias = string;

/** The classic bug — compiles fine, but it's wrong. */
function getUserByAlias(id: UserIdAlias): string {
  return `user:${id}`;
}

// This compiles! OrderId passed where UserId expected — no error, silent bug.
const orderIdAlias: OrderIdAlias = "ord-123";
const _userResult = getUserByAlias(orderIdAlias);

// ─── Don't: `as` casts bypass safety ──────────────────────────────

/**
 * DON'T: Using `as` to pretend a raw string is a UserId.
 * No runtime check — you can brand garbage and the compiler trusts you.
 */
type UserIdAs = string & { __brand: "UserIdAs" };
const _fakeId = "not-even-valid" as UserIdAs;

// ─── Do: Brand<T, B> — nominal typing via intersection ──────────────────────────────

/**
 * Brand creates a nominal type by intersecting a primitive with a unique marker.
 * TypeScript's structural system treats `Brand<string, "UserId">` and
 * `Brand<string, "OrderId">` as incompatible — exactly what we want.
 */
export type Brand<T, B extends string> = T & { readonly __brand: B };

/** A UserId is a branded string — only creatable through our factory. */
export type UserId = Brand<string, "UserId">;

/** An OrderId is a different branded string — incompatible with UserId. */
export type OrderId = Brand<string, "OrderId">;

/** An Email is a branded string with format validation. */
export type Email = Brand<string, "Email">;

/** USD is a branded number — can't mix with EUR. */
export type USD = Brand<number, "USD">;

/** EUR is a branded number — distinct from USD. */
export type EUR = Brand<number, "EUR">;

// ─── Do: Factory functions with validation ──────────────────────────────

/**
 * Creates a UserId after validating it matches the expected format.
 * This is the ONLY way to produce a UserId — raw strings won't assign.
 */
export function createUserId(value: string): UserId {
  if (!value.startsWith("user-")) {
    throw new Error(`Invalid UserId: must start with "user-", got "${value}"`);
  }
  return value as UserId;
}

/**
 * Creates an OrderId after validating format.
 */
export function createOrderId(value: string): OrderId {
  if (!value.startsWith("ord-")) {
    throw new Error(`Invalid OrderId: must start with "ord-", got "${value}"`);
  }
  return value as OrderId;
}

/**
 * Creates an Email after basic format validation.
 */
export function createEmail(value: string): Email {
  if (!value.includes("@") || !value.includes(".")) {
    throw new Error(`Invalid Email: must contain "@" and ".", got "${value}"`);
  }
  return value as Email;
}

/**
 * Creates a USD amount from a number.
 */
export function createUSD(value: number): USD {
  if (!Number.isFinite(value)) {
    throw new Error("USD amount must be a finite number");
  }
  return value as USD;
}

/**
 * Creates a EUR amount from a number.
 */
export function createEUR(value: number): EUR {
  if (!Number.isFinite(value)) {
    throw new Error("EUR amount must be a finite number");
  }
  return value as EUR;
}

// ─── Do: Type guards ──────────────────────────────

/**
 * Type guard: checks at runtime AND narrows at compile time.
 * Returns `true` only when the value matches the UserId format.
 */
export function isUserId(value: string): value is UserId {
  return value.startsWith("user-");
}

/** Type guard for OrderId. */
export function isOrderId(value: string): value is OrderId {
  return value.startsWith("ord-");
}

/** Type guard for Email. */
export function isEmail(value: string): value is Email {
  return value.includes("@") && value.includes(".");
}

// ─── Do: Domain functions that require branded inputs ──────────────────────────────

/**
 * Only accepts a UserId — passing an OrderId is a compile-time error.
 */
export function getUser(id: UserId): string {
  return `user:${id}`;
}

/**
 * Only accepts an OrderId — passing a UserId is a compile-time error.
 */
export function getOrder(id: OrderId): string {
  return `order:${id}`;
}

/**
 * Safe arithmetic: addUSD only accepts USD values.
 * You CANNOT accidentally pass EUR — the compiler stops you.
 */
export function addUSD(a: USD, b: USD): USD {
  return (a + b) as USD;
}

/**
 * Safe arithmetic: addEUR only accepts EUR values.
 */
export function addEUR(a: EUR, b: EUR): EUR {
  return (a + b) as EUR;
}

/**
 * Converts USD to EUR at a given rate.
 * Ensures you don't accidentally mix currencies — input must be USD, output is EUR.
 */
export function usdToEur(amount: USD, rate: number): EUR {
  return (amount * rate) as EUR;
}

// ─── Demo ──────────────────────────────

function main(): void {
  // Creating branded values through factories
  const userId = createUserId("user-42");
  const orderId = createOrderId("ord-99");
  const email = createEmail("alice@example.com");

  console.log("UserId:", userId);
  console.log("OrderId:", orderId);
  console.log("Email:", email);

  // Using domain functions — types enforce correctness
  console.log("getUser:", getUser(userId));
  console.log("getOrder:", getOrder(orderId));

  // Type guards — narrow from string to branded type
  const input = "user-7";
  if (isUserId(input)) {
    console.log("Guard passed — getUser:", getUser(input));
  }

  // Currency safety
  const price = createUSD(99.99);
  const tax = createUSD(8.5);
  const total = addUSD(price, tax);
  console.log("USD total:", total);

  const euros = usdToEur(total, 0.92);
  console.log("Converted to EUR:", euros);

  // This would be a compile-time error with branded types:
  // getUser(orderId);       // Error: OrderId is not assignable to UserId
  // addUSD(price, euros);   // Error: EUR is not assignable to USD
}

main();
