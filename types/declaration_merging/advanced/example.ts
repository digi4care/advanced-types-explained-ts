/**
 * Declaration Merging — extending interfaces across files, augmenting globals,
 * and extracting types from modules.
 * Based on Matt Pocock's "Using DECLARE GLOBAL for amazing inference" and
 * "Turn MODULES INTO TYPES with typeof import" videos.
 */

// ─── Don't: Importing types everywhere manually ──────────────────────────────

/**
 * DON'T — Passing types around as function arguments or importing them
 * in every file. When a new event is added, every consumer must update its
 * imports. Easy to forget one — no compile-time guarantee of completeness.
 *
 * // file: types.ts
 * export type EventType = "login" | "logout" | "updateProfile";
 *
 * // file: reducer.ts
 * import { EventType } from "./types";   // ← must remember this everywhere
 *
 * // file: analytics.ts
 * import { EventType } from "./types";   // ← and here
 *
 * // file: logger.ts
 * // Oops — forgot to import EventType, used a string literal instead
 * function logEvent(type: string) { ... }
 */
export type EventTypeManualImport = "login" | "logout" | "updateProfile";

// ─── Don't: Using `any` for global configuration ──────────────────────────────

/**
 * DON'T — Declaring global objects as `any` loses all type safety.
 * No autocomplete, no compile-time errors, silent runtime failures.
 *
 * declare const config: any;
 *
 * config.database.urll;       // typo — no error
 * config.nonexistent.thing;   // no error
 * config(123);                // no error
 */

/** This is what the `any` version looks like — no autocomplete, no safety. */
export function readBadConfig(config: any): string {
  // TypeScript can't check any of these — they all compile
  return config?.database?.url ?? "fallback";
}

// ─── Don't: String literals for event names with no cross-reducer safety ──────

/**
 * DON'T — Each reducer defines its own string literal union.
 * Adding an event to one file but forgetting the other is a silent bug.
 *
 * // file: user-reducer.ts
 * type UserAction = "SET_NAME" | "SET_EMAIL";
 *
 * // file: order-reducer.ts
 * type OrderAction = "ADD_ITEM" | "REMOVE_ITEM";
 *
 * // No shared type. Dispatching "ADD_ITEM" from user-reducer code compiles fine
 * // because the string is assignable to `UserAction` via widening.
 */
export type UserAction = "SET_NAME" | "SET_EMAIL";
export type OrderAction = "ADD_ITEM" | "REMOVE_ITEM";

// ─── Do: Interface merging — same-file simulation ──────────────────────────────

/**
 * DO — TypeScript automatically merges interface declarations with the same
 * name. Properties are unioned; this is the foundation of global augmentation.
 *
 * In real projects, each module adds to a shared interface via `declare global`.
 * Here we demonstrate the same merging behaviour in a single file.
 */
export interface MergedConfig {
  apiUrl: string;
}

// Second declaration — TypeScript merges this with the one above
export interface MergedConfig {
  retryCount: number;
}

// Result: { apiUrl: string; retryCount: number }
export const mergedConfig: MergedConfig = {
  apiUrl: "https://api.example.com",
  retryCount: 3,
};

// ─── Do: GlobalReducerEvent pattern ──────────────────────────────────────────

/**
 * DO — Declare an empty interface in a shared types file. Each reducer module
 * adds its events via declaration merging. The final type is the union of all
 * added events — automatically, without touching the original file.
 *
 * In production:
 *
 *   // types/global-events.ts
 *   export interface GlobalReducerEvent {}
 *
 *   // reducers/user.ts
 *   declare global {
 *     interface GlobalReducerEvent {
 *       "user/setName": { name: string };
 *       "user/setEmail": { email: string };
 *     }
 *   }
 *
 *   // reducers/order.ts
 *   declare global {
 *     interface GlobalReducerEvent {
 *       "order/addItem": { itemId: string; qty: number };
 *       "order/removeItem": { itemId: string };
 *     }
 *   }
 *
 * Below we simulate this with same-file interface merging.
 */

// Step 1: "Global" empty interface (lives in a shared types file)
// biome-ignore lint/suspicious/noEmptyInterface: empty base for declaration merging
export interface GlobalReducerEvent {}

// Step 2: User reducer adds its events (would be in a separate file)
export interface GlobalReducerEvent {
  "user/setName": { name: string };
  "user/setEmail": { email: string };
}

// Step 3: Order reducer adds its events (would be in another separate file)
export interface GlobalReducerEvent {
  "order/addItem": { itemId: string; qty: number };
  "order/removeItem": { itemId: string };
}

/** The merged interface now maps every event name to its payload. */
export type GlobalReducerEventMap = GlobalReducerEvent;

/** Union of all event names — derived automatically. */
export type GlobalReducerEventType = keyof GlobalReducerEventMap;

/** Typed dispatcher — only valid event names compile. */
export function dispatchGlobalEvent<K extends GlobalReducerEventType>(
  type: K,
  payload: GlobalReducerEventMap[K],
): { type: K; payload: GlobalReducerEventMap[K] } {
  return { type, payload };
}

// ─── Do: Module augmentation — extending third-party types ─────────────────────

/**
 * DO — Use `declare module` to add properties to existing module types.
 * Common pattern: attaching auth info to Express Request, extending CLI options.
 *
 *   declare module 'express' {
 *     interface Request {
 *       userId?: string;
 *       userRole?: 'admin' | 'user';
 *     }
 *   }
 *
 * After augmentation, `req.userId` is typed in every route handler — no casts.
 *
 * Below we simulate this pattern with a local interface.
 */

