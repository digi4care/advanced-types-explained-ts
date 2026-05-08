/**
 * Declaration Merging — interface merging, module augmentation, global config
 *
 * Shows how TypeScript merges interface declarations with the same name,
 * how to use `declare module` for augmentation, and how to build a
 * type-safe global event system where each module contributes its events.
 */

// ─── Don't: Re-declaring types in every file ────────────────────────────────
//
// Copying the same config shape across files violates DRY. If you add
// a property in one place and forget another, types diverge silently.

export type LocalConfigA = {
  apiUrl: string;
  timeout: number;
};

export type LocalConfigB = {
  apiUrl: string;
  timeout: number;
  retries: number;
};
// Already out of sync — LocalConfigA is missing `retries`.

// ─── Don't: `any` for global configuration ──────────────────────────────────
//
let _globalConfig: any = {};

// No autocomplete, no safety — any property accepted, any type allowed
_globalConfig = { apiUrl: 123, timeout: "slow" }; // no error but wrong types
void _globalConfig;

// ─── Don't: Each module defines its own event name union ────────────────────
//
// No cross-module safety — "auth/LOGIN" could be misspelled in the handler
// and nothing catches it. Adding a new event means updating every file.

type AuthEventsA = "auth/LOGIN" | "auth/LOGOUT";
type CartEventsA = "cart/ADD" | "cart/REMOVE";

// If you forget to add a new event here, handlers silently ignore it.

const _handleA = (_event: AuthEventsA | CartEventsA): void => {};
_handleA("auth/LOGIN");
// _handleA("cart/UNKNOWN"); // type error — but only because we listed them here
// In practice, files drift apart and you lose coverage.
void _handleA;

// ─── Do: Interface merging — declarations combine automatically ─────────────
//
// TypeScript merges all declarations of an interface with the same name.
// Properties from every declaration are combined into a single type.
// This is the simplest form of declaration merging.

export interface AppConfig {
  apiUrl: string;
  timeout: number;
}

// Later — possibly in another file or module — merge in more properties:
export interface AppConfig {
  retries: number;
  debug: boolean;
}

// The merged type is { apiUrl: string; timeout: number; retries: number; debug: boolean }
export const appConfig: AppConfig = {
  apiUrl: "https://api.example.com",
  timeout: 5000,
  retries: 3,
  debug: false,
};

// ─── Do: GlobalReducerEvent — extensible event names via merging ────────────
//
// Declare an empty interface in a shared types file. Each module adds
// its events by re-declaring the interface with new literal types.
// The union of ALL event names is derived automatically with `keyof`.

// Base: empty — modules fill it in
// biome-ignore lint/suspicious/noEmptyInterface: empty base for declaration merging
export interface GlobalReducerEvent {}
// Auth module adds its events
export interface GlobalReducerEvent {
  "auth/LOGIN": { userId: string };
  "auth/LOGOUT": undefined;
}

// Cart module adds its events
export interface GlobalReducerEvent {
  "cart/ADD": { productId: string; quantity: number };
  "cart/REMOVE": { productId: string };
}

// Derive the union of all event names — automatic from merging
export type GlobalEventName = keyof GlobalReducerEvent;

// Extract the payload type for a given event name
export type GlobalEventPayload<T extends GlobalEventName> = GlobalReducerEvent[T];

// Dispatch function — type-safe event + payload pair
export function dispatchGlobalEvent<T extends GlobalEventName>(
  event: T,
  payload: GlobalEventPayload<T>,
): { event: T; payload: GlobalEventPayload<T> } {
  return { event, payload };
}

// ─── Do: Module augmentation — extending a base interface ────────────────────
//
// In a real app, `declare module "some-lib"` adds properties to an external
// module's types. Here we simulate it: a base Request shape that modules
// augment with their own properties.

export interface BaseRequest {
  url: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  headers: Record<string, string>;
}

// "Augmentation" — extend the base with auth metadata
export interface BaseRequest {
  auth?: { token: string; userId: string };
}

// "Augmentation" — extend with retry config
export interface BaseRequest {
  retryConfig?: { maxRetries: number; delayMs: number };
}

// Build a fully-typed request using the merged interface
export function createRequest(
  url: string,
  method: BaseRequest["method"],
  options?: Omit<BaseRequest, "url" | "method" | "headers">,
): BaseRequest {
  return {
    url,
    method,
    headers: {},
    ...options,
  };
}

// Handler that narrows on method discriminant — all merged props available
export function handleRequest(req: BaseRequest): string {
  const base = `${req.method} ${req.url}`;
  if (req.auth) {
    return `${base} (auth: ${req.auth.userId})`;
  }
  if (req.retryConfig) {
    return `${base} (retries: ${req.retryConfig.maxRetries})`;
  }
  return base;
}

// ─── Do: `typeof import` to derive unions from a constants module ───────────
//
// Instead of maintaining a type and a value separately, define the values
// once and derive the types from them.

export const EVENT_STATUS = {
  pending: "pending",
  success: "success",
  failure: "failure",
} as const;

export type EventStatus = (typeof EVENT_STATUS)[keyof typeof EVENT_STATUS];

// ─── Demo ────────────────────────────────────────────────────────────────────

function main(): void {
  // Merged config — all properties available
  console.log("Config:", appConfig.apiUrl, appConfig.retries, appConfig.debug);

  // Type-safe dispatch — wrong event name or payload shape is a compile error
  const loginResult = dispatchGlobalEvent("auth/LOGIN", { userId: "u42" });
  console.log("Login:", loginResult.event, loginResult.payload.userId);

  const cartResult = dispatchGlobalEvent("cart/ADD", {
    productId: "p7",
    quantity: 2,
  });
  console.log("Cart:", cartResult.event, cartResult.payload.productId);

  // Merged request with auth
  const authedReq = createRequest("/api/data", "GET", {
    auth: { token: "abc", userId: "u1" },
  });
  console.log("Request:", handleRequest(authedReq));

  // Merged request with retry config
  const retryReq = createRequest("/api/data", "POST", {
    retryConfig: { maxRetries: 3, delayMs: 100 },
  });
  console.log("Retry:", handleRequest(retryReq));

  // EventStatus derived from constant values
  const status: EventStatus = EVENT_STATUS.success;
  console.log("Status:", status);
}

main();
