import type { Hero } from './state';
import { grant as award } from './state';

export type DungeonDifficulty = 'Easy' | 'Normal' | 'Hard' | 'Nightmare';
export const FAITHS = ['Aurelion', 'Nythera', 'Elyssia', 'Morvath', 'Chronaris', 'Sylvara', 'Vaelgor'] as const;
export type Faith = (typeof FAITHS)[number];

const DUNGEON: Record<DungeonDifficulty, { level: number; xp: number; gold: number; damage: number; itemChance: number }> = {
  Easy: { level: 3, xp: 80, gold: 40, damage: 18, itemChance: 25 },
  Normal: { level: 5, xp: 120, gold: 60, damage: 27, itemChance: 35 },
  Hard: { level: 10, xp: 200, gold: 80, damage: 42, itemChance: 45 },
  Nightmare: { level: 20, xp: 320, gold: 140, damage: 64, itemChance: 60 },
};

function log(hero: Hero, text: string): Hero {
  return { ...hero, log: [text, ...hero.log].slice(0, 16) };
}

export function buySteelBlade(hero: Hero): Hero {
  if (hero.region !== 'aureth') return log(hero, 'The armorer works in Aureth Village.');
  if (hero.weapon === 'Steel Blade') return log(hero, 'You already own this steel blade.');
  if (hero.gold < 80) return log(hero, 'A steel blade costs 80 gold.');
  return log({ ...hero, gold: hero.gold - 80, weapon: 'Steel Blade' },
    'The armorer fits you with a steel blade. Incoming damage is reduced by 2 in prototype combat.');
}

export function learnDefensiveSkill(hero: Hero): Hero {
  if (hero.region !== 'aureth') return log(hero, 'Visit the skill academy in Aureth Village.');
  if (hero.skillUnlocked) return log(hero, 'You already learned Iron Resolve.');
  if (hero.level < 2) return log(hero, 'Iron Resolve requires level 2.');
  if (hero.gold < 60) return log(hero, 'Skill training costs 60 gold.');
  return log({ ...hero, gold: hero.gold - 60, skillUnlocked: true },
    'You learned Iron Resolve, a passive skill that reduces encounter damage.');
}

export function prayAtTemple(hero: Hero, faith: Faith): Hero {
  if (hero.region !== 'aureth') return log(hero, 'You must visit the Aureth temple to pray.');
  if (!FAITHS.includes(faith)) return log(hero, 'The requested shrine does not exist.');
  if (hero.gold < 15) return log(hero, 'A temple offering costs 15 gold.');
  return log({ ...hero, gold: hero.gold - 15, faith },
    'You make a temple offering and pledge devotion to ' + faith + '.');
}

export function buyScroll(hero: Hero): Hero {
  if (hero.region !== 'aureth') return log(hero, 'The scroll vendor is in Aureth Village.');
  if (hero.gold < 35) return log(hero, 'A scroll of renewal costs 35 gold.');
  return log({ ...hero, gold: hero.gold - 35, scrolls: hero.scrolls + 1 },
    'You bought a scroll of renewal.');
}

export function readScroll(hero: Hero): Hero {
  if (hero.scrolls < 1) return log(hero, 'You have no scrolls of renewal.');
  if (hero.hp === hero.maxHp) return log(hero, 'Your health is already full.');
  return log({
    ...hero, scrolls: hero.scrolls - 1, hp: Math.min(hero.maxHp, hero.hp + 70),
  }, 'The scroll restores up to 70 health.');
}

export function tradePotion(hero: Hero): Hero {
  if (hero.region !== 'aureth') return log(hero, 'Market trading is available in Aureth Village.');
  if (hero.potions < 1) return log(hero, 'You have no healing potions to sell.');
  return log({ ...hero, potions: hero.potions - 1, gold: hero.gold + 10 },
    'You sold one healing potion to a market trader for 10 gold.');
}

export function speakGuard(hero: Hero): Hero {
  return log(hero, hero.region !== 'aureth'
    ? 'The royal guard is stationed in Aureth Village.'
    : 'Captain Veyne: The patrol found blue ashes beneath the old watchtower. Speak carefully.');
}

