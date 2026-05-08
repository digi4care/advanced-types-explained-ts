/**
 * Type Narrowing — typeof, instanceof, in operator, truthiness, discriminated unions.
 * Based on Matt Pocock's YouTube videos.
 */

// ─── Don't: `as string` to force narrow ───────────────────────────
//
// function len(val: string | number): number {
//   return (val as string).length; // LIES if val is a number
// }
//
// Why it's bad:
// - `as string` overrides TypeScript. It says "trust me, I know better."
// - If val is actually a number, you get unexpected runtime behavior.
// - The type checker is silenced, not satisfied. Real bugs slip through.

// ─── Don't: `!` non-null assertion ─────────────────────────────────
//
// function getName(user: { name?: string }): string {
//   return user.name!; // LIES if name is undefined
// }
//
// Why it's bad: `!` removes `null | undefined` from the type without
// checking. If the value IS null/undefined at runtime, you crash.
// Same category as `as` — silencing the checker, not fixing the problem.

function dirtyGetName(user: { name?: string }): any {
  return user.name!;
}
void dirtyGetName;

// ─── Don't: Truthiness check on a union ────────────────────────────
//
// function process(val: string | number | boolean | null) {
//   if (val) {
//     // val is string | number | true here — but did you realize
//     // number 0 and empty string are FALSY? They're excluded!
//   }
// }
//
// Why it's bad: `if (val)` removes falsy values (0, "", false, null).
// That may not be what you intended. Truthiness is not a type check.

// ─── Do: typeof guard — the basic narrowing tool ───────────────────
//
// `typeof x === "string"` is a **type guard**. After the check,
// TypeScript knows the exact type in each branch.

function len(val: string | number): number {
  if (typeof val === "string") {
    return val.length; // val: string
  }
  return val.toFixed(0).length; // val: number
}

// ─── Do: Proper optional handling — provide a default ──────────────

function getName(user: { name?: string }): string {
  return user.name ?? "anonymous";
}

// ─── Do: typeof with multiple branches ─────────────────────────────

function describeValue(val: string | number | boolean): string {
  if (typeof val === "string") {
    return `string: ${val}`;
  }
  if (typeof val === "number") {
    return `number: ${val}`;
  }
  return `boolean: ${val}`;
}

// ─── Do: instanceof for class-based narrowing ──────────────────────
//
// `instanceof` checks the prototype chain. After the check, TypeScript
// narrows to the specific class, giving you access to its methods.

function formatError(err: Error | string): string {
  if (err instanceof Error) {
    return err.message; // err: Error
  }
  return err; // err: string
}

// ─── Do: `in` operator for object property narrowing ───────────────
//
// `"prop" in obj` checks if the property exists on the object.
// TypeScript narrows based on which type has the property.

type Fish = { swim: () => string };
type Bird = { fly: () => string };

function move(animal: Fish | Bird): string {
  if ("swim" in animal) {
    return animal.swim(); // animal: Fish
  }
  return animal.fly(); // animal: Bird
}

// ─── Do: Truthiness narrowing — when you actually want it ──────────
//
// Truthiness is fine when you genuinely want to exclude null/undefined.
// Just be aware: it ALSO excludes 0, "", false, NaN.

function getLength(val: string | null): number {
  if (val) {
    return val.length; // val: string (null excluded)
  }
  return 0; // val: null
}

// ─── Do: Discriminated union narrowing with switch ─────────────────
//
// The discriminant property (here: `type`) has a literal type in each
// variant. TypeScript narrows based on its value.

type Circle = { type: "circle"; radius: number };
type Rectangle = { type: "rectangle"; width: number; height: number };
type Triangle = { type: "triangle"; base: number; height: number };

type Shape = Circle | Rectangle | Triangle;

function getArea(shape: Shape): number {
  switch (shape.type) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      return shape.width * shape.height;
    case "triangle":
      return (shape.base * shape.height) / 2;
  }
}

function describeShape(shape: Shape): string {
  switch (shape.type) {
    case "circle":
      return `Circle(r=${shape.radius})`;
    case "rectangle":
      return `Rectangle(${shape.width}x${shape.height})`;
    case "triangle":
      return `Triangle(base=${shape.base}, h=${shape.height})`;
  }
}

// ─── Demo ──────────────────────────────────────────────────────────

function main(): void {
  void len("hello"); // 5
  void len(42); // 2

  void getName({ name: "Alice" }); // "Alice"
  void getName({}); // "anonymous"

  void describeValue("hi"); // "string: hi"
  void describeValue(42); // "number: 42"
  void describeValue(true); // "boolean: true"

  void formatError(new Error("oops")); // "oops"
  void formatError("not found"); // "not found"

  void move({ swim: () => "swimming" }); // "swimming"
  void move({ fly: () => "flying" }); // "flying"

  void getLength("hello"); // 5
  void getLength(null); // 0

  const circle: Shape = { type: "circle", radius: 5 };
  const rect: Shape = { type: "rectangle", width: 3, height: 4 };
  const tri: Shape = { type: "triangle", base: 6, height: 3 };
  void getArea(circle); // ~78.54
  void getArea(rect); // 12
  void getArea(tri); // 9
  void describeShape(circle);
  void describeShape(rect);
  void describeShape(tri);
}

main();

export type { Bird, Circle, Fish, Rectangle, Shape, Triangle };
export { describeShape, describeValue, formatError, getArea, getLength, getName, len, move };
