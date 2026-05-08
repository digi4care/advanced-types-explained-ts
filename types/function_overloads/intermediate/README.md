# Function Overloads — Intermediate

## Don't

### `any` return type

```ts
function process(input: any): any { ... }
```

The caller gets `any` back — no autocomplete, no type errors, no safety. Every chained operation compiles, even ones that will crash at runtime.

### Union params + union return

```ts
function process(input: string | number): number | boolean { ... }
```

The return is always `number | boolean` regardless of what you pass in. TypeScript can't narrow it, so every call site needs manual type guards or assertions.

### `as` assertions at every call site

```ts
const len = process("hello") as number;
```

The cast lies to the compiler. If the implementation changes and returns a `boolean` for strings now, the assertion hides the breakage silently.

## Do

### Function overloads

```ts
export function process(input: string): number;
export function process(input: number): boolean;
export function process(input: string | number): number | boolean {
  // implementation
}
```

Each overload maps a specific input to a specific output. Callers see exact return types and get full autocomplete. The implementation signature (bottom) is broader — it's internal only, not directly callable.

### Overloads beat generics for fixed mappings

For `process(string)→number, process(number)→boolean`, a generic can't express this because the relationship isn't uniform. Overloads model exactly the finite input→output pairs you need.

### `createShape` API

```ts
export function createShape(kind: "circle", props: { radius: number }): Circle;
export function createShape(kind: "rectangle", props: { width: number; height: number }): Rectangle;
export function createShape(kind: "triangle", props: { base: number; height: number }): Triangle;
```

Different shape kinds need different required props. Overloads give each call site the right narrowed type without optional fields that don't apply.

## Key Types

| Type / Signature | Purpose |
|---|---|
| `function process(input: string): number` | Overload: string input → number return |
| `function process(input: number): boolean` | Overload: number input → boolean return |
| `Shape = Circle \| Rectangle \| Triangle` | Discriminated union of all shape types |
| `createShape("circle", { radius })` | Overloaded factory — each kind narrows props & return |

## When to Use

- Fixed set of input→output type mappings (string→number, number→boolean)
- Factory functions where different discriminator values need different parameter shapes
- API boundaries where callers must see precise return types

## When to Avoid

- When a single generic can express the relationship (e.g., `identity<T>(x: T): T`)
- When the mapping is open-ended (use a generic with a conditional type instead)
- When overloads differ only in parameter count — optional params or rest params are simpler
