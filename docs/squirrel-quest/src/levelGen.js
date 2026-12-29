/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import { ENEMY_SPECS, WORLD_CONFIG } from "./constants.js";

/** Deterministic fast PRNG (Mulberry32) so every procedural run is reproducible & testable. */
export function createSeededRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function spawnEnemy(specId, x, y, extra = {}) {
  const spec = ENEMY_SPECS[specId];
  return {
    id: `${specId}_${Math.round(x)}_${Math.round(y)}`,
    type: spec.id,
    name: spec.name,
    kind: spec.kind,
    isMiniboss: Boolean(spec.isMiniboss),
    isBoss: Boolean(spec.isBoss),
    x,
    y,
    homeX: x,
    homeY: y,
    vx: 0,
    vy: 0,
    w: spec.w,
    h: spec.h,
    hp: spec.maxHp,
    maxHp: spec.maxHp,
    attack: spec.attack,
    defense: spec.defense,
    xp: spec.xp,
    acorns: spec.acorns,
    speed: spec.speed,
    facing: -1,
    patrolRange: extra.patrolRange ?? 36,
    aiTimer: 0.4,
    attackCooldown: 1.2,
    hurtTimer: 0,
    // Special state for Lost Robot & 4-form Grassland Boss
    state: spec.isBoss ? "normal" : spec.isMiniboss ? "hover" : "patrol",
    stateTimer: 0,
    fallProgress: 0,
    defeated: false,
    dying: false,
    deathTimer: 0,
    ...extra,
  };
}

/**
 * Procedurally generates a fresh Stage 1: The Grassland layout:
 * - Safe continuous grassy ground (zero instant-death bottomless pits)
 * - Procedural elevated mossy ledges + Spring Shrooms to bounce onto high treasure ledges
 * - Paced normal monsters (early warm-up -> mid-stage mix -> pre-boss gauntlet)
 * - Mid-stage Lost Robot miniboss encounter with reward chest
 * - End-of-stage 4-form Grassland Boss guarding the glowing Stage Exit Portal
 */
