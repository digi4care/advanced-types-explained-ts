import { describe, expect, it } from "vitest";
import type {
  ExtractPromiseValue,
  FirstElement,
  GetFromDeepObject,
  GetFunctionParams,
  MyReturnType,
} from "./example.js";

// ─── Type Assertion Helpers ──────────────────────────────

/** True if T is exactly `never` */
type IsNever<T> = [T] extends [never] ? true : false;

/** True if T extends U (distributes over never correctly) */
type Extends<T, U> = [T] extends [U] ? true : false;

// ─── Test Functions Used in Tests ──────────────────────────────

const getString = (): string => "hello";
const getNumber = (): number => 42;
const getBooleanArray = (): boolean[] => [true, false];
const getUnion = (): string | number => "str";
const getVoid = (): void => {};

const greet = (name: string, age: number): string => `${name} is ${age}`;
const add = (a: number, b: number, c: number): number => a + b + c;
const noArgs = (): void => {};
const optional = (_x: string, _y?: number): void => {};

// ─── MyReturnType Tests ──────────────────────────────

describe("MyReturnType", () => {
  it("extracts string return type", () => {
    type Result = MyReturnType<typeof getString>;
    const check: Extends<Result, string> = true;
    expect(check).toBe(true);
  });

  it("extracts number return type", () => {
    type Result = MyReturnType<typeof getNumber>;
    const check: Extends<Result, number> = true;
    expect(check).toBe(true);
  });

  it("extracts array return type", () => {
    type Result = MyReturnType<typeof getBooleanArray>;
    const check: Extends<Result, boolean[]> = true;
    expect(check).toBe(true);
  });

  it("extracts union return type", () => {
    type Result = MyReturnType<typeof getUnion>;
    const check: Extends<Result, string | number> = true;
    expect(check).toBe(true);
  });

  it("extracts void return type", () => {
    type Result = MyReturnType<typeof getVoid>;
    const check: Extends<Result, void> = true;
    expect(check).toBe(true);
  });

  it("returns T for non-function types", () => {
    type Result = MyReturnType<string>;
    const check: Extends<Result, string> = true;
    expect(check).toBe(true);
  });

  it("returns T for object types", () => {
    type Result = MyReturnType<{ a: number }>;
    const val: Result = { a: 42 };
    expect(val.a).toBe(42);
  });
});

// ─── FirstElement Tests ──────────────────────────────

describe("FirstElement", () => {
  it("extracts first element from string tuple", () => {
    type Result = FirstElement<[string, number, boolean]>;
    const check: Extends<Result, string> = true;
    expect(check).toBe(true);
  });

  it("extracts literal number as first element", () => {
    type Result = FirstElement<[42, "hello", true]>;
    const check: Extends<Result, 42> = true;
    expect(check).toBe(true);
  });

  it("extracts object type as first element", () => {
    type Result = FirstElement<[{ name: string }, number]>;
    const val: Result = { name: "test" };
    expect(val.name).toBe("test");
  });

  it("returns never for non-tuple arrays", () => {
    type Result = FirstElement<string[]>;
    const check: IsNever<Result> = true;
    expect(check).toBe(true);
  });

  it("returns never for empty tuple", () => {
    type Result = FirstElement<[]>;
    const check: IsNever<Result> = true;
    expect(check).toBe(true);
  });

  it("extracts first from single-element tuple", () => {
    type Result = FirstElement<[boolean]>;
    const val: Result = true;
    expect(val).toBe(true);
  });
});

// ─── ExtractPromiseValue Tests ──────────────────────────────

