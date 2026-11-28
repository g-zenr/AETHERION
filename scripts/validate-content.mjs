import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../content/base-game/manifest.json', import.meta.url);
const data = JSON.parse(readFileSync(fileURLToPath(root), 'utf8'));
const required = (condition, message) => { if (!condition) throw new Error(message); };
const isId = value => typeof value === 'string' && /^[a-z0-9-]+:[a-z0-9.-]+$/.test(value);
const isText = value => typeof value === 'string' && value.trim().length > 0 && value.length < 1000;
const keys = (obj, allowed, where) => {
  for (const key of Object.keys(obj)) required(allowed.includes(key), where + ' contains unknown field: ' + key);
};

keys(data, ['id','version','name','startRegion','regions','npcs','items','quests'], 'manifest');
required(data.id === 'base', 'Unexpected base-game namespace');
required(/^\d+\.\d+\.\d+$/.test(data.version), 'Invalid semver');
required(isText(data.name), 'Missing pack title');
const allIds = new Set();
function uniqueId(id) {
  required(isId(id) && id.startsWith(data.id + ':'), 'Invalid namespaced ID: ' + id);
  required(!allIds.has(id), 'Duplicate content ID: ' + id);
  allIds.add(id);
}
required(Array.isArray(data.regions) && data.regions.length > 0, 'No regions');
const regionIds = new Set();
for (const region of data.regions) {
  keys(region, ['id','name','levelRange','description'], 'region');
  uniqueId(region.id);
  required(isText(region.name) && isText(region.description), 'Invalid region text');
  required(Array.isArray(region.levelRange) && region.levelRange.length === 2 &&
    region.levelRange.every(n => Number.isInteger(n) && n >= 1 && n <= 100) &&
    region.levelRange[0] <= region.levelRange[1], 'Invalid region level range');
  regionIds.add(region.id);
}
required(regionIds.has(data.startRegion), 'Unknown startRegion');
const npcIds = new Set();
required(Array.isArray(data.npcs), 'NPCs must be an array');
for (const npc of data.npcs) {
  keys(npc, ['id','name','region'], 'npc');
  uniqueId(npc.id);
  required(isText(npc.name) && regionIds.has(npc.region), 'Invalid NPC or region');
  npcIds.add(npc.id);
}
required(Array.isArray(data.items), 'Items must be an array');
for (const item of data.items) {
  keys(item, ['id','name','gold','healing'], 'item');
  uniqueId(item.id);
  required(isText(item.name) && Number.isInteger(item.gold) && item.gold >= 0, 'Invalid item price');
  required(Number.isInteger(item.healing) && item.healing >= 0, 'Invalid healing value');
}
required(Array.isArray(data.quests), 'Quests must be an array');
for (const quest of data.quests) {
  keys(quest, ['id','name','giver','objective','reward'], 'quest');
  uniqueId(quest.id);
  required(isText(quest.name) && isText(quest.objective), 'Invalid quest prose');
  required(npcIds.has(quest.giver), 'Quest references missing NPC');
  keys(quest.reward, ['xp','gold'], 'quest reward');
  required(Number.isInteger(quest.reward.xp) && quest.reward.xp >= 0, 'Invalid quest XP');
  required(Number.isInteger(quest.reward.gold) && quest.reward.gold >= 0, 'Invalid quest gold');
}
console.log('Content pack validated: ' + allIds.size + ' unique IDs across ' +
  data.regions.length + ' regions; ' + data.npcs.length + ' NPCs; ' + data.quests.length + ' quests.');
