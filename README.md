# Advanced TypeScript Types Explained

Advanced TypeScript types explained through Matt Pocock's YouTube videos — with working examples, tests, and **Don't / Do** comparisons showing why `any` and dirty hacks are never necessary.

## Why this project?

AI assistants know TypeScript's type system exists, yet they routinely produce:

- `any` where a generic would work
- `as SomeType` assertions instead of proper type narrowing
- `Record<string, any>` instead of mapped or indexed types
- Duplicated type literals instead of deriving from values

Every example here follows a **Don't / Do** pattern:

```
// ─── Don't: what AI typically generates ───
// The dirty version with `any`, type assertions, or lost type info

// ─── Do: the elegant solution ────────────
// The proper advanced type — type-safe, autocompleted, compile-time caught
```

Based on [Matt Pocock's](https://www.youtube.com/@mattpocockuk) YouTube channel.

## Levels

Each topic is available at four difficulty levels. Every level is self-contained — you don't need to read other levels first.

| Level | What you'll learn | Prerequisites |
|-------|-------------------|---------------|
| **Beginner** | Built-in operators, simple generics `<T>`, one concept per example. No `infer`, no recursion, no template literals. | Basic TypeScript (interfaces, functions, types) |
| **Intermediate** | Combines 2-3 concepts, uses `as const`, `satisfies`, discriminant narrowing. | Comfortable with generics and union types |
| **Advanced** | Multi-concept compositions, custom utilities, branded types, deep paths. | Solid understanding of conditional and mapped types |
| **Expert** | Compiler behavior (distribution, homomorphic mapping), type-level programming, performance considerations. | All advanced concepts; interest in compiler internals |

## Topics

| # | Topic | Levels | Key Types | Dirty Pattern Fixed |
|---|-------|--------|-----------|-------------------|
| 1 | [Generics Basics](types/generics_basics/) | B I | `<T>`, `extends` constraints, inference | Duplicating functions per type, `any` for flexibility |
| 2 | [Union & Intersection](types/union_intersection/) | B I | `A \| B`, `A & B`, type composition | `any` for "either/or", `Object.assign` with `any` |
| 3 | [Literal Types](types/literal_types/) | B I | String/number/boolean literals, template literals | `string` where only specific values are valid |
| 4 | [Type Narrowing](types/type_narrowing/) | B I | `typeof`, `instanceof`, `in`, truthiness | `as Type` casts, `!` non-null assertions |
| 5 | [Conditional Types](types/conditional_types/) | B I A X | `PropsFrom`, `RemoveFromUnion`, `IsString`, `CheckForBadArgs`, `ExtractReturnType` | `any` return types, `as` casts on unions |
| 6 | [Mapped Types](types/mapped_types/) | B I A X | `MyPick`, `MyReadonly`, `MakeAllOptional`, `StringifyAll`, `typedObjectKeys` | `Record<string, any>`, manual re-typing, `Object.keys` → `string[]` |
| 7 | [Template Literal Types](types/template_literal_types/) | B I A X | `RemovePrefix`, `RemovePrefixFromKeys`, `ParseSearchParams`, `CreateRoute` | `as any` key renaming, `Record<string, any>` params |
| 8 | [Custom Utility Types](types/utility_types_custom/) | B I A X | `DeepPartial`, `DeepReadonly`, `LooseAutocomplete`, `RequiredWithUndefined`, `Mutable` | Shallow `Partial<T>`, `string` losing autocomplete |
| 9 | [Discriminated Unions](types/discriminated_unions/) | B I A X | `EventMap`, `ExtractPayload`, `sendEvent`, `AsyncState`, `assertNever` | `type: string` + `payload: any`, optional bags |
| 10 | [Type Guards](types/type_guards/) | B I A X | `is` guards, `asserts` functions, class assertions, `assertNever` | `as Type`, `!` non-null, `any` parameters |
| 11 | [Advanced Generics](types/generics_advanced/) | B I A X | `addIdToObject`, `getValue`, `getDeepValue`, `ExtractKeysWithPrefix`, `makeKeyRemover` | `any` generics, `Record<string, unknown>`, duplicated type params |
| 12 | [Infer Keyword](types/infer_keyword/) | B I A X | `MyReturnType`, `FirstElement`, `ExtractPromiseValue`, `GetFunctionParams`, `GetFromDeepObject` | `any` casts, `[0]` on unknown arrays, `as DeepType` |
| 13 | [Recursive Types](types/recursive_types/) | B I A X | `DeepPartial`, `DeepReadonly`, `DeepRequired`, `TupleToObject`, `JsonType`, `PathOf` | `any` for nested objects, `Record<string, any>`, manual repetition |
| 14 | [Branded Types](types/branded_types/) | B I A X | `Brand<T, B>`, `UserId`, `OrderId`, `Email`, `USD`, `EUR`, type guards | `type X = string` aliases, `as UserId` casts |
| 15 | [Const Assertions](types/const_assertions/) | B I A X | `as const`, derived unions from values, `typeof import`, const type params | `string[]` for fixed lists, duplicated type + value declarations |
| 16 | [Satisfies Operator](types/satisfies_operator/) | B I A X | `satisfies`, `as const satisfies`, validated config, event map pattern | `: Type` annotation widening, `as const` alone, `any` |
| 17 | [Keyof & Typeof](types/keyof_typeof/) | B I A X | `keyof`, `typeof`, indexed access, `T[number]`, `typedKeys`, `typedEntries` | Hardcoded string literals, duplicate declarations, `Object.keys` → `string[]` |
| 18 | [Function Overloads](types/function_overloads/) | B I A X | `compose` overloads, `process` overloads, generics vs overloads comparison | `any` returns, union params losing input→output relationship |
| 19 | [Variadic Tuples](types/variadic_tuples/) | B I A X | `TupleLength`, `First`, `Last`, `DropFirst`, `DropLast`, `Concat`, `TupleToObject` | `any[]` for fixed arrays, index assertions, lost length info |
| 20 | [Declaration Merging](types/declaration_merging/) | B I A X | `declare global`, interface merging, module augmentation, `typeof import` | Manual imports everywhere, `any` globals, disconnected string unions |

Levels: **B** = Beginner, **I** = Intermediate, **A** = Advanced, **X** = Expert

## AI Decision Document

[`advanced-types-decision.json`](./advanced-types-decision.json) — AI-readable decision document for recommending TypeScript advanced type patterns based on problem signals.

## Quick Start

```bash
bun install
bun test              # Run all tests
bun run test:watch    # Watch mode
bun run check         # Lint with biome
```

## Structure

```
types/<topic>/
  beginner/
    example.ts          # Don't / Do examples with exports
    example.test.ts     # Vitest tests proving the Do version works
    README.md           # Beginner-level docs
  intermediate/
    example.ts
    example.test.ts
    README.md
  advanced/
    example.ts
    example.test.ts
    README.md
  expert/
    example.ts
    example.test.ts
    README.md
```

## Source Material

All examples are derived from [Matt Pocock's](https://www.youtube.com/@mattpocockuk) YouTube channel — specifically the "Advanced TypeScript" and "Type Challenges" series. The transcripts were extracted using yt-transcriber-pro.

## License

MIT
