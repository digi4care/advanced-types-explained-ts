// ─────────────────────────────────────────────────────────────────────────────
// Expert: Template Literal Types — Parser Combinators, Performance, Mapped Types
// ─────────────────────────────────────────────────────────────────────────────
// Template literal `infer` is greedy and leftmost. For simple splits that's fine,
// but for nested/ambiguous grammars it produces wrong results or exponential
// instantiation. This file shows what breaks, why, and the parser combinator
// pattern that makes complex type-level parsing tractable.
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// 1. Don't: Single-pass parsing for complex string formats
// ─────────────────────────────────────────────────────────────────────────────
//
// WHY this fails: template literal `infer` is greedy — `${infer X}${D}${infer Y}`
// always matches X as the *shortest* prefix because `infer` is leftmost-biased.
// For simple delimiters like "," this works, but for formats with quoted fields,
// multiple delimiters, or nested structures, a single template literal pattern
// cannot distinguish between "real" delimiters and delimiters inside quoted content.

/**
 * ❌ Attempting to parse CSV with quoted fields in one template literal.
 * Fails because `infer` is greedy — it splits on EVERY comma, including commas
 * inside quoted fields. You cannot express "skip delimiters inside quotes" with
 * a single template literal pattern.
 *
 * "Smith, John","35","New York" → wrong result
 * Greedy `infer` sees: "Smith | , John","35","New York" — splits mid-field.
 */
export type BrokenCSVParser<S extends string> = S extends `${infer Field},${infer Rest}`
  ? [Field, ...BrokenCSVParser<Rest>]
  : [S];

// Proof it breaks on quoted fields:
// BrokenCSVParser<`"Smith, John",35,"New York"`>
// Produces: ['"Smith', ' John"', '35', '"New York"'] — WRONG
// The comma inside "Smith, John" was treated as a field delimiter.

// ─────────────────────────────────────────────────────────────────────────────
// 2. Do: Parser combinator pattern — small composable type-level parsers
// ─────────────────────────────────────────────────────────────────────────────
//
// Instead of one mega-pattern, build small parsers that each do ONE thing,
// then compose them. Each combinator is simple, testable, and cacheable.

/** Parse everything before the first occurrence of delimiter D. */
export type ParseBefore<
  S extends string,
  D extends string,
> = S extends `${infer Before}${D}${string}` ? Before : S;

/** Parse everything after the first occurrence of delimiter D. */
export type ParseAfter<S extends string, D extends string> = S extends `${string}${D}${infer After}`
  ? After
  : "";

/** Parse content between the first Open and the first Close delimiter. */
export type ParseBetween<
  S extends string,
  Open extends string,
  Close extends string,
> = S extends `${string}${Open}${infer Middle}${Close}${string}`
  ? Middle
  : S extends `${string}${Open}${infer Rest}`
    ? // Unclosed — return everything after Open
      Rest
    : S;

// ── Composing combinators: CSV header parsing ──────────────────────────────

/**
 * Splits a simple CSV header line by comma.
 * "name,age,email" → ["name", "age", "email"]
 *
 * Uses the same recursive pattern as Split but named to show it's composed
 * from the combinator concept. For headers (no quoted fields), this is correct.
 */
export type ParseCSVHeader<S extends string> = S extends `${infer Field},${infer Rest}`
  ? [Field, ...ParseCSVHeader<Rest>]
  : [S];

/**
 * Splits any string by a single-character delimiter.
 * Built from the same recursive structure as ParseCSVHeader but parameterized.
 */
export type SplitBy<S extends string, D extends string> = S extends `${infer Head}${D}${infer Tail}`
  ? [Head, ...SplitBy<Tail, D>]
  : [S];

// ─────────────────────────────────────────────────────────────────────────────
// 3. Don't: Deeply nested template literals for complex parsing
// ─────────────────────────────────────────────────────────────────────────────
//
// WHY this is slow: each nested conditional + template literal creates a NEW
// type instantiation. N levels of nesting with M-character strings produces
// O(n × m) instantiations. TypeScript must evaluate EVERY branch at EVERY level.
// For a 5-level nested parser on a 50-char string, that's potentially 50^5
// = 312 million instantiation attempts before the compiler gives up.

/**
 * ❌ Five levels of nested template literal conditionals trying to parse
 * a complex format like "user:admin|age:30;user:editor|age:25".
 *
 * Each `extends `${infer...`` creates a new type instantiation context.
 * The compiler must explore every combination at every level.
 * This is exponentially slow and may hit instantiation depth limits.
 */
export type DeepNestedParser<S extends string> = S extends `${infer Segment1};${infer Rest1}`
  ? Rest1 extends `${infer Segment2};${infer Rest2}`
    ? Rest2 extends `${infer Segment3};${infer Rest3}`
      ? Rest3 extends `${infer Segment4};${infer Rest4}`
        ? Rest4 extends `${infer Segment5};${string}`
          ? [Segment1, Segment2, Segment3, Segment4, Segment5]
          : [Segment1, Segment2, Segment3, Segment4]
        : [Segment1, Segment2, Segment3]
      : [Segment1, Segment2]
    : [Segment1]
  : [S];

