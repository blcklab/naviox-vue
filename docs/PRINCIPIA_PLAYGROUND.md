# Naviox Vue Playground

Command navigation, precision launcher, search and contextual actions.

- **Command Studio** — A keyboard-driven BLCKLAB workspace powered by the actual Naviox core.
- **Async Search Observatory** — Inspect query cancellation and delayed in-memory results without sending network requests.
- **Action Workflow** — Execute a cancellable local command and inspect the real progress lifecycle.
- **Vue Command Palette** — Native Naviox Vue components. CDN loading may require the documented asset override.
- **Precision Launcher** — Native Naviox Vue components. CDN loading may require the documented asset override.
- **Navigation & Autocomplete** — Native Naviox Vue components. CDN loading may require the documented asset override.

The default Command Studio, Async Search Observatory, and Action Workflow use the **actual dependency-free Naviox core** (`0.1.0-alpha.7`, the adapter's declared dependency). They do not pretend to render the Vue adapter.

The Vue Components collection uses the real published adapter and Vue runtime. Its bare imports require a CDN ESM transform; the default `+esm` path may be blocked by the package-scoped CSP or resolve a different Vue runtime. If imports fail, use the existing explicit Asset sources overrides, with matching Vue versions and targets:

- Primary package custom URL: `https://esm.sh/@blcklab/naviox-vue@0.1.0-alpha.19?deps=vue@3.5.40&target=es2022`
- Vue runtime import custom URL: `https://esm.sh/vue@3.5.40?target=es2022`
- Keep the core runtime import at its manifest default.

These URLs are proposed, not live-verified. If the runtime identities do not match, use the standalone studio instead. The embedded examples use a minimal local stylesheet and are not a substitute for the official adapter stylesheet.

## Standalone Vue studio (portfolio recommendation)

The independent app uses the actual npm adapter, Vue and official stylesheet via Vite. No Principia CSP changes or new library releases are required.

```bash
cd examples/principia-naviox-studio
npm install
npm run dev
```

Open the local URL printed by Vite. Choose Precision or Palette, use the launcher, switch themes and inspect the full native visual presentation. Mega-menu and autocomplete are available in the component selector. Use `npm run build` for a static build. The app package pins exact dependencies; its lockfile is generated locally. All actions affect local sample state only.

## Local verification

```bash
node scripts/verify-principia-naviox-vue.mjs
CHECK_DIR=$(mktemp -d)
npm install --prefix "$CHECK_DIR" --no-save --ignore-scripts @blcklab/naviox-vue@0.1.0-alpha.19 @blcklab/naviox@0.1.0-alpha.7 vue@3.5.40
node scripts/verify-principia-naviox-vue.mjs "$CHECK_DIR/node_modules"
```

Run every example in Principia before publishing portfolio screenshots. The static checks do not establish live package or browser compatibility.
