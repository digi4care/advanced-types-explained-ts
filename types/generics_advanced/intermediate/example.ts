// =============================================================================
// Generics Advanced — Linked Parameters & Deep Nesting
// =============================================================================
// Level: Intermediate
// Concepts: `TKey extends keyof TObj`, linked type params, 2-level nested access
// =============================================================================

// ---------- DON'T: No relationship between key and value ----------

/**
 * WHY it's bad:
 * - `key` is just `string` — any string compiles, even ones that aren't keys of `obj`.
 * - Return type is `any` — the caller gets zero type information about the value.
 * - A typo like `getBadValue(user, "usrname")` compiles without error.
 * - Every downstream consumer spreads `any` into the codebase.
 */
function getBadValue(obj: any, key: string): any {
  return obj[key];
}

/**
 * WHY it's bad:
 * - `Record<string, unknown>` accepts every string key.
 * - Return is `unknown`, forcing every caller to narrow with type assertions.
 * - The relationship "key X yields value type Y" is completely lost.
 * - You lose autocomplete — the type has no known keys to suggest.
 */
function getRecordValue(obj: Record<string, unknown>, key: string): unknown {
  return obj[key];
}

/**
 * WHY it's bad (for setters):
 * - No constraint between key and value — you can set `"age"` to `"not a number"`.
 * - Silently corrupts data shape; TypeScript can't help.
 */
function setBadValue(obj: any, key: string, value: any): void {
  obj[key] = value;
}

// ---------- DO: Linked type parameters ----------

/**
 * `TKey extends keyof TObj` links the key to the object's actual keys.
 *
 * WHY it's better:
 * - TypeScript infers `TKey` from the second argument.
 * - The return type is `TObj[TKey]` — the exact value type for that key.
 * - You get autocomplete for valid keys.
 * - Passing a non-existent key is a compile error.
 */
function getValue<TObj, TKey extends keyof TObj>(obj: TObj, key: TKey): TObj[TKey] {
  return obj[key];
}

/**
 * Linked params work in both directions.
 *
 * WHY it's better:
 * - `value` is typed as `TObj[TKey]` — TypeScript ensures the value matches
 *   the type at that specific key.
 * - Setting `"age"` to a string is a compile error; it must be a number.
 * - The constraint flows: key → correct value type.
 */
function setValue<TObj, TKey extends keyof TObj>(obj: TObj, key: TKey, value: TObj[TKey]): void {
  obj[key] = value;
}

/**
 * 2-level nested access with chained constraints.
 *
 * WHY it's better:
 * - `K1 extends keyof T` — first key must be a real key of the root object.
 * - `K2 extends keyof T[K1]` — second key must be a real key of the nested object
 *   at `T[K1]`. Each constraint builds on the previous one.
 * - Return type is `T[K1][K2]` — the exact value type two levels deep.
 * - Both keys get autocomplete; invalid paths are compile errors.
 */
function getDeepValue<T, K1 extends keyof T, K2 extends keyof T[K1]>(
  obj: T,
  k1: K1,
  k2: K2,
): T[K1][K2] {
  return obj[k1][k2];
}

// ---------- Demo ----------

type User = {
  name: string;
  age: number;
  active: boolean;
};

type UserDeep = {
  profile: {
    name: string;
    avatar: string;
  };
  stats: {
    score: number;
    level: number;
  };
};

function main() {
  const user: User = { name: "Ada", age: 36, active: true };

  // DO: linked params — correct return type inferred
  const name = getValue(user, "name"); // string
  const age = getValue(user, "age"); // number
  const active = getValue(user, "active"); // boolean

  console.log("getValue:", { name, age, active });

  // DO: setValue — value must match the key's type
  setValue(user, "name", "Grace");
  setValue(user, "age", 40);

  console.log("after setValue:", user);

  // DO: getDeepValue — 2-level nesting with full type safety
  const deep: UserDeep = {
    profile: { name: "Ada", avatar: "ada.png" },
    stats: { score: 99, level: 5 },
  };

  const avatar = getDeepValue(deep, "profile", "avatar"); // string
  const score = getDeepValue(deep, "stats", "score"); // number

  console.log("getDeepValue:", { avatar, score });
}

export type { User, UserDeep };
export { getBadValue, getDeepValue, getRecordValue, getValue, main, setBadValue, setValue };
