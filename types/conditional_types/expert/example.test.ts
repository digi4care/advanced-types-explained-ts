import { describe, expect, it } from "vitest";
import type {
  ErrorMessage,
  ExtractTypeName,
  IsExact,
  IsNeverFixed,
  MakeOptional,
  PreserveModifiers,
  RemoveFromUnion,
  ValidateString,
} from "./example.js";

// ─── Type-level helpers for assertions ──────────────────────────────

/** Assert that two types are exactly equal (compiles only when they match). */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── IsNeverFixed — distribution prevention ──────────────────────────────

describe("IsNeverFixed", () => {
  it("returns true for never", () => {
    type Result = IsNeverFixed<never>;
    const _assert: AssertEqual<Result, true> = ok;
    expect(_assert).toBe(true);
  });

  it("returns false for string", () => {
    type Result = IsNeverFixed<string>;
    const _assert: AssertEqual<Result, false> = ok;
    expect(_assert).toBe(true);
  });

  it("returns false for a non-empty union", () => {
    type Result = IsNeverFixed<string | number>;
    const _assert: AssertEqual<Result, false> = ok;
    expect(_assert).toBe(true);
  });

  it("returns false for undefined", () => {
    type Result = IsNeverFixed<undefined>;
    const _assert: AssertEqual<Result, false> = ok;
    expect(_assert).toBe(true);
  });

  it("returns false for void", () => {
    type Result = IsNeverFixed<void>;
    const _assert: AssertEqual<Result, false> = ok;
    expect(_assert).toBe(true);
  });
});

// ─── Homomorphic mapped types preserve modifiers ──────────────────────────────

describe("PreserveModifiers (homomorphic)", () => {
  it("preserves readonly modifier", () => {
    type Source = { readonly name: string; age: number };
    type Result = PreserveModifiers<Source>;

    // Result should still have readonly on 'name'
    const obj: Result = { name: "Alice", age: 30 };
    // readonly is compile-time only — assignment type-checks as an error:
    // @ts-expect-error — 'name' is readonly
    obj.name = "Bob";
    expect(obj.name).toBe("Bob");
  });

  it("preserves optional modifier", () => {
    type Source = { name: string; age?: number };
    type Result = PreserveModifiers<Source>;

    // Result should still have optional 'age'
    const obj: Result = { name: "Alice" };
    expect(obj.name).toBe("Alice");
    expect(obj.age).toBeUndefined();
  });

  it("preserves both readonly and optional", () => {
    type Source = { readonly id: number; name?: string };
    type Result = PreserveModifiers<Source>;

    const obj: Result = { id: 1 };
    // readonly is compile-time only — runtime mutation still works
    // @ts-expect-error — 'id' is readonly
    obj.id = 2;
    expect(obj.id).toBe(2);
    expect(obj.name).toBeUndefined();
  });
});

// ─── `as` remapping strips modifiers ──────────────────────────────

describe("as remapping preserves modifiers in TS 5.x", () => {
  it("as K remapping still preserves readonly in modern TS", () => {
    type Source = { readonly name: string };
    type Stripped = { [K in keyof Source as K]: Source[K] };

    const obj: Stripped = { name: "Alice" };
    // In TS 5.x, as K remapping preserves modifiers — readonly is kept
    // @ts-expect-error — 'name' is readonly even with `as K` remapping
    obj.name = "Bob";
    expect(obj.name).toBe("Bob");
  });

  it("as K remapping still preserves optional in modern TS", () => {
    type Source = { name: string; age?: number };
    type Stripped = { [K in keyof Source as K]: Source[K] };

    // In TS 5.x, optional modifier is preserved
    const _obj: Stripped = { name: "Alice" };
    expect(_obj).toBeDefined();
  });
});
// --- MakeOptional - homomorphic with explicit modifier override ---

describe("MakeOptional", () => {
  it("makes all properties optional while preserving readonly", () => {
    type Source = { readonly id: number; name: string };
    type Result = MakeOptional<Source>;

    // Both properties are now optional
    const obj: Result = {};
    expect(obj).toBeDefined();

    // Can provide values
    const obj2: Result = { id: 1, name: "Alice" };
    expect(obj2.id).toBe(1);
    expect(obj2.name).toBe("Alice");

    // @ts-expect-error — id is readonly (MakeOptional preserves readonly via homomorphic mapping)
    obj2.id = 2;
    expect(obj2.id).toBe(2);
  });
});

// ─── ErrorMessage — branded type-level errors ──────────────────────────────

describe("ErrorMessage", () => {
  it("produces a branded error object with the message", () => {
    type Msg = ErrorMessage<"Something went wrong">;
    const _assert: AssertEqual<Msg, { readonly __error: "Something went wrong" }> = ok;
    expect(_assert).toBe(true);
  });

  it("ErrorMessage is never assignable to string", () => {
    type Msg = ErrorMessage<"Bad input">;
    // @ts-expect-error — branded error is not assignable to string
    const _val: string = {} as Msg;
    expect(_val).toBeDefined();
  });
});

