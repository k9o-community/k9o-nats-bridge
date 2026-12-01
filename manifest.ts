/**
 * k9o-nats-bridge: first-party Event Bridge extension identity for NATS.
 *
 * This extension carries no transport code. The transport lives in the platform's `bridge-runtime`
 * (connectors: nats-sink.ts, nats-producer.ts, nats-persistent-producer.ts); this manifest is the authored, signed, installed
 * principal that a stream binding keys on (`extensionId` + `manifestVersion`), authorised by the `databridge`
 * stream grant(s) and an operator `confined-to` binding. There is one first-party extension per connector family
 * and one `protocol` per manifest.
 *
 * The `write_stream` / `read_stream` actions are in the framework's manifest vocabulary; `surfaces.event_bridge`
 * is declared here with a local type. There is no `entry_point`: for a runtime-hosted protocol it is
 * absent, and the runtime selects the connector by `protocol` = the binding `target_kind`.
 */

import type { Manifest } from "@k9o/extension-manifest";
import { MANIFEST_VERSION_V2_LAUNCH } from "@k9o/extension-manifest";

type EventBridgeSurface = {
  readonly direction: "ingest" | "sink" | "both";
  readonly protocol: "nats";
  readonly serialization: "json";
};

type NatsBridgeManifest = Omit<Manifest, "surfaces" | "permissions" | "attribution"> & {
  readonly permissions: ReadonlyArray<{ readonly domain: "databridge"; readonly action: "write_stream" | "read_stream"; readonly qualifier: string }>;
  readonly surfaces: {
    readonly console: null;
    readonly runtime_api: null;
    readonly background_logic: null;
    readonly event_bridge: EventBridgeSurface;
  };
  readonly attribution: { readonly built_by: string; readonly class: "Anchor"; readonly function_category: "event-bridge" };
};

export const manifest: NatsBridgeManifest = {
  manifest_version: MANIFEST_VERSION_V2_LAUNCH,
  slug: "nats-bridge",
  name: "NATS Event Bridge",
  version: "1.0.1",
  publisher: {
    name: "Kilimanjaro",
    url: "https://kilimanjaro.dev",
  },
  description:
    "Event Bridge from Pulse Stream to an external NATS server (a connector, never native peering): deliver Pulse Stream events to a customer subject. Runs in the platform bridge runtime; credentials stay in Kibo; delivery is governed by the operator binding and the egress allowlist.",
  permissions: [
    // Sink (Pulse Stream durable consumer -> external). Qualifier "*": the source stream slug is bound per install by the operator.
    // Sink only: the runtime has no inbound source for this protocol, so no write_stream grant is declared (a later ingest
    // source needs a manifest version bump and fresh operator consent).
    { domain: "databridge", action: "read_stream", qualifier: "*" },
  ],
  surfaces: {
    // No extension code: the transport is hosted by bridge-runtime, so the three code surfaces are null.
    console: null,
    runtime_api: null,
    background_logic: null,
    event_bridge: {
      direction: "sink",
      protocol: "nats",
      serialization: "json",
    },
  },
  attribution: {
    built_by: "kilimanjaro",
    class: "Anchor",
    function_category: "event-bridge",
  },
} as NatsBridgeManifest;