// ─────────────────────────────────────────────────────────────────────────────
// 4. Do: Step-by-step parsing with named intermediate types
// ─────────────────────────────────────────────────────────────────────────────
//
// WHY this is faster: TypeScript caches type alias instantiations.
// When you write `type X = SomeAlias<"foo">`, the result is cached.
// Subsequent uses of `SomeAlias<"foo">` return instantly.
// By breaking parsing into named steps, each step gets cached independently.
// The compiler does O(n) work total instead of O(n^depth).

/** Step 1: Split by top-level delimiter into segments. */
export type ParseSegments<S extends string, Sep extends string = ";"> = SplitBy<S, Sep>;

/** Step 2: Split a single segment by field delimiter. */
export type ParseFields<S extends string, Sep extends string = "|"> = SplitBy<S, Sep>;

/** Step 3: Split a field into key-value by colon. */
export type ParseKeyValue<S extends string> = S extends `${infer Key}:${infer Value}`
  ? { key: Key; value: Value }
  : never;

/** Step 4: Parse a complete segment into key-value pairs using recursive tuple construction. */
export type ParseSegmentKV<S extends string, FieldSep extends string = "|"> =
  ParseFields<S, FieldSep> extends [infer First, ...infer Rest]
    ? [ParseKeyValue<First & string>, ...ParseSegmentKV_Rest<Rest, FieldSep>]
    : [];

/** Helper: recurse over remaining fields. */
export type ParseSegmentKV_Rest<T extends unknown[], FieldSep extends string> = T extends [
  infer First,
  ...infer Rest,
]
  ? [ParseKeyValue<First & string>, ...ParseSegmentKV_Rest<Rest, FieldSep>]
  : [];

/** Full parse: segments → tuple of segments → tuple of KV objects. */
export type ParseStructured<
  S extends string,
  SegmentSep extends string = ";",
  FieldSep extends string = "|",
> =
  ParseSegments<S, SegmentSep> extends [infer First, ...infer Rest]
    ? [ParseSegmentKV<First & string, FieldSep>, ...ParseStructured_Rest<Rest, FieldSep>]
    : [];

/** Helper: recurse over remaining segments. */
export type ParseStructured_Rest<T extends unknown[], FieldSep extends string> = T extends [
  infer First,
  ...infer Rest,
]
  ? [ParseSegmentKV<First & string, FieldSep>, ...ParseStructured_Rest<Rest, FieldSep>]
  : [];

// ─────────────────────────────────────────────────────────────────────────────
// 5. Don't: Using template literals in mapped types without constraints
// ─────────────────────────────────────────────────────────────────────────────
//
// WHY this explodes: an unconstrained string template like `${string}${string}`
// matches every possible string. When used as a key in a mapped type, TypeScript
// may try to enumerate enormous unions or produce nonsensical results.

/**
 * ❌ Unconstrained template literal key generation.
 * `${Capitalize<K>}` where K extends string (unbounded) produces a mapped type
 * that TypeScript cannot meaningfully enumerate. For large unions of keys this
 * creates exponential permutation problems.
 */
export type UnconstrainedGetter<T> = {
  // This looks reasonable but if T has many keys, each key produces a unique
  // template literal. For unions of objects the permutations multiply.
  [K in keyof T & string as `get${Capitalize<K>}`]: () => T[K];
};

// This works for small T, but the pattern is fragile — if someone passes
// a union type, the permutations explode.

// ─────────────────────────────────────────────────────────────────────────────
// 6. Do: Constrained template literal mapped types
// ─────────────────────────────────────────────────────────────────────────────
//
// Constrain the input type to a known shape, then use template literals in
// mapped types to transform keys predictably. This is safe because the key
// space is bounded by the input object's keys.

/** Capitalize the first letter of a string. */
export type CapitalizeFirst<S extends string> = S extends `${infer First}${infer Rest}`
  ? `${Uppercase<First>}${Rest}`
  : S;

/**
 * ✅ Add getter methods for every property in T.
 * Input is constrained to a record with string keys — no union explosion.
 * Each key K produces exactly one getter: `getName`, `getAge`, etc.
 */
export type Getters<T extends Record<string, unknown>> = {
  [K in keyof T & string as `get${CapitalizeFirst<K>}`]: () => T[K];
};

/**
 * ✅ Add setter methods for every property in T.
 * Setters accept the same type as the property.
 */
export type Setters<T extends Record<string, unknown>> = {
  [K in keyof T & string as `set${CapitalizeFirst<K>}`]: (value: T[K]) => void;
};

/**
 * ✅ Create both getters and setters from an object type.
 * Combines two constrained template literal mapped types into one interface.
 */
export type Accessors<T extends Record<string, unknown>> = Getters<T> & Setters<T>;

/**
 * ✅ Event handler name mapping.
 * Maps `"click" | "hover"` to `"onClick" | "onHover"`.
 * Constraining to a specific string union prevents permutation explosion.
 */
export type EventHandlers<Events extends string> = {
  [E in Events as `on${CapitalizeFirst<E>}`]: (event: E) => void;
};

/**
 * ✅ Prefix all keys in an object type.
 * Safe because the output key space is exactly 1:1 with input keys.
 */
export type PrefixKeys<T extends Record<string, unknown>, P extends string> = {
  [K in keyof T & string as `${P}${CapitalizeFirst<K>}`]: T[K];
};
