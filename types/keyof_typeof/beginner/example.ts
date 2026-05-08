// --- Don't: Hardcode key unions separately from the interface ---

// If User gains a "role" field, this union is stale and the compiler won't warn you.
type _BadUserKeys = "name" | "age" | "email";

// --- Do: Derive the key union from the type itself ---

type User = {
  name: string;
  age: number;
  email: string;
};

// keyof extracts all property names as a union type.
// Single source of truth — adding a field to User updates this automatically.
type UserKeys = keyof User; // "name" | "age" | "email"

// Indexed access: T["key"] gives you the type of a specific property.
type UserName = User["name"]; // string
type UserAge = User["age"]; // number

// --- Don't: Duplicate the type alongside the value ---

// Two places to keep in sync. Change one, forget the other.
// interface Config { host: string; port: number }
// const config: Config = { host: "localhost", port: 3000 };

// --- Do: Let typeof derive the type from the value ---

const config = {
  host: "localhost",
  port: 3000,
};

// typeof reads the shape from the actual value — no duplication.
type AppConfig = typeof config; // { host: string; port: number }

export type { AppConfig, User, UserAge, UserKeys, UserName };
export { config };
