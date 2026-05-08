# Template Literal Types — Beginner

## What You'll Learn

Template literal types let you compose and transform **string literal types** at the type level, using the same `${}` syntax you already know from runtime template strings.

## The Core Idea

Just like `` `Hello ${name}` `` builds a string at runtime, `` `Hello ${S}` `` builds a **type** at compile time:

```ts
type Greet<S extends string> = `Hello ${S}`;

type Example = Greet<"World">; // "Hello World"
```

The type system tracks the exact literal — not just `string`.

## Built-in String Transforms

TypeScript provides utility types you can use inside template literals:

| Utility | What it does | Example |
|---|---|---|
| `Uppercase<S>` | UPPERCASE | `Uppercase<"hello">` → `"HELLO"` |
| `Lowercase<S>` | lowercase | `Lowercase<"HELLO">` → `"hello"` |
| `Capitalize<S>` | Capitalize first letter | `Capitalize<"click">` → `"Click"` |
| `Uncapitalize<S>` | uncapitalize first letter | `Uncapitalize<"OnClick">` → `"onClick"` |

## Why It Matters

Without template literal types, functions that compose strings return plain `string`. You lose autocomplete, type checking, and the ability to catch typos at compile time.

With them, the compiler knows the exact shape of every composed string.

## Key Patterns in This Example

- `Greet<S>` — basic string interpolation
- `CSSVar<S>` — prefix composition (`--primary`)
- `EventName<S>` — combining interpolation with `Capitalize`
- `makeCSSVar` — runtime function with precise template literal return type

## Further Reading

- Matt Pocock: "Template Literal Types in TypeScript"
