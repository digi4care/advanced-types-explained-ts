import { describe, expect, it } from "vitest";
import type { AppConfig, UserAge, UserKeys, UserName } from "./example.js";
import { config } from "./example.js";

type AssertEqual<T, U> = [T] extends [U] ? ([U] extends [T] ? true : false) : false;

const assertEqual = <T, U>(_check: AssertEqual<T, U>): void => {};

describe("keyof and typeof beginner examples", () => {
  it("UserKeys equals the union of User's property names", () => {
    assertEqual<UserKeys, "name" | "age" | "email">(true);
  });

  it("UserName equals string (indexed access on User['name'])", () => {
    assertEqual<UserName, string>(true);
  });

  it("UserAge equals number (indexed access on User['age'])", () => {
    assertEqual<UserAge, number>(true);
  });

  it("config has the expected values", () => {
    expect(config.host).toBe("localhost");
    expect(config.port).toBe(3000);
  });

  it("AppConfig matches typeof config", () => {
    assertEqual<AppConfig, { host: string; port: number }>(true);
  });
});
