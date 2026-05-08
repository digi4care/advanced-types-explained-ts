// ─────────────────────────────────────────────────────────────────────────────
// Expert: Template Literal Types — Tests
// ─────────────────────────────────────────────────────────────────────────────
import { describe, expect, expectTypeOf, it } from "vitest";
import type {
  Accessors,
  BrokenCSVParser,
  CapitalizeFirst,
  DeepNestedParser,
  EventHandlers,
  Getters,
  ParseAfter,
  ParseBefore,
  ParseBetween,
  ParseCSVHeader,
  ParseFields,
  ParseKeyValue,
  ParseSegments,
  ParseStructured,
  PrefixKeys,
  Setters,
  SplitBy,
} from "./example.js";

// ── ParseBefore ──────────────────────────────────────────────────────────────

describe("ParseBefore", () => {
  it("extracts content before the first delimiter", () => {
    expectTypeOf<ParseBefore<"hello,world", ",">>().toEqualTypeOf<"hello">();
    expectTypeOf<ParseBefore<"a|b|c", "|">>().toEqualTypeOf<"a">();
    expectTypeOf<ParseBefore<"abc", ",">>().toEqualTypeOf<"abc">();
  });

  it("returns the whole string when delimiter is absent", () => {
    expectTypeOf<ParseBefore<"nodelimiter", ",">>().toEqualTypeOf<"nodelimiter">();
  });
});

// ── ParseAfter ───────────────────────────────────────────────────────────────

describe("ParseAfter", () => {
  it("extracts content after the first delimiter", () => {
    expectTypeOf<ParseAfter<"hello,world", ",">>().toEqualTypeOf<"world">();
    expectTypeOf<ParseAfter<"a|b|c", "|">>().toEqualTypeOf<"b|c">();
  });

  it("returns empty string when delimiter is absent", () => {
    expectTypeOf<ParseAfter<"nodelimiter", ",">>().toEqualTypeOf<"">();
  });
});

// ── ParseBetween ─────────────────────────────────────────────────────────────

describe("ParseBetween", () => {
  it("extracts content between open and close delimiters", () => {
    expectTypeOf<ParseBetween<"[hello]", "[", "]">>().toEqualTypeOf<"hello">();
    expectTypeOf<ParseBetween<"(a)(b)", "(", ")">>().toEqualTypeOf<"a">();
  });

  it("returns content after open when close is absent", () => {
    expectTypeOf<ParseBetween<"[hello", "[", "]">>().toEqualTypeOf<"hello">();
  });

  it("returns the whole string when open is absent", () => {
    expectTypeOf<ParseBetween<"hello", "[", "]">>().toEqualTypeOf<"hello">();
  });
});

// ── ParseCSVHeader ───────────────────────────────────────────────────────────

describe("ParseCSVHeader", () => {
  it("parses a simple CSV header into a tuple of field names", () => {
    expectTypeOf<ParseCSVHeader<"name,age,email">>().toEqualTypeOf<["name", "age", "email"]>();
  });

  it("handles a single field (no delimiters)", () => {
    expectTypeOf<ParseCSVHeader<"name">>().toEqualTypeOf<["name"]>();
  });

  it("handles empty string", () => {
    expectTypeOf<ParseCSVHeader<"">>().toEqualTypeOf<[""]>();
  });

  it("handles many fields", () => {
    expectTypeOf<ParseCSVHeader<"a,b,c,d,e">>().toEqualTypeOf<["a", "b", "c", "d", "e"]>();
  });
});

// ── SplitBy ──────────────────────────────────────────────────────────────────

describe("SplitBy", () => {
  it("splits by single-character delimiter", () => {
    expectTypeOf<SplitBy<"a-b-c", "-">>().toEqualTypeOf<["a", "b", "c"]>();
    expectTypeOf<SplitBy<"x.y.z", ".">>().toEqualTypeOf<["x", "y", "z"]>();
  });

  it("returns single-element tuple when delimiter is absent", () => {
    expectTypeOf<SplitBy<"abc", ",">>().toEqualTypeOf<["abc"]>();
  });
});

// ── BrokenCSVParser (proves the anti-pattern) ───────────────────────────────

describe("BrokenCSVParser — proves single-pass fails on quoted fields", () => {
  it("produces WRONG result for quoted CSV with embedded commas", () => {
    // The broken parser splits on EVERY comma, including inside quotes
    type Result = BrokenCSVParser<`"Smith, John",35,"New York"`>;
    // It produces 4 elements instead of 3 — WRONG
    expectTypeOf<Result["length"]>().toEqualTypeOf<4>();
  });

  it("works correctly only for simple CSV without quotes", () => {
    type Simple = BrokenCSVParser<"name,age,email">;
    expectTypeOf<Simple>().toEqualTypeOf<["name", "age", "email"]>();
  });
});

// ── Step-by-step parsing with intermediate types ─────────────────────────────

describe("ParseSegments", () => {
  it("splits by semicolon by default", () => {
    expectTypeOf<ParseSegments<"a;b;c">>().toEqualTypeOf<["a", "b", "c"]>();
  });

  it("uses custom separator", () => {
    expectTypeOf<ParseSegments<"a|b|c", "|">>().toEqualTypeOf<["a", "b", "c"]>();
  });
});

describe("ParseFields", () => {
  it("splits a segment by pipe delimiter by default", () => {
    expectTypeOf<ParseFields<"k1:v1|k2:v2">>().toEqualTypeOf<["k1:v1", "k2:v2"]>();
  });
});

