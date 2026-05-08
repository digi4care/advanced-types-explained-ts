/**
 * Generics Advanced — generic functions, constraints, defaults, curried generics, and inference.
 * Based on Matt Pocock's YouTube videos.
 */

// ─── Don't: Using `any` for generic functions ──────

// `any` erases all type information. The return type `any & { id: string }`
// simplifies to `any`, so callers get no autocomplete and no type checking.
// Every property access compiles — even typos like `result.namme`.

function dirtyAddIdToObject(obj: any): any & { id: string } {
  return { ...obj, id: crypto.randomUUID() };
}
void dirtyAddIdToObject;

// ─── Do: Generic Function with Inference ──────────────────────────────

// TypeScript infers T from the argument so the return type preserves the original shape.
function addIdToObject<T>(obj: T): T & { id: string } {
  return { ...obj, id: crypto.randomUUID() };
}

// ─── Don't: Using `Record<string, unknown>` instead of constrained generics ──────

// This accepts any key string — even ones that don't exist on the object —
// and returns `unknown`, forcing every caller to narrow the type manually.
// The key→value relationship is lost entirely.

function dirtyGetValue(obj: Record<string, unknown>, key: string): unknown {
  return obj[key];
}
void dirtyGetValue;

// ─── Do: Linking Parameters via Constraints ──────────────────────────────

// TKey extends keyof TObj guarantees the key actually exists on the object,
// and the return type is the exact value type at that key.
function getValue<TObj, TKey extends keyof TObj>(obj: TObj, key: TKey): TObj[TKey] {
  return obj[key];
}

// ─── 3. getDeepValue — Chained Key Constraints ──────────────────────────────

// Each key parameter is constrained to valid keys of the type produced by the previous access.
// This gives you autocomplete and type safety for nested property access.
function getDeepValue<T, K1 extends keyof T, K2 extends keyof T[K1]>(
  obj: T,
  firstKey: K1,
  secondKey: K2,
): T[K1][K2] {
  return obj[firstKey][secondKey];
}

// ─── Don't: Duplicating type parameters instead of using a default ──────

// Without a default generic for TPrefix, every call site must repeat the
// full `Extract<keyof TObj, ...>` expression explicitly, or pass two generic
// arguments every time — noisy and error-prone.

// Without a default, every call site repeats the full Extract expression:
type DirtyApiRoutes = { getUser: string; createUser: string; healthCheck: string };
type DirtyUserKeys = Extract<keyof DirtyApiRoutes, `${"getUser"}${string}`>;
// Usage: DirtyUserKeys resolves to "getUser" — but must be repeated at every call site.

// ─── Do: Default Generic to DRY Up Signatures ──────────────────────────────

// The default empty string makes it usable with zero generics in the common case,
// while still allowing a prefix filter when needed.
type ExtractKeysWithPrefix<TObj, TPrefix extends string = ""> =
  TObj extends Record<string, unknown> ? Extract<keyof TObj, `${TPrefix}${string}`> : never;

// ─── 5. createSet — Generic with Default Type Parameter ──────────────────────────────

// T defaults to string so simple use cases don't need to specify anything,
// but callers can lock it to number, a union, or any other type.
function createSet<T = string>(): {
  add: (value: T) => void;
  has: (value: T) => boolean;
  values: () => T[];
} {
  const items = new Set<T>();
  return {
    add(value: T) {
      items.add(value);
    },
    has(value: T) {
      return items.has(value);
    },
    values() {
      return [...items];
    },
  };
}

// ─── 6. makeKeyRemover — Curried Generic That Locks Across Calls ──────────────────────────────

// The first generic TKeys is locked when you call makeKeyRemover.
// The returned function then only needs TObj, but TKeys stays fixed.
// This is the "generic slot" pattern — currying generics to control inference scope.
function makeKeyRemover<TKeys extends string>(
  ...keys: TKeys[]
): <TObj extends Record<TKeys, unknown>>(obj: TObj) => Omit<TObj, TKeys> {
  return function remover<TObj extends Record<TKeys, unknown>>(obj: TObj): Omit<TObj, TKeys> {
    const result = { ...obj };
    for (const key of keys) {
      delete result[key];
    }
    return result;
  };
}

// ─── Demo ──────────────────────────────

function main(): void {
  // addIdToObject
  const user = addIdToObject({ name: "Alice", age: 30 });
  console.log(user.name, user.age, user.id);

  // getValue
  const scores = { math: 95, english: 88, science: 92 };
  const mathScore = getValue(scores, "math");
  console.log("math score:", mathScore);

  // getDeepValue
  const config = {
    database: { host: "localhost", port: 5432 },
    cache: { host: "redis", ttl: 300 },
  } as const;
  const dbHost = getDeepValue(config, "database", "host");
  console.log("db host:", dbHost);

  // ExtractKeysWithPrefix
  type ApiRoutes = {
    getUser: string;
    getUserById: string;
    createUser: string;
    deleteUser: string;
    healthCheck: string;
  };
  type UserRoutes = ExtractKeysWithPrefix<ApiRoutes, "getUser">;
  // getUser | getUserById
  const userRoutes: UserRoutes[] = ["getUser", "getUserById"];
  console.log("user routes:", userRoutes);

  // Default prefix (empty string) returns all keys
  type AllRoutes = ExtractKeysWithPrefix<ApiRoutes>;
  const allRoutes: AllRoutes[] = [
    "getUser",
    "getUserById",
    "createUser",
    "deleteUser",
    "healthCheck",
  ];
  console.log("all routes:", allRoutes);

  // createSet with default
  const stringSet = createSet();
  stringSet.add("hello");
  stringSet.add("world");
  console.log("string set has 'hello':", stringSet.has("hello"));

  // createSet with explicit generic
  const numberSet = createSet<number>();
  numberSet.add(42);
  numberSet.add(99);
  console.log("number set values:", numberSet.values());

  // makeKeyRemover — curried generics
  const removeNameAndAge = makeKeyRemover("name", "age");
  const cleaned = removeNameAndAge({
    name: "Bob",
    age: 25,
    email: "bob@example.com",
  });
  console.log("cleaned:", cleaned);
}

main();

export type { ExtractKeysWithPrefix };
export { addIdToObject, createSet, getDeepValue, getValue, makeKeyRemover };
