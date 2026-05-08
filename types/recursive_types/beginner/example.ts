// ──────────────────────────────────────────────
// Recursive / Self-Referential Types (Beginner)
// ──────────────────────────────────────────────

// ── TupleToObject ─────────────────────────────
// Converts a tuple of strings into an object where each element
// becomes both the key and the value.

type TupleToObject<T extends readonly string[]> = {
  [K in T[number]]: K;
};

// ── JsonType ──────────────────────────────────
// A self-referential type that describes every valid JSON value.

type JsonType = string | number | boolean | null | JsonType[] | { [key: string]: JsonType };

// ── DON'T: using `any` for JSON data ──────────
//
//   function parseJson(input: string): any {
//     return JSON.parse(input);
//   }
//
//   const data = parseJson('{"name": "Alice"}');
//   data.nm.toUpperCase(); // typo — no error, but crashes at runtime
//
// WHY it's bad:
// - `any` opts out of the type system entirely.
// - The compiler can't catch typos, wrong shapes, or missing fields.
// - Refactoring is impossible — nothing tracks what uses which property.
//
// What the type system sees: anything goes.
// What you intended: structured data with known properties.

// ── DO: constrain parsed values with JsonType ──

function asJson(value: JsonType): JsonType {
  return value;
}

// The compiler now knows which values are legal JSON.
// If you pass a Date, Set, or function, it's a type error.

// ── DON'T: manually typing keys from a tuple ───
//
//   const keys = ["status", "error", "data"] as const;
//   type KeyMap = {
//     status: "status";
//     error: "error";
//     data: "data";
//   };
//
// WHY it's bad:
// - Every time you add or rename a key, you must update the type by hand.
// - Easy to miss one — the compiler can't keep the two in sync.
//
// What the type system sees: an unrelated object literal you typed out.
// What you intended: a type derived from the tuple.

// ── DO: derive the type automatically ─────────

const responseKeys = ["status", "error", "data"] as const;

type ResponseKeyMap = TupleToObject<typeof responseKeys>;

// { status: "status"; error: "error"; data: "data" }

// Adding a new element to responseKeys updates ResponseKeyMap for free.

export type { ResponseKeyMap };
export { asJson, type JsonType, responseKeys, type TupleToObject };
