# keyof, typeof, and Indexed Access — Beginner

## keyof — Extract keys from a type

`keyof T` produces a union of all property names in `T`.

```ts
type User = { name: string; age: number; email: string };
type UserKeys = keyof User; // "name" | "age" | "email"
```

## typeof — Derive a type from a value

`typeof value` reads the shape of an existing value and turns it into a type.

```ts
const config = { host: "localhost", port: 3000 };
type AppConfig = typeof config; // { host: string; port: number }
```

## Indexed access — Get a property's type

`T["key"]` returns the type of a specific property, like looking up a value in a map.

```ts
type UserName = User["name"]; // string
type UserAge = User["age"];   // number
```

## Why hardcoding is bad

**Don't** write key unions by hand:

```ts
// Fragile — if User gains a "role" field, this union is stale.
type Keys = "name" | "age" | "email";
```

**Do** derive them:

```ts
type Keys = keyof User; // always in sync with User
```

**Don't** duplicate a type next to its value:

```ts
interface Config { host: string; port: number }
const config: Config = { host: "localhost", port: 3000 };
```

**Do** let `typeof` infer it:

```ts
const config = { host: "localhost", port: 3000 };
type Config = typeof config; // one source of truth
```