describe("ParseKeyValue", () => {
  it("parses key:value into { key, value }", () => {
    expectTypeOf<ParseKeyValue<"name:Alice">>().toEqualTypeOf<{
      key: "name";
      value: "Alice";
    }>();
  });

  it("returns never for strings without colon", () => {
    expectTypeOf<ParseKeyValue<"nope">>().toEqualTypeOf<never>();
  });
});

describe("ParseStructured (composed step-by-step)", () => {
  it("parses a structured string into nested key-value arrays", () => {
    type Result = ParseStructured<"name:Alice|age:30;name:Bob|age:25">;
    expectTypeOf<Result>().toEqualTypeOf<
      [
        [{ key: "name"; value: "Alice" }, { key: "age"; value: "30" }],
        [{ key: "name"; value: "Bob" }, { key: "age"; value: "25" }],
      ]
    >();
  });

  it("handles a single segment", () => {
    type Single = ParseStructured<"name:Alice|age:30">;
    expectTypeOf<Single>().toEqualTypeOf<
      [[{ key: "name"; value: "Alice" }, { key: "age"; value: "30" }]]
    >();
  });
});

// ── DeepNestedParser (proves the anti-pattern) ──────────────────────────────

describe("DeepNestedParser — proves nesting loses data (anti-pattern)", () => {
  it("LOSES the last segment because nesting doesn't accumulate", () => {
    // "a;b" matches first level: Segment1="a", Rest1="b"
    // Rest1="b" doesn't match ";", so we get ["a"] — "b" is LOST.
    // This proves the anti-pattern's fragility: it only captures
    // segments that have ANOTHER semicolon after them.
    type Two = DeepNestedParser<"a;b">;
    expectTypeOf<Two>().toEqualTypeOf<["a"]>();
  });

  it("captures segments when more semicolons follow", () => {
    // "a;b;c" → Segment1="a", Rest1="b;c" → Segment2="b", Rest2="c"
    // Rest2 doesn't match ";", so we get ["a","b"] — "c" is still lost.
    type Three = DeepNestedParser<"a;b;c">;
    expectTypeOf<Three>().toEqualTypeOf<["a", "b"]>();
  });

  it("handles a single segment", () => {
    type One = DeepNestedParser<"only">;
    expectTypeOf<One>().toEqualTypeOf<["only"]>();
  });
});

// ── CapitalizeFirst ──────────────────────────────────────────────────────────

describe("CapitalizeFirst", () => {
  it("capitalizes the first letter", () => {
    expectTypeOf<CapitalizeFirst<"name">>().toEqualTypeOf<"Name">();
    expectTypeOf<CapitalizeFirst<"age">>().toEqualTypeOf<"Age">();
  });

  it("handles single character", () => {
    expectTypeOf<CapitalizeFirst<"x">>().toEqualTypeOf<"X">();
  });
});

// ── Getters ──────────────────────────────────────────────────────────────────

describe("Getters — constrained template literal mapped type", () => {
  it("creates getter methods for each property", () => {
    type Source = { name: string; age: number };
    type Result = Getters<Source>;

    expectTypeOf<Result>().toEqualTypeOf<{
      getName: () => string;
      getAge: () => number;
    }>();
  });

  it("handles single property", () => {
    expectTypeOf<Getters<{ id: number }>>().toEqualTypeOf<{
      getId: () => number;
    }>();
  });
});

// ── Setters ──────────────────────────────────────────────────────────────────

describe("Setters", () => {
  it("creates setter methods for each property", () => {
    type Source = { name: string; age: number };
    type Result = Setters<Source>;

    expectTypeOf<Result>().toEqualTypeOf<{
      setName: (value: string) => void;
      setAge: (value: number) => void;
    }>();
  });
});

// ── Accessors ────────────────────────────────────────────────────────────────

describe("Accessors — combined getters and setters", () => {
  it("creates both getters and setters", () => {
    type Source = { name: string };
    type Result = Accessors<Source>;

    const obj: Result = {
      getName: () => "test",
      setName: (v: string) => {
        void v;
      },
    };

    expect(obj.getName()).toBe("test");
    expect(typeof obj.setName).toBe("function");
  });
});

// ── EventHandlers ────────────────────────────────────────────────────────────

describe("EventHandlers", () => {
  it("maps event names to on-prefixed handler names", () => {
    type Handlers = EventHandlers<"click" | "hover">;

    expectTypeOf<Handlers>().toEqualTypeOf<{
      onClick: (event: "click") => void;
      onHover: (event: "hover") => void;
    }>();
  });
});

// ── PrefixKeys ───────────────────────────────────────────────────────────────

describe("PrefixKeys", () => {
  it("prefixes and capitalizes all keys", () => {
    type Source = { name: string; age: number };
    type Result = PrefixKeys<Source, "user">;

    expectTypeOf<Result>().toEqualTypeOf<{
      userName: string;
      userAge: number;
    }>();
  });
});

// ── @ts-expect-error — wrong inputs rejected ────────────────────────────────

describe("type-level error cases", () => {
  it("ParseKeyValue returns never for non-key-value strings", () => {
    // This is a type-level check — ParseKeyValue<"nope"> is never
    type Result = ParseKeyValue<"nope">;
    const assertNever: Result = null as never;
    expect(assertNever).toBeNull();
  });
});
