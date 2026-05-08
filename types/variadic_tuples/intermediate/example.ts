// ── DON'T: any[] for fixed-size arrays ──────────────────────────────────
// Positional type info is lost. The compiler can't verify the input shape.

function _getCoordsBad(coords: any[]): [number, number] {
  return [coords[0], coords[1]];
}
// _getCoordsBad(["oops", true]) compiles fine — no compile-time guarantee

// ── DON'T: Losing tuple length ──────────────────────────────────────────
// `number[]` has length `number`, not a literal — useless for fixed-size checks.

const _arr: number[] = [1, 2, 3];
type _ArrLen = (typeof _arr)["length"]; // number — not 3

// ── DON'T: Index assertions ────────────────────────────────────────────
// Lying to the compiler with `as` casts.

function _firstBad(arr: any[]): string {
  return arr[0] as string; // lies — arr[0] could be anything
}

// ── DO: Tuple operations with infer ─────────────────────────────────────

/** Extracts the exact literal length of a tuple type. */
type TupleLength<T extends readonly unknown[]> = T["length"];

/** Extracts the first element type of a tuple. */
type First<T extends readonly unknown[]> = T extends readonly [infer F, ...unknown[]] ? F : never;

/** Extracts the last element type of a tuple. */
type Last<T extends readonly unknown[]> = T extends readonly [...unknown[], infer L] ? L : never;

/** Helper to create a readonly literal tuple from a value. */
function asConst<T extends readonly unknown[]>(tuple: T): T {
  return tuple;
}

// ── Exports ─────────────────────────────────────────────────────────────
export type { First, Last, TupleLength };
export { asConst };

// ── Demo ────────────────────────────────────────────────────────────────
function main() {
  const pair = asConst([1, "hello"] as const);

  // TupleLength extracts literal 2
  console.log("TupleLength:", {} as TupleLength<typeof pair>);
  // First extracts literal 1
  console.log("First:", {} as First<typeof pair>);
  // Last extracts literal "hello"
  console.log("Last:", {} as Last<typeof pair>);

  const triple = asConst(["a", "b", "c"] as const);
  console.log("Triple last:", {} as Last<typeof triple>);

  type Mixed = [boolean, number, string];
  console.log("Mixed length:", {} as TupleLength<Mixed>);
  console.log("Empty first:", {} as First<readonly []>);
}

// Run demo when executed directly
main();
