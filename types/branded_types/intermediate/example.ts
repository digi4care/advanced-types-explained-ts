// ─── Brand utility ───────────────────────────────────────────────────────────

type Brand<T, B extends string> = T & { readonly __brand: B };

// ─── Domain types ───────────────────────────────────────────────────────────

type UserId = Brand<string, "UserId">;
type OrderId = Brand<string, "OrderId">;

// ─────────────────────────────────────────────────────────────────────────────
// DON'T: Type aliases — no real domain separation
// ─────────────────────────────────────────────────────────────────────────────

// These are structurally identical — TypeScript sees them as the same type.
type _FakeUserId = string;
type _FakeOrderId = string;

// Passing an "OrderId" where "UserId" is expected compiles without error:
// const _oops: _FakeUserId = "order-123" as _FakeOrderId; // no error — dangerous

// ─────────────────────────────────────────────────────────────────────────────
// DON'T: Using `as` casts to brand values — no validation, can brand garbage
// ─────────────────────────────────────────────────────────────────────────────

const _unsafeUserId = "anything-at-all" as UserId; // no format check, no runtime guard

// ─────────────────────────────────────────────────────────────────────────────
// DO: Factory functions — validate THEN brand
// ─────────────────────────────────────────────────────────────────────────────

const USER_ID_PREFIX = "user-";
const ORDER_ID_PREFIX = "order-";

function createUserId(value: string): UserId {
  if (!value.startsWith(USER_ID_PREFIX)) {
    throw new Error(`Invalid UserId: must start with "${USER_ID_PREFIX}", got "${value}"`);
  }
  return value as UserId;
}

function createOrderId(value: string): OrderId {
  if (!value.startsWith(ORDER_ID_PREFIX)) {
    throw new Error(`Invalid OrderId: must start with "${ORDER_ID_PREFIX}", got "${value}"`);
  }
  return value as OrderId;
}

// ─────────────────────────────────────────────────────────────────────────────
// DO: Domain functions require branded inputs — wrong brand won't compile
// ─────────────────────────────────────────────────────────────────────────────

interface User {
  id: UserId;
  name: string;
}

interface Order {
  id: OrderId;
  userId: UserId;
  total: number;
}

function getUser(_id: UserId): User | null {
  // In a real app this would look up a database
  return null;
}

function getOrder(_id: OrderId): Order | null {
  return null;
}

function getOrdersByUser(_userId: UserId): Order[] {
  return [];
}

// ─────────────────────────────────────────────────────────────────────────────
// DO: Type guard for runtime checks
// ─────────────────────────────────────────────────────────────────────────────

function isUserId(value: string): value is UserId {
  return value.startsWith(USER_ID_PREFIX);
}

function isOrderId(value: string): value is OrderId {
  return value.startsWith(ORDER_ID_PREFIX);
}

// ─────────────────────────────────────────────────────────────────────────────
// Demo
// ─────────────────────────────────────────────────────────────────────────────

function main(): void {
  const userId = createUserId("user-42");
  const orderId = createOrderId("order-99");

  console.log("userId:", userId);
  console.log("orderId:", orderId);

  // These work — correct brands passed
  getUser(userId);
  getOrder(orderId);
  getOrdersByUser(userId);

  // @ts-expect-error — OrderId is not assignable to UserId
  getUser(orderId);

  // @ts-expect-error — UserId is not assignable to OrderId
  getOrder(userId);

  // Type guards work at runtime
  console.log("'user-10' isUserId:", isUserId("user-10")); // true
  console.log("'order-10' isUserId:", isUserId("order-10")); // false
}

export {
  type Brand,
  createOrderId,
  createUserId,
  getOrder,
  getOrdersByUser,
  getUser,
  isOrderId,
  isUserId,
  main,
  type Order,
  type OrderId,
  type User,
  type UserId,
};
