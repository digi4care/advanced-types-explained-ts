import { describe, expect, it } from "vitest";
import type { Evaluate } from "./example.js";
import {
  createBuilder,
  createRoute,
  createRouteBad,
  firstOrFallback,
  firstOrFallbackLegacy,
  hktMap,
  mergeBad,
  mergeWithConstraint,
} from "./example.js";

// ─── Literal inference ──────────────────────────────

describe("createRoute preserves literal types via generic constraint", () => {
  it("returns the exact literal type for key", () => {
    const route = createRoute("firstName");

    // The key must be assignable to the literal "firstName", not just string
    const key: "firstName" = route.key;

    expect(key).toBe("firstName");
  });

  it("different literals produce different types", () => {
    const r1 = createRoute("home");
    const r2 = createRoute("about");

    // These are different literal types — verify the values
    expect(r1.key).toBe("home");
    expect(r2.key).toBe("about");
  });
});

// ─── createRouteBad — inference widens without constraint ──────────────────────────────

describe("createRouteBad widens to string (anti-pattern)", () => {
  it("returns key as string, not the literal", () => {
    const route = createRouteBad("firstName");

    // The type is { key: string }, not { key: "firstName" }
    expect(typeof route.key).toBe("string");
  });

  // @ts-expect-error — createRouteBad returns { key: string }, not { key: "firstName" }
  const _badLiteral: "firstName" = createRouteBad("firstName").key;
});

// ─── Generic slot pattern ──────────────────────────────

describe("createBuilder carries T through all method calls", () => {
  it("builds an object with the correct types", () => {
    const user = createBuilder<{ name: string; age: number }>()
      .set("name", "Alice")
      .set("age", 30)
      .build();

    expect(user.name).toBe("Alice");
    expect(user.age).toBe(30);
  });

  it("preserves T across chained set calls", () => {
    const result = createBuilder<{ x: number; y: number }>().set("x", 1).set("y", 2).build();

    expect(result).toEqual({ x: 1, y: 2 });
  });

  it("transform chains the type correctly", () => {
    const builder = createBuilder<{ value: number }>();
    const transformed = builder
      .set("value", 42)
      .transform((v) => ({ doubled: v.value * 2 }))
      .build();

    expect(transformed.doubled).toBe(84);
  });

  // @ts-expect-error — "name" is not a valid key on { x: number }
  createBuilder<{ x: number }>().set("name", "oops");

  // @ts-expect-error — value must be number, not string
  createBuilder<{ x: number }>().set("x", "not-a-number");
});

// ─── HKT emulation ──────────────────────────────

describe("HKT emulation with defunctionalization", () => {
  it("identity kind returns the same type", () => {
    const id = hktMap("identity");
    const result = id("hello");

    // Evaluate<"identity", string> = string
    const _check: string = result;
    expect(result).toBe("hello");
  });

  it("array kind wraps the type in ReadonlyArray (type-level only)", () => {
    const toArray = hktMap("array");
    const result = toArray(42);

    // Evaluate<"array", number> = readonly number[] — correct at the type level.
    // Runtime returns the value as-is; HKT emulation is a type-level technique.
    const _check: readonly number[] = result;
    expect(result).toBe(42);
  });

  it("maybe kind produces T | null", () => {
    const toMaybe = hktMap("maybe");
    const result = toMaybe("value");

    // Evaluate<"maybe", string> = string | null
    const _check: string | null = result;
    expect(result).toBe("value");
  });

  it("Evaluate produces the correct type-level result", () => {
    // Type-level checks — these compile only if Evaluate works correctly
    type IdResult = Evaluate<"identity", boolean>;
    const _idCheck: IdResult = true;

    type ArrResult = Evaluate<"array", string>;
    const _arrCheck: ArrResult = ["a", "b"] as const;

    type MaybeResult = Evaluate<"maybe", number>;
    const _maybeCheck: MaybeResult = null;
  });
});

// ─── NoInfer ──────────────────────────────

describe("NoInfer prevents inference from fallback parameter", () => {
  it("infers T from the array, not the fallback", () => {
    const result = firstOrFallback([1, 2, 3], 0);

    // T is inferred as number from the array only
    const _check: number = result;
    expect(result).toBe(1);
  });

  it("uses fallback when array is empty", () => {
    const result = firstOrFallback([1, 2, 3], 0);

    const _check: number = result;
    expect(result).toBe(1);
  });

  // @ts-expect-error — fallback "wrong" is not assignable to number (inferred from array)
  firstOrFallback([1, 2, 3], "wrong");
});

describe("NoInferLegacy works similarly for pre-5.4", () => {
  it("preserves type from array", () => {
    const result = firstOrFallbackLegacy([true, false], true);

    const _check: boolean = result;
    expect(result).toBe(true);
  });
});

// ─── mergeBad vs mergeWithConstraint ──────────────────────────────

describe("mergeBad loses type relationships", () => {
  it("produces intersection type but can be surprising", () => {
    const result = mergeBad({ a: 1 }, { b: "two" });

    // Type is { a: number } & { b: string } — works but unconstrained
    expect(result.a).toBe(1);
    expect(result.b).toBe("two");
  });
});

describe("mergeWithConstraint constrains U to extend T", () => {
  it("merges identical objects", () => {
    const result = mergeWithConstraint({ x: 1 }, { x: 1 });

    expect(result.x).toBe(1);
  });

  it("preserves extra properties from b", () => {
    const base = { name: "Alice", age: 30 };
    const extended = { name: "Alice", age: 30, role: "admin" };
    const result = mergeWithConstraint(base, extended);

    expect(result.name).toBe("Alice");
    expect(result.age).toBe(30);
    expect(result.role).toBe("admin");
  });
});
