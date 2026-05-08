// Type Guards (Beginner)
// Learn how to write reusable functions that narrow types using the `is` keyword.

// ─── Don't ───
// Using `as` to force a type — no runtime check, bugs slip through silently.

function _uppercaseBad(val: unknown): string {
  // `as string` lies to TypeScript. If `val` is actually a number,
  // this calls `.toUpperCase()` on a number at runtime → TypeError.
  const str = val as string;
  return str.toUpperCase();
}

// Repeating `typeof x === "string"` everywhere is noisy and error-prone.
// If you need the same check in 10 places, you duplicate it 10 times.
function _repeatEverywhere(values: unknown[]) {
  return values.map((v) => {
    if (typeof v === "string") {
      return v.toUpperCase();
    }
    if (typeof v === "number") {
      return v.toFixed(2);
    }
    return String(v);
  });
}

// ─── Do ───
// A type guard function with `val is Type` return type.
// TypeScript trusts the return value and narrows the type for you.
// Reusable, self-documenting, and type-safe.

export function isString(val: unknown): val is string {
  return typeof val === "string";
}

export function isNumber(val: unknown): val is number {
  return typeof val === "number";
}

// Now every call site gets narrowing for free — no `as`, no repeated typeof.
export function processValue(val: unknown): string {
  if (isString(val)) {
    // TypeScript knows `val` is `string` here
    return val.toUpperCase();
  }

  if (isNumber(val)) {
    // TypeScript knows `val` is `number` here
    return val.toFixed(2);
  }

  return String(val);
}
