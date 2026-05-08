import { describe, expect, it } from "vitest";
import { addIdToObject, getValue } from "./example.js";

describe("addIdToObject — generic preserves input shape", () => {
  it("adds an id string to the object", () => {
    const input = { name: "Alice", age: 30 };
    const result = addIdToObject(input);

    expect(result.id).toBeTypeOf("string");
    expect(result.id.length).toBeGreaterThan(0);
  });

  it("preserves all original properties", () => {
    const input = { name: "Alice", age: 30 };
    const result = addIdToObject(input);

    expect(result.name).toBe("Alice");
    expect(result.age).toBe(30);
  });

  it("does not mutate the original object", () => {
    const input = { name: "Bob" };
    const result = addIdToObject(input);

    expect(result).not.toBe(input);
    expect(input).toEqual({ name: "Bob" });
  });
});

describe("getValue — linked key and return type", () => {
  it("returns the value for a string key", () => {
    const user = { name: "Alice", age: 30 };
    const result = getValue(user, "name");

    expect(result).toBe("Alice");
  });

  it("returns the value for a number key", () => {
    const user = { name: "Alice", age: 30 };
    const result = getValue(user, "age");

    expect(result).toBe(30);
  });

  it("works with nested objects", () => {
    const config = { host: "localhost", port: 3000, ssl: { enabled: false } };
    const result = getValue(config, "ssl");

    expect(result).toEqual({ enabled: false });
  });
});
