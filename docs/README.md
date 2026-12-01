# NATS Event Bridge

The NATS Event Bridge (slug `nats-bridge`) is an Event Bridge extension that delivers Pulse Stream events to a subject on a customer NATS server. It is a connector to an external server, never native peering. The extension is a manifest only: the transport runs in the platform's bridge runtime.

## Contents

1. [Quick start](#1-quick-start)
2. [What it does and does not do](#2-what-it-does-and-does-not-do)
3. [Requirements](#3-requirements)
4. [Install and configure](#4-install-and-configure)
5. [Troubleshooting](#5-troubleshooting)
6. [What it stores and where it sends data](#6-what-it-stores-and-where-it-sends-data)
7. [Limits](#7-limits)
8. [Placeholders](#8-placeholders)
9. [Where to go next](#9-where-to-go-next)

## 1. Quick start

1. Install the extension in the project from the catalogue. See [Install and configure](#4-install-and-configure).
2. Ask an operator to bind it to a Pulse Stream stream (`<stream-slug>`) and to a subject on a NATS server (`<external-endpoint>`). See [Install and configure](#4-install-and-configure).
3. Have the operator allow the external host in the egress allowlist. The bridge runtime then moves events using the credentials held in the platform's credential store. The [usage guide](usage-guide.md) walks through each step.

Once the bridge is bound, an event published to `<stream-slug>` is delivered to the target the binding names. Publishing needs project admin. The SDK is `@k9o/core`, with `K9O_API_KEY` in the environment:

`snippets/illustrative/publish-an-event.ts`

Illustrative: shows the shape of the call. Replace the placeholders for your project.

```ts
import { createClient, KError } from "@k9o/core";

const k9o = createClient({
  orgSlug: "<org-slug>",
  projectSlug: "<project-slug>",
  apiKey: process.env.K9O_API_KEY,
});

try {
  const { data } = await k9o.streams.publish("<stream-slug>", { id: "order-1", total: 42 });
  console.log(data.accepted, data.subject, data.bytes);
} catch (e) {
  if (e instanceof KError) console.error(e.code, e.message);
  else throw e;
}
```

`publish` returns `{ data, meta }`; `data` holds `streamSlug`, `subject`, `bytes` and `accepted`. A failure throws `KError`, and the catch block prints its `code` and `message`.

The [usage guide](usage-guide.md) walks through the tasks. The `<org-slug>`, `<project-slug>` and `<stream-slug>` placeholders are listed in [section 8](#8-placeholders).

## 2. What it does and does not do

**It does**

- Declare one `event_bridge` surface with protocol `nats`, direction `sink` and JSON serialization.
- Deliver Pulse Stream events to a subject on a customer NATS server.
- Declare the one `databridge` grant listed in [Install and configure](#4-install-and-configure), and no others.

**It does not**

- Ingest. The extension declares no `write_stream` grant, so it cannot write into a stream. Adding ingest needs a new manifest version and fresh operator consent.
- Peer natively with a NATS server. It is a connector to an external server.
- Contain transport code. The transport runs in the platform's bridge runtime.
- Hold a credential. Credentials for the NATS server are held in the platform's credential store; the manifest has no secret field and no settings.
- Choose the stream. The grant uses the qualifier `*`; the operator binds the stream when the extension is installed.
- Serve a Console page, a runtime API route or background logic. Those three surfaces are `null`, and there is no `entry_point`: the runtime selects the connector from the protocol.
- Carry any format other than JSON.

## 3. Requirements

| Need | Detail |
|---|---|
| Platform | A project on a platform version whose manifest vocabulary accepts the `event_bridge` surface and the `databridge` stream actions, with the bridge runtime. |
| Operator binding | A binding that names this extension, the stream it reads and the external target. The binding confines the extension to that stream and that target. |
| External account | A NATS server and a subject to deliver to, with credentials that can publish to that subject. |
| Credentials | Held in the platform's credential store. They never appear in this repository or in the manifest. |
| Network | Outbound access to the external host, which the operator allows in the egress allowlist. |

## 4. Install and configure

The extension has no settings. Everything it does is set by the operator binding. The manifest holds only the following.

| Field | Value |
|---|---|
| Slug | `nats-bridge` |
| Name | NATS Event Bridge |
| Version | `1.0.1` |
| Publisher | Kilimanjaro |
| Function category | `event-bridge` |
| Surface | `event_bridge`, protocol `nats`, serialization `json`, direction `sink` |
| Code surfaces | none (`console`, `runtime_api` and `background_logic` are `null`) |
| Entry point | none; the runtime selects the connector by the protocol |

Grants:

| Domain | Action | Qualifier | Meaning |
|---|---|---|---|
| `databridge` | `read_stream` | `*` | Read a Pulse Stream stream, so its events can be delivered to the NATS server |

The qualifier `*` means the stream is not fixed in the manifest. The operator sets the stream slug per install.

To install, add the extension to the project from the catalogue, then have an operator create the binding. The [usage guide](usage-guide.md) lists the steps.

## 5. Troubleshooting

| You see | Cause | Fix |
|---|---|---|
| Events do not move | The extension is authorised by its `databridge` grants and an operator binding. The binding is missing, or names another extension, manifest version or stream. | Check that the binding names this extension, its manifest version and `<stream-slug>`. |
| The external host is not reached | The binding delivers to the NATS server named in the operator binding, and the operator allows outbound access to it in the egress allowlist. The host is not on the list. | Add the host to the egress allowlist. |

## 6. What it stores and where it sends data

**Stores.** The extension stores nothing. It creates no table, writes no log and holds no field. The manifest carries no secret.

**Sends.** The extension itself sends nothing. The platform's bridge runtime hosts the `nats` connector, and the operator binding sets the target: the NATS server named in the operator binding. Credentials for it are read from the platform's credential store, not from this repository.

**Retention.** None, because nothing is stored.

## 7. Limits

| Limit | Value |
|---|---|
| Description length | 1 to 280 characters |
| Stream grants | 1 (`read_stream`), each with qualifier `*` |
| Serialization | `json` only |
| Protocol per manifest | 1 |

The manifest sets no rate limit, payload cap, page size or timeout.

## 8. Placeholders

| Placeholder | Stands for | Where to find it |
|---|---|---|
| `<stream-slug>` | The Pulse Stream stream the operator binds to the extension. | The operator who created the binding. |
| `<external-endpoint>` | A subject on a NATS server, as written in the operator binding. | The operator who created the binding, or your NATS server account. |
| `<org-slug>` | Your organization slug. | The Console, in the organization settings. |
| `<project-slug>` | The slug of the project the extension is installed in. | The Console, in the project settings. |

## 9. Where to go next

- [Usage guide](usage-guide.md): tasks from install to removal, including the data flow end to end.
- [API reference](api-reference.md): the surface and the grants of the extension.
- License: Apache-2.0. See [LICENSE](../LICENSE).
