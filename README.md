# DevVault

DevVault is a local-first desktop vault for developer environment variables. Keep
separate sets of variables for production, staging, and local development. Search
environments, reveal or copy individual values, and export a saved environment as
a `.env` file. Values are masked by default.

## Run locally

Tested on macOS with Apple Silicon. Use Node.js **22.13 or newer**, npm, and the
Xcode Command Line Tools to build the native dependencies.

From the repository root, install dependencies and start the app.

```sh
npm run install:mac
npm start
```

To run the checks and open a standalone macOS build:

```sh
npm test
npm run typecheck
npm run lint
npm run package
open out/DevVault-darwin-arm64/DevVault.app
```

## Quick demo

1. Use **+** in the sidebar to create an environment named **Demo API**.
2. Add `API_URL=https://example.test` and a fictional `API_TOKEN`, then click **Create**.
3. Reveal or copy a value, edit the environment, and select **Export .env**.
4. Quit and reopen the app to verify that the environment persists. Delete the
   sample from the sidebar’s three-dot menu when finished.

### Device pairing

Use the **Devices** page to create an invitation on one instance and join from
another with an empty vault. To try the flow on one Mac, run the packaged app
twice with different storage directories. Both instances need to be online
while pairing.

```sh
open -n out/DevVault-darwin-arm64/DevVault.app --args --no-updates --storage "$(mktemp -d)"
open -n out/DevVault-darwin-arm64/DevVault.app --args --no-updates --storage "$(mktemp -d)"
```

After pairing, edit a variable on one instance and watch the other refresh.
Pairing, live updates, and persistence across restart were verified on an
isolated local network. If two devices edit the same environment offline, one
complete version can replace the other when they reconnect. An invitation grants
access to the entire vault. Exported `.env` files contain plaintext values.

## Architecture

React and Vite provide the renderer. Electron’s preload exposes the vault API
over IPC, and a Bare worker stores and replicates entries with Autopass. Worker
notifications trigger TanStack Query to refresh the sidebar and open details.
DevVault builds on the Pear Electron starter. [Pear Electron template](https://github.com/holepunchto/hello-pear-electron)

## Pear distribution

The reviewer preview link will be included with the submission. Install it
with `pear install <reviewer-link>`.

[Pear deployment walkthrough](https://docs.pears.com/p2p/getting-started/build-a-peer-to-peer-chat/ship/) · [Original template deployment reference](PEAR_DEPLOYMENT.md)

## AI use

OpenAI Codex assisted with planning, implementation, debugging, tests, and
documentation. The assistance included writing application code for the React
renderer, Electron IPC, and the Bare worker, as well as running verification
checks.
