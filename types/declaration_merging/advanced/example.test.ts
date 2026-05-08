import { describe, expect, it } from "vitest";
import {
  type ActionType,
  type ActionValue,
  type AppConfig,
  type AugmentedRequest,
  dispatchAction,
  dispatchGlobalEvent,
  type GlobalReducerEventMap,
  type GlobalReducerEventType,
  handleAugmentedRequest,
  type LegacyLibConfig,
  type MergedConfig,
  mergedConfig,
  readAppConfig,
  readBadConfig,
  wrapLegacyLib,
} from "./example.js";

// ─── Type-level helpers for assertions ──────────────────────────────

/** Assert that two types are exactly equal (compiles only when they match). */
type AssertEqual<T, Expected> = [T] extends [Expected]
  ? [Expected] extends [T]
    ? true
    : never
  : never;

const ok: true = true;

// ─── Interface merging ──────────────────────────────────────────────

describe("MergedConfig (interface merging)", () => {
  it("contains properties from both declarations", () => {
    const cfg: MergedConfig = { apiUrl: "https://example.com", retryCount: 5 };
    expect(cfg.apiUrl).toBe("https://example.com");
    expect(cfg.retryCount).toBe(5);
  });

  it("mergedConfig export has both fields", () => {
    expect(mergedConfig).toEqual({
      apiUrl: "https://api.example.com",
      retryCount: 3,
    });
  });
});

// ─── Don't: any config ──────────────────────────────────────────────

describe("readBadConfig (any-typed)", () => {
  it("returns fallback when config is missing the key", () => {
    expect(readBadConfig({})).toBe("fallback");
  });

  it("returns the url when present", () => {
    expect(readBadConfig({ database: { url: "postgres://localhost" } })).toBe(
      "postgres://localhost",
    );
  });

  it("silently accepts nonsense — no type checking", () => {
    // This demonstrates the danger of `any`: passing 42 compiles fine
    expect(readBadConfig(42)).toBe("fallback");
    expect(readBadConfig(null)).toBe("fallback");
    expect(readBadConfig("string")).toBe("fallback");
  });
});

// ─── GlobalReducerEvent pattern ──────────────────────────────────────

describe("GlobalReducerEvent pattern", () => {
  it("type check: GlobalReducerEventType is the union of all event names", () => {
    const _check: AssertEqual<
      GlobalReducerEventType,
      "user/setName" | "user/setEmail" | "order/addItem" | "order/removeItem"
    > = ok;
    expect(_check).toBe(true);
  });

  it("dispatches user/setName event with typed payload", () => {
    const event = dispatchGlobalEvent("user/setName", { name: "Alice" });
    expect(event).toEqual({ type: "user/setName", payload: { name: "Alice" } });
  });

  it("dispatches user/setEmail event with typed payload", () => {
    const event = dispatchGlobalEvent("user/setEmail", {
      email: "alice@example.com",
    });
    expect(event).toEqual({
      type: "user/setEmail",
      payload: { email: "alice@example.com" },
    });
  });

  it("dispatches order/addItem event with typed payload", () => {
    const event = dispatchGlobalEvent("order/addItem", {
      itemId: "prod-1",
      qty: 3,
    });
    expect(event).toEqual({
      type: "order/addItem",
      payload: { itemId: "prod-1", qty: 3 },
    });
  });

  it("dispatches order/removeItem event with typed payload", () => {
    const event = dispatchGlobalEvent("order/removeItem", { itemId: "prod-1" });
    expect(event).toEqual({
      type: "order/removeItem",
      payload: { itemId: "prod-1" },
    });
  });

  it("GlobalReducerEventMap maps every event name to its payload type", () => {
    type ExpectedMap = {
      "user/setName": { name: string };
      "user/setEmail": { email: string };
      "order/addItem": { itemId: string; qty: number };
      "order/removeItem": { itemId: string };
    };
    const _check: AssertEqual<GlobalReducerEventMap, ExpectedMap> = ok;
    expect(_check).toBe(true);
  });
});

// ─── Module augmentation (AugmentedRequest) ──────────────────────────

