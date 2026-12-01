import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { manifest } from "../manifest.ts";

/**
 * Conformance pins for the nats Event Bridge identity. This is not the gateway validator.
 */
const DIRECTION = "sink" as const;
const EXPECTED_ACTIONS = ["read_stream"] as const;

describe("nats-bridge manifest", () => {
  test("identity: slug, class and function category", () => {
    expect(manifest.slug).toBe("nats-bridge");
    expect(manifest.attribution).toEqual({ built_by: "kilimanjaro", class: "Anchor", function_category: "event-bridge" });
    expect(manifest.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test("description fits the gateway's 280-character limit", () => {
    expect(manifest.description.length).toBeLessThanOrEqual(280);
    expect(manifest.description.length).toBeGreaterThan(0);
  });

  test("event_bridge surface: closed fields, one protocol, JSON", () => {
    const eb = manifest.surfaces.event_bridge;
    expect(Object.keys(eb).sort()).toEqual(["direction", "protocol", "serialization"]);
    expect(eb.protocol).toBe("nats");
    expect(eb.direction).toBe(DIRECTION);
    expect(eb.serialization).toBe("json");
    expect((eb as Record<string, unknown>)["entry_point"]).toBeUndefined();
  });

  test("permissions are exactly the paired databridge stream grants for the direction (least privilege)", () => {
    expect(manifest.permissions.map((p) => `${p.domain}:${p.action}`).sort()).toEqual(EXPECTED_ACTIONS.map((a) => `databridge:${a}`).sort());
    for (const p of manifest.permissions) expect(p.qualifier).toBe("*");
  });

  test("direction and grants agree: ingest needs write_stream, sink needs read_stream", () => {
    const actions = new Set(manifest.permissions.map((p) => p.action));
    const d = manifest.surfaces.event_bridge.direction;
    expect(actions.has("write_stream")).toBe(d === "ingest" || d === "both");
    expect(actions.has("read_stream")).toBe(d === "sink" || d === "both");
  });

  test("no extension code surfaces and no credentials in the manifest", () => {
    expect(manifest.surfaces.console).toBeNull();
    expect(manifest.surfaces.runtime_api).toBeNull();
    expect(manifest.surfaces.background_logic).toBeNull();
    const keys: string[] = [];
    const walk = (v: unknown): void => {
      if (v !== null && typeof v === "object") for (const [k, x] of Object.entries(v)) { keys.push(k); walk(x); }
    };
    walk(manifest);
    expect(keys.filter((k) => /secret|password|token|apikey|api_key|credential/i.test(k))).toEqual([]);
    expect("requires" in manifest).toBe(false);
    expect("hooks" in manifest).toBe(false);
    expect("webhookIngress" in manifest).toBe(false);
  });
});

describe("nats-bridge repo carries no transport code", () => {
  test("no src/ transport directory (the transport lives in bridge-runtime)", () => {
    expect(existsSync(join(import.meta.dir, "..", "src"))).toBe(false);
    const tests = readdirSync(import.meta.dir).filter((f) => f.endsWith(".ts"));
    expect(tests).toEqual(["manifest.test.ts"]);
  });
});
