/**
 * Template Literal Types — removing and adding prefixes at the type level.
 * Combines conditional types + template literal inference + mapped type key remapping.
 * Based on Matt Pocock's YouTube videos on template literals and key remapping.
 */

// ─── Don't: Manually retyping every key — brittle, error-prone ──────
//
// When an API returns prefixed keys like { api_name, api_email },
// the dirty approach manually builds a new type. This duplicates knowledge:
// if the API adds or renames a field, you must update both places.
// One missed key = silent `undefined` at runtime.

type DirtyApiUser = {
  api_name: string;
  api_email: string;
  api_age: number;
};

// Manually retyped — easy to miss a field or get a value type wrong
type DirtyCleanUser = {
  name: string;
  email: string;
  age: number;
};

// If someone adds api_role to DirtyApiUser but forgets DirtyCleanUser,
// no compile error. The type system can't check the correspondence.

// ─── Don't: Record<string, any> when transforming keys ─────────────
//
// This is what AI typically generates. It works at runtime but
// throws away ALL type information. No autocomplete, no compile-time
// errors when you misspell a key.

function removePrefixDirty(obj: Record<string, any>, prefix: string): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    const cleanKey = key.startsWith(prefix) ? key.slice(prefix.length) : key;
    result[cleanKey] = value;
  }
  return result;
}

// No autocomplete on cleaned. Typo "emaill" compiles fine.
const _dirtyResult = removePrefixDirty({ api_name: "Alice", api_age: 30 }, "api_");
// _dirtyResult is Record<string, any> — all type info lost
console.log("Dirty:", _dirtyResult.name); // any — no autocomplete, no checking
console.log("Dirty typo:", _dirtyResult.emaill); // any — compiles, undefined at runtime

// ─── Do: RemovePrefix<S, P> — conditional + template literal ───────
//
// The key insight: `S extends \`${P}${infer Rest}\`` is a pattern match.
// If S starts with P, TypeScript extracts the remainder as Rest.
// Otherwise, S is returned unchanged — so non-matching strings pass through safely.

/**
 * Strips prefix P from string S using template literal inference.
 * If S starts with P, returns the suffix after P.
 * If S doesn't start with P, returns S unchanged.
 */
type RemovePrefix<S extends string, P extends string> = S extends `${P}${infer Rest}` ? Rest : S;

// Type-level tests:
//   RemovePrefix<"api_name", "api_">  → "name"
//   RemovePrefix<"name", "api_">      → "name" (no prefix → unchanged)
//   RemovePrefix<"api_api_key", "api_"> → "api_key" (only first prefix stripped)

// ─── Do: RemovePrefixFromKeys<T, P> — mapped type with key remapping ─
//
// Key remapping (`as` clause in mapped types, TS 4.1+) transforms each key
// while preserving its value type exactly. The `as` clause remaps each key
// through RemovePrefix. `K & string` narrows keyof T to string keys only
// (keyof T can include symbol keys, which can't go in template literals).

/**
 * Maps over all keys of T, stripping prefix P from each key name.
 * Values are preserved exactly as-is — this is a homomorphic mapped type,
//  so readonly/optional modifiers on properties are preserved too.
 */
type RemovePrefixFromKeys<T, P extends string> = {
  [K in keyof T as RemovePrefix<K & string, P>]: T[K];
};

// ─── Do: AddPrefixToKeys<T, P> — the opposite direction ─────────────
//
// Prepending is simpler — no conditional needed. Template literals
// compose directly: `${P}${K}` concatenates prefix + key for every key.

/**
 * Prepends prefix P to every string key in T.
 * Useful for namespacing flat config objects into API shapes.
 */
type AddPrefixToKeys<T, P extends string> = {
  [K in keyof T as `${P}${K & string}`]: T[K];
};

// ─── Runtime helpers ────────────────────────────────────────────────

/**
 * Strips a prefix from a string at runtime.
 * The type-level RemovePrefix provides compile-time guarantees;
 * this function provides the matching runtime behavior.
 */
function stripPrefix(str: string, prefix: string): string {
  return str.startsWith(prefix) ? str.slice(prefix.length) : str;
}

/**
 * Removes a prefix from every key in an object.
 * Type-safe: the return type is RemovePrefixFromKeys<T, P>.
 */
function removePrefixedKeys<T extends object, P extends string>(
  obj: T,
  prefix: P,
): RemovePrefixFromKeys<T, P> {
  const result = {} as Record<string, unknown>;
  for (const [key, value] of Object.entries(obj)) {
    result[stripPrefix(key, prefix)] = value;
  }
  return result as RemovePrefixFromKeys<T, P>;
}

/**
 * Adds a prefix to every key in an object.
 * Type-safe: the return type is AddPrefixToKeys<T, P>.
 */
function addPrefixedKeys<T extends object, P extends string>(
  obj: T,
  prefix: P,
): AddPrefixToKeys<T, P> {
  const result = {} as Record<string, unknown>;
  for (const [key, value] of Object.entries(obj)) {
    result[`${prefix}${key}`] = value;
  }
  return result as AddPrefixToKeys<T, P>;
}

// ─── Demo ──────────────────────────────────────────────────────────

// Clean domain model — what we want to work with in our app
type User = {
  name: string;
  email: string;
  age: number;
};

// The API returns prefixed keys
type ApiUser = AddPrefixToKeys<User, "api_">;
// { api_name: string; api_email: string; api_age: number }

// Transform back to clean shape
type CleanApiUser = RemovePrefixFromKeys<ApiUser, "api_">;
// { name: string; email: string; age: number }

// This is exactly User:
type _UserCheck = CleanApiUser extends User ? (User extends CleanApiUser ? true : never) : never;

// Runtime round-trip
const apiResponse: ApiUser = {
  api_name: "Alice",
  api_email: "alice@example.com",
  api_age: 30,
};

const cleaned = removePrefixedKeys(apiResponse, "api_");
// cleaned: { name: string; email: string; age: number }

const rePrefixed = addPrefixedKeys(cleaned, "api_");
// rePrefixed: { api_name: string; api_email: string; api_age: number }

function main(): void {
  console.log("API response:", apiResponse);
  console.log("Cleaned:", cleaned);
  console.log("Re-prefixed:", rePrefixed);
  console.log("stripPrefix('api_name', 'api_'):", stripPrefix("api_name", "api_"));
  console.log("stripPrefix('name', 'api_'):", stripPrefix("name", "api_"));
}

main();

export {
  type AddPrefixToKeys,
  type ApiUser,
  addPrefixedKeys,
  type CleanApiUser,
  type DirtyApiUser,
  type DirtyCleanUser,
  type RemovePrefix,
  type RemovePrefixFromKeys,
  removePrefixedKeys,
  stripPrefix,
  type User,
};
