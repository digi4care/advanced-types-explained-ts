// Template Literal Types — Beginner
// String interpolation at the type level using ${} syntax

// ─── Don't: runtime concatenation loses type information ────────────────
// When you concatenate strings at runtime, the result is just `string`.
// The type system cannot track the specific value, so typos and mismatches
// pass silently through compile-time checks.

function _makeCSSVarBad(name: string): string {
  return `--${name}`;
}
// ReturnType is `string` — you lose "primary" → "--primary" tracking.
// Refactoring breaks silently; callers get no autocomplete for literal values.

// ─── Do: template literal types preserve the specific string ────────────
// By using template literal types in the return annotation, the compiler
// tracks the exact literal at the type level. Callers get precise types,
// autocomplete, and compile-time catches for mismatches.

// Type-level string interpolation: compose new literal string types
type Greet<S extends string> = `Hello ${S}`;

// CSS custom property name: "--primary", "--accent", etc.
type CSSVar<S extends string> = `--${S}`;

// DOM event name: "onClick", "onHover", etc.
// Uses the built-in Capitalize<S> utility inside a template literal.
type EventName<S extends string> = `on${Capitalize<S>}`;

// Runtime function with a template-literal return type.
// The type system sees the exact literal — makeCSSVar<"primary"> returns "--primary".
function makeCSSVar<S extends string>(name: S): CSSVar<S> {
  return `--${name}` as CSSVar<S>;
}

// Runtime helper for event handler names.
function toEventName<S extends string>(event: S): EventName<S> {
  return `on${event.charAt(0).toUpperCase()}${event.slice(1)}` as EventName<S>;
}

export type { CSSVar, EventName, Greet };
export { makeCSSVar, toEventName };
