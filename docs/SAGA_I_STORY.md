# THE SHATTERED CROWN — Narrative Production Outline v0.1

**Project:** Aetherion: The Everlasting Chronicles. **Saga:** The Shattered Crown. This is a plot outline and a first quest script, not 40 hours of completed game content.

## Dramatic premise

The hero is found near an erased village with a strange mark on their hand, no memory and a fragment of a sigil that reacts to underground ruins. Every major political faction believes the Crown has a different purpose. Rebuilding it may save the world or restore the prison that keeps a primordial being captive.

## Character arcs

- **Elira, Guild Steward** — outwardly pragmatic; reveals her mentor vanished after investigating the Ashbound. Learns that institutional secrecy can harm the public.
- **Tarin, Merchant** — humorous, apparently harmless; former courier for conspirators. His trades double as a map of hidden routes, and he seeks redemption.
- **Captain Veyne** — loyal to Aureth but unwilling to harm civilians. His choice between crown and conscience is a recurring major branch.
- **Ilyra, Temple Scholar** — deciphers a Celestial inscription; challenges simplistic assumptions about the gods.
- **The Crownless God** — final antagonist who claims the celestial beings falsified history. Must be given coherent motives and opportunities to demonstrate truth and deception.
- **The Protagonist** — their identity is uncovered incrementally via choices, dreams and corroborating documents; do not resolve this in the opening chapter.

## Prologue: Ash beneath the dawn

Beat 1. A village burns with blue flame. The nameless hero awakens beside a collapsed watchtower.

Beat 2. Tarin finds the hero, refuses to say how he reached the supposedly sealed trade road, and brings them to Aureth.

Beat 3. Elira offers provisional guild papers, a health draught and an ordinary investigation: identify a scout in Moonwood.

Beat 4. The Ashbound Scout carries a fractured seal and a plea, 'Do not return the Crown to the throne.' What looks like a straightforward monster hunt becomes morally ambiguous.

Beat 5. The player can inform Elira, conceal the warning, or seek Captain Veyne. Early dialogue options set flags but do not close off the campaign.

Beat 6. A new blue flame appears on the horizon: the sigil in the hero's hand responds and the first act begins.

## Act I: Rise of an adventurer

Guild training; discovery of the forgotten crypt; first fragment; regional disappearances. Boss: Hollow King. The fragment unlocks memories that contradict royal history. End branch: disclose or conceal the discovery.

## Act II: Kingdom in shadows

The royal council fractures; a conspirator feeds the Abyssal cult; protect or expose a sympathetic informant. Captain Veyne's trust determines access to the palace archives. End: an attempted coup affects Aureth but cannot delete the prologue settlement.

## Act III: Whispers of the gods

Travel through Sylvaris and Frostgard; study living faith, old forges and conflicting celestial accounts. A fragment is held by a guardian that refuses to choose a side. End: evidence the Crown both stabilizes and confines.

## Act IV: War of kingdoms

Aureth, Solmara and Frostgard disagree over the fragments; aid civilians and negotiate a ceasefire or take a faction side. No faction is exclusively good. The cost of allegiance must be reflected in trade, companion loyalty and quests.

## Act V: Forbidden truth

In Astravell and Nocthar, fragmented records reveal the ancient celestial conflict. Tarin's courier history becomes relevant. A past memory becomes playable, but unreliable; another artifact corroborates or refutes it.

## Act VI: The Second Sundering

Abyssal breaches threaten settlements. Rally allies earned across previous acts; optional companion quests directly change the final battle resources. The antagonist offers a truce that reveals an unaddressed weakness in the Crown.

## Act VII: The Last Crown

Descend through the Abyss. In the final confrontation the hero can restore the Crown, break it, ascend, accept darkness or sacrifice themself. A hidden reconciliation ending requires evidence and relationships gathered through the campaign rather than a last-minute dialogue button.

## Epilogue and expansion continuity

Persist ending family, kingdom relationships, NPC fates and recovered knowledge as world-state flags. Every future saga specifies variations for major endings; the second saga may begin years later with surviving institutions, not a canon reset.

## Quest scripting contract

Each quest includes stable ID, title, giver, prerequisites, dialogue nodes, state transitions, branch decisions, objectives, unique reward transaction ID, failure recovery, repeatability and world-state effects. Tests must prove there is no duplicate reward when re-entering an NPC conversation.

### First playable quest: The Ashbound Trail

1. Talk to Elira in Aureth; flag `questStarted`.
2. Travel to Moonwood; encounter and defeat the Ashbound Scout once.
3. Return to Elira; claim 75 XP and 50 gold once.
4. Later iteration adds scout dialogue, insignia inventory item and a choice to report or conceal the warning.
5. No claim of full branching implementation until these extensions are committed and tested.
