// ───────────────────────────────────────────────────────────
// DON'T: Partial<T> only makes top-level keys optional
// ───────────────────────────────────────────────────────────

interface UserConfig {
  name: string;
  settings: {
    theme: string;
    notifications: boolean;
  };
}

function _updateConfigBad(_patch: Partial<UserConfig>): void {
  // Partial<UserConfig> only makes `name?` and `settings?` optional.
  // If `settings` IS provided, `theme` and `notifications` are still
  // REQUIRED — you can't partially update nested objects.
}

// ❌ Type error — Partial doesn't reach nested properties
// updateConfigBad({ settings: { theme: "dark" } }); // Error: missing `notifications`

// ───────────────────────────────────────────────────────────
// DON'T: Manually writing readonly on every nested property
// ───────────────────────────────────────────────────────────

// Error-prone — if Config gains a field, you must remember to add `readonly`
interface _FrozenConfigManual {
  readonly name: string;
  readonly settings: {
    readonly theme: string;
    readonly notifications: boolean; // forgot readonly here? bug.
  };
}

// ───────────────────────────────────────────────────────────
// DO: Recursive utility types — clean, maintainable, automatic
// ───────────────────────────────────────────────────────────

/**
 * DeepPartial<T> — makes ALL properties optional at every nesting level.
 *
 * Chain: function → keep | Array → DeepPartial elements | object → recurse | primitive → keep
 */
type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends ReadonlyArray<infer U>
    ? Array<DeepPartial<U>>
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

/**
 * DeepReadonly<T> — makes ALL properties readonly at every nesting level.
 *
 * Chain: function → keep | Array → ReadonlyArray of DeepReadonly | object → recurse | primitive → keep
 */
type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends ReadonlyArray<infer U>
    ? ReadonlyArray<DeepReadonly<U>>
    : T extends object
      ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
      : T;

/**
 * Mutable<T> — strips `readonly` from all properties (single level).
 * Uses the `-readonly` mapped type modifier.
 */
type Mutable<T> = { -readonly [K in keyof T]: T[K] };

// ───────────────────────────────────────────────────────────
// Real-world usage
// ───────────────────────────────────────────────────────────

interface User {
  id: string;
  profile: {
    name: string;
    email: string;
    preferences: {
      theme: "light" | "dark";
      language: string;
    };
  };
  tags: string[];
}

/** Create a user with deeply optional input, falling back to defaults. */
function createUser(patch: DeepPartial<User> = {}): User {
  return {
    id: patch.id ?? crypto.randomUUID(),
    profile: {
      name: patch.profile?.name ?? "Anonymous",
      email: patch.profile?.email ?? "",
      preferences: {
        theme: patch.profile?.preferences?.theme ?? "dark",
        language: patch.profile?.preferences?.language ?? "en",
      },
    },
    tags: patch.tags ?? [],
  };
}

// ───────────────────────────────────────────────────────────
// Demo
// ───────────────────────────────────────────────────────────

function main() {
  // DeepPartial lets us provide ANY subset — deeply
  const user = createUser({
    profile: { preferences: { theme: "light" } },
  });

  console.log("Created user:", user);

  // DeepReadonly prevents mutation at any depth
  const frozen: DeepReadonly<User> = user;
  // frozen.profile.name = "X";       // Error: readonly
  // frozen.profile.preferences = {};  // Error: readonly
  console.log("Frozen (read-only):", frozen.profile.name);

  // Mutable strips readonly from a single level
  const config: DeepReadonly<{ readonly host: string; readonly port: number }> = {
    host: "localhost",
    port: 3000,
  };
  type UnfrozenConfig = Mutable<typeof config>;
  // UnfrozenConfig is { host: string; port: number } — no readonly
  const mutable: UnfrozenConfig = { host: "0.0.0.0", port: 8080 };
  console.log("Mutable config:", mutable);
}

export type { User };
export { createUser, type DeepPartial, type DeepReadonly, type Mutable, main };
