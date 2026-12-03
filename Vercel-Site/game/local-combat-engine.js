/**
 * Local gameplay simulation for An Old Longing 2014.
 *
 * This module deliberately does not invent ship/monster stats or asset URLs.
 * Feed it the authoritative catalog records already shipped with the client.
 * All mutations are local until a real transport is explicitly attached.
 */
const finite = (value, name, min = 0) => {
  if (!Number.isFinite(value) || value < min) throw new TypeError(`Invalid ${name}`);
  return value;
};
const clone = value => structuredClone(value);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class LocalCombatEngine extends EventTarget {
  constructor({ ships = {}, monsters = {}, maps = {}, lootTables = {}, abilities = {}, now = () => Date.now() } = {}) {
    super();
    this.catalogs = { ships, monsters, maps, lootTables, abilities };
    this.now = now;
    this.entities = new Map();
    this.projectiles = new Map();
    this.sparkles = new Map();
    this.rewards = [];
    this.activeMap = null;
    this.localPlayerId = null;
    this.transport = null;
    this.sequence = 0;
  }

  emit(type, detail = {}) {
    this.dispatchEvent(new CustomEvent(type, { detail: { ...detail, authority: this.transport ? "pending-server" : "local-simulation" } }));
  }

  attachTransport(transport) {
    if (!transport || typeof transport.send !== "function") throw new TypeError("Transport must expose send(message)");
    this.transport = transport;
    this.emit("transport:attached");
  }

  detachTransport() {
    this.transport = null;
    this.emit("transport:detached");
  }

  #id(prefix) { return prefix + "-" + (++this.sequence); }

  #catalogRecord(kind, id) {
    const record = this.catalogs[kind]?.[id];
    if (!record) throw new Error(`Unknown ${kind} catalog record: ${id}`);
    return record;
  }

  #validateStats(stats) {
    if (!stats || typeof stats !== "object") throw new TypeError("Catalog stats are required");
    for (const key of ["maxHp", "speed", "attackRange", "damage", "attackCooldown"]) finite(stats[key], key);
    if (stats.maxHp <= 0) throw new TypeError("maxHp must be positive");
    if (stats.attackCooldown <= 0) throw new TypeError("attackCooldown must be positive");
    for (const key of ["repairPerSecond", "respawnDelay", "aggressionRange", "pickupRange"]) {
      if (stats[key] !== undefined) finite(stats[key], key);
    }
    return { ...stats };
  }

  #spawn(kind, { id = this.#id(kind), catalogId, stats, mapId, x = 0, y = 0, team = null, ownerId = null, name = id, asset = null, level = null }) {
    if (this.entities.has(id)) throw new Error(`Duplicate entity id: ${id}`);
    finite(x, "x"); finite(y, "y");
    const catalog = catalogId ? this.#catalogRecord(kind === "player" ? "ships" : "monsters", catalogId) : null;
    const resolvedStats = this.#validateStats(stats ?? catalog?.stats);
    const entity = {
      id, kind, catalogId: catalogId ?? null, name, asset: asset ?? catalog?.asset ?? null,
      mapId: mapId ?? this.activeMap, x, y, team, ownerId, level,
      hp: resolvedStats.maxHp, maxHp: resolvedStats.maxHp, stats: resolvedStats,
      alive: true, targetId: null, lastAttackAt: -Infinity, lastRepairAt: this.now(),
      respawnAt: null, cooldowns: Object.create(null), state: "idle"
    };
    this.entities.set(id, entity);
    this.emit("entity:spawned", { entity: clone(entity) });
    return clone(entity);
  }

  spawnPlayer(options = {}) {
    const player = this.#spawn("player", options);
    if (options.local === true) this.localPlayerId = player.id;
    return player;
  }

  spawnMonster(options) { return this.#spawn("monster", options); }

  setMap(mapId) {
    this.#catalogRecord("maps", mapId);
    this.activeMap = mapId;
    this.emit("map:changed", { mapId });
  }

  getEntity(id) {
    const entity = this.entities.get(id);
    return entity ? clone(entity) : null;
  }

  listEntities({ mapId = this.activeMap, aliveOnly = false } = {}) {
    return [...this.entities.values()]
      .filter(entity => (mapId == null || entity.mapId === mapId) && (!aliveOnly || entity.alive))
      .map(clone);
  }

  move(entityId, x, y) {
    const entity = this.#requireAlive(entityId);
    finite(x, "x"); finite(y, "y");
    entity.x = x; entity.y = y; entity.state = "moving";
    this.emit("entity:moved", { entityId, x, y });
  }

  selectTarget(playerId, targetId) {
    const player = this.#requireAlive(playerId);
    const target = this.#requireAlive(targetId);
    if (player.id === target.id) throw new Error("Cannot target self");
    if (player.mapId !== target.mapId) throw new Error("Target is on another map");
    if (player.team !== null && player.team === target.team) throw new Error("Friendly target is not attackable");
    player.targetId = targetId;
    this.emit("target:changed", { playerId, targetId });
    return clone(target);
  }

  clearTarget(playerId) {
    const player = this.#require(playerId);
    player.targetId = null;
    this.emit("target:cleared", { playerId });
  }

  attack(attackerId, targetId = null, { damage = null, projectileSpeed = null, ammoId = null } = {}) {
    const attacker = this.#requireAlive(attackerId);
    const victimId = targetId ?? attacker.targetId;
    if (!victimId) throw new Error("No target selected");
    const victim = this.#requireAlive(victimId);
    if (attacker.id === victim.id) throw new Error("Cannot attack self");
    if (attacker.mapId !== victim.mapId) throw new Error("Target is on another map");
    if (attacker.team !== null && attacker.team === victim.team) throw new Error("Friendly fire is disabled");
    const now = this.now();
    if (now - attacker.lastAttackAt < attacker.stats.attackCooldown) throw new Error("Attack is on cooldown");
    if (distance(attacker, victim) > attacker.stats.attackRange) throw new Error("Target is out of range");
    const shotDamage = finite(damage ?? attacker.stats.damage, "damage");
    const speed = projectileSpeed === null ? null : finite(projectileSpeed, "projectileSpeed");
    attacker.lastAttackAt = now;
    attacker.state = "attacking";
    const projectile = {
      id: this.#id("projectile"), ownerId: attackerId, targetId: victimId,
      mapId: attacker.mapId, damage: shotDamage, speed, ammoId,
      x: attacker.x, y: attacker.y, createdAt: now
    };
    this.projectiles.set(projectile.id, projectile);
    this.emit("combat:projectile", { projectile: clone(projectile) });
    if (speed === null || speed === 0) this.#resolveProjectile(projectile.id);
    return clone(projectile);
  }

  #resolveProjectile(projectileId) {
    const projectile = this.projectiles.get(projectileId);
    if (!projectile) return;
    this.projectiles.delete(projectileId);
    const target = this.entities.get(projectile.targetId);
    if (!target?.alive || target.mapId !== projectile.mapId) {
      this.emit("combat:miss", { projectileId, targetId: projectile.targetId });
      return;
    }
    this.#applyDamage(target, projectile.damage, projectile.ownerId);
  }

  #applyDamage(target, amount, sourceId) {
    target.hp = Math.max(0, target.hp - amount);
    this.emit("combat:damage", { targetId: target.id, sourceId, damage: amount, hp: target.hp, maxHp: target.maxHp });
    if (target.hp === 0) this.#sink(target, sourceId);
  }

  #sink(entity, sourceId) {
    entity.alive = false; entity.state = "sunk"; entity.targetId = null;
    const respawnDelay = entity.stats.respawnDelay;
    entity.respawnAt = Number.isFinite(respawnDelay) ? this.now() + respawnDelay : null;
    this.emit("entity:sunk", { entityId: entity.id, sourceId, respawnAt: entity.respawnAt });
    if (sourceId) this.#awardLoot(sourceId, entity);
  }

  #awardLoot(sourceId, defeated) {
    const recipient = this.entities.get(sourceId);
    if (!recipient || recipient.kind !== "player") return;
    const tableId = defeated.stats.lootTableId;
    if (!tableId) return;
    const table = this.#catalogRecord("lootTables", tableId);
    const rewards = Array.isArray(table.rewards) ? clone(table.rewards) : [];
    for (const reward of rewards) this.rewards.push({ playerId: sourceId, defeatedId: defeated.id, ...reward, awardedAt: this.now() });
    this.emit("loot:awarded", { playerId: sourceId, defeatedId: defeated.id, rewards });
    for (const drop of table.sparkles ?? []) {
      this.spawnSparkle({ mapId: defeated.mapId, x: defeated.x, y: defeated.y, ...drop });
    }
  }

  spawnSparkle({ id = this.#id("sparkle"), mapId = this.activeMap, x, y, rewardId, amount, asset = null, expiresAt = null }) {
    finite(x, "x"); finite(y, "y"); finite(amount, "amount");
    if (typeof rewardId !== "string" || !rewardId) throw new TypeError("rewardId is required");
    if (this.sparkles.has(id)) throw new Error(`Duplicate sparkle id: ${id}`);
    const sparkle = { id, mapId, x, y, rewardId, amount, asset, expiresAt, collected: false };
    this.sparkles.set(id, sparkle);
    this.emit("sparkle:spawned", { sparkle: clone(sparkle) });
    return clone(sparkle);
  }

  collectSparkle(playerId, sparkleId) {
    const player = this.#requireAlive(playerId);
    const sparkle = this.sparkles.get(sparkleId);
    if (!sparkle || sparkle.collected) throw new Error("Sparkle is unavailable");
    if (player.mapId !== sparkle.mapId) throw new Error("Sparkle is on another map");
    if (distance(player, sparkle) > (player.stats.pickupRange ?? 0)) throw new Error("Sparkle is out of pickup range");
    sparkle.collected = true;
    this.sparkles.delete(sparkleId);
    const reward = { playerId, rewardId: sparkle.rewardId, amount: sparkle.amount, collectedAt: this.now() };
    this.rewards.push(reward);
    this.emit("sparkle:collected", reward);
    return { rewardId: sparkle.rewardId, amount: sparkle.amount };
  }

  repair(entityId, amount = null) {
    const entity = this.#requireAlive(entityId);
    const repairRate = entity.stats.repairPerSecond;
    if (amount === null && repairRate === undefined) throw new Error("Repair rate is not defined in ship catalog");
    const requested = finite(amount ?? repairRate, "repair amount");
    const restored = Math.min(requested, entity.maxHp - entity.hp);
    entity.hp += restored;
    entity.state = "repairing";
    this.emit("entity:repaired", { entityId, restored, hp: entity.hp, maxHp: entity.maxHp });
    return restored;
  }

  useAbility(entityId, abilityId, targetId = null) {
    const entity = this.#requireAlive(entityId);
    const ability = this.#catalogRecord("abilities", abilityId);
    const now = this.now();
    const readyAt = entity.cooldowns[abilityId] ?? 0;
    if (now < readyAt) throw new Error("Ability is on cooldown");
    if (ability.target === "self" && targetId) throw new Error("Ability does not accept a target");
    if (ability.target === "enemy") {
      if (!targetId) throw new Error("Ability requires an enemy target");
      const target = this.#requireAlive(targetId);
      if (target.mapId !== entity.mapId || (entity.team !== null && entity.team === target.team)) throw new Error("Invalid ability target");
      if (distance(entity, target) > finite(ability.range, "ability range")) throw new Error("Ability target is out of range");
      if (ability.damage !== undefined) this.#applyDamage(target, finite(ability.damage, "ability damage"), entityId);
    }
    if (ability.heal !== undefined) entity.hp = Math.min(entity.maxHp, entity.hp + finite(ability.heal, "ability heal"));
    if (ability.duration !== undefined && ability.effect) {
      entity.effects ??= [];
      entity.effects.push({ id: ability.effect, expiresAt: now + finite(ability.duration, "ability duration") });
    }
    entity.cooldowns[abilityId] = now + finite(ability.cooldown, "ability cooldown");
    this.emit("ability:used", { entityId, abilityId, targetId, ability: clone(ability) });
    return clone(ability);
  }

  transferMap(entityId, destinationMapId, { x, y } = {}) {
    const entity = this.#requireAlive(entityId);
    const destination = this.#catalogRecord("maps", destinationMapId);
    const current = this.catalogs.maps?.[entity.mapId];
    const exits = current?.adjacentMapIds ?? current?.connections;
    if (Array.isArray(exits) && !exits.includes(destinationMapId)) {
      throw new Error(`Map transition is not allowed: ${entity.mapId} -> ${destinationMapId}`);
    }
    if (destination.enabled === false) throw new Error(`Map is disabled: ${destinationMapId}`);
    entity.mapId = destinationMapId;
    if (x !== undefined) entity.x = finite(x, "x");
    if (y !== undefined) entity.y = finite(y, "y");
    entity.targetId = null;
    this.emit("map:transferred", { entityId, mapId: destinationMapId, x: entity.x, y: entity.y });
  }

  tick(deltaMs) {
    finite(deltaMs, "deltaMs");
    const now = this.now();
    for (const projectile of [...this.projectiles.values()]) {
      const target = this.entities.get(projectile.targetId);
      if (!target?.alive) { this.projectiles.delete(projectile.id); continue; }
      if (projectile.speed === null || projectile.speed <= 0) { this.#resolveProjectile(projectile.id); continue; }
      const step = projectile.speed * deltaMs / 1000;
      const dx = target.x - projectile.x, dy = target.y - projectile.y;
      const remaining = Math.hypot(dx, dy);
      if (remaining <= step || remaining === 0) this.#resolveProjectile(projectile.id);
      else { projectile.x += dx / remaining * step; projectile.y += dy / remaining * step; }
    }
    for (const entity of this.entities.values()) {
      if (!entity.alive && entity.respawnAt !== null && now >= entity.respawnAt) {
        entity.alive = true; entity.hp = entity.maxHp; entity.respawnAt = null; entity.state = "idle";
        this.emit("entity:respawned", { entityId: entity.id, hp: entity.hp });
      }
      if (entity.alive && entity.effects) {
        entity.effects = entity.effects.filter(effect => effect.expiresAt > now);
      }
      if (entity.alive && entity.kind === "monster" && entity.stats.aggressionRange !== undefined) this.#tickMonster(entity, deltaMs);
    }
    for (const [id, sparkle] of this.sparkles) {
      if (sparkle.expiresAt !== null && now >= sparkle.expiresAt) this.sparkles.delete(id);
    }
  }

  #tickMonster(monster, deltaMs) {
    const candidates = [...this.entities.values()].filter(candidate =>
      candidate.alive && candidate.kind === "player" && candidate.mapId === monster.mapId &&
      (monster.team === null || candidate.team !== monster.team) &&
      distance(monster, candidate) <= monster.stats.aggressionRange
    );
    if (!candidates.length) { monster.targetId = null; monster.state = "idle"; return; }
    candidates.sort((a, b) => distance(monster, a) - distance(monster, b));
    const target = candidates[0];
    monster.targetId = target.id;
    const gap = distance(monster, target);
    if (gap > monster.stats.attackRange) {
      const travel = monster.stats.speed * deltaMs / 1000;
      if (travel > 0 && gap > 0) {
        monster.x += (target.x - monster.x) / gap * Math.min(travel, gap - monster.stats.attackRange);
        monster.y += (target.y - monster.y) / gap * Math.min(travel, gap - monster.stats.attackRange);
      }
      monster.state = "chasing";
    } else {
      monster.state = "attacking";
      if (this.now() - monster.lastAttackAt >= monster.stats.attackCooldown) {
        monster.lastAttackAt = this.now();
        this.#applyDamage(target, monster.stats.damage, monster.id);
      }
    }
  }

  #require(id) {
    const entity = this.entities.get(id);
    if (!entity) throw new Error(`Unknown entity: ${id}`);
    return entity;
  }
  #requireAlive(id) {
    const entity = this.#require(id);
    if (!entity.alive) throw new Error(`Entity is sunk: ${id}`);
    return entity;
  }

  snapshot() {
    return clone({
      activeMap: this.activeMap, localPlayerId: this.localPlayerId,
      entities: [...this.entities.values()], projectiles: [...this.projectiles.values()],
      sparkles: [...this.sparkles.values()], rewards: this.rewards
    });
  }
}
