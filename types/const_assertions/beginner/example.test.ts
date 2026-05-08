import { describe, expect, it } from "vitest";
import { CONFIG, getRoleList, ROLES, type Role, STATUSES, type Status } from "./example.js";

type AssertEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? true : false) : false;

describe("const assertions — beginner", () => {
  it("getRoleList returns the ROLES array", () => {
    const list = getRoleList();
    expect(list).toEqual(["admin", "user"]);
    expect(list.length).toBe(2);
  });

  it("ROLES is readonly — type system prevents mutation", () => {
    // @ts-expect-error — Property 'push' does not exist on readonly tuple
    (ROLES as string[]).push("superadmin");
  });

  it("Role is the exact union of ROLES elements", () => {
    type Expected = "admin" | "user";
    const _check: AssertEqual<Role, Expected> = true;
    expect(_check).toBe(true);
  });

  it("CONFIG preserves literal types", () => {
    expect(CONFIG.host).toBe("localhost");
    expect(CONFIG.port).toBe(3000);

    // Compile-time: CONFIG.port is literal `3000`, not just `number`
    type _PortCheck = AssertEqual<typeof CONFIG.port, 3000>;
    type _HostCheck = AssertEqual<typeof CONFIG.host, "localhost">;

    const _port: _PortCheck = true;
    const _host: _HostCheck = true;
    expect(_port).toBe(true);
    expect(_host).toBe(true);
  });

  it("CONFIG is deeply readonly", () => {
    // @ts-expect-error — Cannot assign to 'host' because it is a read-only property
    CONFIG.host = "other";
  });

  it("STATUSES is readonly and derives the Status union", () => {
    expect(STATUSES).toEqual(["active", "inactive"]);
    expect(STATUSES.length).toBe(2);

    type Expected = "active" | "inactive";
    const _check: AssertEqual<Status, Expected> = true;
    expect(_check).toBe(true);
  });

  it("STATUSES is readonly — type system prevents mutation", () => {
    // @ts-expect-error — Property 'push' does not exist on readonly tuple
    (STATUSES as string[]).push("pending");
  });
});
