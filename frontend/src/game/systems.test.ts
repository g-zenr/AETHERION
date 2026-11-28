import { describe, expect, it } from 'vitest';
import { createHero } from './state';
import {
  buySteelBlade, buyScroll, readScroll, learnDefensiveSkill,
  prayAtTemple, tradePotion, promoteGuild, visitRoyalHall, runDungeon,
} from './systems';

describe('RPG prototype city systems', () => {
  it('charges for weapons only once', () => {
    const h = createHero('Arin', 'Warrior');
    const bought = buySteelBlade(h);
    expect(bought.weapon).toBe('Steel Blade');
    expect(bought.gold).toBe(20);
    expect(buySteelBlade(bought).gold).toBe(20);
  });
  it('rejects unaffordable services', () => {
    const h = { ...createHero('Arin', 'Warrior'), gold: 0 };
    expect(buyScroll(h).scrolls).toBe(0);
    expect(prayAtTemple(h, 'Aurelion').faith).toBe('Unaffiliated');
    expect(buySteelBlade(h).weapon).toBe('Apprentice Blade');
  });
  it('scrolls heal only when needed and cannot duplicate', () => {
    const h = { ...createHero('Arin', 'Cleric'), scrolls: 1, hp: 30 };
    const used = readScroll(h);
    expect(used.hp).toBe(100);
    expect(used.scrolls).toBe(0);
    expect(readScroll(used).scrolls).toBe(0);
  });
  it('faith selection changes after paying', () => {
    const h = prayAtTemple(createHero('Arin', 'Mage'), 'Elyssia');
    expect(h.faith).toBe('Elyssia');
    expect(h.gold).toBe(85);
  });
  it('training requires enough level and funds', () => {
    const h = createHero('Arin', 'Warrior');
    expect(learnDefensiveSkill(h).skillUnlocked).toBe(false);
    const veteran = { ...h, level: 2 };
    expect(learnDefensiveSkill(veteran).skillUnlocked).toBe(true);
    expect(learnDefensiveSkill(learnDefensiveSkill(veteran)).gold).toBe(40);
  });
  it('trading cannot create unlimited gold without potions', () => {
    const h = { ...createHero('Arin', 'Warrior'), potions: 1 };
    const traded = tradePotion(h);
    expect(traded.potions).toBe(0);
    expect(traded.gold).toBe(110);
    expect(tradePotion(traded).gold).toBe(110);
  });
  it('promotion is gated and royal audience requires rank', () => {
    const h = createHero('Arin', 'Warrior');
    expect(promoteGuild(h).guildRank).toBe('F');
    const promoted = promoteGuild({ ...h, level: 3, victories: 3, questDone: true });
    expect(promoted.guildRank).toBe('E');
    expect(visitRoyalHall(promoted).log[0]).toContain('king');
  });
  it('dungeon difficulty gates by region and level', () => {
    const h = createHero('Arin', 'Warrior');
    expect(runDungeon(h, 'Easy').victories).toBe(0);
    const inCrypt = { ...h, level: 3, region: 'crypt' as const };
    const clear = runDungeon(inCrypt, 'Easy');
    expect(clear.victories).toBe(1);
    expect(clear.dungeonClears.Easy).toBe(1);
    expect(clear.gold).toBeGreaterThan(h.gold);
    expect(runDungeon(inCrypt, 'Nightmare').victories).toBe(0);
  });
});

describe('Advanced guild progression', () => {
  it('promotes sequentially through all eight ranks', () => {
    let h = {...createHero('Arin','Warrior'), level:100, victories:350, questDone:true};
    for (const rank of ['E','D','C','B','A','S','SS']) {
      h = promoteGuild(h);
      expect(h.guildRank).toBe(rank);
    }
    expect(promoteGuild(h).guildRank).toBe('SS');
  });
  it('rejects a lethal dungeon attempt without rewards', () => {
    const h = {...createHero('Arin','Warrior'), level:3, region:'crypt' as const, hp:18};
    expect(runDungeon(h,'Easy').gold).toBe(h.gold);
    expect(runDungeon(h,'Easy').victories).toBe(0);
  });
});

describe('Persistent dungeon loot', () => {
  it('awards relics on eligible rolls and preserves them in saves', async () => {
    const {parseHero} = await import('./state');
    const hero = {...createHero('Arin','Warrior'), level:4, region:'crypt' as const, victories:0};
    const cleared = runDungeon(hero,'Easy');
    expect(cleared.relics).toBe(1);
    expect(parseHero(JSON.stringify(cleared))?.relics).toBe(1);
  });
  it('sells only owned relics in town', async () => {
    const {sellRelic} = await import('./systems');
    const hero = {...createHero('Arin','Warrior'), relics:1};
    const sold = sellRelic(hero);
    expect(sold.relics).toBe(0);
    expect(sold.gold).toBe(145);
    expect(sellRelic(sold).gold).toBe(145);
  });
});
