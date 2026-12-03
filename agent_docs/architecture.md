# Architecture notes (`electron/`, `renderer/`, `workers/`)

> Read before editing `electron/`, `renderer/`, or `workers/`, or when debugging
> worker spawn, IPC, or startup crashes. Only non-obvious, code-verified facts —
> the code is the reference for everything else. Index: [AGENTS.md](../AGENTS.md).

Renderer (sandboxed) ↔ Electron IPC ↔ main ↔ fd-3
FramedStream pipe ↔ Bare worker (`hello-pear-worker`: swarm + corestore + updater).
The code is small — read it for the wiring; below are only the non-obvious facts.

Forge builds the React renderer into `renderer/dist` before start and package.
For renderer HMR, run `npm run dev:renderer` and launch Electron with
`PEAR_DEV_SERVER_URL=http://localhost:5173 npm start`.

- The paparam parse at the top of `electron/main.js` throws on **any** unknown flag
  or positional → packaged app crashes at startup. This also makes Win/Linux deep
  links unreachable (a URL in argv kills the process before the single-instance
  lock; only macOS `'open-url'` works).
- The worker specifier `'/workers/main.js'` is the worker's **identity** — embedded
  in every IPC channel name; must start with `/`; `pear:startWorker` resolves any
  renderer-supplied specifier with **no allowlist**.
- Six-arg spawn order (`getWorker()` → worker argv): `updates`, `version`,
  `upgrade`, bundle name (`productName`+ext), storage dir, installed app path.
  Cross-package contract with `hello-pear-worker` — wrong-but-parseable orders fail
  silently. (Worker reads at offset +2 on desktop, 0 on mobile/BareKit; the package
  is shared with `pear-mobile` hosts.)
- The worker is a module for cross-platform reuse (desktop + mobile). For a
  single-platform project, copy `hello-pear-worker/index.js` into
  `workers/main.js` and develop it in-project (per that package's README).
- Once the worker is in-project it resolves against **this** `package.json`, not the
  package's — so Node builtins it uses need an `imports` entry (see AGENTS.md
  contracts). A missing entry only fails in a packaged build.
- OTA messages are plain UTF-8 strings in FramedStream frames. Vault calls use
  separate `vault:request ` and `vault:response ` prefixes with JSON and a request
  ID. Main resolves each vault response through the calling IPC invocation.
  The preload exposes list, get, create, update, and delete operations as `window.vault`.
  The create form keeps a separate entry ID across retries. The worker serializes
  creates and returns the saved summary when the same draft already exists.
  Update writes use the same queue and compare the saved update timestamp with
  the editor's starting revision before replacing an entry.
  Deletes use the same queue. Retrying deletion of an already removed entry succeeds.
  Autopass `update` events emit a separate `vault:changed` frame without entry data.
  Main forwards it on a dedicated IPC channel, and `window.vault.onChanged`
  subscribes with a callback and returns a cleanup function.
  The renderer's query provider uses one subscription to refresh active vault
  queries, including list and entry details.
  `window.vault.exportEnvironment` sends the entry ID to main. Main reads saved
  variables from the worker and writes the .env to the path chosen in the native save dialog.
  Export checks that Node's dotenv parser reads back every saved value. The
  Mac App Store build writes directly to the selected file because the sandbox
  grants access to that file.
  Device pairing uses the same request/reply transport through `window.devices`.
  Invitation discovery runs separately from local writes. The worker checks
  the Autopass invitation record by ID so the dialog can discard used codes
  on the regular vault update event.
  The worker allows 60 seconds to connect and prepare the joined vault. The
  IPC bridge allows 70 seconds for the join reply. Stopping a local join uses
  a separate request, and the worker declines it once Autopass has accepted the invitation.
  The worker accepts a join only from an empty local vault. It pairs in a new
  Corestore namespace and records the active namespace once pairing succeeds.
  Startup reopens that namespace, and the renderer refreshes on the normal
  `vault:changed` notification when the active vault changes.
- `pear:applyUpdate` is hardwired to `'/workers/main.js'`, lazily respawns a dead
  worker, and its promise has no reject/timeout — any failure = renderer hangs.
- Worker logs, exit notifications, and unsolicited frames such as `vault:changed`
  are broadcast to all windows.
  A new vault request can start a worker after the previous instance exits.
- Per-platform storage dir is chosen in `getWorker()` (dev:
  `<tmpdir>/pear/HelloPear`). Inside: `pear-runtime/corestore`,
  `pear-runtime/next/<length>.<fork>/` (wiped on every updates-enabled launch),
  `app-storage/vault/` (a separate Corestore for Autopass entries and pairing state). List
  responses contain entry IDs, names, labels, types, and creation timestamps. Variable values stay in the
  worker during listing. A get response carries the variables for one entry
  through the calling IPC invocation.
- **A stall is usually the network, not the code, and the two look identical.** An
  update that never arrives, or a peer that never connects, most often means this
  machine is unreachable: `pear seed <link> --json` prints `firewalled` and
  `natType`, and `natType: "Random"` is symmetric NAT, which defeats holepunching
  (`upload.totalBytes` then stays 0 however long it runs). Before debugging app
  logic, connect two bare Hyperswarm instances on a random topic with no app code —
  if that fails, nothing above it can work. Exercise real replication against a
  local `hyperdht/testnet` rather than the public DHT.
