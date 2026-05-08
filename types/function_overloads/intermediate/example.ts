// ═══════════════════════════════════════════════════════════════
// Function Overloads — Intermediate
// ═══════════════════════════════════════════════════════════════

// ─── DON'T: `any` return type ─────────────────────────────────
// WHY: The caller gets `any` back, so every chained operation is
//      unsound.  Typos, wrong property accesses — nothing is caught.

function _processAny(input: any): any {
  if (typeof input === "string") {
    return input.length;
  }
  return input > 0;
}

// Nothing stops you from calling .toUpperCase() on what is actually a number:
// _processAny("hello").toUpperCase()  ← compiles because return is `any`, but crashes at runtime
const _dangerous: string = _processAny("hello"); // `any` lets you assign a number to string

// ─── DON'T: Union params with union return ─────────────────────
// WHY: The return type is `number | boolean` regardless of input,
//      so the compiler can't narrow it.  Every call site needs a
//      type guard or assertion.

function _processUnion(input: string | number): number | boolean {
  if (typeof input === "string") {
    return input.length;
  }
  return input > 0;
}

const _unionResult = _processUnion("hello"); // number | boolean — not narrowed to number

// ─── DON'T: `as` assertions at every call site ─────────────────
// WHY: The cast lies to the compiler.  If the implementation
//      changes, the assertion hides the breakage.

function _processCast(input: string | number): number | boolean {
  if (typeof input === "string") {
    return input.length;
  }
  return input > 0;
}

const _castResult = _processCast("hello") as number; // if impl changes, this silently breaks

// ═══════════════════════════════════════════════════════════════
// DO: Function overloads
// ═══════════════════════════════════════════════════════════════
// WHY: Each overload signature maps a specific input type to a
//      specific output type.  Callers see exact return types and
//      get full autocomplete.  The implementation signature (bottom)
//      is broader — it's internal, not directly callable.

export function process(input: string): number;
export function process(input: number): boolean;
export function process(input: string | number): number | boolean {
  if (typeof input === "string") {
    return input.length;
  }
  return input > 0;
}

// ─── DO: Overloads beat generics for fixed mappings ───────────
// WHY: A generic `function process<T>(input: T): ???` can't
//      express "string→number, number→boolean" because the
//      relationship isn't uniform.  Overloads model exactly
//      the finite input→output pairs you need.

// ─── DO: createShape API ──────────────────────────────────────
// WHY: Different shape kinds need different required props.
//      Overloads give each call site the right narrowed type
//      without optional fields that don't apply.

type Circle = {
  kind: "circle";
  radius: number;
};

type Rectangle = {
  kind: "rectangle";
  width: number;
  height: number;
};

type Triangle = {
  kind: "triangle";
  base: number;
  height: number;
};

export type Shape = Circle | Rectangle | Triangle;

export function createShape(kind: "circle", props: { radius: number }): Circle;
export function createShape(kind: "rectangle", props: { width: number; height: number }): Rectangle;
export function createShape(kind: "triangle", props: { base: number; height: number }): Triangle;
export function createShape(kind: Shape["kind"], props: Record<string, number>): Shape {
  switch (kind) {
    case "circle":
      return { kind, radius: props.radius };
    case "rectangle":
      return { kind, width: props.width, height: props.height };
    case "triangle":
      return { kind, base: props.base, height: props.height };
  }
}

// ─── Demo ─────────────────────────────────────────────────────
export function main() {
  const len = process("hello"); // number — TS knows this
  const positive = process(42); // boolean — TS knows this

  const circle = createShape("circle", { radius: 5 });
  const rect = createShape("rectangle", { width: 10, height: 4 });
  const tri = createShape("triangle", { base: 6, height: 3 });

  console.log({ len, positive, circle, rect, tri });
}
