import { describe, expect, it } from "vitest";
import {
  createOrderId,
  createUserId,
  getOrder,
  getOrdersByUser,
  getUser,
  isOrderId,
  isUserId,
  type OrderId,
  type UserId,
} from "./example.js";

// Type-level assertion helpers
type AssertEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? true : never) : never;
type NotEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? never : true) : true;

describe("branded types", () => {
  // ─── Type-level assertions ──────────────────────────────────────────────

  it("Brand produces nominally distinct types", () => {
    // UserId and OrderId are both `string & { __brand: ... }` but branded differently
    const _checkDistinct: NotEqual<UserId, OrderId> = true;
    expect(_checkDistinct).toBe(true);
  });

  it("Brand wraps the base type", () => {
    // Unbranded access: a UserId is still assignable to string
    const userId = createUserId("user-1");
    const raw: string = userId;
    expect(typeof raw).toBe("string");
  });

  // ─── Factory functions ──────────────────────────────────────────────────

  describe("createUserId", () => {
    it("creates a valid UserId with correct prefix", () => {
      const id = createUserId("user-42");
      expect(id).toBe("user-42");
    });

    it("throws for invalid UserId format", () => {
      expect(() => createUserId("order-42")).toThrow("Invalid UserId");
      expect(() => createUserId("42")).toThrow("Invalid UserId");
      expect(() => createUserId("")).toThrow("Invalid UserId");
    });
  });

  describe("createOrderId", () => {
    it("creates a valid OrderId with correct prefix", () => {
      const id = createOrderId("order-99");
      expect(id).toBe("order-99");
    });

    it("throws for invalid OrderId format", () => {
      expect(() => createOrderId("user-99")).toThrow("Invalid OrderId");
      expect(() => createOrderId("99")).toThrow("Invalid OrderId");
    });
  });

  // ─── Domain functions ───────────────────────────────────────────────────

  describe("getUser", () => {
    it("accepts a UserId", () => {
      const userId = createUserId("user-1");
      const result = getUser(userId);
      expect(result).toBeNull(); // no DB, returns null
    });
  });

  describe("getOrder", () => {
    it("accepts an OrderId", () => {
      const orderId = createOrderId("order-1");
      const result = getOrder(orderId);
      expect(result).toBeNull();
    });
  });

  describe("getOrdersByUser", () => {
    it("returns an array for a UserId", () => {
      const userId = createUserId("user-1");
      const result = getOrdersByUser(userId);
      expect(Array.isArray(result)).toBe(true);
    });
  });

  // ─── Type guards ────────────────────────────────────────────────────────

  describe("isUserId", () => {
    it("returns true for valid UserId strings", () => {
      expect(isUserId("user-10")).toBe(true);
      expect(isUserId("user-")).toBe(true);
    });

    it("returns false for non-UserId strings", () => {
      expect(isUserId("order-10")).toBe(false);
      expect(isUserId("10")).toBe(false);
      expect(isUserId("")).toBe(false);
    });

    it("narrows the type", () => {
      const value = "user-5";
      if (isUserId(value)) {
        const id: UserId = value;
        expect(id).toBe("user-5");
      }
    });
  });

  describe("isOrderId", () => {
    it("returns true for valid OrderId strings", () => {
      expect(isOrderId("order-10")).toBe(true);
    });

    it("returns false for non-OrderId strings", () => {
      expect(isOrderId("user-10")).toBe(false);
      expect(isOrderId("")).toBe(false);
    });

    it("narrows the type", () => {
      const value = "order-7";
      if (isOrderId(value)) {
        const id: OrderId = value;
        expect(id).toBe("order-7");
      }
    });
  });
});
