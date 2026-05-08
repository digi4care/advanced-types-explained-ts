/**
 * Template Literal Types — using string templates, `infer`, and key remapping
 * to parse strings and transform object keys at the type level.
 * Based on Matt Pocock's YouTube videos on template literals and search param decoding.
 */

// ─── Don't: Parsing URL params with any ──────────────────────────
//
// This is what AI typically generates. It works at runtime but
// throws away ALL type information. No autocomplete, no compile-time
// errors when you misspell a key, no way to know what params exist.

function parseParamsDirty(search: string): Record<string, any> {
  const params: Record<string, any> = {};
  for (const part of search.split("&")) {
    const [key, value] = part.split("=");
    params[key] = value;
  }
  return params;
}

// No autocomplete on result. Typo "latitdue" compiles fine.
// result.latitdue — no error, just undefined at runtime.
const _dirtyResult = parseParamsDirty("name=Alice&age=30");
console.log("Dirty params:", _dirtyResult.name); // any — no autocomplete, no type checking

// ─── Don't: Removing prefixes with as any ─────────────────────────
//
// When an API returns { maps_longitude: 12, maps_latitude: 34 },
// the dirty approach manually picks keys and asserts the result.
// Easy to miss a key, no autocomplete, and `as any` hides mistakes.

interface ApiLocationDirty {
  maps_longitude: number;
  maps_latitude: number;
  maps_zoom: number;
}

function removePrefixDirty(obj: ApiLocationDirty): Record<string, any> {
  return {
    longitude: (obj as any).maps_longitude,
    latitude: (obj as any).maps_latitude,
    zoom: (obj as any).maps_zoom,
    // Easy to forget a key here — no compile error if you do
  };
}

void removePrefixDirty;

// ─── Do: RemovePrefix<T, P> — strip a prefix from a string ────────
//
// Uses a template literal conditional: if T matches `${P}${infer Rest}`,
// extract the remainder. Otherwise return T unchanged.

/**
 * Strips prefix P from string T using template literal inference.
 * Returns the suffix after P, or T itself if the prefix doesn't match.
 */
type RemovePrefix<T extends string, P extends string> = T extends `${P}${infer Rest}` ? Rest : T;

// Type-level tests:
//   RemovePrefix<"maps_longitude", "maps_"> → "longitude"
//   RemovePrefix<"longitude", "maps_">      → "longitude" (no prefix, unchanged)

// ─── Do: RemovePrefixFromKeys<T, P> — remap all keys ─────────────
//
// Combines a mapped type with key remapping (`as`) and RemovePrefix.
// This is the elegant way to strip prefixes from every key in an object type.

/**
 * Maps over all keys of T, stripping prefix P from each key name.
 * Values are preserved exactly as-is.
 */
type RemovePrefixFromKeys<T, P extends string> = {
  [K in keyof T as RemovePrefix<K & string, P>]: T[K];
};

// ─── Do: Split<S, D> — split a string by delimiter at the type level ──

/**
 * Recursively splits string S by delimiter D into a tuple of strings.
 * Split<"a&b&c", "&"> → ["a", "b", "c"]
 */
type Split<S extends string, D extends string> = S extends `${infer Head}${D}${infer Tail}`
  ? [Head, ...Split<Tail, D>]
  : [S];

// ─── Do: ParseSearchParams<Q> — typed query string parsing ────────
//
// Uses template literal types to extract key-value pairs from a query string.
// Produces a typed object where each key maps to its exact value string.
// The recursive intersection pattern preserves precise key→value pairing.
/**
 * Parses a query string into a typed object preserving exact key-value pairing.
 * "name=Alice&age=30" → { name: "Alice" } & { age: "30" } → { name: "Alice"; age: "30" }
 * TypeScript's leftmost-biased inference makes V stop at the first "&",
 * so no additional splitting of V is needed.
 */
type ParseSearchParams<Q extends string> = Q extends `${infer K}=${infer V}&${infer Rest}`
  ? Record<K, V> & ParseSearchParams<Rest>
  : Q extends `${infer K}=${infer V}`
    ? Record<K, V>
    : {};

// ─── Do: CreateRoute<T> — build typed route strings ───────────────
//
// Template literal types can constrain string composition.
// This enforces that route segments match expected patterns.

/**
 * Constrains a route string to start with a base path.
 * Useful for building type-safe API route definitions.
 */
type CreateRoute<Base extends string, Path extends string> = Path extends `/${string}`
  ? `${Base}${Path}`
  : `${Base}/${Path}`;

// ─── Runtime helpers ──────────────────────────────────────────────

/**
 * Strips a prefix from a string at runtime.
 * The type-level version (RemovePrefix) provides compile-time guarantees;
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
 * Parses a URL search string into a typed object.
 * Returns an object with string values for each parameter.
 */
function parseSearchParams<Q extends string>(search: Q): ParseSearchParams<Q> {
  const params = {} as Record<string, string>;
  if (!search) return params as never;
  for (const part of search.split("&")) {
    const eqIndex = part.indexOf("=");
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex);
    const value = part.slice(eqIndex + 1);
    params[key] = value;
  }
  return params as never;
}

// ─── Demo ─────────────────────────────────────────────────────────

// Clean API response type with prefixed keys
interface MapsApiLocation {
  maps_longitude: number;
  maps_latitude: number;
  maps_zoom: number;
}

// The transformed type — prefix stripped, same values
type CleanLocation = RemovePrefixFromKeys<MapsApiLocation, "maps_">;
// { longitude: number; latitude: number; zoom: number }

// Route building examples
type UserRoute = CreateRoute<"/api/v1", "/users">;
type PostRoute = CreateRoute<"/api/v1", "posts">;
// "/api/v1/posts" (auto-adds leading slash)

function main(): void {
  // Removing prefixes from API response keys
  const apiResponse: MapsApiLocation = {
    maps_longitude: -73.9857,
    maps_latitude: 40.7484,
    maps_zoom: 12,
  };

  const clean = removePrefixedKeys(apiResponse, "maps_");
  console.log("Original:", apiResponse);
  console.log("Clean:", clean);
  // clean.longitude, clean.latitude, clean.zoom — full autocomplete

  // Parsing search params
  const params = parseSearchParams("name=Alice&age=30&active=true");
  console.log("Parsed params:", params);

  console.log("Template literal types working — see type-level tests in example.test.ts");
}

export {
  type CleanLocation,
  type CreateRoute,
  type MapsApiLocation,
  type ParseSearchParams,
  parseSearchParams,
  type RemovePrefix,
  type RemovePrefixFromKeys,
  removePrefixedKeys,
  type Split,
  stripPrefix,
};

main();
