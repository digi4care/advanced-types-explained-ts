/**
 * Mapped Types with Modifier Operators — transform every property of a type
 *
 * Mapped types iterate over a type's keys and produce a new shape.
 * Modifier operators (+?, -?, +readonly, -readonly) let you add or remove
 * optionality and readonly on every property at once.
 */

// ─── Don't: Partial<T> when you need ALL keys optional for a different reason ───

/**
 * DON'T — Using `Partial<T>` works but hides intent.
 * If you're building a utility that always makes every key optional,
 * wrapping Partial hides what's happening and couples you to the built-in.
 * Worse: manually retyping every property when Partial won't do.
 */
export type BadPartial<T> = {
  [K in keyof T]?: T[K];
  // This IS what Partial<T> does — but if you need to combine it with
  // other transformations (e.g. make optional AND stringify), you can't
  // compose Partial with another utility without understanding mapped types.
};

// The real problem: manually retyping when you don't know mapped types.
export interface UserProfile {
  name: string;
  age: number;
  email: string;
}

// DON'T — retyping every property just to make them optional
export type BadUserProfileUpdate = {
  name?: string;
  age?: number;
  email?: string;
};
// Adding a field to UserProfile requires updating this type too — easy to forget.

// ─── Don't: Record<string, string> to force all values to string ────────────────

/**
 * DON'T — Using `Record<string, string>` loses the key-value relationship.
 * You get `string` keys instead of the original key names — no autocomplete,
 * no type checking on which keys exist.
 */
export type BadStringified = Record<string, string>;
// Record<string, string> accepts ANY string key — no autocomplete for
// "name" | "age" | "email". You've thrown away the key information.

// ─── Do: MakeAllOptional<T> — the mapped type behind Partial ────────────────────

/**
 * DO — `[P in keyof T]?: T[P]` iterates every key and adds `?`.
 * The `?` modifier makes each property optional while preserving key names
 * and value types. This is exactly what `Partial<T>` does internally.
 */
export type MakeAllOptional<T> = {
  [P in keyof T]?: T[P];
};

export type UserProfileUpdate = MakeAllOptional<UserProfile>;
// { name?: string; age?: number; email?: string }

// ─── Do: StringifyAll<T> — transform every value type to string ─────────────────

/**
 * DO — `[P in keyof T]: string` keeps the original keys but replaces every
 * value type with `string`. Useful for serialization, form data, API payloads.
 */
export type StringifyAll<T> = {
  [P in keyof T]: string;
};

export type StringifiedProfile = StringifyAll<UserProfile>;
// { name: string; age: string; email: string }

// ─── Do: MakeRequired<T> — remove optional modifier with -? ─────────────────────

/**
 * DO — `[P in keyof T]-?: T[P]` removes optionality from every property.
 * The `-?` modifier operator strips the `?`, making all properties required.
 * This is what `Required<T>` does internally.
 */
export type MakeRequired<T> = {
  [P in keyof T]-?: T[P];
};

type MaybeConfig = {
  host?: string;
  port?: number;
  debug?: boolean;
};

export type ResolvedConfig = MakeRequired<MaybeConfig>;
// { host: string; port: number; debug: boolean }

// ─── Do: MakeReadonly<T> — add readonly with +readonly ──────────────────────────

/**
 * DO — `+readonly [P in keyof T]: T[P]` adds `readonly` to every property.
 * The `+readonly` modifier makes all properties immutable.
 * `+` is the default — `readonly` alone implies `+readonly`.
 */
export type MakeReadonly<T> = {
  +readonly [P in keyof T]: T[P];
};

export type FrozenProfile = MakeReadonly<UserProfile>;
// { readonly name: string; readonly age: number; readonly email: string }

// ─── Do: MakeMutable<T> — remove readonly with -readonly ────────────────────────

/**
 * DO — `-readonly [P in keyof T]: T[P]` removes `readonly` from every property.
 * The `-readonly` modifier strips immutability, making all properties mutable.
 */
export type MakeMutable<T> = {
  -readonly [P in keyof T]: T[P];
};

type ReadonlyConfig = {
  readonly apiUrl: string;
  readonly timeout: number;
  readonly retries: number;
};

export type MutableConfig = MakeMutable<ReadonlyConfig>;
// { apiUrl: string; timeout: number; retries: number }

// ─── Do: Combining modifiers ────────────────────────────────────────────────────

/**
 * You can combine modifier operators in a single mapped type.
 * `-readonly` strips readonly, `-?` strips optional — both at once.
 */
export type MakeMutableAndRequired<T> = {
  -readonly [P in keyof T]-?: T[P];
};

type StubbornType = {
  readonly id?: number;
  readonly label?: string;
};

export type CleanType = MakeMutableAndRequired<StubbornType>;
// { id: number; label: string }

// ─── Do: Runtime helper — makeAllOptional ───────────────────────────────────────

/**
 * DO — A runtime companion to MakeAllOptional<T>.
 * Returns a shallow copy with all optional fields omitted when undefined.
 */
export function makeAllOptional<T extends object>(obj: T): MakeAllOptional<T> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as MakeAllOptional<T>;
}

// ─── Modifier operators summary ─────────────────────────────────────────────────
//
// +?        → adds optional to each property (default behavior when using `?`)
// -?        → removes optional from each property
// +readonly → adds readonly to each property (default behavior when using `readonly`)
// -readonly → removes readonly from each property
//
// These operators only work inside mapped types — you can't use them on
// regular interface properties.

// ─── Demo ───────────────────────────────────────────────────────────────────────

function main(): void {
  // MakeAllOptional
  const update1: UserProfileUpdate = { name: "Alice" };
  const update2: UserProfileUpdate = { age: 30, email: "a@b.com" };
  const update3: UserProfileUpdate = {};
  console.log("Optional updates:", { update1, update2, update3 });

  // StringifyAll
  const stringified: StringifiedProfile = {
    name: "Bob",
    age: "25",
    email: "bob@test.com",
  };
  console.log("Stringified:", stringified);

  // MakeRequired
  const resolved: ResolvedConfig = {
    host: "localhost",
    port: 3000,
    debug: false,
  };
  console.log("Required:", resolved);

  // MakeReadonly
  const frozen: FrozenProfile = { name: "Carol", age: 28, email: "c@d.com" };
  console.log("Readonly:", frozen);

  // MakeMutable
  const mutable: MutableConfig = {
    apiUrl: "https://api.test.com",
    timeout: 5000,
    retries: 3,
  };
  mutable.timeout = 10000;
  console.log("Mutable (after edit):", mutable);

  // Combining modifiers
  const clean: CleanType = { id: 1, label: "active" };
  clean.id = 2;
  clean.label = "inactive";
  console.log("Mutable+Required (after edit):", clean);

  // Runtime helper
  const partial = makeAllOptional({ name: "Dave", age: undefined });
  console.log("Runtime makeAllOptional:", partial);
}

main();
