/**
 * Generics Advanced (Beginner) — linking parameters with constraints.
 * Based on Matt Pocock's YouTube videos.
 */

// ─── Don't: `any` erases the input shape ──────────────────────────
//
// function addId(obj: any): any { return { ...obj, id: crypto.randomUUID() }; }
//
// Why it's bad:
// - Returns `any`, so callers get zero autocomplete on the result.
// - The original properties are invisible to the type system.
//   obj.name, obj.age — all typed as `any`, so typos compile silently.
// - If the input shape changes (e.g. `email` renamed to `mail`),
//   the type system won't flag the broken callsites because it never
//   tracked the shape to begin with.
// - What you intended: "preserve the input type and add id."
//   What the type system sees: "any in, any out" — no relationship.

function dirtyAddId(obj: any): any {
  return { ...obj, id: crypto.randomUUID() };
}
void dirtyAddId;

// ─── Do: Generic preserves the exact input type and adds to it ────
//
// `<T>` captures the input shape. `T & { id: string }` is an
// intersection: everything T has, plus an `id: string` field.
//
//   addIdToObject({ name: "Alice", age: 30 })
//   → { name: string; age: number; id: string }
//
// The return type tracks the input exactly. Rename `name` to `firstName`,
// and every callsite that accessed `.name` gets a compile error.

function addIdToObject<T>(obj: T): T & { id: string } {
  return { ...obj, id: crypto.randomUUID() };
}

// ─── Don't: `Record<string, unknown>` destroys the key–value link ─
//
// function getValue(obj: Record<string, unknown>, key: string): unknown {
//   return obj[key];
// }
//
// Why it's bad:
// - Returns `unknown` for every key. You must narrow manually every time.
// - No relationship between `key` and the value type. Passing "name"
//   and "age" both return `unknown` — the type system can't tell them apart.
// - Any string key compiles, even ones that don't exist on the object.
//   `getValue(user, "phoneumber")` (typo) compiles without error.
// - What you intended: "get the value at this specific key."
//   What the type system sees: "get unknown from a bag of unknown."

function dirtyGetValue(obj: Record<string, unknown>, key: string): unknown {
  return obj[key];
}
void dirtyGetValue;

// ─── Do: `TKey extends keyof TObj` links key to the object shape ──
//
// Two type parameters:
//   TObj — the object's full type
//   TKey extends keyof TObj — a key that must exist on that object
//
// TypeScript infers both from the arguments:
//   getValue({ name: "Alice", age: 30 }, "name")
//   → TObj = { name: string; age: number }
//   → TKey = "name"
//   → return type: string
//
// The key and return type are locked to the object. A typo like
// "phoneumber" won't compile — it's not in keyof TObj.

function getValue<TObj, TKey extends keyof TObj>(obj: TObj, key: TKey): TObj[TKey] {
  return obj[key];
}

// ─── Demo ─────────────────────────────────────────────────────────

function main(): void {
  const user = { name: "Alice", age: 30 };
  const withId = addIdToObject(user);
  console.log(withId.name, withId.age, withId.id);

  const name = getValue(user, "name");
  const age = getValue(user, "age");
  console.log(name, age);
}

main();

export { addIdToObject, getValue };
