<script lang="ts">
  import { onMount } from 'svelte';
  import { createWorld } from './world';
  import {
    CLASSES, REGIONS, createHero, loadHero, saveHero, deleteHero,
    parseHero, xpRequired, talkElira, talkTarin, travel, battle,
    buyPotion, drinkPotion, rest, claimDaily,
    type Hero, type HeroClass, type RegionId,
  } from './game/state';
  import { currentBackend, loadNativeRules } from './game/engine';
  import {
    buySteelBlade, learnDefensiveSkill, prayAtTemple, buyScroll, readScroll,
    tradePotion, sellRelic, transferGold, speakGuard, visitRoyalHall, promoteGuild, runDungeon,
    FAITHS, type Faith, type DungeonDifficulty
  } from './game/systems';

  let hero = $state<Hero | null>(null);
  let chosenClass = $state<HeroClass>('Warrior');
  let characterName = $state('Wanderer');
  let backend = $state<'prototype' | 'wasm'>('prototype');
  let viewport: HTMLDivElement;
  let scene: Awaited<ReturnType<typeof createWorld>> | null = null;
  let resetConfirm = $state(false);
  let selectedFaith = $state<Faith>('Aurelion');
  let selectedDifficulty = $state<DungeonDifficulty>('Easy');

  onMount(() => {
    let alive = true;
    hero = loadHero();
    void createWorld(viewport).then(world => {
      if (!alive) { world.destroy(); return; }
      scene = world;
      scene.setRegion(hero?.region || 'aureth');
    }).catch(err => console.error('World renderer unavailable:', err));
    void loadNativeRules().then(value => { if (alive) backend = value; });
    return () => {
      alive = false;
      scene?.destroy();
    };
  });

  function commit(next: Hero): void {
    const changed = hero?.region !== next.region;
    hero = next;
    saveHero(next);
    if (changed) scene?.setRegion(next.region);
  }
  function act(action: (h: Hero) => Hero): void {
    if (hero) commit(action(hero));
  }
  function begin(): void {
    commit(createHero(characterName, chosenClass));
    resetConfirm = false;
  }
  function reset(): void {
    if (!resetConfirm) { resetConfirm = true; return; }
    deleteHero(); hero = null; resetConfirm = false; scene?.setRegion('aureth');
  }
  let saveNotice = $state('');
  function exportSave(): void {
    if (!hero) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(hero, null, 2)], {type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aetherion-save.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importSave(event: Event): Promise<void> {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > 100000) { saveNotice = 'Save file is too large.'; return; }
    try {
      const next = parseHero(await file.text());
      if (!next) { saveNotice = 'Invalid or unsupported save.'; return; }
      if (hero && !window.confirm('Replace your current local character with this save?')) return;
      commit(next);
      saveNotice = 'Character imported.';
    } catch { saveNotice = 'Unable to read save file.'; }
  }
  function daily(): void {
    act(h => claimDaily(h, new Date().toISOString().slice(0, 10)));
  }
</script>

<svelte:head>
  <title>AETHERION — The Everlasting Chronicles</title>
</svelte:head>

