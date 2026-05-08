// ═══════════════════════════════════════════════════════════════════════
// Discriminated Unions — Beginner
// ═══════════════════════════════════════════════════════════════════════

// ── Don't: Loose typing with a string tag and `any` payload ──────────
//
// TypeScript sees every branch the same — a `payload` of type `any`.
// You can access `.radius`, `.size`, or `.flavor` on *any* variant and
// the compiler won't stop you.  Bugs hide in plain sight.

type LooseShape = {
  type: string; // too wide — any string is accepted
  payload: any; // no narrowing possible
};

function looseArea(shape: LooseShape): number {
  // No error — TypeScript lets you read .radius even when payload is a square.
  // At runtime this returns NaN for non-circles, silently.
  if (shape.type === "circle") {
    return Math.PI * shape.payload.radius ** 2;
  }
  // Oops — `.side` doesn't exist on a circle payload, but no compile error.
  return shape.payload.side * shape.payload.side; // NaN at runtime for circles
}

// ── Don't: Optional bag — all fields optional, contradictory data ────
//
// Nothing prevents a shape with *both* a radius and a size, or a shape
// with *neither*.  The type system can't tell you which fields go together.

type BagShape = {
  kind?: string;
  radius?: number;
  size?: number;
  width?: number;
  height?: number;
};

// Compiles fine — but makes no sense:
const _contradiction: BagShape = { kind: "circle", radius: 5, size: 10 };

// ── Do: Discriminated union with a literal `kind` field ──────────────
//
// Each variant has a unique `kind` value (a string literal type).
// TypeScript narrows the type inside each `switch` / `if` branch, so
// `.radius` is only available when `kind === "circle"`, `.size` only
// when `kind === "square"`, etc.  Contradictory data is impossible to
// construct.

type Circle = { kind: "circle"; radius: number };
type Square = { kind: "square"; size: number };
type Rectangle = { kind: "rectangle"; width: number; height: number };

type Shape = Circle | Square | Rectangle;

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      // TypeScript knows `shape` is `Circle` here — `.radius` is safe.
      return Math.PI * shape.radius ** 2;
    case "square":
      // TypeScript knows `shape` is `Square` here — `.size` is safe.
      return shape.size ** 2;
    case "rectangle":
      // TypeScript knows `shape` is `Rectangle` here — `.width`/`.height` are safe.
      return shape.width * shape.height;
  }
}

export {
  area,
  type BagShape,
  type Circle,
  type LooseShape,
  looseArea,
  type Rectangle,
  type Shape,
  type Square,
};