/** Represents a library's base Request type (e.g. Express). */
export interface LibRequest {
  body: unknown;
  params: Record<string, string>;
}

/** Module-augmented version — extending the base with custom fields. */
export interface AugmentedRequest extends LibRequest {
  userId?: string;
  userRole?: "admin" | "user";
}

/** Handler receives the augmented type — `req.userId` is fully typed. */
export function handleAugmentedRequest(req: AugmentedRequest): string {
  if (req.userRole === "admin") {
    return `admin:${req.userId ?? "unknown"}`;
  }
  return `user:${req.userId ?? "anonymous"}`;
}

// ─── Do: typeof import — derive union types from a constants module ───────────

/**
 * DO — Use `typeof` on a constants object to derive types from a single source
 * of truth. Add a constant → the type updates automatically.
 *
 * Matt Pocock: "Turn MODULES INTO TYPES with typeof import."
 *
 *   // constants.ts
 *   export const ACTIONS = {
 *     SET_NAME: "SET_NAME",
 *     SET_EMAIL: "SET_EMAIL",
 *   } as const;
 *
 *   // derived.ts
 *   type ActionType = (typeof ACTIONS)[keyof typeof ACTIONS];
 *   // → "SET_NAME" | "SET_EMAIL"
 */

/** Constants — single source of truth. */
export const ACTIONS = {
  SET_NAME: "SET_NAME",
  SET_EMAIL: "SET_EMAIL",
  ADD_ITEM: "ADD_ITEM",
  REMOVE_ITEM: "REMOVE_ITEM",
} as const;

/** Derived union type — always in sync with the constants object. */
export type ActionType = (typeof ACTIONS)[keyof typeof ACTIONS];

/** Value-of pattern — union of the constant values. */
export type ActionValue = (typeof ACTIONS)[keyof typeof ACTIONS];

/** Record of handlers — keyed by action type, return type is enforced. */
export type ActionHandlers = {
  [K in ActionType]: (payload: unknown) => string;
};

/** Typed dispatcher that only accepts valid action types. */
export function dispatchAction(action: ActionType, _payload: unknown): string {
  return `dispatched:${action}`;
}

// ─── Do: Ambient declaration — typing untyped third-party modules ─────────────

/**
 * DO — When a library has no types and no @types package, write an ambient
 * module declaration instead of resorting to `any`.
 *
 *   // typings/legacy-lib.d.ts
 *   declare module "legacy-lib" {
 *     export function init(config: { apiKey: string; debug?: boolean }): void;
 *     export function getData(id: string): Promise<{ id: string; value: number }>;
 *   }
 *
 * Now `import { init } from "legacy-lib"` is fully typed.
 */

/** Simulated ambient declaration for an untyped module. */
export interface LegacyLibConfig {
  apiKey: string;
  debug?: boolean;
}

export interface LegacyLibData {
  id: string;
  value: number;
}

/** Typed wrapper that replaces the `any`-typed import. */
export function wrapLegacyLib(config: LegacyLibConfig): {
  init: () => void;
  getData: (id: string) => Promise<LegacyLibData>;
} {
  return {
    init: () => {
      if (config.debug) {
        console.log(`initializing with key: ${config.apiKey.slice(0, 4)}...`);
      }
    },
    getData: async (id: string) => ({ id, value: 42 }),
  };
}

// ─── Do: GlobalThis augmentation — adding typed globals ───────────────────────

/**
 * DO — Augment `globalThis` (or `Window`) with typed properties instead of
 * casting to `any` or suppressing errors with ts-ignore directives.
 *
 *   declare global {
 *     interface Window {
 *       __APP_CONFIG__?: { theme: "light" | "dark"; locale: string };
 *     }
 *   }
 *
 *   // Now window.__APP_CONFIG__ is fully typed — autocomplete works.
 */

/** Simulated global config that would live on window/globalThis. */
export interface AppConfig {
  theme: "light" | "dark";
  locale: string;
}

/** Safe reader — returns a typed config instead of `any`. */
export function readAppConfig(globalConfig: unknown): AppConfig {
  if (
    typeof globalConfig === "object" &&
    globalConfig !== null &&
    "theme" in globalConfig &&
    "locale" in globalConfig
  ) {
    const cfg = globalConfig as AppConfig;
    if (cfg.theme === "light" || cfg.theme === "dark") {
      return cfg;
    }
  }
  return { theme: "light", locale: "en" };
}

// ─── Demo ──────────────────────────────────────────────────────────────────────

function main(): void {
  // Interface merging
  const config: MergedConfig = { apiUrl: "https://api.example.com", retryCount: 3 };
  console.log(config.apiUrl, config.retryCount);

  // GlobalReducerEvent — type-safe dispatch
  const e1 = dispatchGlobalEvent("user/setName", { name: "Alice" });
  const e2 = dispatchGlobalEvent("order/addItem", { itemId: "w1", qty: 2 });
  console.log(e1, e2);

  // typeof import — derived action types
  const action: ActionType = "SET_NAME";
  console.log(dispatchAction(action, { name: "Bob" }));

  // Augmented request
  const req: AugmentedRequest = {
    body: {},
    params: {},
    userId: "u42",
    userRole: "admin",
  };
  console.log(handleAugmentedRequest(req));

  // Global config reader
  console.log(readAppConfig({ theme: "dark", locale: "ja" }));
  console.log(readAppConfig(undefined));
}

main();
