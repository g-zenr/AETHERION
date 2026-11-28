# AETHERION — Milestone roadmap

## Definition of done

A milestone is complete only when the relevant game functionality works in the browser, targeted native and frontend tests pass, save compatibility is preserved, no new critical/high vulnerabilities are knowingly introduced, and screenshots or recordings demonstrate the feature. Writing an interface or placeholder alone does not satisfy a milestone.

## M0 — Playable technical foundation (in progress)

Svelte/PixiJS shell, C++20 rules test, optional Emscripten bridge, first local character, NPC interactions, one quest, save state, initial CI. **Not yet production gameplay.**

Remaining: lockfile, schema validation, real WASM compile, browser smoke tests, mobile accessibility audit, save export and migrations.

## M1 — First complete 15-minute adventure

Free movement/collision and controller support; real-time attacks/cooldowns; one unique monster AI; the Ashbound investigation with choices and dialogue history; one minidungeon with boss and reward; inventory/equipment and explicit completion state. No content-copying shortcuts. Original coherent sprite sets with 4-direction animation.

## M2 — Kingdom life

Guild hall, rank promotions, king/guards, temple and fictional faith choice, weapon/skill/potion/scroll shops, trading stalls, bank and lodging, 15 meaningful NPCs, core crafting, reputation. Prices, quest states and transactions must be test-covered.

## M3 — Shattered Crown Act I

Finish prologue plus Act I with a content-driven quest graph, reputation-altering decisions, scripted boss encounter and cinematic panel transitions. Every quest has deterministic triggers, conditions, dialogue, rewards and fail/recovery paths.

## M4 — Expandable campaign engine

Content registry, schema versions, narrative branching, flags, faction effects, asset pipeline, region streaming, seeded dungeon generation, repeatable difficulty modifiers, validation of all content references.

## M5 — Campaign breadth and polish

Complete seven-act campaign; deepen six original classes and 12 specializations; all planned faiths and regions; guild F–SS; side/hidden/daily quest pools; balanced level 1–100; accessibility, visual effects, audio and performance budgets.

## M6 — Release engineering

Playtest campaign from start to all reachable endings, verify old saves and mods, audit licenses and security, CI plus browsers and mobile, bug bash, documentation, tagged release and hosted distribution with owner-approved deployment.

## Future sagas

Forgotten Seas → Dragon Sovereigns → Eternal Night → Celestial War → Primordial Awakening. These are conceptual campaigns **not** content ready for release. Additional levels are optional; horizontal progression protects earlier zones.

## Autonomous coding-agent workflow

- Pick the first unchecked acceptance criterion.
- Implement a testable feature slice and update status.
- If CI fails, investigate and repair, not silence.
- Prefer story depth and enjoyable gameplay over inflated NPC/item counts.
- If blocked by privileges, hosting, money, asset rights, or missing SDK, record exact blocker and continue safe independent work.
- Avoid force pushing and deleting user data. Development branch and PR for risky changes.
