import { xpFromEngine } from './engine';

export type HeroClass = 'Warrior' | 'Mage' | 'Ranger' | 'Assassin' | 'Cleric' | 'Paladin';
export type RegionId = 'aureth' | 'moonwood' | 'crypt';

export interface Hero {
  schema: 1;
  name: string;
  heroClass: HeroClass;
  level: number;
  xp: number;
  gold: number;
  hp: number;
  maxHp: number;
  potions: number;
  scrolls: number;
  relics: number;
  bankGold: number;
  weapon: string;
  skillUnlocked: boolean;
  faith: string;
  guildRank: 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS';
  dungeonClears: Record<string, number>;
  region: RegionId;
  questStarted: boolean;
  questDone: boolean;
  scoutDefeated: boolean;
  victories: number;
  lastDailyClaim: string;
  log: string[];
}

export const CLASSES: HeroClass[] = ['Warrior', 'Mage', 'Ranger', 'Assassin', 'Cleric', 'Paladin'];
export const REGIONS: Record<RegionId, { name: string; subtitle: string }> = {
  aureth: { name: 'Aureth Village', subtitle: 'Lanterns on the edge of the golden kingdom' },
  moonwood: { name: 'Moonwood Edge', subtitle: 'The old road where shadows gather' },
  crypt: { name: 'Forgotten Crypt', subtitle: 'An ancient tomb beyond the mist' },
};
const SAVE_KEY = 'aetherion-character-v1';
const MAX_LEVEL = 100;

export function xpRequired(level: number): number {
  return xpFromEngine(level);
}

export function createHero(name: string, heroClass: HeroClass): Hero {
  const sanitized = name.trim().slice(0, 24).replace(/[<>]/g, '');
  return {
    schema: 1, name: sanitized || 'Wanderer', heroClass, level: 1,
    xp: 0, gold: 100, hp: 100, maxHp: 100, potions: 2,
    scrolls: 0, relics: 0, bankGold: 0, weapon: 'Apprentice Blade', skillUnlocked: false, faith: 'Unaffiliated', guildRank: 'F', dungeonClears: {},
    region: 'aureth', questStarted: false, questDone: false,
    scoutDefeated: false, victories: 0, lastDailyClaim: '',
    log: ['You awaken beneath the silver moon. The guild awaits.'],
  };
}

function message(hero: Hero, line: string): Hero {
  return { ...hero, log: [line, ...hero.log].slice(0, 16) };
}

export function grant(hero: Hero, xp: number, gold: number): Hero {
  let next: Hero = { ...hero, gold: hero.gold + gold, xp: hero.xp + xp };
  while (next.level < MAX_LEVEL && next.xp >= xpRequired(next.level)) {
    next = { ...next, xp: next.xp - xpRequired(next.level), level: next.level + 1, maxHp: next.maxHp + 12 };
    next.hp = next.maxHp;
  }
  if (next.level === MAX_LEVEL) next.xp = 0;
  return next;
}

export function travel(hero: Hero, region: RegionId): Hero {
  if (!Object.prototype.hasOwnProperty.call(REGIONS, region)) return message(hero, 'Unknown destination.');
  if (region === 'crypt' && hero.level < 3)
    return message(hero, 'The crypt is too dangerous. Reach level 3 to enter.');
  return message({ ...hero, region }, 'You travel to ' + REGIONS[region].name + '.');
}

export function talkElira(hero: Hero): Hero {
  if (hero.region !== 'aureth') return message(hero, 'Elira is back in Aureth Village.');
  if (!hero.questStarted) return message({ ...hero, questStarted: true },
    'Elira: Strange insignias were found near the woods. Find the Ashbound Scout and return.');
  if (hero.scoutDefeated && !hero.questDone)
    return message(grant({ ...hero, questDone: true }, 75, 50),
      'Quest complete: The Ashbound Trail. Elira awards 75 XP and 50 gold.');
  if (hero.questDone) return message(hero, 'Elira: Your courage has earned a place in the guild records.');
  return message(hero, 'Elira: The scout is hiding at Moonwood Edge. Be careful.');
}

export function talkTarin(hero: Hero): Hero {
  return message(hero, 'Tarin: Travelers heard blue fire crackle along the old trade road.');
}

export function battle(hero: Hero): Hero {
  if (hero.hp <= 0) return message(hero, 'You need to recover before entering another fight.');
  if (hero.region === 'aureth') return message(hero, 'The village is peaceful. Explore the Moonwood.');
  if (hero.region === 'crypt' && hero.level < 3)
    return message(hero, 'The crypt is sealed to unprepared adventurers.');
  const isScout = hero.region === 'moonwood' && !hero.scoutDefeated;
  const enemy = isScout ? 'Ashbound Scout' : hero.region === 'crypt' ? 'Crypt Guardian' : 'Moonwood Wolf';
  const danger = hero.region === 'crypt' ? 32 : isScout ? 18 : 12;
  const armor = (hero.heroClass === 'Paladin' || hero.heroClass === 'Warrior' ? 5 : 0) +
    (hero.weapon === 'Steel Blade' ? 2 : 0) + (hero.faith === 'Aurelion' ? 2 : 0) +
    (hero.skillUnlocked ? 3 : 0);
  const taken = Math.max(3, danger - armor - Math.floor(hero.level / 3));
  const remaining = Math.max(0, hero.hp - taken);
  if (remaining === 0) return message({ ...hero, hp: 0 }, 'Defeat against ' + enemy + '. Return to the inn or use a healing item. No rewards earned.');
  let next: Hero = {
    ...hero, hp: remaining, victories: hero.victories + 1,
    scoutDefeated: hero.scoutDefeated || isScout,
  };
  next = grant(next, hero.region === 'crypt' ? 85 : isScout ? 65 : 40,
    hero.region === 'crypt' ? 42 : isScout ? 25 : 16);
  return message(next, 'Victory against ' + enemy + '! You took ' + taken +
    ' damage and earned XP and gold.');
}