<div class="app-shell">
  <header class="topbar">
    <div class="brand">
      <span class="crest" aria-hidden="true">✦</span>
      <div><strong>AETHERION</strong><small>THE EVERLASTING CHRONICLES</small></div>
    </div>
    <span class="chapter">SAGA I · THE SHATTERED CROWN</span>
    <span class="build-tag">EARLY PROTOTYPE · {backend === 'wasm' ? 'C++ WASM RULES LOADED' : 'TS RULES FALLBACK'}</span>
  </header>

  <main>
    <section class="intro">
      <span class="eyebrow">A WORLD BEYOND THE CROWN</span>
      <h1>Every legend begins as a stranger.</h1>
      <p>Explore the edge of Aureth, investigate the Ashbound threat, and begin a story that reaches far beyond one kingdom.</p>
    </section>
    <div class="game-layout">
      <section class="world-card" aria-label="Game world">
        <div class="world-bar"><span>✧ {hero ? REGIONS[hero.region].name : 'Aureth Village'}</span><span>THE MORTAL REALM</span></div>
        <div class="world-viewport" bind:this={viewport} aria-label="Stylized fantasy region with a character and buildings"></div>
        <div class="world-caption">{hero ? REGIONS[hero.region].subtitle : 'Your story begins here.'} · Move with WASD, arrow keys or tap the map</div>
      </section>

      <aside class="side-panel">
        {#if !hero}
          <section class="panel">
            <span class="eyebrow">NEW CHRONICLE</span>
            <h2>Create your adventurer</h2>
            <p>One local character. No account or payment required.</p>
            <label for="hero-name">Character name</label>
            <input id="hero-name" maxlength="24" bind:value={characterName} autocomplete="off" />
            <label for="hero-class">Starting class</label>
            <select id="hero-class" bind:value={chosenClass}>
              {#each CLASSES as profession}<option value={profession}>{profession}</option>{/each}
            </select>
            <button class="primary full" onclick={begin}>Begin the Journey</button>
          </section>
        {:else}
          <section class="panel character">
            <span class="eyebrow">ADVENTURER PROFILE</span>
            <div class="character-title"><h2>{hero.name}</h2><span class="rank">{hero.guildRank}-RANK</span></div>
            <p>Level {hero.level} {hero.heroClass} · {hero.guildRank}-rank guild · Local save</p>
            <p>Weapon: {hero.weapon} · Faith: {hero.faith} {hero.skillUnlocked ? "· Iron Resolve" : ""}</p>
            <div class="stat-top"><span>Health</span><strong>{hero.hp} / {hero.maxHp}</strong></div>
            <div class="meter"><div class="hp-fill" style:width={(100 * hero.hp / hero.maxHp) + '%'}></div></div>
            <div class="stat-top"><span>Experience</span><strong>{hero.level === 100 ? 'MAX' : hero.xp + ' / ' + xpRequired(hero.level)}</strong></div>
            <div class="meter"><div class="xp-fill" style:width={(hero.level === 100 ? 100 : 100 * hero.xp / xpRequired(hero.level)) + '%'}></div></div>
            <div class="resource-row"><span>✧ {hero.gold} Gold</span><span>♢ {hero.potions} Potions</span><span>✒ {hero.scrolls} Scrolls</span><span>⚔ {hero.victories} Wins</span><span>{hero.relics} Relics</span></div>
          </section>
          <section class="panel">
            <span class="eyebrow">WORLD TRAVEL</span>
            <div class="action-grid">
              {#each Object.entries(REGIONS) as [id, region]}
                <button class:active={hero.region === id} onclick={() => act(h => travel(h, id as RegionId))}>{region.name}</button>
              {/each}
            </div>
          </section>
          <section class="panel">
            <span class="eyebrow">EXPLORE & INTERACT</span>
            <div class="action-grid">
              <button onclick={() => act(talkElira)}>Speak to Elira</button>
              <button onclick={() => act(talkTarin)}>Speak to Tarin</button>
              <button onclick={() => act(battle)}>⚔ Encounter</button>
              <button onclick={() => act(buyPotion)}>Buy Potion · 25g</button>
              <button onclick={() => act(drinkPotion)}>Use Potion</button>
              <button onclick={() => act(rest)}>Rest at Inn · 10g</button>
              <button onclick={daily}>Daily Guild Supply</button>
            </div>
          </section>
          <section class="panel">
            <span class="eyebrow">CITY SERVICES</span>
            <h3>Guild, Shops & Royal Hall</h3>
            <div class="action-grid">
              <button onclick={() => act(buySteelBlade)}>Armorer · Steel Blade · 80g</button>
              <button onclick={() => act(learnDefensiveSkill)}>Academy · Iron Resolve · 60g</button>
              <button onclick={() => act(buyScroll)}>Scroll Vendor · 35g</button>
              <button onclick={() => act(readScroll)}>Use Renewal Scroll</button>
              <button onclick={() => act(sellRelic)}>Market · Sell Relic · +45g</button>
              <button onclick={() => act(tradePotion)}>Market · Sell Potion · +10g</button>
              <button onclick={() => act(promoteGuild)}>Request Guild Promotion</button>
              <button onclick={() => act(speakGuard)}>Speak to Captain Veyne</button>
              <button onclick={() => act(visitRoyalHall)}>Enter Royal Hall</button>
            </div>
          </section>
          <section class="panel">
            <span class="eyebrow">TEMPLE OF THE SEVEN</span>
            <label for="faith-choice">Choose a fictional deity</label>
            <select id="faith-choice" bind:value={selectedFaith}>
              {#each FAITHS as faith}<option value={faith}>{faith}</option>{/each}
            </select>
            <button class="primary full" onclick={() => act(h => prayAtTemple(h, selectedFaith))}>Make Offering · 15g</button>
          </section>
          <section class="panel">
            <span class="eyebrow">DUNGEON EXPLORATION</span>
            <h3>The Forgotten Crypt</h3>
            <p>Prototype encounter tiers. Relic rewards are saved in your inventory. Rooms and boss patterns are planned features.</p>
            <label for="dungeon-difficulty">Difficulty</label>
            <select id="dungeon-difficulty" bind:value={selectedDifficulty}>
              <option>Easy</option><option>Normal</option><option>Hard</option><option>Nightmare</option>
            </select>
            <button class="primary full" onclick={() => act(h => runDungeon(h, selectedDifficulty))}>Attempt Crypt Encounter</button>
            <p>Completed: {Object.values(hero.dungeonClears).reduce((a, b) => a + b, 0)} run(s)</p>
          </section>
          <section class="panel">
            <h3>Aureth Bank</h3>
            <p>Stored gold: {hero.bankGold}</p>
            <div class="action-grid">
              <button onclick={() => act(h => transferGold(h, 25, 'deposit'))}>Deposit 25 gold</button>
              <button onclick={() => act(h => transferGold(h, 25, 'withdraw'))}>Withdraw 25 gold</button>
            </div>
          </section>
          <section class="panel quest">
            <span class="eyebrow">QUEST JOURNAL</span>
            <h3>The Ashbound Trail</h3>
            <p>{hero.questDone ? 'Completed. Elira has entered your name into the guild records.' : hero.scoutDefeated ? 'Scout defeated. Return to Elira in Aureth.' : hero.questStarted ? 'Find the Ashbound Scout at Moonwood Edge.' : 'Speak to Guild Steward Elira to begin.'}</p>
            <small>Reward: 75 XP · 50 Gold</small>
          </section>
          <button class="reset-button" onclick={reset}>{resetConfirm ? 'Confirm: erase local hero' : 'Start over (local save)'}</button>
        {/if}
      </aside>
    </div>

    <section class="panel">
      <h3>Chronicle backups</h3>
      {#if hero}<button onclick={exportSave}>Export character save</button>{/if}
      <label for="save-import">Import character save</label>
      <input id="save-import" type="file" accept=".json,application/json" onchange={importSave} />
      <p aria-live="polite">{saveNotice}</p>
    </section>
    <div class="bottom-grid">
      <section class="panel journal">
        <span class="eyebrow">CHRONICLE LOG</span>
        {#if hero}
          <ul aria-live="polite">{#each hero.log.slice(0, 6) as line, i}<li class:newest={i === 0}>{line}</li>{/each}</ul>
        {:else}
          <p>Your adventures will be recorded here.</p>
        {/if}
      </section>
      <section class="panel about">
        <span class="eyebrow">THE WORLD AWAITS</span>
        <h3>More than a single kingdom.</h3>
        <p>This first playable foundation demonstrates the journey, local profiles, a quest, rewards, shops and exploration. The full campaign, real-time combat, pixel-art assets, dungeons and expansions are future milestones.</p>
        <div class="pills"><span>ORIGINAL WORLD</span><span>LOCAL-FIRST</span><span>EXPANSION READY</span></div>
      </section>
    </div>
  </main>
  <footer>© AETHERION · An original fantasy universe · Prototype art is procedural · No online accounts</footer>
</div>
