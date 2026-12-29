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

function shuffle(rng, items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function spawnEnemy(specId, x, y, extra = {}) {
  const spec = ENEMY_SPECS[specId];
  return {
    id: `${specId}_${Math.round(x)}_${Math.round(y)}_${Math.round(extra.uid || 0)}`,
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
    patrolRange: extra.patrolRange ?? 40,
    aiTimer: 0.4,
    attackCooldown: 1.2,
    hurtTimer: 0,
    state: spec.isBoss ? "normal" : spec.isMiniboss ? "hover" : "patrol",
    stateTimer: 0,
    fallProgress: 0,
    active: extra.active ?? true,
    defeated: false,
    dying: false,
    deathTimer: 0,
    ...extra,
  };
}

/**
 * Modular procedural chunks for the ~4x longer Intro Meadow & Post-Temple Gauntlet!
 * Each chunk creates a genuinely distinct gameplay rhythm (hills, split routes,
 * spring towers, spike trenches, ruined arches, ambush meadows) so no two runs feel the same.
 */
const INTRO_CHUNK_TYPES = [
  "terraced_hills",
  "spring_sky_bridge",
  "high_low_split",
  "ruined_pillars",
  "spike_crossing",
  "flower_clearing",
  "mushroom_staircase",
];

function appendModularChunk(ctx, chunkType, startX, difficulty) {
  const { rng, groundY, platforms, solids, springs, spikes, pickups, chests, enemies, scenery } = ctx;
  const easyMobs = ["sprout_slime", "grass_fiend", "acorn_bee"];
  const midMobs = ["grass_fiend", "stump", "rock", "evil_flower", "grass_brick", "acorn_bee"];
  const hardMobs = ["stump", "rock", "evil_flower", "grass_brick", "grass_fiend", "acorn_bee"];
  const mobPool = difficulty === 0 ? easyMobs : difficulty === 1 ? midMobs : hardMobs;

  const uid = () => ++ctx.uid;

  if (chunkType === "terraced_hills") {
    const w = 178;
    // Stepping solid grass hills with loot above & foes patrolling
    solids.push({ x: startX + 20, y: groundY - 12, w: 48, h: 12, style: "grass_hill" });
    solids.push({ x: startX + 82, y: groundY - 22, w: 54, h: 22, style: "grass_hill" });
    platforms.push({ x: startX + 54, y: groundY - 40, w: 42, h: 6 });
    pickups.push({ id: `ac_${uid()}`, type: "acorn", x: startX + 75, y: groundY - 48, collected: false });
    if (rng() < 0.45) {
      pickups.push({ id: `pot_${uid()}`, type: "potion", x: startX + 109, y: groundY - 30, collected: false });
    }
    const m1 = pick(rng, mobPool);
    enemies.push(spawnEnemy(m1, startX + 44, m1 === "acorn_bee" ? groundY - 36 : groundY - 12, { uid: uid() }));
    const m2 = pick(rng, mobPool);
    enemies.push(spawnEnemy(m2, startX + 114, m2 === "acorn_bee" ? groundY - 46 : groundY - 22, { uid: uid() }));
    scenery.push({ kind: "tree", x: startX + 154, y: groundY, variant: 0 });
    return w;
  }

  if (chunkType === "spring_sky_bridge") {
    const w = 186;
    springs.push({ x: startX + 22, y: groundY, bounceTimer: 0 });
    platforms.push({ x: startX + 42, y: groundY - 44, w: 46, h: 6 });
    platforms.push({ x: startX + 104, y: groundY - 52, w: 52, h: 6 });
    // High sky treasure chest!
    chests.push({
      id: `ch_${uid()}`,
      x: startX + 130,
      y: groundY - 52,
      opened: false,
      reward: rng() < 0.5 ? "potion" : "acorn_cache",
    });
    pickups.push({ id: `ac_${uid()}`, type: "acorn", x: startX + 64, y: groundY - 52, collected: false });
    // Ground patrol + aerial Acorn Bee guarding sky route
    enemies.push(spawnEnemy("acorn_bee", startX + 94, groundY - 62, { uid: uid(), patrolRange: 26 }));
    enemies.push(spawnEnemy(pick(rng, mobPool), startX + 90, groundY, { uid: uid() }));
    enemies.push(spawnEnemy(pick(rng, mobPool), startX + 148, groundY, { uid: uid() }));
    return w;
  }

  if (chunkType === "high_low_split") {
    const w = 196;
    // Low path: guarded by sturdy foes; High path: nimble platform jumps + bonus acorns
    platforms.push({ x: startX + 22, y: groundY - 24, w: 38, h: 6 });
    platforms.push({ x: startX + 74, y: groundY - 38, w: 44, h: 6 });
    platforms.push({ x: startX + 132, y: groundY - 26, w: 40, h: 6 });
    pickups.push({ id: `ac_${uid()}`, type: "acorn", x: startX + 96, y: groundY - 46, collected: false });
    pickups.push({ id: `ac_${uid()}`, type: "acorn", x: startX + 152, y: groundY - 34, collected: false });
    // Low ground chest guarded by Rock or Grass Brick
    chests.push({
      id: `ch_${uid()}`,
      x: startX + 96,
      y: groundY,
      opened: false,
      reward: "acorn_cache",
    });
    enemies.push(spawnEnemy(difficulty > 0 ? "rock" : "grass_fiend", startX + 82, groundY, { uid: uid() }));
    enemies.push(spawnEnemy(pick(rng, mobPool), startX + 144, groundY, { uid: uid() }));
    scenery.push({ kind: "bush", x: startX + 44, y: groundY, variant: 1 });
    return w;
  }

  if (chunkType === "ruined_pillars") {
    const w = 176;
    // Ancient mossy stone columns hinting at the upcoming Stone Temple!
    solids.push({ x: startX + 28, y: groundY - 20, w: 18, h: 20, style: "temple_brick" });
    solids.push({ x: startX + 74, y: groundY - 32, w: 20, h: 32, style: "temple_brick" });
    solids.push({ x: startX + 122, y: groundY - 18, w: 18, h: 18, style: "temple_brick" });
    pickups.push({
      id: `pot_${uid()}`,
      type: rng() < 0.45 ? "potion" : "acorn",
      x: startX + 84,
      y: groundY - 40,
      collected: false,
    });
    enemies.push(spawnEnemy(pick(rng, mobPool), startX + 56, groundY, { uid: uid() }));
    enemies.push(spawnEnemy("acorn_bee", startX + 112, groundY - 40, { uid: uid(), patrolRange: 24 }));
    enemies.push(spawnEnemy(pick(rng, mobPool), startX + 152, groundY, { uid: uid() }));
    return w;
  }

  if (chunkType === "spike_crossing") {
    const w = 176;
    // Raised ledges framing a small jumpable spike hazard (soft-edge bounce back!)
    solids.push({ x: startX + 18, y: groundY - 14, w: 36, h: 14, style: "grass_hill" });
    spikes.push({ x: startX + 58, y: groundY, w: 26, h: 7, safeDir: -1 });
    solids.push({ x: startX + 88, y: groundY - 14, w: 42, h: 14, style: "grass_hill" });
    platforms.push({ x: startX + 54, y: groundY - 38, w: 36, h: 6 });
    pickups.push({ id: `ac_${uid()}`, type: "acorn", x: startX + 72, y: groundY - 46, collected: false });
    enemies.push(spawnEnemy(pick(rng, mobPool), startX + 112, groundY - 14, { uid: uid() }));
    enemies.push(spawnEnemy(pick(rng, mobPool), startX + 150, groundY, { uid: uid() }));
    return w;
  }

  if (chunkType === "mushroom_staircase") {
    const w = 180;
    springs.push({ x: startX + 26, y: groundY, bounceTimer: 0 });
    platforms.push({ x: startX + 46, y: groundY - 36, w: 34, h: 6 });
    springs.push({ x: startX + 64, y: groundY - 36, bounceTimer: 0 });
    platforms.push({ x: startX + 92, y: groundY - 64, w: 48, h: 6 });
    chests.push({
      id: `ch_${uid()}`,
      x: startX + 116,
      y: groundY - 64,
      opened: false,
      reward: "potion",
    });
    enemies.push(spawnEnemy(pick(rng, mobPool), startX + 104, groundY, { uid: uid() }));
    enemies.push(spawnEnemy(pick(rng, mobPool), startX + 150, groundY, { uid: uid() }));
    return w;
  }

  // "flower_clearing": sunlit meadow with wildflowers,Evil Flowers & Stump
  const w = 166;
  scenery.push({ kind: "flowers", x: startX + 26, y: groundY, variant: 0 });
  scenery.push({ kind: "flowers", x: startX + 72, y: groundY, variant: 1 });
  scenery.push({ kind: "tree", x: startX + 118, y: groundY, variant: 1 });
  platforms.push({ x: startX + 54, y: groundY - 26, w: 46, h: 6 });
  pickups.push({ id: `ac_${uid()}`, type: "acorn", x: startX + 76, y: groundY - 34, collected: false });
  enemies.push(spawnEnemy(difficulty > 0 ? "evil_flower" : "sprout_slime", startX + 58, groundY, { uid: uid() }));
  enemies.push(spawnEnemy(difficulty > 0 ? "stump" : "grass_fiend", startX + 116, groundY, { uid: uid() }));
  return w;
}

/**
 * Generates Stage 1: The Grassland following Branden's hand-drawn blueprint:
 * 1. ~4x expanded modular procedural Intro Meadow -> climbing hill up to the Temple
 * 2. Ancient Stone Temple (one-way left entrance door -> upper drop ledge -> Lost Robot
 *    miniboss spawns inside, no normal mobs allowed -> right exit door opens when killed)
 * 3. Secret Underground Room right past the Temple (semi-transparent Ghost Blocks floor ->
 *    drop underground -> Potion Treasure Chest -> far-right Spring Shroom bounces back up!)
 * 4. Post-Temple Platform Gauntlet with recessed Spikes pit & varied baddies
 * 5. Sunken Boss Arena (4-form Grassland Boss spawns on entry -> falls over -> Portal unlocks!)
 *    with sloping boundary Spikes hillside behind the Portal.
 */
export function generateGrasslandStage(seed = 1) {
  const rng = createSeededRng(seed);
  const groundY = WORLD_CONFIG.groundY;

  const platforms = [];
  const solids = []; // solid terrain blocks, hills, temple walls/roof, underground walls
  const springs = [];
  const spikes = [];
  const ghostBlocks = []; // semi-transparent drop-through tiles
  const oneWayWalls = []; // e.g., Temple one-way entrance door
  const doors = []; // e.g., Temple exit door that opens when miniboss dies
  const pickups = [];
  const chests = [];
  const enemies = [];
  const scenery = [];
  const floorGaps = []; // cutouts in the surface ground (for underground secret room & recessed spike pit)

  const ctx = {
    rng,
    groundY,
    platforms,
    solids,
    springs,
    spikes,
    pickups,
    chests,
    enemies,
    scenery,
    uid: 1,
  };

  // Starting meadow sign & warm scenery
  scenery.push({ kind: "sign", x: 46, y: groundY, variant: 0 });
  scenery.push({ kind: "tree", x: 18, y: groundY, variant: 0 });
  scenery.push({ kind: "flowers", x: 64, y: groundY, variant: 0 });

  // ==================== SECTION 1: ~4x EXPANDED MODULAR INTRO MEADOW ====================
  // Stitch together 6 varied shuffled chunks (~1,080 logical px of fresh adventure!)
  const shuffledIntro = shuffle(rng, INTRO_CHUNK_TYPES).slice(0, 6);
  let cursorX = 88;
  for (let i = 0; i < shuffledIntro.length; i += 1) {
    const difficulty = i < 2 ? 0 : i < 4 ? 1 : 2;
    const width = appendModularChunk(ctx, shuffledIntro[i], cursorX, difficulty);
    cursorX += width + randInt(rng, 16, 26);
  }

  // Rising grassy approach hill leading up to the elevated Stone Temple entrance!
  const approachX = cursorX + 8;
  solids.push({ x: approachX, y: groundY - 12, w: 34, h: 12, style: "grass_hill" });
  solids.push({ x: approachX + 34, y: groundY - 24, w: 38, h: 24, style: "grass_hill" });
  solids.push({ x: approachX + 72, y: groundY - 34, w: 34, h: 34, style: "grass_hill" });
  scenery.push({ kind: "flowers", x: approachX + 14, y: groundY - 12, variant: 1 });

  // ==================== SECTION 2: ANCIENT STONE TEMPLE (MINIBOSS) ====================
  const templeX = approachX + 106;
  const templeW = 212;
  const templeRoofY = groundY - 94;
  const templeDoorTopY = groundY - 62;
  const templeLedgeY = groundY - 34;

  // Thick ancient temple brick roof
  solids.push({
    x: templeX,
    y: templeRoofY,
    w: templeW,
    h: 18,
    style: "temple_brick",
  });
  // Left wall above entrance opening & solid base below elevated entrance
  solids.push({
    x: templeX,
    y: templeRoofY + 18,
    w: 16,
    h: templeDoorTopY - (templeRoofY + 18),
    style: "temple_brick",
  });
  solids.push({
    x: templeX,
    y: templeLedgeY,
    w: 44,
    h: groundY - templeLedgeY,
    style: "temple_brick",
  });
  // Right wall above exit door
  solids.push({
    x: templeX + templeW - 16,
    y: templeRoofY + 18,
    w: 16,
    h: groundY - 30 - (templeRoofY + 18),
    style: "temple_brick",
  });

  // One-way left entrance wall: hero walks right into temple onto the ledge, cannot walk back out!
  oneWayWalls.push({
    id: "temple_entrance",
    x: templeX + 6,
    y: templeDoorTopY,
    w: 8,
    h: templeLedgeY - templeDoorTopY,
    allowDir: 1, // pass left->right only!
  });

  // Right exit door: closed while Lost Robot lives, slides open when defeated!
  doors.push({
    id: "temple_exit_door",
    x: templeX + templeW - 16,
    y: groundY - 30,
    w: 16,
    h: 30,
    open: false,
    openProgress: 0,
    unlockOnEnemyId: "temple_miniboss",
  });

  // Helpful interior stone platform inside the temple for dodging plasma shots
  platforms.push({ x: templeX + 78, y: groundY - 30, w: 40, h: 6 });

  const templeZone = {
    x: templeX,
    y: templeRoofY,
    w: templeW,
    h: groundY - templeRoofY,
    entered: false,
  };

  // Lost Robot Miniboss — ONLY the miniboss spawns in the temple, activating when hero enters!
  const minibossX = templeX + 148;
  enemies.push(
    spawnEnemy("lost_robot", minibossX, groundY - 26, {
      id: "temple_miniboss",
      active: false, // spawns/activates when hero enters the temple!
      patrolRange: 46,
      arenaMinX: templeX + 54,
      arenaMaxX: templeX + templeW - 26,
    }),
  );

  // ==================== SECTION 3: SECRET UNDERGROUND ROOM (GHOST BLOCKS) ====================
  const secretStartX = templeX + templeW + 18;
  const secretRoomW = 114;
  const secretFloorY = groundY + 56;
  const dropHoleX = secretStartX + 42;
  const dropHoleW = 24;
  const exitShaftX = secretStartX + secretRoomW - 24;
  const exitShaftW = 22;

  // Two cutouts in the surface grass: Ghost Block drop-in hole + Spring Shroom bounce-out shaft
  floorGaps.push({ x: dropHoleX, w: dropHoleW });
  floorGaps.push({ x: exitShaftX, w: exitShaftW });

  // Semi-transparent Ghost Blocks across the drop hole (fall straight through on contact!)
  ghostBlocks.push({
    id: "secret_ghost_entry",
    x: dropHoleX,
    y: groundY,
    w: dropHoleW,
    h: 8,
    kind: "drop", // lets hero fall cleanly into the underground secret room!
  });

  // One-way shimmering grass cover over the exit shaft (spring rockets you UP through it, solid from above!)
  platforms.push({
    x: exitShaftX,
    y: groundY,
    w: exitShaftW,
    h: 6,
    style: "ghost_return",
  });

  // Underground carved earth chamber walls & floor
  solids.push({
    x: secretStartX - 10,
    y: groundY + 8,
    w: 12,
    h: secretFloorY - (groundY + 8) + 14,
    style: "underground_earth",
  });
  solids.push({
    x: secretStartX + secretRoomW,
    y: groundY + 8,
    w: 12,
    h: secretFloorY - (groundY + 8) + 14,
    style: "underground_earth",
  });
  // Solid underground ceiling between left wall and drop hole, and between drop hole and exit shaft
  solids.push({
    x: secretStartX + 2,
    y: groundY + 8,
    w: dropHoleX - (secretStartX + 2),
    h: 10,
    style: "underground_earth",
  });
  solids.push({
    x: dropHoleX + dropHoleW,
    y: groundY + 8,
    w: exitShaftX - (dropHoleX + dropHoleW),
    h: 10,
    style: "underground_earth",
  });
  // Underground floor
  solids.push({
    x: secretStartX - 10,
    y: secretFloorY,
    w: secretRoomW + 22,
    h: 18,
    style: "underground_earth",
  });

  // Secret Treasure Chest packed with Potions! (Left side of underground room, matching sketch!)
  chests.push({
    id: "secret_potion_chest",
    x: secretStartX + 22,
    y: secretFloorY,
    opened: false,
    reward: "potion_bundle", // +2 Healing Potions + golden acorns!
  });
  pickups.push({
    id: `secret_acorn_${++ctx.uid}`,
    type: "acorn",
    x: secretStartX + 56,
    y: secretFloorY - 8,
    collected: false,
  });

  // Underground Spring Shroom on far right bounces hero all the way back to the surface!
  springs.push({
    x: exitShaftX + Math.floor(exitShaftW / 2),
    y: secretFloorY,
    bounceTimer: 0,
    velocity: -245, // extra crisp upward launch right back onto the grass!
  });

  const secretRoom = {
    x: secretStartX,
    y: groundY + 8,
    w: secretRoomW,
    h: secretFloorY - (groundY + 8),
  };

  // ==================== SECTION 4: POST-TEMPLE SPIKE PIT & PLATFORM GAUNTLET ====================
  let postX = secretStartX + secretRoomW + 30;

  // Handcrafted signature recessed Spikes pit right after the secret room (matching sketch!)
  solids.push({ x: postX, y: groundY - 12, w: 38, h: 12, style: "grass_hill" });
  spikes.push({ x: postX + 42, y: groundY, w: 24, h: 7, safeDir: -1 });
  solids.push({ x: postX + 70, y: groundY - 12, w: 42, h: 12, style: "grass_hill" });
  platforms.push({ x: postX + 38, y: groundY - 36, w: 34, h: 6 });
  pickups.push({ id: `post_ac_${++ctx.uid}`, type: "acorn", x: postX + 55, y: groundY - 44, collected: false });
  postX += 126;

  // 2 fresh modular chunks with trickier grassland baddies before the Boss Arena!
  const postChunks = shuffle(rng, [
    "terraced_hills",
    "high_low_split",
    "ruined_pillars",
    "flower_clearing",
    "spring_sky_bridge",
  ]).slice(0, 2);
  for (const ch of postChunks) {
    const width = appendModularChunk(ctx, ch, postX, 2);
    postX += width + randInt(rng, 18, 24);
  }

  // ==================== SECTION 5: SUNKEN BOSS ARENA, PORTAL & BOUNDARY SPIKES ====================
  const bossArenaX = postX + 18;
  const bossArenaW = 248;
  const bossFloorY = groundY + 14; // slightly sunken dramatic arena basin (matching sketch!)

  // Left entrance cliff drop into the Boss Arena (one-way entry lip)
  solids.push({ x: bossArenaX - 28, y: groundY, w: 28, h: 28, style: "grass_hill" });
  floorGaps.push({ x: bossArenaX, w: bossArenaW + 84 });

  // Boss Arena sunken stone-and-grass floor
  solids.push({
    x: bossArenaX - 6,
    y: bossFloorY,
    w: bossArenaW + 96,
    h: 34,
    style: "boss_stone",
  });

  // Elevated dodge platform inside Boss Arena
  platforms.push({ x: bossArenaX + 42, y: bossFloorY - 32, w: 38, h: 6 });
  platforms.push({ x: bossArenaX + 154, y: bossFloorY - 32, w: 38, h: 6 });

  // One-way seal behind hero once they drop into the Boss Arena so the battle stays focused
  oneWayWalls.push({
    id: "boss_arena_entry",
    x: bossArenaX,
    y: groundY - 56,
    w: 8,
    h: 56,
    allowDir: 1,
  });

  const bossZone = {
    x: bossArenaX,
    y: groundY - 70,
    w: bossArenaW,
    h: bossFloorY - (groundY - 70),
    entered: false,
  };

  // 4-Form Grassland Boss — spawns/activates when hero enters Boss Arena!
  const bossX = bossArenaX + 172;
  enemies.push(
    spawnEnemy("grassland_boss", bossX, bossFloorY, {
      id: "stage_boss",
      active: false, // activates on entering Boss Arena!
      patrolRange: 64,
      arenaMinX: bossArenaX + 26,
      arenaMaxX: bossArenaX + bossArenaW - 36,
    }),
  );

  // Stage Exit Portal appears & unlocks right after the Boss falls over!
  const portal = {
    x: bossArenaX + bossArenaW - 14,
    y: bossFloorY,
    unlocked: false,
    visible: false, // appears in a burst of light once boss is defeated!
  };

  // Far-right sloping Spike Hillside behind the Portal + hard right boundary wall!
  const rightSpikesX = bossArenaX + bossArenaW + 10;
  for (let i = 0; i < 4; i += 1) {
    const stepX = rightSpikesX + i * 16;
    const stepY = bossFloorY - i * 8;
    solids.push({ x: stepX, y: stepY, w: 18, h: 36 + i * 8, style: "grass_hill" });
    spikes.push({ x: stepX, y: stepY, w: 16, h: 7, safeDir: -1 });
  }

  const stageLength = rightSpikesX + 64;
  // Hard invisible boundary barrier right behind the first boundary spike so hero can NEVER bounce past!
  const maxHeroX = rightSpikesX + 6;

  return {
    stage: 1,
    name: "The Grassland",
    seed: seed >>> 0,
    length: stageLength,
    maxHeroX,
    groundY,
    minibossMarkerX: minibossX,
    bossMarkerX: bossX,
    templeZone,
    secretRoom,
    bossZone,
    platforms,
    solids,
    floorGaps,
    ghostBlocks,
    oneWayWalls,
    doors,
    springs,
    spikes,
    pickups,
    chests,
    enemies,
    scenery,
    portal,
  };
}