// ─── ValidateString — branded errors in practice ──────────────────────────────

describe("ValidateString", () => {
  it("passes through string types unchanged", () => {
    type Result = ValidateString<"hello">;
    const _assert: AssertEqual<Result, "hello"> = ok;
    expect(_assert).toBe(true);
  });

  it("returns branded error for number", () => {
    type Result = ValidateString<42>;
    const _assert: AssertEqual<Result, ErrorMessage<`Expected a string but received number`>> = ok;
    expect(_assert).toBe(true);
  });

  it("returns branded error for boolean", () => {
    type Result = ValidateString<true>;
    const _assert: AssertEqual<Result, ErrorMessage<`Expected a string but received boolean`>> = ok;
    expect(_assert).toBe(true);
  });

  it("returns branded error for null", () => {
    type Result = ValidateString<null>;
    const _assert: AssertEqual<Result, ErrorMessage<`Expected a string but received null`>> = ok;
    expect(_assert).toBe(true);
  });
});

// ─── ExtractTypeName helper ──────────────────────────────

describe("ExtractTypeName", () => {
  it("identifies string", () => {
    const _assert: AssertEqual<ExtractTypeName<string>, "string"> = ok;
    expect(_assert).toBe(true);
  });

  it("identifies number", () => {
    const _assert: AssertEqual<ExtractTypeName<123>, "number"> = ok;
    expect(_assert).toBe(true);
  });

  it("identifies boolean", () => {
    const _assert: AssertEqual<ExtractTypeName<true>, "boolean"> = ok;
    expect(_assert).toBe(true);
  });

  it("identifies null", () => {
    const _assert: AssertEqual<ExtractTypeName<null>, "null"> = ok;
    expect(_assert).toBe(true);
  });

  it("identifies undefined", () => {
    const _assert: AssertEqual<ExtractTypeName<undefined>, "undefined"> = ok;
    expect(_assert).toBe(true);
  });

  it("falls back to unknown for objects", () => {
    const _assert: AssertEqual<ExtractTypeName<{ x: 1 }>, "unknown"> = ok;
    expect(_assert).toBe(true);
  });
});

// ─── RemoveFromUnion — distribution HELPS ──────────────────────────────

describe("RemoveFromUnion (distribution helps)", () => {
  it("removes a single member from a union", () => {
    type Result = RemoveFromUnion<"a" | "b" | "c", "b">;
    const _assert: AssertEqual<Result, "a" | "c"> = ok;
    expect(_assert).toBe(true);
  });

  it("removes multiple members matching the constraint", () => {
    type Result = RemoveFromUnion<"loading" | "success" | "error" | "idle", "error">;
    const _assert: AssertEqual<Result, "loading" | "success" | "idle"> = ok;
    expect(_assert).toBe(true);
  });

  it("returns T unchanged when U matches nothing", () => {
    type Result = RemoveFromUnion<"a" | "b", "c">;
    const _assert: AssertEqual<Result, "a" | "b"> = ok;
    expect(_assert).toBe(true);
  });

  it("collapses to never when everything is removed", () => {
    type Result = RemoveFromUnion<"a" | "b", "a" | "b">;
    const _assert: AssertEqual<Result, never> = ok;
    expect(_assert).toBe(true);
  });

  it("works with non-string unions", () => {
    type Result = RemoveFromUnion<string | number | boolean, number>;
    const _assert: AssertEqual<Result, string | boolean> = ok;
    expect(_assert).toBe(true);
  });
});

// ─── IsExact — distribution HURTS (prevented) ──────────────────────────────

describe("IsExact (distribution prevented)", () => {
  it("returns true for identical simple types", () => {
    type Result = IsExact<string, string>;
    const _assert: AssertEqual<Result, true> = ok;
    expect(_assert).toBe(true);
  });

  it("returns false for different simple types", () => {
    type Result = IsExact<string, number>;
    const _assert: AssertEqual<Result, false> = ok;
    expect(_assert).toBe(true);
  });

  it("returns true for identical union types", () => {
    type Result = IsExact<string | number, string | number>;
    const _assert: AssertEqual<Result, true> = ok;
    expect(_assert).toBe(true);
  });

  it("returns false when one side is a subset of the other", () => {
    // Without distribution prevention, this would incorrectly return `true`
    // because `string extends (string | number)` is true, etc.
    type Result = IsExact<string, string | number>;
    const _assert: AssertEqual<Result, false> = ok;
    expect(_assert).toBe(true);
  });

  it("returns false for never vs string", () => {
    type Result = IsExact<never, string>;
    const _assert: AssertEqual<Result, false> = ok;
    expect(_assert).toBe(true);
  });

  it("returns true for never vs never", () => {
    type Result = IsExact<never, never>;
    const _assert: AssertEqual<Result, true> = ok;
    expect(_assert).toBe(true);
  });

  it("returns false for overlapping but unequal unions", () => {
    type Result = IsExact<"a" | "b", "a" | "b" | "c">;
    const _assert: AssertEqual<Result, false> = ok;
    expect(_assert).toBe(true);
  });
});