describe("ExtractPromiseValue", () => {
  it("unwraps Promise<string>", () => {
    type Result = ExtractPromiseValue<Promise<string>>;
    const check: Extends<Result, string> = true;
    expect(check).toBe(true);
  });

  it("unwraps Promise<number[]>", () => {
    type Result = ExtractPromiseValue<Promise<number[]>>;
    const val: Result = [1, 2, 3];
    expect(val).toEqual([1, 2, 3]);
  });

  it("leaves non-Promise types unchanged", () => {
    type Result = ExtractPromiseValue<string>;
    const check: Extends<Result, string> = true;
    expect(check).toBe(true);
  });

  it("unwraps only one level of nested Promise", () => {
    type Result = ExtractPromiseValue<Promise<Promise<number>>>;
    const check: Extends<Result, Promise<number>> = true;
    expect(check).toBe(true);
  });

  it("handles Promise with union type", () => {
    type Result = ExtractPromiseValue<Promise<string | number>>;
    const val: Result = "test";
    expect(typeof val).toBe("string");
  });

  it("leaves plain object types unchanged", () => {
    type Result = ExtractPromiseValue<{ x: number }>;
    const val: Result = { x: 1 };
    expect(val.x).toBe(1);
  });
});

// ─── GetFunctionParams Tests ──────────────────────────────

describe("GetFunctionParams", () => {
  it("extracts [string, number] params", () => {
    type Result = GetFunctionParams<typeof greet>;
    const val: Result = ["Alice", 30];
    expect(val).toEqual(["Alice", 30]);
  });

  it("extracts three number params", () => {
    type Result = GetFunctionParams<typeof add>;
    const val: Result = [1, 2, 3];
    expect(val).toEqual([1, 2, 3]);
  });

  it("extracts empty tuple for no-arg function", () => {
    type Result = GetFunctionParams<typeof noArgs>;
    const val: Result = [];
    expect(val).toEqual([]);
  });

  it("handles optional parameters", () => {
    type Result = GetFunctionParams<typeof optional>;
    // Optional params appear as `number | undefined` in the tuple
    const val: Result = ["x", undefined];
    expect(val).toEqual(["x", undefined]);
  });

  it("returns never for non-function types", () => {
    type Result = GetFunctionParams<string>;
    const check: IsNever<Result> = true;
    expect(check).toBe(true);
  });

  it("returns never for object types", () => {
    type Result = GetFunctionParams<{ a: number }>;
    const check: IsNever<Result> = true;
    expect(check).toBe(true);
  });
});

// ─── GetFromDeepObject Tests ──────────────────────────────

describe("GetFromDeepObject", () => {
  type DeepObj = {
    user: {
      name: string;
      address: {
        city: string;
        zip: number;
      };
    };
    meta: {
      tags: string[];
    };
  };

  it("extracts shallow property (user.name)", () => {
    type Result = GetFromDeepObject<DeepObj, "user.name">;
    const val: Result = "Alice";
    expect(val).toBe("Alice");
  });

  it("extracts deep property (user.address.city)", () => {
    type Result = GetFromDeepObject<DeepObj, "user.address.city">;
    const check: Extends<Result, string> = true;
    expect(check).toBe(true);
  });

  it("extracts deep number property (user.address.zip)", () => {
    type Result = GetFromDeepObject<DeepObj, "user.address.zip">;
    const val: Result = 10001;
    expect(val).toBe(10001);
  });

  it("extracts array property (meta.tags)", () => {
    type Result = GetFromDeepObject<DeepObj, "meta.tags">;
    const val: Result = ["ts", "infer"];
    expect(val).toEqual(["ts", "infer"]);
  });

  it("extracts object at single key (user)", () => {
    type Result = GetFromDeepObject<DeepObj, "user">;
    const val: Result = { name: "Alice", address: { city: "NYC", zip: 10001 } };
    expect(val.name).toBe("Alice");
    expect(val.address.city).toBe("NYC");
  });

  it("returns never for invalid path", () => {
    type Result = GetFromDeepObject<DeepObj, "user.missing">;
    const check: IsNever<Result> = true;
    expect(check).toBe(true);
  });

  it("returns never for completely invalid path", () => {
    type Result = GetFromDeepObject<DeepObj, "nonexistent.deep.path">;
    const check: IsNever<Result> = true;
    expect(check).toBe(true);
  });
});
