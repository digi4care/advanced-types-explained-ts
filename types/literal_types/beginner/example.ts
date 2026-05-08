/**
 * Literal Types — string literals, number literals, boolean literals, widening vs narrow.
 * Based on Matt Pocock's YouTube videos.
 */

// ─── Don't: `string` when only specific values are valid ───────────
//
// let direction: string = "north";
// direction = "up"; // Compiles! But "up" isn't a real direction.
//
// Why it's bad:
// - `string` accepts ANY string — typos, wrong values, everything.
// - No autocomplete. The type system doesn't know the valid options.
// - When you pass `direction` to a function expecting "north" | "south",
//   TypeScript can't verify it — it's just `string`.
// - Refactoring is dangerous: grep for "north" won't find `direction`.

let dirtyDirection: string = "north";
dirtyDirection = "up"; // No error — but "up" is invalid
void dirtyDirection;

// ─── Don't: Duplicating literal unions everywhere ──────────────────
//
// function move(dir: "north" | "south" | "east" | "west"): void { ... }
// function turn(dir: "north" | "south" | "east" | "west"): void { ... }
// function label(dir: "north" | "south" | "east" | "west"): string { ... }
//
// Why it's bad: if you add "northeast", you must update every function.
// Miss one? Silent bug. This is a DRY violation — the valid set of
// directions is defined in N places instead of 1.

// ─── Do: Named literal union type — single source of truth ─────────
//
// `type Direction = "north" | "south" | "east" | "west"` defines a type
// that ONLY accepts those four strings. Any other string is a compile error.

type Direction = "north" | "south" | "east" | "west";

function move(dir: Direction): string {
  return `Moving ${dir}`;
}

function turn(dir: Direction): string {
  return `Turning ${dir}`;
}

// ─── Don't: Number as status when only specific codes are valid ────
//
// function handleError(code: number): string { ... }
// handleError(999); // Compiles — but 999 isn't a real HTTP error.
//
// Why it's bad: `number` is infinitely wide. You want specific codes.

// ─── Do: Number literal types ──────────────────────────────────────

type HttpError = 400 | 401 | 403 | 404 | 500;

function handleError(code: HttpError): string {
  switch (code) {
    case 400:
      return "Bad Request";
    case 401:
      return "Unauthorized";
    case 403:
      return "Forbidden";
    case 404:
      return "Not Found";
    case 500:
      return "Internal Server Error";
  }
}

// ─── Don't: `boolean` when only `true` should be valid ─────────────
//
// type Config = { debug: boolean };
//
// Why it's bad: `boolean` is `true | false`. If `debug` should only be
// set to `true` to enable debugging, `false` shouldn't be accepted.
// A wider type than necessary admits invalid states.

// ─── Do: Boolean literal types ─────────────────────────────────────

type DebugConfig = {
  debug: true;
};

function enableDebug(_config: DebugConfig): void {
  // Only accepts { debug: true }, not { debug: false }
}

// ─── Widening vs Narrow ───────────────────────────────────────────
//
// When you write `let x = "hello"`, TypeScript WIDENS the type to `string`.
// It assumes the variable might be reassigned to any string later.
//
// When you write `const x = "hello"`, TypeScript keeps the NARROW type
// `"hello"` — const can't be reassigned, so the literal is preserved.

let widened: string = "north"; // string — widened because `let` and explicit type
const narrow = "north"; // "north" — literal preserved because `const`

// widened = "south"; // OK — widened to string, accepts any string
// narrow = "south";  // Error — "north" can't be assigned "south"

void widened;
void narrow;

// ─── Don't: `string[]` for fixed lists — loses literal types ───────
//
// const roles = ["admin", "editor", "viewer"];
// typeof roles → string[]
// roles[0] → string (not "admin")
//
// Why it's bad: the array could contain any string. No type connection
// between the array values and a union type.

// ─── Do: `as const` to preserve literal types in arrays ────────────
//
// `as const` tells TypeScript: "keep the narrowest possible type."
// The array becomes a readonly tuple with literal element types.

export const ROLES = ["admin", "editor", "viewer"] as const;
// typeof ROLES → readonly ["admin", "editor", "viewer"]
// ROLES[0] → "admin" (literal, not string)

type Role = (typeof ROLES)[number];
// Role = "admin" | "editor" | "viewer"

function assignRole(role: Role): string {
  return `Assigned: ${role}`;
}

// ─── Demo ──────────────────────────────────────────────────────────

function main(): void {
  const dir: Direction = "north";
  void move(dir); // "Moving north"
  void turn("south"); // "Turning south"
  // move("up"); // Error: "up" is not assignable to Direction

  void handleError(404); // "Not Found"
  // handleError(999); // Error

  enableDebug({ debug: true });
  // enableDebug({ debug: false }); // Error

  void assignRole("admin"); // "Assigned: admin"
  // assignRole("superadmin"); // Error
}

main();

export type { DebugConfig, Direction, HttpError, Role };
export { assignRole, enableDebug, handleError, move, turn };