export function generateGrasslandStage(seed = 1) {
  const rng = createSeededRng(seed);
  const groundY = WORLD_CONFIG.groundY;
  const length = WORLD_CONFIG.stageLength;

  const platforms = [];
  const springs = [];
  const pickups = [];
  const chests = [];
  const enemies = [];
  const scenery = [];

  // Decorative procedural wildflowers, rocks, bushes, & distant trees
  for (let x = 22; x < length - 30; x += randInt(rng, 22, 42)) {
    const kind = pick(rng, ["tree", "bush", "flowers", "pebbles", "sign"]);
    scenery.push({
      kind,
      x,
      y: groundY,
      variant: randInt(rng, 0, 2),
    });
  }

  // Segment 1 (x = 95..430): Early & mid exploration with platforms, spring shrooms, chests & mobs
  const earlyMobs = ["sprout_slime", "grass_fiend", "acorn_bee"];
  const midMobs = ["grass_fiend", "stump", "rock", "evil_flower", "grass_brick", "acorn_bee"];

  let cursorX = 95;
  let platformIndex = 0;
  while (cursorX < 430) {
    const platW = randInt(rng, 40, 62);
    const high = platformIndex % 2 === 1 && rng() > 0.3;
    const platY = high ? groundY - randInt(rng, 38, 46) : groundY - randInt(rng, 22, 28);

    platforms.push({ x: cursorX, y: platY, w: platW, h: 6 });

    // Place a bouncy Spring Shroom right before high ledges so kids can reach them easily!
    if (high) {
      springs.push({
        x: cursorX - 18,
        y: groundY,
        bounceTimer: 0,
      });
    }

    // Loot on top of platform: either Golden Acorns, a Potion, or a Treasure Chest
    const roll = rng();
    if (high && roll < 0.55) {
      chests.push({
        id: `chest_${cursorX}`,
        x: cursorX + Math.floor(platW / 2) - 5,
        y: platY,
        opened: false,
        reward: roll < 0.28 ? "potion" : "acorn_cache",
      });
    } else if (roll < 0.78) {
      pickups.push({
        id: `acorn_${cursorX}`,
        type: "acorn",
        x: cursorX + Math.floor(platW / 2),
        y: platY - 7,
        collected: false,
      });
    } else {
      pickups.push({
        id: `potion_${cursorX}`,
        type: "potion",
        x: cursorX + Math.floor(platW / 2),
        y: platY - 7,
        collected: false,
      });
    }

    // Spawn 1-2 themed enemies in this segment
    const pool = cursorX < 210 ? earlyMobs : midMobs;
    const mobType = pick(rng, pool);
    const mobX = cursorX + randInt(rng, 8, platW + 10);
    const mobY = mobType === "acorn_bee" ? platY - randInt(rng, 16, 26) : groundY;
    enemies.push(spawnEnemy(mobType, mobX, mobY, { patrolRange: randInt(rng, 28, 44) }));

    if (cursorX > 220 && rng() > 0.45) {
      const second = pick(rng, ["sprout_slime", "evil_flower", "acorn_bee"]);
      const sx = mobX + randInt(rng, 26, 40);
      if (sx < 445) {
        const sy = second === "acorn_bee" ? groundY - randInt(rng, 34, 48) : groundY;
        enemies.push(spawnEnemy(second, sx, sy, { patrolRange: 26 }));
      }
    }

    cursorX += platW + randInt(rng, 44, 64);
    platformIndex += 1;
  }

  // Segment 2 (x = 465..565): Lost Robot Miniboss Arena!
  const minibossX = 520;
  platforms.push({ x: 472, y: groundY - 26, w: 36, h: 6 });
  enemies.push(
    spawnEnemy("lost_robot", minibossX, groundY - 24, {
      patrolRange: 44,
      arenaMinX: 455,
      arenaMaxX: 575,
    }),
  );

  // Guaranteed post-miniboss breather chest with a Healing Potion!
  chests.push({
    id: "chest_post_miniboss",
    x: 590,
    y: groundY,
    opened: false,
    reward: "potion",
  });

  // Segment 3 (x = 615..735): Final approach toward the Grassland Boss
  let lateX = 626;
  const latePool = ["stump", "rock", "evil_flower", "grass_brick", "grass_fiend", "acorn_bee"];
  for (let i = 0; i < 2; i += 1) {
    const pw = randInt(rng, 38, 52);
    const py = groundY - randInt(rng, 24, 38);
    platforms.push({ x: lateX, y: py, w: pw, h: 6 });
    if (py < groundY - 30) {
      springs.push({ x: lateX - 16, y: groundY, bounceTimer: 0 });
    }
    pickups.push({
      id: `late_acorn_${i}`,
      type: i === 0 ? "acorn" : "potion",
      x: lateX + Math.floor(pw / 2),
      y: py - 7,
      collected: false,
    });
    const t1 = pick(rng, latePool);
    enemies.push(
      spawnEnemy(
        t1,
        lateX + randInt(rng, 10, 34),
        t1 === "acorn_bee" ? py - 18 : groundY,
        { patrolRange: 30 },
      ),
    );
    lateX += pw + randInt(rng, 34, 48);
  }

  // Segment 4 (x = 760..905): Grassland Boss Clearing + Stage Exit Portal!
  const bossX = 835;
  platforms.push({ x: 768, y: groundY - 28, w: 34, h: 6 });
  springs.push({ x: 752, y: groundY, bounceTimer: 0 });
  enemies.push(
    spawnEnemy("grassland_boss", bossX, groundY, {
      patrolRange: 45,
      arenaMinX: 756,
      arenaMaxX: 874,
    }),
  );

  const portal = {
    x: length - 28,
    y: groundY,
    unlocked: false, // unlocks when Grassland Boss falls over!
  };

  return {
    stage: 1,
    name: "The Grassland",
    seed: seed >>> 0,
    length,
    groundY,
    minibossMarkerX: minibossX,
    bossMarkerX: bossX,
    platforms,
    springs,
    pickups,
    chests,
    enemies,
    scenery,
    portal,
  };
}
