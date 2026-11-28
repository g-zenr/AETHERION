# AETHERION — Operating instructions for coding agents

You are developing a **standalone original RPG**, not the user's portfolio or résumé. Own the implementation details and avoid routine questions. Make reasonable decisions from existing documents, deliver working increments, and record unresolved blockers precisely.

## Canon

- `docs/WORLD_CANON.md` defines established world, naming, character continuity and historical facts.
- `docs/GAME_DESIGN.md` defines gameplay scope and deterministic mechanics.
- `docs/ARCHITECTURE.md` defines engine boundaries and asset/content contracts.
- `IMPLEMENTATION_STATUS.md` records what really exists, what is tested and what remains.
- New lore must be additive; resolve contradictions explicitly before publishing an expansion.

## Non-negotiable safeguards

- Never commit credentials, private keys, tokens, obfuscated scripts or suspicious lifecycle hooks.
- Never force-push, rewrite history, delete branches, disable tests, weaken GitHub protection, or deploy without clearly granted permission.
- Do not implement remote code execution in mods/content; parse structured data and validate all references.
- Do not pretend placeholder art, gameplay, passing tests, or deployment are complete.
- Preserve backward-compatible save migrations and stable content IDs.
- Keep C++ authoritative for gameplay simulation **after WASM integration is finished**; until then label TypeScript fallback as prototype.
- All PRs must include accurate test evidence and manual verification gaps.
- Distinguish a local profile from authenticated accounts or server-side economies.

## Development loop

1. Inspect repository, task tracker, CI and current docs.
2. Choose the smallest valuable vertical feature that advances a playable game.
3. Implement with tests and content validation; avoid speculative overengineering.
4. Run native tests, type checks, frontend build and browser smoke tests where tools exist.
5. Fix verified regressions, update docs and changelog.
6. Commit on feature branch and open PR for review; merge only when checks pass and authorized.
7. For a blocker, document reproducible evidence, work around safely, continue independent work.
8. Resume from `IMPLEMENTATION_STATUS.md` in later sessions.

## Planned product

Seven starting major regions; six base classes with twelve possible specializations; seven fictional faiths; F–SS guild ranks; branching sagas, four dungeon difficulties, validated drop tables, local-first persistence. The initial game must be fun at levels 1–5 before building the 100-level campaign.

## Required acceptance gates

- Native C++ unit tests and sanitizer-ready architecture.
- Browser TypeScript/Svelte checks, bundle build and functional smoke tests.
- No unbounded frame loops or per-frame Svelte reactivity for thousands of game objects.
- Accessible menus, keyboard and touch controls; reduced motion where feasible.
- No asset license violations or direct copying from existing games.
- Deterministic combat/loot tests; idempotent rewards and migration tests.
