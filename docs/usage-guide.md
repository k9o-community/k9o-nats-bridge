# NATS Event Bridge usage guide

For integrators and operators. Each task starts from a project and ends in a result you can check. The extension is a manifest only: it has no function, route, table or Console page, and the platform's bridge runtime carries the events. The [README](README.md) lists the requirements, the grants and the limits. The [API reference](api-reference.md) describes the surface.

## Contents

1. [Bind the extension to a stream](#1-bind-the-extension-to-a-stream)
2. [Check the grants and the manifest](#2-check-the-grants-and-the-manifest)
3. [Follow the data flow end to end](#3-follow-the-data-flow-end-to-end)
4. [Change the stream or the target](#4-change-the-stream-or-the-target)
5. [Rotate a credential](#5-rotate-a-credential)
6. [Stop the extension and remove it](#6-stop-the-extension-and-remove-it)

## 1. Bind the extension to a stream

**Goal:** Let the platform carry events between Pulse Stream and a subject on a NATS server with this extension.

**Before you start**

- A project, and permission to install an extension in it.
- The Pulse Stream stream (`<stream-slug>`) the events come from.
- A subject on a NATS server (`<external-endpoint>`) and credentials for it.
- Outbound access to the external host, allowed in the egress allowlist.
- An operator, because the binding is an operator action.

**Steps**

1. Install the NATS Event Bridge (`nats-bridge`) from the catalogue.
2. Enter the credentials for a NATS server in the platform's credential store. The extension never receives them.
3. Ask an operator to create the binding. It names this extension and its manifest version, the stream `<stream-slug>` and the target `<external-endpoint>`. The extension reads the stream; the binding picks which one, because the grants use the qualifier `*`.
4. Have the operator allow the external host in the egress allowlist.

**Check**

- The binding names this extension, its manifest version and `<stream-slug>`.
- The extension's grants are those in the [API reference](api-reference.md#2-grants).

**When it goes wrong**

- Events do not move: the binding is missing or names a different extension, manifest version or stream. Correct the binding.
- The external host is not reached: it is not in the egress allowlist. Add it.

**Next:** Check the grants and the manifest (task 2).

## 2. Check the grants and the manifest

**Goal:** Confirm that the extension declares only the grants it needs.

**Before you start**

- The extension is installed (task 1).

**Steps**

1. Open the grants table in the [API reference](api-reference.md#2-grants).
2. Compare it with the grants the operator consents to when the extension is installed.

**Check**

- The grants shown at consent match the table, and the surface matches the protocol, direction and serialization in the [README](README.md#4-install-and-configure).

**When it goes wrong**

- The grants at consent differ from the table: do not consent, and check that you are installing the manifest version the binding names.

**Next:** Follow the data flow end to end (task 3).

## 3. Follow the data flow end to end

**Goal:** See what arrives, where it is stored and what leaves.

**Before you start**

- The extension is installed and bound (task 1).

**Steps**

1. **In.** Something else in the project writes an event to the stream `<stream-slug>`. This extension has no `write_stream` grant and writes nothing.
2. **Stored.** The event stays in the stream. The extension keeps nothing of its own.
3. **Out.** The bridge runtime reads the stream under the `databridge:read_stream` grant and delivers each event as JSON to a subject on a NATS server named in the binding, using the credentials held in the credential store.

**Check**

- The events in `<stream-slug>` and the messages at `<external-endpoint>` match. Both sides use JSON.

**When it goes wrong**

- Nothing arrives at the target: see Troubleshooting in the [README](README.md#5-troubleshooting).

**Next:** Change the stream or the target (task 4).

## 4. Change the stream or the target

**Goal:** Point the extension at another stream or another target.

**Before you start**

- The extension is installed and bound (task 1).

**Steps**

1. Ask an operator to change the binding to the new `<stream-slug>` or `<external-endpoint>`.
2. Leave the manifest as it is. It holds no stream and no target; the grants use the qualifier `*`.
3. Have the operator allow the new host in the egress allowlist.

**Check**

- The binding names the new stream or target.

**When it goes wrong**

- Events keep going to the old target: the old binding is still in place. Remove it.

**Next:** Rotate a credential (task 5).

## 5. Rotate a credential

**Goal:** Replace the credentials the extension uses with new ones.

**Before you start**

- The extension is bound (task 1).
- A new credential for a NATS server.

**Steps**

1. Enter the new credential in the platform's credential store, in place of the old one.
2. Leave the manifest and the binding as they are. The manifest holds no credential.

**Check**

- Events reach the target with the new credential.

**When it goes wrong**

- Events stop after the change: the new credential cannot publish to a NATS server. Correct it in the credential store.

**Next:** Stop the extension and remove it (task 6).

## 6. Stop the extension and remove it

**Goal:** Stop the flow and remove the extension from the project.

**Before you start**

- An operator.

**Steps**

1. Ask an operator to remove the binding. Events stop moving.
2. Remove the extension from the project.

**Check**

- The binding no longer lists the extension.
- The extension has no table or log, so it leaves nothing of its own to delete. Events already written to the stream stay under the stream's own rules.

**When it goes wrong**

- The flow continues: the binding is still in place.

**Next:** Bind it again (task 1).

