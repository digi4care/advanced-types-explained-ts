import { describe, expect, it } from "vitest";
import type { CSSVar, EventName, Greet } from "./example.js";
import { makeCSSVar, toEventName } from "./example.js";

describe("Template Literal Types — Beginner", () => {
  it("Greet composes a greeting string at the type level", () => {
    type Result = Greet<"World">;
    const greeting: Result = "Hello World";
    expect(greeting).toBe("Hello World");
  });

  it("CSSVar prefixes with double-dash", () => {
    type Result = CSSVar<"primary">;
    const v: Result = "--primary";
    expect(v).toBe("--primary");
  });

  it("EventName capitalizes and prefixes with 'on'", () => {
    type Result = EventName<"click">;
    const e: Result = "onClick";
    expect(e).toBe("onClick");
  });

  it("makeCSSVar returns correct literal type at runtime", () => {
    const result = makeCSSVar("primary");
    expect(result).toBe("--primary");
    // The return type is CSSVar<"primary">, which resolves to "--primary"
    const check: "--primary" = result;
    expect(check).toBe("--primary");
  });

  it("toEventName converts event string to handler name", () => {
    const result = toEventName("click");
    expect(result).toBe("onClick");
    const check: "onClick" = result;
    expect(check).toBe("onClick");
  });

  it("Greet works with any string literal", () => {
    type Hi = Greet<"TypeScript">;
    const v: Hi = "Hello TypeScript";
    expect(v).toBe("Hello TypeScript");
  });
});
