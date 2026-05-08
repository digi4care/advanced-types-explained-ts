# Conditional Types — Beginner

## What is a conditional type?

A conditional type is an **if/else for types**. It checks whether one type extends another, and picks one of two branches based on the answer.

```
T extends U ? TypeIfTrue : TypeIfFalse
```

Think of it like asking the type system a yes/no question and getting a specific type back.

## Why does this matter?

Without conditional types, a type check at runtime (like `typeof x === "string"`) has no effect on the **static type**. The type system is blind — it can't track which branch your code took.

With conditional types, the result of the check is **baked into the type itself**. Your types now carry the answer, not just a vague guess.

## The basic pattern

```ts
type IsString<T> = T extends string ? true : false;
```

- `IsString<string>` → `true`
- `IsString<number>` → `false`

The `extends` keyword is the "is this a subtype of?" check. `string extends string` is yes, so you get `true`. `number extends string` is no, so you get `false`.

## Common mistake: vague return types

```ts
// BAD — the return type is always `string`, regardless of input
function getMessage(value: unknown): string {
  if (typeof value === "string") return `String: ${value}`;
  return `Number: ${value}`;
}
```

Both branches return `string`. The caller has no idea which branch ran. If you change one branch later, nothing warns you at the call site.

## The fix: make the type reflect the check

```ts
function getMessage(value: string): `String: ${string}`;
function getMessage(value: number): `Number: ${number}`;
function getMessage(value: string | number): string {
  if (typeof value === "string") return `String: ${value}`;
  return `Number: ${value}`;
}
```

Now each input type maps to a specific output type. The type system knows the answer.

## What's next?

- **Intermediate**: Using conditional types to filter unions, extract nested types, and combine with mapped types.
- **Advanced**: Using `infer` inside conditional types to extract types you don't have a name for (like return types of functions).
