/**
 * Function Overloads — multiple signatures mapping specific inputs to specific outputs.
 * Based on Matt Pocock's YouTube videos on compose() overloads and overloads vs generics.
 *
 * Key insight: when the return type depends on the *shape* of the arguments (not just
 * their type parameter), overloads give you precise per-call-site types that generics
 * cannot express.
 */

// ─── Don't: `any` return type when output depends on input ──────────────────────────────

/**
 * The classic "process" function that returns different types depending on input.
 * Using `any` means: no autocomplete, no compile-time errors, silent propagation of bugs.
 * Every caller gets `any` — the type system is completely defeated.
 */
export function dirtyProcess(input: any): any {
  if (typeof input === "string") return input.length;
  if (typeof input === "number") return input > 0;
  return null;
}

// ─── Don't: Union params that lose the input→output relationship ──────────────────────────────

/**
 * Union parameters tell TypeScript "input could be string OR number" and
 * "output could be number OR boolean" — but they don't express the *relationship*.
 * Callers get `number | boolean` back even when they pass a string.
 * No autocomplete hint about which input produces which output.
 */
export function unionProcess(input: string | number): number | boolean | null {
  if (typeof input === "string") return input.length;
  if (typeof input === "number") return input > 0;
  return null;
}

// ─── Don't: `as` assertions at every call site ──────────────────────────────

/**
 * Without overloads, callers resort to type assertions to "fix" the return type.
 * Each `as` is a lie — if the implementation changes, these assertions hide the breakage.
 */
export function assertionProcess(input: string | number): number | boolean | null {
  if (typeof input === "string") return input.length;
  if (typeof input === "number") return input > 0;
  return null;
}

// ─── Do: Function overloads for precise input→output mapping ──────────────────────────────

/**
 * Each overload signature maps a specific input type to a specific output type.
 * Callers get exact return types and IDE autocomplete shows all valid signatures.
 * The implementation signature (bottom) is broader — it's internal, callers never see it.
 */
export function process(input: string): number;
export function process(input: number): boolean;
export function process(input: string | number): number | boolean {
  if (typeof input === "string") return input.length;
  return input > 0;
}

// ─── Do: When overloads beat generics ──────────────────────────────

/**
 * Overloads win when you have a *fixed set* of input→output mappings.
 * There's no generic formula `T → F<T>` that captures "string→number, number→boolean".
 * The mapping is arbitrary — overloads are the only way to express it.
 *
 * This is the key distinction from generics:
 * - Generics: relationship is "same type in and out" or "transform via mapped type"
 * - Overloads: relationship is "this specific input produces that specific output"
 */

// ─── Do: compose() with overloads — the motivating example ──────────────────────────────

/**
 * `compose(f)` returns a function that applies `f`.
 * `compose(f, g)` returns a function that applies `f` then `g`.
 * `compose(f, g, h)` returns a function that applies `f` then `g` then `h`.
 *
 * Each arity has its own overload that chains the intermediate types correctly.
 * Without overloads, the intermediate type would be `any` — losing the entire chain.
 */

// Helper type: extract the input and output of a single-argument function.
type Fn = (a: unknown) => unknown;

// Overload: 1 function — just wraps it.
export function compose<A, B>(fn1: (a: A) => B): (a: A) => B;
// Overload: 2 functions — chains A→B→C.
export function compose<A, B, C>(fn1: (a: A) => B, fn2: (b: B) => C): (a: A) => C;
// Overload: 3 functions — chains A→B→C→D.
export function compose<A, B, C, D>(
  fn1: (a: A) => B,
  fn2: (b: B) => C,
  fn3: (c: C) => D,
): (a: A) => D;
// Implementation signature — broader, never seen by callers.
export function compose(...fns: Fn[]): (a: unknown) => unknown {
  return (input: unknown) => fns.reduce((acc, fn) => fn(acc), input);
}

// ─── Do: When generics beat overloads ──────────────────────────────

/**
 * Generics win when the relationship IS a simple type-level formula.
 * `identity<T>(val: T): T` — returns exactly what you pass in.
 * No overloads needed because there's one rule: "output type = input type".
 *
 * Overloading `identity` for string/number/boolean/etc. would be absurd —
 * the generic captures the pattern perfectly.
 */
export function identity<T>(val: T): T {
  return val;
}

/**
 * Similarly, `wrap<T>(val: T): { value: T }` — always wraps in an object.
 * The relationship `T → { value: T }` is uniform, so a generic is the right tool.
 */
export function wrap<T>(val: T): { value: T } {
  return { value: val };
}

// ─── Do: Overloads for API ergonomics — createShape example ──────────────────────────────

/**
 * Real-world APIs often have convenience overloads.
 * `createShape("circle", { radius: 5 })` → Circle
 * `createShape("rect", { width: 10, height: 20 })` → Rectangle
 *
 * Without overloads, you'd need a single return type `Circle | Rectangle` and
 * callers would need type guards after every call — even though they already
 * specified which shape they want.
 */
export interface Circle {
  kind: "circle";
  radius: number;
}

export interface Rectangle {
  kind: "rect";
  width: number;
  height: number;
}

export function createShape(kind: "circle", props: { radius: number }): Circle;
export function createShape(kind: "rect", props: { width: number; height: number }): Rectangle;
export function createShape(
  kind: "circle" | "rect",
  props: Record<string, number>,
): Circle | Rectangle {
  if (kind === "circle") return { kind: "circle", radius: props.radius as number };
  return {
    kind: "rect",
    width: props.width as number,
    height: props.height as number,
  };
}

// ─── Demo ──────────────────────────────

function main(): void {
  // process overloads — precise return types
  const len: number = process("hello");
  const positive: boolean = process(42);

  // compose overloads — type-safe function composition
  const addOne = (n: number): number => n + 1;
  const numToString = (n: number): string => String(n);
  const stringToLen = (s: string): number => s.length;

  const addOneResult = compose(addOne); // (a: number) => number
  const chained = compose(addOne, numToString); // (a: number) => string
  const triple = compose(addOne, numToString, stringToLen); // (a: number) => number

  console.log(addOneResult(5)); // 6
  console.log(chained(5)); // "6"
  console.log(triple(5)); // 1

  // identity — generic, not overloaded
  const id = identity("hello"); // string

  // wrap — generic
  const wrapped = wrap(42); // { value: number }

  // createShape overloads
  const circle = createShape("circle", { radius: 5 }); // Circle
  const rect = createShape("rect", { width: 10, height: 20 }); // Rectangle

  console.log(id, wrapped, circle, rect, len, positive);
}

main();
