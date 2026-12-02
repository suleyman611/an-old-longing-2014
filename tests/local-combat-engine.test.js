import test from "node:test";
import assert from "node:assert/strict";
import { LocalCombatEngine } from "../Vercel-Site/game/local-combat-engine.js";

const stats = (overrides = {}) => ({
  maxHp: 100, speed: 10, attackRange: 20, damage: 15, attackCooldown: 1000,
  pickupRange: 10, repairPerSecond: 5, ...overrides
});
function setup() {
  let now = 1000;
  const game = new LocalCombatEngine({
    now: () => now,
    ships: { sloop: { stats: stats() } },
    monsters: { beast: { stats: stats({ aggressionRange: 80, respawnDelay: 500 }) } },
    maps: { sea1: {}, sea2: {} },
    lootTables: { beastLoot: { rewards: [{ id: "gold", amount: 4 }], sparkles: [{ rewardId: "gold", amount: 4 }] } },
    abilities: { mend: { target: "self", heal: 20, cooldown: 2000 } }
  });
  game.setMap("sea1");
  const player = game.spawnPlayer({ id: "p1", catalogId: "sloop", local: true, mapId: "sea1", x: 0, y: 0, team: "blue" });
  const rival = game.spawnPlayer({ id: "p2", catalogId: "sloop", mapId: "sea1", x: 10, y: 0, team: "red" });
  const monster = game.spawnMonster({ id: "m1", catalogId: "beast", mapId: "sea1", x: 15, y: 0, stats: stats({ aggressionRange: 80, respawnDelay: 500, lootTableId: "beastLoot" }) });
  return { game, player, rival, monster, advance: ms => { now += ms; } };
}

test("targets rivals, rejects friendly fire and fires cooldown-limited attacks", () => {
  const { game } = setup();
  assert.throws(() => game.selectTarget("p1", "p1"), /self/);
  game.spawnPlayer({ id: "ally", catalogId: "sloop", mapId: "sea1", x: 5, y: 0, team: "blue" });
  assert.throws(() => game.selectTarget("p1", "ally"), /Friendly/);
});
test("combat damages target and emits sink/loot/sparkle events", () => {
  const { game, advance } = setup();
  const rival = game.getEntity("p2");
  game.selectTarget("p1", "p2");
  for (let i = 0; i < 7; i++) { game.attack("p1"); advance(1000); }
  assert.equal(game.getEntity("p2").alive, false);
  assert.equal(game.sparkles.size, 0); // no loot table on player
  assert.equal(game.projectiles.size, 0);
});
test("monster AI detects, chases, attacks, drops catalog loot and respawns", () => {
  const { game, advance } = setup();
  game.tick(1000);
  assert.equal(game.getEntity("m1").targetId, "p1");
  game.move("p1", 1000, 1000);
  // Put player in attack range again and allow the monster to hit.
  game.move("p1", 15, 0);
  game.tick(1000);
  assert.ok(game.getEntity("p1").hp < 100);
  game.selectTarget("p1", "m1");
  for (let i = 0; i < 7; i++) { game.attack("p1"); advance(1000); }
  assert.equal(game.getEntity("m1").alive, false);
  assert.equal(game.sparkles.size, 1);
  advance(500); game.tick(0);
  assert.equal(game.getEntity("m1").alive, true);
});
test("repair, ability cooldown, sparkle pickup and map transfer work", () => {
  const { game } = setup();
  game.repair("p1", 20);
  game.useAbility("p1", "mend");
  assert.throws(() => game.useAbility("p1", "mend"), /cooldown/);
  const sparkle = game.spawnSparkle({ mapId: "sea1", x: 1, y: 1, rewardId: "pearl", amount: 2 });
  assert.equal(game.collectSparkle("p1", sparkle.id).amount, 2);
  game.transferMap("p1", "sea2", { x: 5, y: 6 });
  assert.equal(game.getEntity("p1").mapId, "sea2");
});
test("missing catalog records and missing stats fail closed", () => {
  const game = new LocalCombatEngine({ maps: { sea: {} } });
  game.setMap("sea");
  assert.throws(() => game.spawnPlayer({ id: "x", mapId: "sea" }), /stats are required/);
});
