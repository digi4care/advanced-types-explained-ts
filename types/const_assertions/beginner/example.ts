// --- Don't: TypeScript widens array elements to `string` ---
// Without `as const`, TypeScript sees `string[]`, not the specific literals.
// You can push any string into it — the type system won't catch typos or invalid values.
const _rolesBad = ["admin", "user"];
// rolesBad.push("anything"); // No error — `string[]` accepts every string
// type RoleBad = (typeof rolesBad)[number]; // `string`, not "admin" | "user"

// --- Do: `as const` locks in the exact literal types ---
// TypeScript now sees `readonly ["admin", "user"]`.
// The array is immutable and every element keeps its literal type.
export const ROLES = ["admin", "user"] as const;

// Derive the union from the single source of truth — no duplicate definitions.
export type Role = (typeof ROLES)[number]; // "admin" | "user"

// --- Don't: Define type and value separately (DRY violation) ---
// If you add "moderator" to one but not the other, there is no compile-time error.
type _StatusOld = "active" | "inactive";
const _statusesOld = ["active", "inactive"]; // widened to string[] — no link to StatusOld

// --- Do: Derive the type FROM the value ---
export const STATUSES = ["active", "inactive"] as const;
export type Status = (typeof STATUSES)[number]; // "active" | "inactive"

// --- `as const` on an object preserves literal types and makes it deeply readonly ---
export const CONFIG = {
  host: "localhost",
  port: 3000,
} as const;
// typeof CONFIG.port is `3000`, not `number`
// typeof CONFIG.host is `"localhost"`, not `string`

/** Returns the roles array. Read-only at the type level. */
export function getRoleList(): readonly Role[] {
  return ROLES;
}
