import { describe, expect, it } from "vitest";
import type { MyPartial, MyPick, MyReadonly, User } from "./example.js";

// Type-level assertion helper — compiles only when T and U match exactly
type AssertEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? true : false) : false;

// Runtime helpers for demonstration
const fullUser: User = { id: 1, name: "Ada", email: "ada@example.com" };

describe("MyReadonly", () => {
  it("makes all properties readonly", () => {
    const frozen: MyReadonly<User> = { id: 1, name: "Ada", email: "ada@example.com" };

    // Values are still accessible
    expect(frozen.id).toBe(1);
    expect(frozen.name).toBe("Ada");
    expect(frozen.email).toBe("ada@example.com");
  });

  it("prevents assignment to properties", () => {
    const frozen: MyReadonly<User> = { id: 1, name: "Ada", email: "ada@example.com" };

    // @ts-expect-error — cannot assign to 'id' because it is read-only
    frozen.id = 2;
  });

  it("produces the correct type shape", () => {
    type Expected = {
      readonly id: number;
      readonly name: string;
      readonly email: string;
    };

    type Check = AssertEqual<MyReadonly<User>, Expected>;
    const _check: Check = true;
    expect(_check).toBe(true);
  });
});

describe("MyPartial", () => {
  it("allows omitting all properties", () => {
    const empty: MyPartial<User> = {};
    expect(empty).toEqual({});
  });

  it("allows providing a subset of properties", () => {
    const partial: MyPartial<User> = { name: "Ada" };
    expect(partial.name).toBe("Ada");
    expect(partial.id).toBeUndefined();
  });

  it("allows providing all properties", () => {
    const full: MyPartial<User> = { id: 1, name: "Ada", email: "ada@example.com" };
    expect(full).toEqual(fullUser);
  });

  it("makes every property optional at the type level", () => {
    type Expected = {
      id?: number;
      name?: string;
      email?: string;
    };

    type Check = AssertEqual<MyPartial<User>, Expected>;
    const _check: Check = true;
    expect(_check).toBe(true);
  });
});

describe("MyPick", () => {
  it("selects a single key", () => {
    type NameOnly = MyPick<User, "name">;
    const nameOnly: NameOnly = { name: "Ada" };

    expect(nameOnly.name).toBe("Ada");
  });

  it("selects multiple keys", () => {
    type IdAndEmail = MyPick<User, "id" | "email">;
    const picked: IdAndEmail = { id: 1, email: "ada@example.com" };

    expect(picked.id).toBe(1);
    expect(picked.email).toBe("ada@example.com");
  });

  it("rejects keys that don't exist on the source type", () => {
    // @ts-expect-error — 'age' does not exist on User
    type Bad = MyPick<User, "age">;
  });

  it("produces the correct type shape for a multi-key pick", () => {
    type Expected = { id: number; name: string };
    type Check = AssertEqual<MyPick<User, "id" | "name">, Expected>;
    const _check: Check = true;
    expect(_check).toBe(true);
  });
});
