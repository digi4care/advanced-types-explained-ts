# Generics Basics

Learn how to write functions that work with any type while preserving type safety.

## Why Generics?

Without generics, you have two bad options:
1. Write a separate function for every type (`firstNumber`, `firstString`, …)
2. Use `any` and lose all type checking

Generics give you a third option: **one function that preserves exact types**.

## Key Types

| Concept | Syntax | What it does |
|---|---|---|
| Type parameter | `<T>` | Placeholder for a type, filled in at call time |
| Inference | `first([1,2,3])` | TypeScript figures out T from the argument |
| Constraint | `T extends string` | Restricts T to types assignable to string |
| Multiple params | `<T, U>` | Two independent type variables |
| HasLength | `{ length: number }` | Structural constraint — any type with `.length` |

## Don't / Do Summary

| Don't | Do | Why |
|---|---|---|
| `any[] → any` | `T[] → T \| undefined` | Preserves element type instead of erasing it |
| Duplicate per type | `<T>` generic | One function, all types, no copy-paste |
| `any, any → any` | `<T, U>(a: T, b: U) → [T, U]` | Tracks each type independently |
| No constraint | `T extends { length: number }` | Only types with `.length` compile |

## Key Insight

`<T>` is not magic — it's a **placeholder**. TypeScript fills it in when you call
the function. If you pass `number[]`, T becomes `number`. If you pass `string[]`,
T becomes `string`. The function body doesn't change, but the types adapt.
