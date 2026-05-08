import { describe, expect, it } from "vitest";
import {
  createFilteredStatus,
  type ExtractMember,
  type FilterString,
  type KeepOnly,
  type KeepStrings,
  type MixedEvent,
  type NonStringEvent,
  type NotArchived,
  type OnlyErrorStatus,
  type RemoveFromUnion,
  type Status,
  type StringEvents,
} from "./example.js";

// ─── Type-level assertion helper ─────────────────────────────────

/** Assert two types are exactly equal. Only compiles when T matches Expected. */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── Type-level tests ────────────────────────────────────────────

describe("RemoveFromUnion — distributive conditional", () => {
  it("removes a single member from a union", () => {
    const _check: AssertEqual<
      RemoveFromUnion<Status, "error">,
      "pending" | "active" | "completed" | "archived"
    > = ok;
    void _check;
  });

  it("removes 'archived' from Status", () => {
    const _check: AssertEqual<NotArchived, "pending" | "active" | "completed" | "error"> = ok;
    void _check;
  });

  it("removes all members when filter matches everything", () => {
    const _check: AssertEqual<RemoveFromUnion<"a" | "b", string>, never> = ok;
    void _check;
  });

  it("returns the full union when nothing matches", () => {
    const _check: AssertEqual<RemoveFromUnion<"a" | "b", "c">, "a" | "b"> = ok;
    void _check;
  });

  it("works with single types (no union to distribute over)", () => {
    const _check: AssertEqual<RemoveFromUnion<"hello", "hello">, never> = ok;
    void _check;
  });
});

describe("FilterString — remove all string members", () => {
  it("removes string literals from mixed union", () => {
    const _check: AssertEqual<NonStringEvent, 404 | 500 | true | null> = ok;
    void _check;
  });

  it("returns never when all members are strings", () => {
    const _check: AssertEqual<FilterString<"a" | "b" | "c">, never> = ok;
    void _check;
  });

  it("keeps all members when none are strings", () => {
    const _check: AssertEqual<FilterString<42 | true | null>, 42 | true | null> = ok;
    void _check;
  });
});

describe("KeepOnly — keep only matching members", () => {
  it("keeps only 'error' from Status", () => {
    const _check: AssertEqual<OnlyErrorStatus, "error"> = ok;
    void _check;
  });

  it("returns never when nothing matches", () => {
    const _check: AssertEqual<KeepOnly<"a" | "b", "c">, never> = ok;
    void _check;
  });
});

describe("KeepStrings — keep only string members", () => {
  it("keeps only string literals from mixed union", () => {
    const _check: AssertEqual<StringEvents, "click" | "hover"> = ok;
    void _check;
  });

  it("returns never when no strings exist", () => {
    const _check: AssertEqual<KeepStrings<42 | true>, never> = ok;
    void _check;
  });
});

describe("ExtractMember — custom Extract", () => {
  it("extracts numeric members from mixed union", () => {
    const _check: AssertEqual<ExtractMember<MixedEvent, number>, 404 | 500> = ok;
    void _check;
  });

  it("extracts boolean members", () => {
    const _check: AssertEqual<ExtractMember<MixedEvent, boolean>, true> = ok;
    void _check;
  });
});

describe("createFilteredStatus — runtime validation", () => {
  it("returns status when not excluded", () => {
    expect(createFilteredStatus("pending", "error")).toBe("pending");
    expect(createFilteredStatus("active", "archived")).toBe("active");
  });

  it("returns null when status matches exclusion", () => {
    expect(createFilteredStatus("error", "error")).toBeNull();
  });

  it("handles all non-excluded statuses", () => {
    const exclude = "archived";
    expect(createFilteredStatus("pending", exclude)).toBe("pending");
    expect(createFilteredStatus("active", exclude)).toBe("active");
    expect(createFilteredStatus("completed", exclude)).toBe("completed");
    expect(createFilteredStatus("error", exclude)).toBe("error");
    expect(createFilteredStatus("archived", exclude)).toBeNull();
  });
});

describe("never behavior in unions", () => {
  it("never vanishes from union results", () => {
    // RemoveFromUnion produces never for matching members.
    // In a union, `A | never | B` simplifies to `A | B`.
    type Result = RemoveFromUnion<"a" | "b" | "c", "b">;
    const _check: AssertEqual<Result, "a" | "c"> = ok;
    void _check;
  });

  it("never is the identity element for unions", () => {
    // `never` in a union contributes nothing — like 0 in addition.
    type Identity = RemoveFromUnion<never, string>;
    const _check: AssertEqual<Identity, never> = ok;
    void _check;
  });
});