export function buyPotion(hero: Hero): Hero {
  if (hero.region !== 'aureth') return message(hero, 'Tarin only trades in Aureth.');
  if (hero.gold < 25) return message(hero, 'Not enough gold for a healing potion.');
  return message({ ...hero, gold: hero.gold - 25, potions: hero.potions + 1 },
    'You purchased a healing potion for 25 gold.');
}

export function drinkPotion(hero: Hero): Hero {
  if (hero.potions <= 0) return message(hero, 'Your potion pouch is empty.');
  if (hero.hp === hero.maxHp) return message(hero, 'You are already at full health.');
  return message({ ...hero, potions: hero.potions - 1, hp: Math.min(hero.maxHp, hero.hp + 35) },
    'A healing draught restores up to 35 health.');
}

export function rest(hero: Hero): Hero {
  if (hero.region !== 'aureth') return message(hero, 'You must return to Aureth Village to rest.');
  if (hero.gold < 10) return message(hero, 'The innkeeper asks for 10 gold.');
  return message({ ...hero, gold: hero.gold - 10, hp: hero.maxHp },
    'You rest at the Lantern Inn for 10 gold.');
}

export function claimDaily(hero: Hero, date: string): Hero {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || hero.lastDailyClaim >= date) return message(hero, 'Today’s guild supply has already been claimed.');
  return message(grant({ ...hero, lastDailyClaim: date, potions: hero.potions + 1 }, 20, 15),
    'Daily guild supply: +20 XP, +15 gold and one healing potion.');
}

export function saveHero(hero: Hero): void {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(hero)); }
  catch { /* private browsing or disabled local storage: continue without persistence */ }
}

export function loadHero(): Hero | null {
  let raw: string | null = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch { return null; }
  return raw ? parseHero(raw) : null;
}

export function parseHero(raw: string): Hero | null {
  if (raw.length > 100000) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return null;
    const v = value as Partial<Hero>;
    if (v.schema !== 1 || typeof v.name !== 'string' ||
      !CLASSES.includes(v.heroClass as HeroClass) ||
      !Number.isInteger(v.level) || (v.level ?? 0) < 1 || (v.level ?? 0) > MAX_LEVEL ||
      !Number.isFinite(v.gold) || (v.gold ?? -1) < 0 ||
      !Number.isFinite(v.xp) || (v.xp ?? -1) < 0 ||
      !Number.isFinite(v.hp) || !Number.isFinite(v.maxHp) ||
      (v.maxHp ?? 0) <= 0 || (v.hp ?? -1) < 0 || (v.hp ?? 0) > (v.maxHp ?? 0) ||
      !Number.isInteger(v.potions) || (v.potions ?? -1) < 0 ||
      (typeof v.region !== 'string' || !Object.prototype.hasOwnProperty.call(REGIONS, v.region)) ||
      !Array.isArray(v.log) || v.log.some(x => typeof x !== 'string')) return null;
    return {
      ...createHero(v.name, v.heroClass as HeroClass),
      level: v.level as number,
      xp: v.xp as number,
      gold: v.gold as number,
      hp: v.hp as number,
      maxHp: v.maxHp as number,
      potions: v.potions as number,
      region: v.region as RegionId,
      questStarted: v.questStarted === true,
      questDone: v.questDone === true,
      scoutDefeated: v.scoutDefeated === true,
      victories: Number.isSafeInteger(v.victories) && (v.victories ?? -1) >= 0 ? v.victories as number : 0,
      lastDailyClaim: typeof v.lastDailyClaim === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.lastDailyClaim) ? v.lastDailyClaim : '',
      name: v.name.slice(0, 24).replace(/[<>]/g, ''),
      log: (v.log as string[]).slice(0, 16).map(x => x.slice(0, 250)),
      bankGold: Number.isSafeInteger(v.bankGold) && (v.bankGold ?? -1) >= 0 ? v.bankGold as number : 0,
      relics: Number.isSafeInteger(v.relics) && (v.relics ?? -1) >= 0 ? v.relics as number : 0,
      scrolls: Number.isInteger(v.scrolls) && (v.scrolls ?? 0) >= 0 && (v.scrolls ?? 0) <= 1000 ? v.scrolls as number : 0,
      weapon: typeof v.weapon === 'string' && v.weapon.length <= 50 ? v.weapon : 'Apprentice Blade',
      skillUnlocked: v.skillUnlocked === true,
      faith: typeof v.faith === 'string' && v.faith.length <= 50 ? v.faith : 'Unaffiliated',
      guildRank: (['F','E','D','C','B','A','S','SS'] as string[]).includes(String(v.guildRank)) ? v.guildRank as Hero['guildRank'] : 'F',
      dungeonClears: v.dungeonClears && typeof v.dungeonClears === 'object' && !Array.isArray(v.dungeonClears)
        ? Object.fromEntries(Object.entries(v.dungeonClears)
          .filter(([key, value]) => ['Easy', 'Normal', 'Hard', 'Nightmare'].includes(key) &&
            Number.isInteger(value) && value >= 0 && value <= 1000000).slice(0, 4))
        : {},
    };
  } catch { return null; }
}

export function deleteHero(): void {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignored */ }
}
