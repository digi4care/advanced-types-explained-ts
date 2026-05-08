# Expert: Template Literal Types — Parser Combinators & Performance

## Template Literal `infer` Mechanics

### Greedy matching and leftmost bias

TypeScript's template literal `infer` follows two rules:

1. **Leftmost match wins.** In `${infer A}${D}${infer B}`, `A` matches the shortest possible prefix before the first occurrence of `D`. The remaining string becomes `B`.

2. **No backtracking.** Once `infer` commits to a match, it does not reconsider. This means ambiguous grammars (where a delimiter could appear at multiple positions) always resolve to the leftmost split.

```
"a,b,c" extends `${infer X},${infer Y}`
// X = "a", Y = "b,c"  (first comma, always)
```

### Why single-pass parsing fails

For CSV with quoted fields — `"Smith, John",35,"New York"` — the comma inside `"Smith, John"` is semantically different from the field-separating commas. Template literal `infer` cannot express "skip delimiters inside quotes" because it has no state machine. Each `${infer X},${infer Y}` splits on every comma unconditionally.

### Ambiguity with multiple `infer` positions

Placing two `infer` wildcards in the same template literal without a concrete separator between them produces ambiguous results:

```typescript
// DANGEROUS — which part does each `infer` capture?
type Ambiguous<S extends string> = S extends `${infer A}${infer B}` ? [A, B] : never;
// For "abc": A = "", B = "abc" (leftmost gets nothing)
// TypeScript resolves this by making the first `infer` match the empty string.
```

This is almost never what you want. Always place a concrete delimiter or character between `infer` positions.

## Parser Combinator Pattern at the Type Level

### The idea

Instead of one monolithic template literal that tries to parse an entire format, build small, single-purpose type-level parsers and compose them:

| Combinator | Job | Example |
|---|---|---|
| `ParseBefore<S, D>` | Everything before first `D` | `"a,b,c" → "a"` |
| `ParseAfter<S, D>` | Everything after first `D` | `"a,b,c" → "b,c"` |
| `ParseBetween<S, Open, Close>` | Content between delimiters | `"[hi]" → "hi"` |
| `SplitBy<S, D>` | Split into tuple | `"a,b" → ["a","b"]` |

Each combinator does ONE thing. To parse a complex format, chain them:

```typescript
// Parse "user:admin|age:30;user:editor|age:25"
// Step 1: SplitBy<S, ";"> → segments
// Step 2: For each segment, SplitBy<Segment, "|"> → fields
// Step 3: For each field, ParseKeyValue<Field> → { key, value }
```

### Why this works

- **Testable.** Each combinator can be verified independently.
- **Composable.** Complex parsers are built from simple pieces.
- **Cacheable.** TypeScript caches type alias instantiations — each named step gets cached.

## Performance: Why Caching Intermediate Types Matters

### The instantiation cost model

Every time TypeScript evaluates a conditional type, it creates an **instantiation** — a unique entry in its internal type cache. Two factors determine cost:

1. **Depth.** Each nested conditional adds one instantiation level.
2. **Breadth.** Each `infer` that can match multiple positions creates branching instantiations.

### Anti-pattern: deeply nested template literals

```typescript
// 5 levels deep → compiler explores 5 branches per character
type DeepParse<S> =
  S extends `${infer A};${infer R1}`
    ? R1 extends `${infer B};${infer R2}`
      ? R2 extends `${infer C};${infer R3}`
        ? /* ... */ ...
```

At each level, the compiler must try matching the pattern against the remaining string. For N characters and D depth levels, this creates O(N × D) instantiations. The compiler does NOT share work between branches.

### Correct pattern: named intermediate types

```typescript
type Segments = SplitBy<Input, ";">;          // cached
type Fields<N> = SplitBy<Segments[N], "|">;   // cached per N
type KV<S> = ParseKeyValue<S>;                // cached per S
```

When TypeScript evaluates `SplitBy<"a;b;c", ";">`, it caches the result `["a","b","c"]`. Subsequent references to `SplitBy<"a;b;c", ";">` return instantly. By breaking the parse into named steps, each step is independently cacheable, and total work is O(N) instead of O(N^D).

### Practical guidance

| Approach | Instantiation Cost | Max Practical Depth |
|---|---|---|
| Single-pass mega-template | O(N^D) | 3-4 levels |
| Nested conditionals, no caching | O(N × D) | 5-8 levels |
| Named intermediate types | O(N) total | Limited by tuple size (~999) |

## Combining Template Literals with Mapped Types

### Key remapping with template literal keys

TypeScript 4.1+ supports key remapping in mapped types via `as`:

```typescript
type Getters<T> = {
  [K in keyof T & string as `get${Capitalize<K>}`]: () => T[K];
};
// { name: string } → { getName: () => string }
```

This is the most powerful combination of template literals and mapped types. The key space is constrained by the input type's keys, so there's no permutation explosion.

### Constrain inputs to prevent explosion

The constraint `T extends Record<string, unknown>` bounds the key space. Without it, TypeScript would try to generate template literal keys for every possible string — which is infinite.

```typescript
// SAFE — T's keys are known and finite
type PrefixKeys<T extends Record<string, unknown>, P extends string> = {
  [K in keyof T & string as `${P}${Capitalize<K>}`]: T[K];
};

// UNSAFE — Events is a string union, but if it's too large
// or if someone passes `string`, the permutations explode
type Handlers<Events extends string> = {
  [E in Events as `on${Capitalize<E>}`]: () => void;
};
// Always constrain Events to a specific union literal, never bare `string`.
```

### Patterns that combine well

1. **Getter/setter generation** — `getName`, `setName` from `{ name: string }`
2. **Event handler mapping** — `onClick` from `"click"`
3. **Key prefixing** — `userName` from `{ name }` with prefix `"user"`
4. **CSS property generation** — `--color-primary` from `{ colorPrimary: string }`

### Key rules

- Always intersect with `& string` when using `keyof T` in a template literal: `keyof T & string`.
- Use `Capitalize<K>` (built-in) or custom transforms — not raw `K`.
- Keep the input type constrained. Template literals over unconstrained `string` produce unrepresentable unions.
- Each key maps to exactly one output key. Avoid patterns that produce multiple outputs per input key.
