/**
 * Mapped Types — transforming object types by iterating over their keys.
 * Based on Matt Pocock's YouTube videos on keyof, mapped types, and readonly modifiers.
 */

// ─── Base Types ───────────────────────────────────────────────────

interface User {
  id: number;
  name: string;
  email: string;
  age: number;
  active: boolean;
}

interface Point {
  x: number;
  y: number;
  z: number;
}

// ─── MyPick<T, K> — reimplementation of Pick ─────────────────────

// ──── Don't: Record<string, any> instead of Pick ──────────────────
// Record<string, any> loses which keys are allowed and what types they hold.
// You get no autocomplete, no excess-property checking, and `any` values.

const _badPick: Record<string, any> = {
  name: "Alice",
  email: "alice@example.com",
  // TypeScript won't catch a typo or wrong type:
  nme: 42, // no error, key is just `string`
};

// ──── Do: MyPick<T, K> — pick specific keys with correct types ───

type MyPick<T, K extends keyof T> = {
  [P in K]: T[P];
};

// ─── MyReadonly<T> — reimplementation of Readonly ────────────────

// ──── Don't: Manually retyping properties as readonly ─────────────
// Repeating every property with `readonly` is verbose, error-prone,
// and silently goes out of sync when the source type changes.

interface _BadReadonlyPoint {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  // If Point gains a `w` field, you'll never know this is stale.
}

// ──── Do: MyReadonly<T> — mapped type applies readonly to every key

type MyReadonly<T> = {
  readonly [P in keyof T]: T[P];
};

// ─── MakeAllOptional<T> — maps all properties to optional ─────────

type MakeAllOptional<T> = {
  [P in keyof T]?: T[P];
};

// ─── StringifyAll<T> — maps all property values to string ─────────

type StringifyAll<T> = {
  [P in keyof T]: string;
};

// ─── TypedObjectKeys — strongly typed Object.keys ────────────────

// ──── Don't: Object.keys(obj) returning string[] ──────────────────
// Object.keys returns `string[]`, so you lose the union type of the keys.
// Indexing the original object with a `string` is unsafe — TypeScript
// won't guarantee the key actually exists.

const _badKeys = Object.keys({ x: 1, y: 2 } as Point);
// _badKeys: string[] — no autocomplete, unsafe `obj[key]`

// ──── Do: typedObjectKeys returns (keyof T)[] ─────────────────────

function typedObjectKeys<T extends object>(obj: T): (keyof T)[] {
  return Object.keys(obj) as (keyof T)[];
}

// ─── Demo ─────────────────────────────────────────────────────────

function main(): void {
  // MyPick: extract a subset of properties
  const nameAndEmail: MyPick<User, "name" | "email"> = {
    name: "Alice",
    email: "alice@example.com",
  };
  console.log("MyPick:", nameAndEmail);

  const idOnly: MyPick<User, "id"> = { id: 1 };
  console.log("MyPick single key:", idOnly);

  // MyReadonly: make all properties readonly
  const frozenPoint: MyReadonly<Point> = { x: 1, y: 2, z: 3 };
  console.log("MyReadonly:", frozenPoint);

  const frozenUser: MyReadonly<User> = {
    id: 1,
    name: "Bob",
    email: "bob@test.com",
    age: 30,
    active: true,
  };
  console.log("Frozen user:", frozenUser);

  // MakeAllOptional: all properties become optional
  const partialUser: MakeAllOptional<User> = { name: "Charlie" };
  console.log("MakeAllOptional:", partialUser);

  const emptyUser: MakeAllOptional<User> = {};
  console.log("Empty optional:", emptyUser);

  // StringifyAll: all property values become strings
  const stringifiedUser: StringifyAll<User> = {
    id: "1",
    name: "Dana",
    email: "dana@test.com",
    age: "25",
    active: "true",
  };
  console.log("StringifyAll:", stringifiedUser);

  const stringPoint: StringifyAll<Point> = {
    x: "10",
    y: "20",
    z: "30",
  };
  console.log("Stringified point:", stringPoint);

  // TypedObjectKeys: get strongly typed keys
  const user: User = {
    id: 1,
    name: "Eve",
    email: "eve@test.com",
    age: 28,
    active: true,
  };

  const keys = typedObjectKeys(user);
  console.log("Typed keys:", keys);

  // Iterate with full type safety
  for (const key of keys) {
    console.log(`  ${String(key)}: ${JSON.stringify(user[key])}`);
  }

  // Works with any object
  const pt: Point = { x: 1, y: 2, z: 3 };
  const ptKeys = typedObjectKeys(pt);
  console.log("Point keys:", ptKeys);
}

export {
  type MakeAllOptional,
  type MyPick,
  type MyReadonly,
  type Point,
  type StringifyAll,
  typedObjectKeys,
  type User,
};

main();
