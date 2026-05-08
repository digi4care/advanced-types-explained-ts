import { describe, expect, it } from "vitest";
import type { Brand, EUR, OrderId, USD, UserId } from "./example.js";
import {
  addEUR,
  addUSD,
  createEmail,
  createEUR,
  createOrderId,
  createUSD,
  createUserId,
  getOrder,
  getUser,
  isEmail,
  isOrderId,
  isUserId,
  usdToEur,
} from "./example.js";

// ─── Type-level assertions ──────────────────────────────

/** Assert two types are exactly equal — compiles only when they match. */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// UserId is distinct from string
const _userIdNotString: AssertEqual<UserId, string> = undefined as never;
expect(_userIdNotString).toBe(undefined as never);
const _userIdIsBrand: AssertEqual<UserId, Brand<string, "UserId">> = ok;
expect(_userIdIsBrand).toBe(true);

// OrderId is distinct from UserId
const _orderIdNotUserId: AssertEqual<OrderId, UserId> = undefined as never;
expect(_orderIdNotUserId).toBe(undefined as never);

// USD is distinct from EUR
const _usdNotEur: AssertEqual<USD, EUR> = undefined as never;
expect(_usdNotEur).toBe(undefined as never);

// ─── createUserId ──────────────────────────────

describe("createUserId", () => {
  it("creates a UserId from a valid string", () => {
    const id = createUserId("user-42");
    expect(id).toBe("user-42");
  });

  it("throws for invalid format", () => {
    expect(() => createUserId("42")).toThrow("Invalid UserId");
    expect(() => createUserId("ord-42")).toThrow("Invalid UserId");
    expect(() => createUserId("")).toThrow("Invalid UserId");
  });
});

// ─── createOrderId ──────────────────────────────

describe("createOrderId", () => {
  it("creates an OrderId from a valid string", () => {
    const id = createOrderId("ord-99");
    expect(id).toBe("ord-99");
  });

  it("throws for invalid format", () => {
    expect(() => createOrderId("user-99")).toThrow("Invalid OrderId");
  });
});

// ─── createEmail ──────────────────────────────

describe("createEmail", () => {
  it("creates an Email from a valid address", () => {
    const email = createEmail("alice@example.com");
    expect(email).toBe("alice@example.com");
  });

  it("throws for missing @", () => {
    expect(() => createEmail("example.com")).toThrow("Invalid Email");
  });

  it("throws for missing dot", () => {
    expect(() => createEmail("alice@localhost")).toThrow("Invalid Email");
  });
});

// ─── Type guards ──────────────────────────────

describe("isUserId", () => {
  it("returns true for valid UserId format", () => {
    expect(isUserId("user-1")).toBe(true);
  });

  it("returns false for invalid format", () => {
    expect(isUserId("ord-1")).toBe(false);
    expect(isUserId("42")).toBe(false);
    expect(isUserId("")).toBe(false);
  });

  it("narrows the type", () => {
    const value = "user-5" as string;
    if (isUserId(value)) {
      // Inside this branch, `value` is UserId — getUser accepts it
      const result = getUser(value);
      expect(result).toBe("user:user-5");
    }
  });
});

describe("isOrderId", () => {
  it("returns true for valid OrderId format", () => {
    expect(isOrderId("ord-1")).toBe(true);
  });

  it("returns false for invalid format", () => {
    expect(isOrderId("user-1")).toBe(false);
  });
});

describe("isEmail", () => {
  it("returns true for valid email format", () => {
    expect(isEmail("a@b.c")).toBe(true);
  });

  it("returns false for missing @ or dot", () => {
    expect(isEmail("abc")).toBe(false);
    expect(isEmail("a@b")).toBe(false);
  });
});

// ─── Domain functions ──────────────────────────────

describe("getUser", () => {
  it("returns user string for a UserId", () => {
    const id = createUserId("user-10");
    expect(getUser(id)).toBe("user:user-10");
  });
});

describe("getOrder", () => {
  it("returns order string for an OrderId", () => {
    const id = createOrderId("ord-20");
    expect(getOrder(id)).toBe("order:ord-20");
  });
});

// ─── Currency safety ──────────────────────────────

describe("addUSD", () => {
  it("adds two USD amounts", () => {
    const a = createUSD(10);
    const b = createUSD(20.5);
    expect(addUSD(a, b)).toBe(30.5);
  });
});

describe("addEUR", () => {
  it("adds two EUR amounts", () => {
    const a = createEUR(15);
    const b = createEUR(35);
    expect(addEUR(a, b)).toBe(50);
  });
});

describe("usdToEur", () => {
  it("converts USD to EUR", () => {
    const usd = createUSD(100);
    const eur = usdToEur(usd, 0.92);
    expect(eur).toBe(92);
  });
});

describe("createUSD", () => {
  it("creates USD from a finite number", () => {
    expect(createUSD(42.5)).toBe(42.5);
  });

  it("throws for NaN", () => {
    expect(() => createUSD(Number.NaN)).toThrow("finite number");
  });

  it("throws for Infinity", () => {
    expect(() => createUSD(Number.POSITIVE_INFINITY)).toThrow("finite number");
  });
});

describe("createEUR", () => {
  it("creates EUR from a finite number", () => {
    expect(createEUR(30)).toBe(30);
  });

  it("throws for NaN", () => {
    expect(() => createEUR(Number.NaN)).toThrow("finite number");
  });
});
