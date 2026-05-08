// --- Base type used throughout the examples ---
export type User = {
  id: number;
  name: string;
  email: string;
};

// ============================================================
// DON'T: Manually retyping properties as readonly
// ============================================================
// If User gains a new field (e.g. `role`), you must remember to
// add it here too. Forgetting means the "readonly" copy is out of
// sync — it compiles fine but silently loses the new field.
type _ReadonlyUserManual = {
  readonly id: number;
  readonly name: string;
  readonly email: string;
};

// ============================================================
// DO: Mapped type loops over every key automatically
// ============================================================
// `[P in keyof T]` iterates every property of T, so adding or
// removing fields on User always stays in sync — zero maintenance.
export type MyReadonly<T> = {
  readonly [P in keyof T]: T[P];
};

// ============================================================
// DON'T: Using Record<string, any> to pick properties
// ============================================================
// `Record<string, any>` erases every key — the type system sees an
// opaque dictionary, not specific keys. You lose autocomplete,
// refactoring safety, and any guarantee the keys actually exist.
type _PickedUserBad = Record<string, any>;

// ============================================================
// DO: MyPick constrains K to actual keys and preserves types
// ============================================================
// `K extends keyof T` ensures you can only pick keys that exist on T.
// The mapped type `[P in K]: T[P]` copies the exact value types,
// so the result is a precise subset — no `any`, no lost information.
export type MyPick<T, K extends keyof T> = {
  [P in K]: T[P];
};

// ============================================================
// MyPartial: make every property optional
// ============================================================
// Same pattern — the `?` modifier is applied to every key, so
// adding fields to User later requires zero changes here.
export type MyPartial<T> = {
  [P in keyof T]?: T[P];
};
