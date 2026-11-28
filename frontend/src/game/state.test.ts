import {describe,it,expect} from 'vitest';
import {createHero,battle,buyPotion,drinkPotion,talkElira,travel,claimDaily,xpRequired,rest} from './state';
describe('RPG foundation rules',()=>{
 it('creates sanitized local profiles',()=>{const h=createHero('<Mage>','Mage');expect(h.name).toBe('Mage');expect(h.gold).toBe(100);});
 it('has increasing XP requirements',()=>{expect(xpRequired(1)).toBe(100);expect(xpRequired(2)).toBeGreaterThan(100);});
 it('makes quest rewards idempotent',()=>{
  let h=talkElira(createHero('Arin','Warrior'));
  h=travel(h,'moonwood');h=battle(h);h=travel(h,'aureth');
  const won=talkElira(h),again=talkElira(won);
  expect(won.questDone).toBe(true);expect(again.gold).toBe(won.gold);expect(again.xp).toBe(won.xp);
 });
 it('prevents unaffordable purchases',()=>{const h={...createHero('Arin','Warrior'),gold:0};expect(buyPotion(h).potions).toBe(h.potions);});
 it('prevents potion waste',()=>{const h=createHero('Arin','Mage');expect(drinkPotion(h).potions).toBe(h.potions);});
 it('limits daily claims',()=>{
  const h=createHero('Arin','Ranger'),one=claimDaily(h,'2026-11-29'),two=claimDaily(one,'2026-11-29');
  expect(two.gold).toBe(one.gold);expect(two.potions).toBe(one.potions);
 });
 it('gates difficult dungeons',()=>{const h=createHero('Arin','Paladin');expect(travel(h,'crypt').region).toBe('aureth');});
 it('restores hp at a gold cost',()=>{const h={...createHero('Arin','Warrior'),hp:10};const next=rest(h);expect(next.hp).toBe(next.maxHp);expect(next.gold).toBe(90);});
});
