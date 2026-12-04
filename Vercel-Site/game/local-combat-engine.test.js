import test from "node:test";
import assert from "node:assert/strict";
import { LocalCombatEngine } from "./local-combat-engine.js";

const catalogs = () => ({
  ships: { sloop: { stats: { maxHp: 100, speed: 10, attackRange: 100, damage: 25, attackCooldown: 1000, pickupRange: 20, repairPerSecond: 5 } } },
  monsters: { crab: { stats: { maxHp: 25, speed: 0, attackRange: 10, damage: 5, attackCooldown: 1000, aggressionRange: 50, lootTableId: "common" } } },
  maps: { "1/1": { adjacentMapIds: ["1/2"] }, "1/2": { adjacentMapIds: ["1/1"] }, "2/1": {} },
  lootTables: { common: { rewards: [{ rewardId: "gold", amount: 10 }], sparkles: [{ rewardId: "gold", amount: 10 }] } },
  abilities: { heal: { target: "self", heal: 20, cooldown: 5000 } }
});

function setup() {
  let now = 1000;
  const engine = new LocalCombatEngine({ ...catalogs(), now: () => now });
  engine.setMap("1/1");
  const player = engine.spawnPlayer({ id: "p1", catalogId: "sloop", mapId: "1/1", x: 0, y: 0, team: "blue", local: true });
  const monster = engine.spawnMonster({ id: "m1", catalogId: "crab", mapId: "1/1", x: 5, y: 0, team: "red" });
  return { engine, player, monster, advance: ms => { now += ms; } };
}

test("spawns catalog entities and returns defensive snapshots", () => {
  const { engine, player } = setup();
  assert.equal(player.hp, 100);
  const copy = engine.getEntity("p1");
  copy.hp = 1;
  assert.equal(engine.getEntity("p1").hp, 100);
});

test("prevents self attacks, friendly fire, cross-map attacks and cooldown bypass", () => {
  const { engine } = setup();
  assert.throws(() => engine.attack("p1", "p1"), /self/i);
  engine.spawnPlayer({ id: "friend", catalogId: "sloop", mapId: "1/1", x: 1, y: 0, team: "blue" });
  assert.throws(() => engine.attack("p1", "friend"), /friendly/i);
  engine.spawnMonster({ id: "far", catalogId: "crab", mapId: "1/2", x: 1, y: 0, team: "red" });
  assert.throws(() => engine.attack("p1", "far"), /another map/i);
  const tank = engine.spawnMonster({ id: "tank", catalogId: "crab", stats: { ...catalogs().monsters.crab.stats, maxHp: 50 }, mapId: "1/1", x: 5, y: 0, team: "red" });
  engine.attack("p1", tank.id);
  assert.throws(() => engine.attack("p1", tank.id), /cooldown/i);
});

test("combat awards catalog loot and creates collectible sparkle", () => {
  const { engine } = setup();
  engine.attack("p1", "m1");
  assert.equal(engine.getEntity("m1").alive, false);
  assert.equal(engine.snapshot().rewards[0].amount, 10);
  const sparkle = [...engine.sparkles.values()][0];
  assert.ok(sparkle);
  assert.deepEqual(engine.collectSparkle("p1", sparkle.id), { rewardId: "gold", amount: 10 });
});

test("map transfer follows map adjacency metadata", () => {
  const { engine } = setup();
  engine.transferMap("p1", "1/2");
  assert.equal(engine.getEntity("p1").mapId, "1/2");
  assert.throws(() => engine.transferMap("p1", "2/1"), /not allowed/i);
});

test("monster aggression, player repair and ability cooldowns work", () => {
  const { engine, advance } = setup();
  engine.tick(1000);
  assert.equal(engine.getEntity("p1").hp, 95);
  assert.equal(engine.repair("p1", 3), 3);
  engine.useAbility("p1", "heal");
  assert.equal(engine.getEntity("p1").hp, 100);
  assert.throws(() => engine.useAbility("p1", "heal"), /cooldown/i);
  advance(5000);
  engine.useAbility("p1", "heal");
});

test("rejects duplicate sparkle identifiers and invalid stats", () => {
  const { engine } = setup();
  engine.spawnSparkle({ id: "same", mapId: "1/1", x: 0, y: 0, rewardId: "gold", amount: 1 });
  assert.throws(() => engine.spawnSparkle({ id: "same", mapId: "1/1", x: 0, y: 0, rewardId: "gold", amount: 1 }), /duplicate/i);
  assert.throws(() => engine.spawnPlayer({ id: "bad", stats: { maxHp: -1, speed: 0, attackRange: 1, damage: 1, attackCooldown: 1 } }), /invalid maxHp/i);
});
