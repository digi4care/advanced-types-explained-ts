/**
 * Conditional Types — Distributive conditionals, `never` filtering, union manipulation.
 *
 * Conditional types distribute over unions when the checked type is a naked type parameter.
 * `T extends U ? X : Y` breaks T into each union member, checks each independently,
 * and collects results. `never` members vanish from the resulting union.
 */

// ─── Don't: Manually listing union members to exclude one ──────────
//
// Someone has a Status union and wants to exclude "error".
// Rewriting the union manually is fragile — if a new status is added
// to the original union, you must remember to update the exclusion too.
// This is a DRY violation that silently drifts.

type Status = "pending" | "active" | "completed" | "error" | "archived";

// Fragile: every time Status changes, this must change too
type _DirtyNonErrorStatus = "pending" | "active" | "completed" | "archived";
// If someone adds "timeout" to Status but forgets DirtyNonErrorStatus,
// no compile error catches the divergence.

// ─── Don't: Using `as any` to bypass union narrowing ───────────────
//
// Sometimes people cast to `any` to shove a value through a narrow type.
// This loses ALL type safety — you can assign literally anything.

function _dirtyExclude(status: any): any {
  if (status === "error") return null;
  return status;
}
// dirtyExclude(42) → no error. dirtyExclude({}) → no error.
// The return type is `any` — caller learns nothing.

// ─── Do: `RemoveFromUnion<T, U>` — distributive conditional ────────
//
// When T is a naked type parameter (not wrapped in a tuple, etc.),
// the conditional distributes: `T extends U ? never : T` means:
//   1. Break T into each union member
//   2. For each member: if it extends U → replace with `never`
//   3. `never` disappears from unions: `"a" | never | "b"` → `"a" | "b"`
//   4. Collect the surviving members

/** Remove all members from union T that extend U. */
type RemoveFromUnion<T, U> = T extends U ? never : T;

type NonErrorStatus = RemoveFromUnion<Status, "error">;
// "pending" extends "error" ? never : "pending" → "pending"
// "active"  extends "error" ? never : "active"  → "active"
// "completed" extends "error" ? never : "completed" → "completed"
// "error"   extends "error" ? never : "error"   → never
// "archived" extends "error" ? never : "archived" → "archived"
// Result: "pending" | "active" | "completed" | "archived"

// Works with any union and any filter:
type NotArchived = RemoveFromUnion<Status, "archived">;
// "pending" | "active" | "completed" | "error"

// ─── Do: `FilterString<T>` — remove all string members ─────────────
//
// More specific: removes every member that extends `string`.
// Useful when a mixed union includes string literals you want to strip.

type MixedEvent = "click" | "hover" | 404 | 500 | true | null;

/** Remove all members from T that extend string. */
type FilterString<T> = T extends string ? never : T;

type NonStringEvent = FilterString<MixedEvent>;
// "click" → never, "hover" → never
// 404 → 404, 500 → 500, true → true, null → null
// Result: 404 | 500 | true | null

// ─── Do: `KeepOnly<T, U>` — opposite direction ─────────────────────
//
// `T extends U ? T : never` keeps ONLY members that extend U.
// This is the complement of RemoveFromUnion.

/** Keep only members from union T that extend U. */
type KeepOnly<T, U> = T extends U ? U : never;

type OnlyErrorStatus = KeepOnly<Status, "error">;
// "pending" → never, "active" → never, ..., "error" → "error"
// Result: "error"

// Broader filter: keep all string members
type KeepStrings<T> = T extends string ? T : never;

type StringEvents = KeepStrings<MixedEvent>;
// "click" | "hover"

// ─── Do: Runtime validation with type-level filtering ──────────────

const VALID_STATUSES = ["pending", "active", "completed", "error", "archived"] as const;

const ALL_STATUSES = new Set<string>(VALID_STATUSES);

/**
 * Creates a filtered status string, validating at runtime.
 * Returns the status if valid and not excluded, null otherwise.
 */
function createFilteredStatus<T extends Status>(
  status: T,
  exclude: Status,
): RemoveFromUnion<T, typeof exclude> | null {
  if (!ALL_STATUSES.has(status)) return null;
  if (status === exclude) return null;
  return status as RemoveFromUnion<T, typeof exclude> | null;
}

// ─── Do: `ExtractMember<T, U>` — extract by base type ──────────────
//
// TypeScript ships `Exclude<T, U>` and `Extract<T, U>` built-in.
// They work exactly like RemoveFromUnion and KeepOnly.
// Understanding the distributive mechanism lets you write custom variants.

/** Custom extract: keep members extending U, same as built-in Extract. */
type ExtractMember<T, U> = T extends U ? T : never;

type _NumericEvent = ExtractMember<MixedEvent, number>; // 404 | 500

// ─── Demo ──────────────────────────────────────────────────────────

function main(): void {
  // RemoveFromUnion removes matching members
  const active: NonErrorStatus = "active";
  const pending: NonErrorStatus = "pending";
  void active;
  void pending;

  // FilterString strips all string members
  const code: NonStringEvent = 404;
  const flag: NonStringEvent = true;
  void code;
  void flag;

  // KeepOnly selects matching members
  const err: OnlyErrorStatus = "error";
  void err;

  // Runtime filtered status
  const result1 = createFilteredStatus("pending", "error");
  const result2 = createFilteredStatus("error", "error");
  console.log("Filtered 'pending' (exclude 'error'):", result1); // "pending"
  console.log("Filtered 'error' (exclude 'error'):", result2); // null
}

main();

export {
  createFilteredStatus,
  type ExtractMember,
  type FilterString,
  type KeepOnly,
  type KeepStrings,
  type MixedEvent,
  type NonErrorStatus,
  type NonStringEvent,
  type NotArchived,
  type OnlyErrorStatus,
  type RemoveFromUnion,
  type Status,
  type StringEvents,
  VALID_STATUSES,
};
