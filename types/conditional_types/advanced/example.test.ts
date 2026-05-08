import { describe, expect, it } from "vitest";
import type {
  CheckForBadArgs,
  ErrorMessage,
  ExtractReturnType,
  IsString,
  PropsFrom,
  RemoveFromUnion,
} from "./example.js";

// ─── Type-level helpers for assertions ──────────────────────────────

/** Assert that two types are exactly equal (compiles only when they match). */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── IsString ──────────────────────────────

describe("IsString", () => {
  it("resolves to true when T is string", () => {
    const check: AssertEqual<IsString<string>, true> = ok;
    expect(check).toBe(true);
  });

  it("resolves to true for string literals", () => {
    const check: AssertEqual<IsString<"hello">, true> = ok;
    expect(check).toBe(true);
  });

  it("resolves to false when T is number", () => {
    const check: AssertEqual<IsString<42>, false> = ok;
    expect(check).toBe(true);
  });

  it("resolves to false when T is boolean", () => {
    const check: AssertEqual<IsString<boolean>, false> = ok;
    expect(check).toBe(true);
  });

  it("resolves to false when T is an object", () => {
    const check: AssertEqual<IsString<{ a: 1 }>, false> = ok;
    expect(check).toBe(true);
  });
});

// ─── ExtractReturnType ──────────────────────────────

describe("ExtractReturnType", () => {
  it("extracts number return type", () => {
    const check: AssertEqual<ExtractReturnType<() => number>, number> = ok;
    expect(check).toBe(true);
  });

  it("extracts string return type", () => {
    const check: AssertEqual<ExtractReturnType<() => string>, string> = ok;
    expect(check).toBe(true);
  });

  it("extracts complex return type", () => {
    type Fn = (x: number, y: string) => { id: number; label: string };
    const check: AssertEqual<ExtractReturnType<Fn>, { id: number; label: string }> = ok;
    expect(check).toBe(true);
  });

  it("returns never for non-function types", () => {
    const check: AssertEqual<ExtractReturnType<string>, never> = ok;
    expect(check).toBe(true);
  });

  it("returns never for object types", () => {
    const check: AssertEqual<ExtractReturnType<{ a: number }>, never> = ok;
    expect(check).toBe(true);
  });

  it("works at runtime with a real function", () => {
    function greet(name: string): string {
      return `Hello, ${name}`;
    }
    type Result = ExtractReturnType<typeof greet>;
    const result: Result = greet("World");
    expect(result).toBe("Hello, World");
  });
});

// ─── PropsFrom ──────────────────────────────

describe("PropsFrom", () => {
  it("extracts props from a simple component", () => {
    type MyProps = { name: string; age: number };
    function Component(_props: MyProps): null {
      return null;
    }
    const check: AssertEqual<PropsFrom<typeof Component>, MyProps> = ok;
    expect(check).toBe(true);
  });

  it("extracts props from an optional-props component", () => {
    type OptionalProps = { title?: string; visible: boolean };
    function Panel(_props: OptionalProps): null {
      return null;
    }
    const check: AssertEqual<PropsFrom<typeof Panel>, OptionalProps> = ok;
    expect(check).toBe(true);
  });

  it("returns never for a non-function type", () => {
    const check: AssertEqual<PropsFrom<string>, never> = ok;
    expect(check).toBe(true);
  });

  it("works at runtime with constructed props", () => {
    type ButtonProps = { label: string; onClick: () => void };
    function Button(_props: ButtonProps): null {
      return null;
    }
    type Extracted = PropsFrom<typeof Button>;
    const props: Extracted = { label: "Click me", onClick: () => {} };
    expect(props.label).toBe("Click me");
    expect(typeof props.onClick).toBe("function");
  });
});

// ─── RemoveFromUnion ──────────────────────────────

describe("RemoveFromUnion", () => {
  it("removes a single string literal from a union", () => {
    type Status = "loading" | "success" | "error";
    type Result = RemoveFromUnion<Status, "error">;
    const check: AssertEqual<Result, "loading" | "success"> = ok;
    expect(check).toBe(true);
  });

  it("removes the only matching member and collapses to a single type", () => {
    type Two = "a" | "b";
    type Result = RemoveFromUnion<Two, "a">;
    const check: AssertEqual<Result, "b"> = ok;
    expect(check).toBe(true);
  });

  it("removes all members when everything matches", () => {
    type Result = RemoveFromUnion<"a" | "b", "a" | "b">;
    const check: AssertEqual<Result, never> = ok;
    expect(check).toBe(true);
  });

  it("removes a broad type (string) from a mixed union", () => {
    type Mixed = string | number | boolean;
    type Result = RemoveFromUnion<Mixed, string>;
    const check: AssertEqual<Result, number | boolean> = ok;
    expect(check).toBe(true);
  });

  it("returns the full union when nothing matches", () => {
    type Letters = "a" | "b" | "c";
    type Result = RemoveFromUnion<Letters, "z">;
    const check: AssertEqual<Result, "a" | "b" | "c"> = ok;
    expect(check).toBe(true);
  });

  it("demonstrates distributive behavior at runtime", () => {
    type EventType = "click" | "hover" | "scroll";
    type NonPointerEvent = RemoveFromUnion<EventType, "click" | "hover">;

    const events: NonPointerEvent[] = ["scroll"];
    expect(events).toEqual(["scroll"]);
  });
});

// ─── CheckForBadArgs ──────────────────────────────

describe("CheckForBadArgs", () => {
  it("passes through string arguments unchanged", () => {
    const check: AssertEqual<CheckForBadArgs<"valid">, "valid"> = ok;
    expect(check).toBe(true);
  });

  it("passes through generic string", () => {
    const check: AssertEqual<CheckForBadArgs<string>, string> = ok;
    expect(check).toBe(true);
  });

  it("returns an error message for number", () => {
    const check: AssertEqual<
      CheckForBadArgs<number>,
      ErrorMessage<"Expected a string argument but received something else">
    > = ok;
    expect(check).toBe(true);
  });

  it("returns an error message for boolean", () => {
    const check: AssertEqual<
      CheckForBadArgs<boolean>,
      ErrorMessage<"Expected a string argument but received something else">
    > = ok;
    expect(check).toBe(true);
  });

  it("returns an error message for object", () => {
    const check: AssertEqual<
      CheckForBadArgs<{ x: number }>,
      ErrorMessage<"Expected a string argument but received something else">
    > = ok;
    expect(check).toBe(true);
  });
});