export function visitRoyalHall(hero: Hero): Hero {
  if (hero.region !== 'aureth') return log(hero, 'The royal audience chamber is in Aureth.');
  if (!hero.questDone) return log(hero, 'The palace guards request proof of guild service before admission.');
  if (hero.guildRank === 'F') return log(hero, 'The royal herald asks you to earn promotion before entering.');
  return log(hero, 'Royal Herald: The king has ordered an investigation into the Sundering. Your name is on the list.');
}

export function promoteGuild(hero: Hero): Hero {
  if (hero.region !== 'aureth') return log(hero, 'Guild promotions take place in Aureth.');
  const ranks = ['F','E','D','C','B','A','S','SS'] as const;
  const index = ranks.indexOf(hero.guildRank);
  if (index >= ranks.length - 1) return log(hero, 'You have reached the highest guild rank.');
  const levels = [3,10,20,35,50,70,90];
  const wins = [3,15,35,70,120,200,350];
  const rank = ranks[index + 1];
  if (!hero.questDone || hero.level < levels[index] || hero.victories < wins[index])
    return log(hero, rank + '-rank requires level ' + levels[index] + ', ' + wins[index] + ' victories and The Ashbound Trail completed.');
  return log({ ...hero, guildRank: rank }, 'Guild promotion: ' + rank + '-RANK.');
}

/** One abstract dungeon encounter. Boss patterns, procedural rooms and loot items are later milestones. */
export function runDungeon(hero: Hero, difficulty: DungeonDifficulty): Hero {
  const rules = DUNGEON[difficulty];
  if (!rules) return log(hero, 'Unknown dungeon difficulty.');
  if (hero.region !== 'crypt') return log(hero, 'Travel to the Forgotten Crypt first.');
  if (hero.level < rules.level)
    return log(hero, difficulty + ' difficulty requires level ' + rules.level + '.');
  if (hero.hp <= rules.damage)
    return log(hero, 'You need more health before challenging the crypt.');
  const ward = (hero.weapon === 'Steel Blade' ? 2 : 0) +
    (hero.skillUnlocked ? 3 : 0) + (hero.faith === 'Aurelion' ? 2 : 0);
  const taken = Math.max(1, rules.damage - ward);
  const runCount = hero.dungeonClears[difficulty] ?? 0;
  const roll = (hero.level * 31 + hero.victories * 67 + runCount * 101) % 100;
  const itemDropped = roll < rules.itemChance;
  let next: Hero = { ...hero, hp: hero.hp - taken, victories: hero.victories + 1,
    relics: hero.relics + Number(itemDropped), dungeonClears: { ...hero.dungeonClears, [difficulty]: runCount + 1 } };
  next = award(next, rules.xp, rules.gold);
  return log(next, 'Forgotten Crypt (' + difficulty + ') clear #' + (runCount + 1) +
    ': ' + rules.xp + ' XP, ' + rules.gold + ' gold, ' + taken +
    ' damage.' + (itemDropped ? ' A lost relic fragment was added to your inventory.' : ''));
}

export function sellRelic(hero: Hero): Hero {
  if (hero.region !== 'aureth' || hero.relics < 1) return log(hero, 'Visit the market with a relic to trade.');
  return log({...hero, relics: hero.relics - 1, gold: hero.gold + 45}, 'Sold a relic fragment for 45 gold.');
}

export function transferGold(hero: Hero, amount: number, direction: 'deposit' | 'withdraw'): Hero {
  if (hero.region !== 'aureth') return log(hero, 'Visit the Aureth bank.');
  if (!Number.isSafeInteger(amount) || amount <= 0) return log(hero, 'Invalid transfer amount.');
  const deposit = direction === 'deposit';
  if (amount > (deposit ? hero.gold : hero.bankGold)) return log(hero, 'Insufficient funds.');
  const delta = deposit ? amount : -amount;
  if (!Number.isSafeInteger(hero.bankGold + delta) || !Number.isSafeInteger(hero.gold - delta)) return log(hero, 'Balance limit reached.');
  return log({...hero, gold:hero.gold-delta, bankGold:hero.bankGold+delta}, 'Bank transfer: '+amount+' gold '+direction+'.');
}
