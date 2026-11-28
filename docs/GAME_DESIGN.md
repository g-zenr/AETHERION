# AETHERION — Game Design Bible v0.1

## Product vision

An accessible browser-first, single-player fantasy action RPG with an independent C++ simulation core, PixiJS renderer, Svelte user interface and expandable story/content. **Meaningful adventure beats raw feature count.**

## Core loop

Explore a region → meet NPCs → accept a quest → investigate or fight → earn XP/gold/items → spend or equip rewards → unlock new story choices and locations. World state and previous decisions change later dialogue and campaigns.

## Planned first saga

The Shattered Crown, levels 1–100, six base classes (Warrior, Mage, Ranger, Assassin, Cleric, Paladin), 12 advanced paths, seven major regions, eight guild ranks (F/E/D/C/B/A/S/SS), four dungeon difficulties (Easy, Normal, Hard, Nightmare). These are *targets*, not existing game functionality.

## First vertical slice

- Named local character with class selection; cannot require online accounts.
- An explorable Aureth village scene and NPC dialogue panel.
- One introductory story quest, one repeatable guild task, a shop with gold.
- An enemy encounter rewarding XP once; a level-up; a save/reload flow.
- Support keyboard interaction and basic responsive UI.
- Distinct states for victory, quest completion and inventory purchase.

## Economy invariants

- Gold is earned or spent only by validated transactional actions.
- Purchase requires sufficient gold and stock; quantity never negative.
- Reward grant is idempotent by stable event/run ID.
- No local single-player balance is represented as cheat-proof.

## Combat and loot

- C++ fixed tick simulation and seeded RNG should become the authoritative rules.
- Distinguish damage, mitigation, invulnerability, cooldown and status duration.
- Enemies must telegraph attacks; difficulty changes mechanics, not health only.
- Loot tables: nonnegative weights, explicit no-drop outcomes, deterministic seeded tests.
- Boss clear guarantees story progress and meaningful reward; prevent duplicate claim.
- Encounter IDs must be stable and rewarded only once when required.

## Expansion philosophy

A story expansion declares a namespace, version, dependencies, content IDs, quest prerequisites and migrations. Its maps, quests, items and dialogue do not require a core C++ recompile if they use existing mechanics. New mechanics require a versioned engine module and tests.

## Accessibility and quality gates

Readable contrast, keyboard UI, reduced-motion preference, alternate input where possible, scalable text, performant loading, save recovery and honest error states. Ship a tiny enjoyable chapter before populating thousands of generic quests.