describe("AugmentedRequest (module augmentation simulation)", () => {
  it("returns admin prefix for admin users", () => {
    const req: AugmentedRequest = {
      body: {},
      params: {},
      userId: "u1",
      userRole: "admin",
    };
    expect(handleAugmentedRequest(req)).toBe("admin:u1");
  });

  it("returns user prefix for regular users", () => {
    const req: AugmentedRequest = {
      body: {},
      params: {},
      userId: "u2",
      userRole: "user",
    };
    expect(handleAugmentedRequest(req)).toBe("user:u2");
  });

  it("handles missing userId and role gracefully", () => {
    const req: AugmentedRequest = { body: {}, params: {} };
    expect(handleAugmentedRequest(req)).toBe("user:anonymous");
  });

  it("AugmentedRequest extends LibRequest fields", () => {
    const req: AugmentedRequest = {
      body: { key: "val" },
      params: { id: "123" },
      userId: "u3",
    };
    expect(req.body).toEqual({ key: "val" });
    expect(req.params).toEqual({ id: "123" });
  });
});

// ─── typeof import — derived action types ──────────────────────────────

describe("typeof import — derived action types", () => {
  it("ActionType is the union of all action constants", () => {
    const _check: AssertEqual<ActionType, "SET_NAME" | "SET_EMAIL" | "ADD_ITEM" | "REMOVE_ITEM"> =
      ok;
    expect(_check).toBe(true);
  });

  it("ActionValue equals ActionType (since key === value)", () => {
    const _check: AssertEqual<ActionValue, ActionType> = ok;
    expect(_check).toBe(true);
  });

  it("dispatchAction accepts every valid action type", () => {
    expect(dispatchAction("SET_NAME", {})).toBe("dispatched:SET_NAME");
    expect(dispatchAction("SET_EMAIL", {})).toBe("dispatched:SET_EMAIL");
    expect(dispatchAction("ADD_ITEM", {})).toBe("dispatched:ADD_ITEM");
    expect(dispatchAction("REMOVE_ITEM", {})).toBe("dispatched:REMOVE_ITEM");
  });
});

// ─── Ambient declaration (LegacyLib wrapper) ──────────────────────────

describe("wrapLegacyLib (ambient declaration pattern)", () => {
  it("initializes without error when debug is off", () => {
    const lib = wrapLegacyLib({ apiKey: "sk-test-key-123" });
    expect(() => lib.init()).not.toThrow();
  });

  it("initializes with debug on without error", () => {
    const lib = wrapLegacyLib({ apiKey: "sk-test-key-123", debug: true });
    expect(() => lib.init()).not.toThrow();
  });

  it("getData returns typed result", async () => {
    const lib = wrapLegacyLib({ apiKey: "sk-test-key-123" });
    const data = await lib.getData("item-42");
    expect(data).toEqual({ id: "item-42", value: 42 });
  });

  it("LegacyLibConfig type accepts required and optional fields", () => {
    const minimal: LegacyLibConfig = { apiKey: "key" };
    const full: LegacyLibConfig = { apiKey: "key", debug: true };
    expect(minimal.apiKey).toBe("key");
    expect(full.debug).toBe(true);
  });
});

// ─── GlobalThis augmentation (readAppConfig) ──────────────────────────

describe("readAppConfig (globalThis augmentation pattern)", () => {
  it("returns typed config when valid", () => {
    const result = readAppConfig({ theme: "dark", locale: "ja" });
    expect(result).toEqual({ theme: "dark", locale: "ja" });
  });

  it("returns light theme when theme value is invalid", () => {
    const result = readAppConfig({ theme: "blue", locale: "en" });
    expect(result).toEqual({ theme: "light", locale: "en" });
  });

  it("returns defaults when input is null or undefined", () => {
    expect(readAppConfig(null)).toEqual({ theme: "light", locale: "en" });
    expect(readAppConfig(undefined)).toEqual({ theme: "light", locale: "en" });
  });

  it("returns defaults when input is a non-object", () => {
    expect(readAppConfig(42)).toEqual({ theme: "light", locale: "en" });
    expect(readAppConfig("string")).toEqual({ theme: "light", locale: "en" });
  });

  it("AppConfig type only allows valid themes", () => {
    const cfg: AppConfig = { theme: "light", locale: "en" };
    expect(cfg.theme).toBe("light");
    const cfg2: AppConfig = { theme: "dark", locale: "fr" };
    expect(cfg2.theme).toBe("dark");
  });
});
