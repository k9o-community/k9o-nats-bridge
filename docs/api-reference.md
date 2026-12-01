# NATS Event Bridge API reference

For operators and integrators. The extension is a manifest only, so it exposes no function, route, webhook, table, schedule, setting, event or error of its own. It exposes the event bridge surface and the stream grants below.

## Contents

1. [Event bridge surface](#1-event-bridge-surface)
2. [Grants](#2-grants)

## 1. Event bridge surface

The extension declares one `event_bridge` surface. The runtime selects the connector from `protocol`; the manifest has no `entry_point`.

| | |
|---|---|
| Slug | `nats-bridge` |
| Called by | The platform's bridge runtime, through an operator binding |
| Needs | The grants in section 2, and an operator binding for the project |
| Idempotent | Not applicable: the manifest declares no call |
| Limits | One protocol per manifest; the description is 1 to 280 characters |

**Fields**

| Field | Type | Required | Value | Notes |
|---|---|---|---|---|
| `protocol` | string | yes | `nats` | One protocol per manifest. |
| `direction` | string | yes | `sink` | One of `ingest`, `sink`, `both`. `ingest` needs `write_stream`; `sink` needs `read_stream`; `both` needs both. |
| `serialization` | string | yes | `json` | The only value. |

The surface has no other field, and the manifest has no `entry_point`. The other three surfaces, `console`, `runtime_api` and `background_logic`, are `null`.

## 2. Grants

Every grant has domain `databridge` and qualifier `*`. The operator binds the stream per install.

| Action | Qualifier | Meaning |
|---|---|---|
| `read_stream` | `*` | Read a Pulse Stream stream, so its events can be delivered to the NATS server |

The grants match the direction exactly, and no other grant is declared. The manifest has no `requires`, `hooks` or `webhookIngress` entry.

