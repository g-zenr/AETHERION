# AETHERION — Technical Architecture v0.1

## Boundaries

```text
Content packs (JSON + assets) --> validator + registry
                                      |
Svelte 5 UI <--> typed client state <--> WASM adapter <--> C++20 simulation
    |                  |                                   |
    +--> PixiJS renderer (visual snapshots)                +--> rules / seeded RNG
                       |
                Versioned local save
```

- C++ owns state transitions, combat, collision, progression and random outcomes once the engine bridge is mature.
- Svelte renders UI and handles menus, inputs and accessibility.
- PixiJS renders batched terrain, entities, particles; it must never become a second combat authority.
- Bridge exposes coarse-grained actions and snapshots, not thousands of per-frame calls.
- TypeScript fallback is explicitly **prototype-only** until the C++ system provides end-to-end state.

## MVP file layout

```text
engine/{include,src,tests}/
frontend/{src,public}/
content/base-game/
scripts/build-wasm.sh
.github/workflows/ci.yml
docs/
```

## Content rules

Stable IDs, e.g. `base:aureth.guild.intro`, `base:items.healing_potion`. Schemas should reject unknown behaviors and broken references; expansions should declare versions and dependencies. Content is declarative data; no remote JS execution. Ensure derived drops sum to explicit weight totals.

## Save rules

Client-only profile, current localStorage prototype version 1; migrate to IndexedDB with schema migrations, export/import, corruption recovery, bounded resource use and cross-tab coordination. **Local profiles are not authenticated accounts**. Saves in a browser are editable and can be lost when site data is cleared.

## Visual direction

Original HD-2D fantasy, atmospheric gold/teal/moonlit blue, clear silhouettes, high-contrast UI. Use procedural Pixi graphics as initial placeholders. Do not treat externally found illustrative images as game assets or bypass rights verification.

## Build / security

Node 22+; Vite, official Svelte plugin and PixiJS. C++20 CMake tests first. Emscripten optional generated assets ignored until built. Dependabot/CI later. Audit third-party package scripts; do not embed tokens in client bundles.

## Delivery model

Use incremental PRs, CI evidence, checklists and architecture decision records. Full-story generation and polished animation are content production initiatives, not automatic consequences of having framework scaffolding.
