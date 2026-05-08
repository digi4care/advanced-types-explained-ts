import { describe, expect, it } from "vitest";
import type { User, UserDeep } from "./example.js";
import {
  getBadValue,
  getDeepValue,
  getRecordValue,
  getValue,
  setBadValue,
  setValue,
} from "./example.js";

type AssertEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? true : false) : false;

function assertType<T>(_: AssertEqual<T, true>): void {}

describe("generics_advanced — linked params & deep nesting", () => {
  // -----------------------------------------------------------------------
  // getValue
  // -----------------------------------------------------------------------

  describe("getValue", () => {
    it("returns the correct value for a valid key", () => {
      const user: User = { name: "Ada", age: 36, active: true };

      expect(getValue(user, "name")).toBe("Ada");
      expect(getValue(user, "age")).toBe(36);
      expect(getValue(user, "active")).toBe(true);
    });

    it("infers the correct return type per key", () => {
      const user: User = { name: "Ada", age: 36, active: true };

      const name = getValue(user, "name");
      const age = getValue(user, "age");
      const active = getValue(user, "active");

      // Type-level assertions — return types must match exactly
      assertType<AssertEqual<typeof name, string>>(true);
      assertType<AssertEqual<typeof age, number>>(true);
      assertType<AssertEqual<typeof active, boolean>>(true);
    });
  });

  // -----------------------------------------------------------------------
  // setValue
  // -----------------------------------------------------------------------

  describe("setValue", () => {
    it("updates a value at a valid key", () => {
      const user: User = { name: "Ada", age: 36, active: true };

      setValue(user, "name", "Grace");
      setValue(user, "age", 40);
      setValue(user, "active", false);

      expect(user.name).toBe("Grace");
      expect(user.age).toBe(40);
      expect(user.active).toBe(false);
    });
  });

  // -----------------------------------------------------------------------
  // getDeepValue
  // -----------------------------------------------------------------------

  describe("getDeepValue", () => {
    const deep: UserDeep = {
      profile: { name: "Ada", avatar: "ada.png" },
      stats: { score: 99, level: 5 },
    };

    it("returns the correct nested value", () => {
      expect(getDeepValue(deep, "profile", "name")).toBe("Ada");
      expect(getDeepValue(deep, "profile", "avatar")).toBe("ada.png");
      expect(getDeepValue(deep, "stats", "score")).toBe(99);
      expect(getDeepValue(deep, "stats", "level")).toBe(5);
    });

    it("infers the correct return type for nested access", () => {
      const avatar = getDeepValue(deep, "profile", "avatar");
      const score = getDeepValue(deep, "stats", "score");

      assertType<AssertEqual<typeof avatar, string>>(true);
      assertType<AssertEqual<typeof score, number>>(true);
    });

    it("works with runtime object mutations", () => {
      const mutable = {
        config: { theme: "dark" as string, lang: "en" as string },
        data: { count: 0 },
      };

      expect(getDeepValue(mutable, "config", "theme")).toBe("dark");

      mutable.config.theme = "light";
      expect(getDeepValue(mutable, "config", "theme")).toBe("light");
    });
  });

  // -----------------------------------------------------------------------
  // Bad patterns — exist to show they compile (but shouldn't be used)
  // -----------------------------------------------------------------------

  describe("bad patterns (don't use these)", () => {
    it("getBadValue returns any and accepts invalid keys", () => {
      const user: User = { name: "Ada", age: 36, active: true };

      // Compiles — but "nonexistent" is not a real key
      const result = getBadValue(user, "nonexistent");
      expect(result).toBeUndefined();
    });

    it("getRecordValue returns unknown for any key", () => {
      const data: Record<string, unknown> = { x: 1, y: "two" };

      // Compiles but caller must narrow manually
      const x = getRecordValue(data, "x");
      expect(x).toBe(1);
    });

    it("setBadValue accepts wrong value types", () => {
      const user: User = { name: "Ada", age: 36, active: true };

      // Compiles — but age should be a number, not a string
      setBadValue(user, "age", "not a number" as any);
      expect(user.age).toBe("not a number");

      // Restore for other tests
      user.age = 36;
    });
  });
});
