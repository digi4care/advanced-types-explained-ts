/**
 * Union & Intersection Types — combining types with | and &, discriminated unions, never.
 * Based on Matt Pocock's YouTube videos.
 */

// ─── Don't: `any` for values that could be different types ─────────
//
// function format(value: any): string { ... }
//
// Why it's bad:
// - `any` accepts literally everything. You lose all information about
//   what the function received.
// - Outside a runtime `typeof` check, every property access is unchecked —
//   `value.foo.bar` compiles even though `any` carries no such fields.
//   TypeScript *does* narrow `any` inside `typeof` branches, but `any`
//   doesn't prevent wrong types from being passed in the first place.
// - No autocomplete, no type checking, no safety.

function dirtyFormat(value: any): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return value.toFixed(2);
  return String(value);
}
void dirtyFormat;

// ─── Do: Union types — value can be one of several types ───────────
//
// `string | number` means the value is EITHER a string OR a number.
// TypeScript forces you to narrow before using type-specific methods.

function format(value: string | number): string {
  if (typeof value === "string") return value;
  return value.toFixed(2); // TypeScript knows: here value is number
}

// ─── Don't: `as string` casts to fake narrow ──────────────────────
//
// function shout(val: string | number): string {
//   return (val as string).toUpperCase(); // LIES if val is a number
// }
//
// Why it's bad: `as string` tells TypeScript "trust me, it's a string."
// But it might not be. At runtime, (42 as string).toUpperCase() throws.
// You've silenced the type checker without fixing the problem.

// ─── Do: Proper narrowing with typeof ──────────────────────────────

function shout(val: string | number): string {
  if (typeof val === "string") return val.toUpperCase();
  return `${val}`; // safe: val is narrowed to number
}

// ─── Don't: Repeated optional fields instead of discriminated union ─
//
// type Response = {
//   success?: boolean;
//   data?: string;
//   error?: string;
// };
//
// Why it's bad: nothing prevents `success: true` AND `error: "fail"`.
// Both fields are optional, so every consumer must check `if (r.data)`
// AND `if (r.error)` — even though they're mutually exclusive.
// The type admits impossible states.

// ─── Do: Discriminated union — tag tells you which variant ─────────
//
// A "discriminant" is a shared property with a literal type that tells
// TypeScript which branch of the union a value belongs to.

type SuccessResponse = {
  status: "success";
  data: string;
};

type ErrorResponse = {
  status: "error";
  error: string;
};

type ApiResponse = SuccessResponse | ErrorResponse;

function handleResponse(response: ApiResponse): string {
  switch (response.status) {
    case "success":
      return response.data; // TypeScript knows: data exists, error doesn't
    case "error":
      return response.error; // TypeScript knows: error exists, data doesn't
  }
}

// ─── Don't: Intersection with `&` to combine everything ────────────
//
// type AdminUser = { role: string } & { permissions: string[] };
//
// This works, but `role: string` is too wide. Any string passes.
// You get no autocomplete for "admin" | "editor" | "viewer".

// ─── Do: Intersection to compose specific types ────────────────────
//
// Use `&` to layer capabilities on top of a base type.

type BaseUser = {
  id: string;
  name: string;
};

type WithAdmin = {
  role: "admin";
  permissions: string[];
};

type Admin = BaseUser & WithAdmin;
// Admin = { id: string; name: string; role: "admin"; permissions: string[] }

function createAdmin(name: string): Admin {
  return {
    id: crypto.randomUUID(),
    name,
    role: "admin",
    permissions: ["read", "write", "delete"],
  };
}

// ─── `never` for impossible states ─────────────────────────────────
//
// `never` is the type of values that never occur. It's useful in
// exhaustive checks: if every valid case is handled, the default
// branch has type `never`.

type Shape = { kind: "circle"; radius: number } | { kind: "square"; size: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "square":
      return shape.size ** 2;
  }
}

// If you add a new variant to Shape but forget to update area(),
// TypeScript flags the default branch. never catches the bug.

function assertNever(value: never): never {
  throw new Error(`Unhandled: ${value}`);
}

function exhaustiveArea(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "square":
      return shape.size ** 2;
    default:
      return assertNever(shape); // Error if Shape has unhandled variants
  }
}

// ─── Demo ──────────────────────────────────────────────────────────

function main(): void {
  const r1 = format("hello"); // "hello"
  const r2 = format(Math.PI); // "3.14"
  void r1;
  void r2;

  const s1 = shout("hey"); // "HEY"
  const s2 = shout(42); // "42"
  void s1;
  void s2;

  const ok: ApiResponse = { status: "success", data: "done" };
  const err: ApiResponse = { status: "error", error: "failed" };
  void handleResponse(ok); // "done"
  void handleResponse(err); // "failed"

  const admin = createAdmin("Alice");
  void admin;

  const circle: Shape = { kind: "circle", radius: 5 };
  const square: Shape = { kind: "square", size: 4 };
  void area(circle); // ~78.54
  void area(square); // 16
  void exhaustiveArea(circle);
  void exhaustiveArea(square);
}

main();

export type { Admin, ApiResponse, BaseUser, ErrorResponse, Shape, SuccessResponse };
export { area, assertNever, createAdmin, exhaustiveArea, format, handleResponse, shout };
