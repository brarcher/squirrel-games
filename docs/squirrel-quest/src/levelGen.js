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
    theme: "grassland",
    name: "The Grassland",
    seed: seed >>> 0,
    length: stageLength,
    maxHeroX,
    groundY,
    worldMinY: WORLD_CONFIG.worldMinY,
    minibossMarkerX: minibossX,
    bossMarkerX: bossX,
    templeZone,
    secretRoom,
    bossZone,
    platforms,
    solids,
    floorGaps,
    waterZones: [],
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

/* ==================== STAGE 2: THE FOREST ==================== */

const FOREST_CHUNK_TYPES = [
  "water_shroom_pillar",
  "swamp_ooze_islands",
  "mimic_hollow",
  "canopy_fire_bridge",
  "glowshroom_ascent",
  "beetle_creek",
];

function appendForestChunk(ctx, chunkType, startX, difficulty) {
  const {
    rng,
    groundY,
    platforms,
    solids,
    floorGaps,
    waterZones,
    springs,
    pickups,
    chests,
    enemies,
    scenery,
  } = ctx;

  const groundPool =
    difficulty === 0
      ? ["acidic_spitter", "blob", "thorn_beetle"]
      : ["acidic_spitter", "blob", "hunger", "thorn_beetle"];
  const airPool = ["eye_bat", "lantern_wisp", "flame_skull"];
  const uid = () => ++ctx.uid;

  const addWaterGap = (wx, ww) => {
    floorGaps.push({ x: wx, w: ww });
    waterZones.push({ x: wx, y: groundY + 4, w: ww, h: 24 });
  };

  if (chunkType === "water_shroom_pillar") {
    // Directly inspired by Branden's sketch: floating platforms with Glowshrooms over water + tall cliff pillar!
    const w = 198;
    addWaterGap(startX + 14, 92);
    platforms.push({ x: startX + 24, y: groundY - 12, w: 32, h: 6 });
    springs.push({ x: startX + 40, y: groundY - 12, bounceTimer: 0, style: "glowshroom" });
    platforms.push({ x: startX + 64, y: groundY - 30, w: 30, h: 6 });
    springs.push({ x: startX + 79, y: groundY - 30, bounceTimer: 0, style: "glowshroom" });
    // Tall mossy forest cliff pillar rising out of the water
    solids.push({ x: startX + 106, y: groundY - 46, w: 30, h: 66, style: "forest_cliff" });
    pickups.push({ id: `fac_${uid()}`, type: "acorn", x: startX + 121, y: groundY - 56, collected: false });
    addWaterGap(startX + 136, 36);
    platforms.push({ x: startX + 142, y: groundY - 14, w: 24, h: 6 });
    enemies.push(spawnEnemy("eye_bat", startX + 90, groundY - 54, { uid: uid(), patrolRange: 28 }));
    enemies.push(spawnEnemy(pick(rng, groundPool), startX + 184, groundY, { uid: uid() }));
    scenery.push({ kind: "forest_tree", x: startX + 186, y: groundY, variant: 0 });
    return w;
  }

  if (chunkType === "swamp_ooze_islands") {
    const w = 202;
    addWaterGap(startX + 18, 32);
    // Middle mossy swamp island guarded by Blob & Hunger!
    scenery.push({ kind: "forest_tree", x: startX + 86, y: groundY, variant: 1 });
    platforms.push({ x: startX + 66, y: groundY - 32, w: 46, h: 6 });
    pickups.push({ id: `fac_${uid()}`, type: "acorn", x: startX + 89, y: groundY - 40, collected: false });
    enemies.push(spawnEnemy("blob", startX + 76, groundY, { uid: uid() }));
    enemies.push(spawnEnemy("lantern_wisp", startX + 108, groundY - 44, { uid: uid(), patrolRange: 26 }));
    addWaterGap(startX + 122, 34);
    enemies.push(spawnEnemy("hunger", startX + 178, groundY, { uid: uid() }));
    return w;
  }

  if (chunkType === "mimic_hollow") {
    const w = 188;
    solids.push({ x: startX + 20, y: groundY - 12, w: 46, h: 12, style: "forest_cliff" });
    platforms.push({ x: startX + 76, y: groundY - 36, w: 44, h: 6 });
    // Perched Hollow Owl on upper canopy branch + disguised Moss Mimic & real treasure!
    enemies.push(
      spawnEnemy("hollow_owl", startX + 98, groundY - 36, {
        uid: uid(),
        state: "perch",
        patrolRange: 34,
      }),
    );
    enemies.push(
      spawnEnemy("moss_mimic", startX + 92, groundY, {
        uid: uid(),
        state: "disguised",
      }),
    );
    chests.push({
      id: `fch_${uid()}`,
      x: startX + 42,
      y: groundY - 12,
      opened: false,
      reward: rng() < 0.45 ? "potion" : "acorn_cache",
    });
    addWaterGap(startX + 132, 30);
    enemies.push(spawnEnemy(pick(rng, groundPool), startX + 174, groundY, { uid: uid() }));
    scenery.push({ kind: "forest_tree", x: startX + 168, y: groundY, variant: 0 });
    return w;
  }

  if (chunkType === "canopy_fire_bridge") {
    const w = 196;
    addWaterGap(startX + 22, 86);
    platforms.push({ x: startX + 28, y: groundY - 10, w: 34, h: 6 });
    platforms.push({ x: startX + 70, y: groundY - 16, w: 34, h: 6 });
    platforms.push({ x: startX + 48, y: groundY - 40, w: 44, h: 6 });
    pickups.push({
      id: `fpot_${uid()}`,
      type: rng() < 0.5 ? "potion" : "acorn",
      x: startX + 70,
      y: groundY - 48,
      collected: false,
    });
    enemies.push(spawnEnemy("flame_skull", startX + 86, groundY - 46, { uid: uid(), patrolRange: 32 }));
    enemies.push(spawnEnemy("thorn_beetle", startX + 148, groundY, { uid: uid() }));
    scenery.push({ kind: "forest_tree", x: startX + 172, y: groundY, variant: 1 });
    return w;
  }

  if (chunkType === "glowshroom_ascent") {
    const w = 186;
    springs.push({ x: startX + 26, y: groundY, bounceTimer: 0, style: "glowshroom" });
    platforms.push({ x: startX + 46, y: groundY - 38, w: 42, h: 6 });
    springs.push({ x: startX + 68, y: groundY - 38, bounceTimer: 0, style: "glowshroom" });
    platforms.push({ x: startX + 96, y: groundY - 68, w: 50, h: 6 });
    chests.push({
      id: `fch_${uid()}`,
      x: startX + 122,
      y: groundY - 68,
      opened: false,
      reward: "potion",
    });
    enemies.push(spawnEnemy(pick(rng, airPool), startX + 92, groundY - 52, { uid: uid(), patrolRange: 26 }));
    enemies.push(spawnEnemy("acidic_spitter", startX + 114, groundY, { uid: uid() }));
    enemies.push(spawnEnemy(pick(rng, groundPool), startX + 162, groundY, { uid: uid() }));
    return w;
  }

  // "beetle_creek": stepped forest hills framing a glowing creek crossing
  const w = 188;
  solids.push({ x: startX + 14, y: groundY - 12, w: 38, h: 12, style: "forest_cliff" });
  addWaterGap(startX + 54, 48);
  platforms.push({ x: startX + 64, y: groundY - 16, w: 28, h: 6 });
  solids.push({ x: startX + 104, y: groundY - 14, w: 44, h: 14, style: "forest_cliff" });
  pickups.push({ id: `fac_${uid()}`, type: "acorn", x: startX + 78, y: groundY - 26, collected: false });
  enemies.push(spawnEnemy("thorn_beetle", startX + 126, groundY - 14, { uid: uid() }));
  enemies.push(spawnEnemy("hollow_owl", startX + 78, groundY - 42, { uid: uid(), state: "perch", patrolRange: 26 }));
  enemies.push(spawnEnemy(pick(rng, groundPool), startX + 166, groundY, { uid: uid() }));
  return w;
}

/**
 * Generates Stage 2: The Forest following Branden's 4-page stitched layout blueprint:
 * 1. Start island -> water gap -> Early Ghost Block Underground Secret Room (Chest + Glowshroom bounce!)
 *    -> ~5 shuffled procedural Forest chunks so Start-to-Miniboss distance matches Stage 1 (~1,390 px!)
 * 2. Rising hillside ramp -> Wooden Miniboss Arena (one-way entrance, interior water trough,
 *    King Acid Spitter spawns inside, wooden exit door opens when defeated)
 * 3. Post-miniboss water islands with Glowshrooms -> stepped water crossing -> medium cliff ->
 *    HUGE vertical Sky-Climbing Tower (zigzag platforms up left face, tall summit one-way wall,
 *    zigzag platforms down right face!)
 * 4. Narrow water moat -> Boss Arena (Sausage Assassin spawns on entry -> defeated -> Portal spawns!)
 *    with far-right water boundary behind the Portal.
 */
export function generateForestStage(seed = 2) {
  const rng = createSeededRng(seed);
  const groundY = WORLD_CONFIG.groundY;

  const platforms = [];
  const solids = [];
  const springs = [];
  const spikes = [];
  const ghostBlocks = [];
  const oneWayWalls = [];
  const doors = [];
  const pickups = [];
  const chests = [];
  const enemies = [];
  const scenery = [];
  const floorGaps = [];
  const waterZones = [];

  const ctx = {
    rng,
    groundY,
    platforms,
    solids,
    floorGaps,
    waterZones,
    springs,
    pickups,
    chests,
    enemies,
    scenery,
    uid: 1,
  };

  const addWaterGap = (wx, ww) => {
    floorGaps.push({ x: wx, w: ww });
    waterZones.push({ x: wx, y: groundY + 4, w: ww, h: 24 });
  };

  // ==================== SECTION 1: START ISLAND & EARLY SECRET ROOM ====================
  scenery.push({ kind: "forest_tree", x: 18, y: groundY, variant: 0 });
  scenery.push({ kind: "sign", x: 46, y: groundY, variant: 0 });
  scenery.push({ kind: "forest_tree", x: 64, y: groundY, variant: 1 });

  // First signature water gap right near the start (matching Page 1 sketch!)
  addWaterGap(78, 32);

  // Early Ghost Block Underground Secret Room Island (matching Page 1!)
  const secretStartX = 114;
  const secretRoomW = 118;
  const secretFloorY = groundY + 56;
  const dropHoleX = secretStartX + 26;
  const dropHoleW = 24;
  const exitShaftX = secretStartX + secretRoomW - 26;
  const exitShaftW = 22;

  floorGaps.push({ x: dropHoleX, w: dropHoleW });
  floorGaps.push({ x: exitShaftX, w: exitShaftW });

  ghostBlocks.push({
    id: "forest_ghost_entry",
    x: dropHoleX,
    y: groundY,
    w: dropHoleW,
    h: 8,
    kind: "drop",
  });

  platforms.push({
    x: exitShaftX,
    y: groundY,
    w: exitShaftW,
    h: 6,
    style: "ghost_return",
  });

  // Underground carved earth chamber walls & floor
  solids.push({
    x: secretStartX - 6,
    y: groundY + 8,
    w: 10,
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
  solids.push({
    x: secretStartX + 4,
    y: groundY + 8,
    w: dropHoleX - (secretStartX + 4),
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
  solids.push({
    x: secretStartX - 6,
    y: secretFloorY,
    w: secretRoomW + 18,
    h: 18,
    style: "underground_earth",
  });

  // Underground Secret Treasure Chest + far-right Glowshroom bouncing Pip back to surface!
  chests.push({
    id: "secret_potion_chest",
    x: secretStartX + 64,
    y: secretFloorY,
    opened: false,
    reward: "potion_bundle",
  });
  pickups.push({
    id: `forest_sec_ac_${++ctx.uid}`,
    type: "acorn",
    x: secretStartX + 40,
    y: secretFloorY - 8,
    collected: false,
  });
  springs.push({
    x: exitShaftX + Math.floor(exitShaftW / 2),
    y: secretFloorY,
    bounceTimer: 0,
    velocity: -245,
    style: "glowshroom",
  });

  const secretRoom = {
    x: secretStartX,
    y: groundY + 8,
    w: secretRoomW,
    h: secretFloorY - (groundY + 8),
  };

  // ==================== PROCEDURAL FOREST INTRO CHUNKS (~matching Grassland length!) ====================
  // Always include the signature "water_shroom_pillar" chunk from Page 1 + 4 shuffled others!
  const remainingPool = shuffle(
    rng,
    FOREST_CHUNK_TYPES.filter((t) => t !== "water_shroom_pillar"),
  ).slice(0, 4);
  const introChunks = shuffle(rng, ["water_shroom_pillar", ...remainingPool]);

  let cursorX = secretStartX + secretRoomW + 30;
  for (let i = 0; i < introChunks.length; i += 1) {
    const difficulty = i < 2 ? 0 : 1;
    const w = appendForestChunk(ctx, introChunks[i], cursorX, difficulty);
    cursorX += w + randInt(rng, 12, 20);
  }

  // Rising forest approach ramp climbing cleanly up to the elevated Wooden Miniboss Arena!
  const approachX = cursorX + 6;
  solids.push({ x: approachX, y: groundY - 12, w: 32, h: 12, style: "forest_cliff" });
  solids.push({ x: approachX + 32, y: groundY - 24, w: 34, h: 24, style: "forest_cliff" });
  solids.push({ x: approachX + 66, y: groundY - 34, w: 32, h: 34, style: "forest_cliff" });

  // ==================== SECTION 2: WOODEN MINIBOSS ARENA (KING ACID SPITTER) ====================
  const woodX = approachX + 98;
  const woodW = 228;
  const woodRoofY = groundY - 98;
  const woodDoorTopY = groundY - 64;
  const woodLedgeY = groundY - 34;

  // Thick timber log roof
  solids.push({ x: woodX, y: woodRoofY, w: woodW, h: 18, style: "forest_wood" });
  // Left wall above entrance & solid timber entrance ledge
  solids.push({
    x: woodX,
    y: woodRoofY + 18,
    w: 16,
    h: woodDoorTopY - (woodRoofY + 18),
    style: "forest_wood",
  });
  solids.push({
    x: woodX,
    y: woodLedgeY,
    w: 28,
    h: groundY - woodLedgeY,
    style: "forest_wood",
  });
  // Right wall above exit door
  solids.push({
    x: woodX + woodW - 16,
    y: woodRoofY + 18,
    w: 16,
    h: groundY - 30 - (woodRoofY + 18),
    style: "forest_wood",
  });

  // One-way left entrance wall
  oneWayWalls.push({
    id: "temple_entrance",
    x: woodX + 6,
    y: woodDoorTopY,
    w: 8,
    h: woodLedgeY - woodDoorTopY,
    allowDir: 1,
  });

  // Interior water trough right under the entrance ledge (matching Page 2 sketch!)
  addWaterGap(woodX + 28, 36);
  // Broad solid timber fight floor to the right of the interior water trough
  solids.push({
    x: woodX + 64,
    y: groundY - 2,
    w: woodW - 80,
    h: 22,
    style: "forest_wood",
  });
  // Helpful interior wooden dodge branch
  platforms.push({ x: woodX + 94, y: groundY - 34, w: 42, h: 6 });

  // Wooden right exit door: opens when King Acid Spitter is defeated!
  doors.push({
    id: "temple_exit_door",
    x: woodX + woodW - 16,
    y: groundY - 30,
    w: 16,
    h: 30,
    style: "wood",
    open: false,
    openProgress: 0,
    unlockOnEnemyId: "temple_miniboss",
  });

  const templeZone = {
    x: woodX,
    y: woodRoofY,
    w: woodW,
    h: groundY - woodRoofY,
    style: "wood",
    entered: false,
  };

  // King Acid Spitter Miniboss — ONLY miniboss spawns inside upon entering!
  const minibossX = woodX + 162;
  enemies.push(
    spawnEnemy("king_acid_spitter", minibossX, groundY - 2, {
      id: "temple_miniboss",
      active: false,
      patrolRange: 42,
      arenaMinX: woodX + 78,
      arenaMaxX: woodX + woodW - 28,
    }),
  );

  // ==================== SECTION 3: POST-MINIBOSS WATER ISLANDS & HUGE SKY-CLIMBING TOWER ====================
  let postX = woodX + woodW;

  // Water moat right past the wooden exit door -> low island with two Glowshroom Pads (Page 2/3!)
  addWaterGap(postX + 4, 34);
  const lowIslandX = postX + 38;
  springs.push({ x: lowIslandX + 24, y: groundY, bounceTimer: 0, style: "glowshroom" });
  springs.push({ x: lowIslandX + 54, y: groundY, bounceTimer: 0, style: "glowshroom" });
  enemies.push(spawnEnemy("acidic_spitter", lowIslandX + 40, groundY, { uid: ++ctx.uid }));

  // Rising forest rock hill -> stepped floating platforms over water -> medium cliff tower (Page 3!)
  const hillX = lowIslandX + 74;
  solids.push({ x: hillX, y: groundY - 14, w: 28, h: 14, style: "forest_cliff" });
  solids.push({ x: hillX + 28, y: groundY - 26, w: 30, h: 26, style: "forest_cliff" });

  const creek1X = hillX + 58;
  addWaterGap(creek1X, 92);
  platforms.push({ x: creek1X + 10, y: groundY - 32, w: 24, h: 6 });
  platforms.push({ x: creek1X + 42, y: groundY - 40, w: 24, h: 6 });
  pickups.push({ id: `fpost_ac_${++ctx.uid}`, type: "acorn", x: creek1X + 54, y: groundY - 48, collected: false });
  enemies.push(spawnEnemy("eye_bat", creek1X + 54, groundY - 62, { uid: ++ctx.uid, patrolRange: 26 }));

  // Mid-height forest cliff tower
  const midCliffX = creek1X + 92;
  solids.push({ x: midCliffX, y: groundY - 46, w: 58, h: 68, style: "forest_cliff" });
  enemies.push(spawnEnemy("flame_skull", midCliffX + 30, groundY - 66, { uid: ++ctx.uid, patrolRange: 26 }));
  chests.push({
    id: `fcliff_ch_${++ctx.uid}`,
    x: midCliffX + 28,
    y: groundY - 46,
    opened: false,
    reward: "potion",
  });

  // Water gap before the HUGE Sky-Climbing Tower!
  const creek2X = midCliffX + 58;
  addWaterGap(creek2X, 58);

  // MASSIVE VERTICAL SKY-CLIMBING TOWER (Pages 3 & 4 centerpiece!)
  const towerX = creek2X + 58;
  const towerW = 64;
  const towerTopY = groundY - 126; // dramatic sky-high woodland cliff tower!
  solids.push({
    x: towerX,
    y: towerTopY,
    w: towerW,
    h: groundY - towerTopY + 26,
    style: "forest_cliff",
  });

  // Zigzag ascending stepped platforms climbing up the LEFT face of the Sky-Climbing Tower!
  // Every step is 18-20px higher (well within Pip's 32px jump height!)
  const leftSteps = [
    { x: creek2X + 18, y: groundY - 56, w: 30 },
    { x: towerX - 30, y: groundY - 74, w: 28 },
    { x: creek2X + 16, y: groundY - 92, w: 28 },
    { x: towerX - 30, y: groundY - 110, w: 28 },
    { x: creek2X + 18, y: groundY - 126, w: 30 },
  ];
  for (const st of leftSteps) {
    platforms.push({ x: st.x, y: st.y, w: st.w, h: 6 });
  }
  pickups.push({
    id: `ftower_ac_${++ctx.uid}`,
    type: "acorn",
    x: towerX - 16,
    y: groundY - 118,
    collected: false,
  });
  enemies.push(spawnEnemy("lantern_wisp", towerX - 24, groundY - 96, { uid: ++ctx.uid, patrolRange: 18 }));

  // Iconic tall glowing ONE-WAY WALL perched right on top of the Sky-Climbing Tower!
  oneWayWalls.push({
    id: "tower_summit_seal",
    x: towerX + towerW - 12,
    y: towerTopY - 58,
    w: 10,
    h: 58,
    allowDir: 1, // cross summit left->right, sealed behind!
  });

  // Water moat between the Sky-Climbing Tower and the Boss Arena
  const moatX = towerX + towerW;
  const moatW = 48;
  addWaterGap(moatX, moatW);

  // Zigzag descending stepped platforms going down the RIGHT face of the Sky-Climbing Tower!
  const rightSteps = [
    { x: moatX + 4, y: groundY - 108, w: 24 },
    { x: moatX + 20, y: groundY - 88, w: 24 },
    { x: moatX + 4, y: groundY - 68, w: 24 },
    { x: moatX + 20, y: groundY - 48, w: 24 },
    { x: moatX + 4, y: groundY - 28, w: 26 },
  ];
  for (const st of rightSteps) {
    platforms.push({ x: st.x, y: st.y, w: st.w, h: 6 });
  }

  // ==================== SECTION 4: FOREST BOSS ARENA (SAUSAGE ASSASSIN) & PORTAL ====================
  const bossArenaX = moatX + moatW;
  const bossArenaW = 252;
  const bossFloorY = groundY - 8; // broad elevated woodland platform matching Page 4!

  floorGaps.push({ x: bossArenaX, w: bossArenaW + 64 });
  solids.push({
    x: bossArenaX,
    y: bossFloorY,
    w: bossArenaW,
    h: 36,
    style: "forest_boss",
  });

  // Helpful elevated branch platforms inside the Boss Arena for dodging cleavers
  platforms.push({ x: bossArenaX + 42, y: bossFloorY - 32, w: 38, h: 6 });
  platforms.push({ x: bossArenaX + 156, y: bossFloorY - 32, w: 38, h: 6 });

  const bossZone = {
    x: bossArenaX,
    y: bossFloorY - 76,
    w: bossArenaW,
    h: 82,
    entered: false,
  };

  // Sausage Assassin Stage Boss — spawns when hero enters the Boss Arena!
  const bossX = bossArenaX + 178;
  enemies.push(
    spawnEnemy("sausage_assassin", bossX, bossFloorY, {
      id: "stage_boss",
      active: false,
      patrolRange: 64,
      arenaMinX: bossArenaX + 24,
      arenaMaxX: bossArenaX + bossArenaW - 36,
    }),
  );

  // Portal spawns on the far right of the Boss Arena once Sausage Assassin is defeated!
  const portal = {
    x: bossArenaX + bossArenaW - 18,
    y: bossFloorY,
    unlocked: false,
    visible: false,
  };

  // Water past the far-right edge of the Boss Arena (matching Page 4 sketch!)
  const rightWaterX = bossArenaX + bossArenaW;
  waterZones.push({ x: rightWaterX, y: groundY + 4, w: 68, h: 24 });

  const stageLength = rightWaterX + 64;
  const maxHeroX = rightWaterX + 10;

  return {
    stage: 2,
    theme: "forest",
    name: "The Forest",
    seed: seed >>> 0,
    length: stageLength,
    maxHeroX,
    groundY,
    worldMinY: -156, // extra vertical headroom so the camera smoothly follows Pip up the Sky-Climbing Tower!
    minibossMarkerX: minibossX,
    bossMarkerX: bossX,
    templeZone,
    secretRoom,
    bossZone,
    platforms,
    solids,
    floorGaps,
    waterZones,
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

/* ==================== STAGE 3: THE OCEAN ==================== */

/**
 * Generates Stage 3: The Ocean following Branden's 4-page stitched underwater
 * coral-cave labyrinth blueprint:
 * 1. Start chamber + immediate left translucent Ghost Blocks secret alcove (2 Sunken Clam chests)
 * 2. Branching Upper Coral Loop (Bubble Vent + spike spur) & Lower Locked Monster Ambush Chamber
 *    (doors slam shut on entry and unlock once all ambush foes are defeated!)
 * 3. Procedurally varied Mid-Labyrinth modules (shuffled across seeds) featuring hidden Ghost
 *    Blocks tunnels and translucent harmless Ghost Spikes ("ghost blocks (also the spikes!)")
 * 4. Miniboss Sanctuary: entry door seals behind Pip, Zap the Barnacle spawns on the seabed,
 *    and defeating it turns it into dormant shells while opening the right coral exit gate
 * 5. Post-Miniboss Fork: upper clam chest spur, lower Ghost Blocks treasure vault (3 clams),
 *    and a spike spur below the Boss Arena entrance
 * 6. Grand Boss Cavern: entry door seals behind Pip, Gulper looms on the seabed, and defeating
 *    it reveals the swirling Stage Exit Portal on the far right!
 */
export function generateOceanStage(seed = 3) {
  const rng = createSeededRng(seed);
  const T = 16;
  const cols = 186;
  const rows = 24;
  const originY = -160; // row 0 = -160, row 24 = +224
  const groundY = originY + 21 * T; // 176 (Start chamber seabed reference)

  // Grid: 1 = solid coral_rock, 0 = open swimmable water
  const grid = Array.from({ length: rows }, () => new Uint8Array(cols).fill(1));
  const carve = (c0, r0, w, h) => {
    const cEnd = Math.min(cols - 1, c0 + w);
    const rEnd = Math.min(rows - 1, r0 + h);
    for (let r = Math.max(1, r0); r < rEnd; r += 1) {
      for (let c = Math.max(1, c0); c < cEnd; c += 1) {
        grid[r][c] = 0;
      }
    }
  };
  const tx = (c) => c * T;
  const ty = (r) => originY + r * T;

  const platforms = [];
  const solids = [];
  const springs = [];
  const spikes = [];
  const ghostBlocks = [];
  const oneWayWalls = [];
  const doors = [];
  const pickups = [];
  const chests = [];
  const enemies = [];
  const scenery = [];
  const bubbleVents = [];
  let uidCounter = 1;
  const uid = () => ++uidCounter;

  // ==================== SECTION 1: START & LEFT GHOST-BLOCKS SECRET ALCOVE ====================
  // Secret alcove on the far left (2 Sunken Clam treasure chests!)
  carve(2, 17, 8, 4); // cols 2..9, rows 17..20 (seabed row 21 = y 176)
  // Pass-through Ghost Wall connecting Start (col 11) to Secret Alcove (col 9)
  carve(10, 17, 1, 4);
  ghostBlocks.push({
    id: "ocean_start_ghost_wall",
    x: tx(10),
    y: ty(17),
    w: T,
    h: 4 * T,
    kind: "wall",
  });
  chests.push({
    id: `oc_clam_${uid()}`,
    x: tx(4) + 8,
    y: ty(21),
    opened: false,
    reward: "potion",
    style: "clam",
  });
  chests.push({
    id: `oc_clam_${uid()}`,
    x: tx(7) + 8,
    y: ty(21),
    opened: false,
    reward: "acorn_cache",
    style: "clam",
  });
  scenery.push({ kind: "kelp", x: tx(3), y: ty(21), variant: 0 });

  // Start Chamber (cols 11..20, rows 16..20)
  carve(11, 16, 10, 5);
  const heroStartX = tx(14) + 4;
  const heroStartY = ty(21);
  scenery.push({ kind: "coral_fan", x: tx(12) + 8, y: ty(21), variant: 0 });
  scenery.push({ kind: "kelp", x: tx(16) + 6, y: ty(21), variant: 1 });

  // Vertical Coral Chimney Shaft rising from Start up to Upper Coral Loop
  carve(17, 4, 4, 17);
  bubbleVents.push({
    id: `bv_${uid()}`,
    x: tx(19),
    y: ty(21),
    height: 112,
  });

  // ==================== SECTION 2: UPPER CORAL LOOP & LOWER AMBUSH CHAMBER ====================
  // Upper Coral Loop (cols 18..48, rows 4..7)
  carve(18, 4, 31, 4);
  // Hanging spike spur alcove dipping below upper loop (cols 28..33, rows 8..11)
  carve(28, 8, 6, 4);
  spikes.push({ x: tx(29), y: ty(12), w: 4 * T, h: 7, safeDir: -1 });
  pickups.push({ id: `oc_ac_${uid()}`, type: "acorn", x: tx(31), y: ty(9) + 6, collected: false });
  pickups.push({ id: `oc_ac_${uid()}`, type: "acorn", x: tx(24), y: ty(6), collected: false });
  scenery.push({ kind: "coral_fan", x: tx(38), y: ty(8), variant: 1 });
  enemies.push(spawnEnemy("skeleton_piranha", tx(26), ty(6), { uid: uid(), patrolRange: 44 }));
  enemies.push(spawnEnemy("glow_jelly", tx(36), ty(6), { uid: uid(), patrolRange: 20 }));
  enemies.push(spawnEnemy("fatso_fish", tx(42), ty(6) + 4, { uid: uid(), patrolRange: 36 }));

  // Right vertical junction shaft connecting Upper Loop down to Ambush Exit & Mid-Labyrinth
  carve(45, 4, 4, 17);
  bubbleVents.push({
    id: `bv_${uid()}`,
    x: tx(47),
    y: ty(21),
    height: 108,
  });

  // Lower Monster Ambush Chamber (cols 21..44, rows 15..20)
  carve(21, 17, 2, 3); // entry corridor
  carve(23, 15, 20, 6); // spacious ambush cavern!
  carve(43, 17, 2, 3); // exit corridor into col 45 junction

  // Locking Coral Doors at both ends of the Ambush Chamber!
  doors.push({
    id: "ambush_entry_door",
    x: tx(22),
    y: ty(17),
    w: T,
    h: 3 * T,
    style: "coral",
    open: true,
    openProgress: 1,
    closeOnZone: "ambush",
    unlockOnAmbush: true,
  });
  doors.push({
    id: "ambush_exit_door",
    x: tx(43),
    y: ty(17),
    w: T,
    h: 3 * T,
    style: "coral",
    open: true,
    openProgress: 1,
    closeOnZone: "ambush",
    unlockOnAmbush: true,
  });

  const ambushZone = {
    id: "ocean_ambush",
    x: tx(23),
    y: ty(15),
    w: 20 * T,
    h: 6 * T,
    entered: false,
    cleared: false,
  };

  // Ambush wave monsters (pour in & activate when Pip enters the Ambush Chamber!)
  const ambushPool = shuffle(rng, ["skeleton_piranha", "fatso_fish", "puffer_mine", "glow_jelly"]);
  enemies.push(
    spawnEnemy(ambushPool[0], tx(28), ty(17) + 4, {
      uid: uid(),
      active: false,
      ambushGroup: true,
      patrolRange: 36,
      arenaMinX: tx(24),
      arenaMaxX: tx(42),
    }),
  );
  enemies.push(
    spawnEnemy(ambushPool[1], tx(35), ty(16) + 8, {
      uid: uid(),
      active: false,
      ambushGroup: true,
      patrolRange: 40,
      arenaMinX: tx(24),
      arenaMaxX: tx(42),
    }),
  );
  enemies.push(
    spawnEnemy("crab", tx(32), ty(21), {
      uid: uid(),
      active: false,
      ambushGroup: true,
      patrolRange: 48,
      arenaMinX: tx(24),
      arenaMaxX: tx(42),
    }),
  );
  enemies.push(
    spawnEnemy("puffer_mine", tx(39), ty(18) + 4, {
      uid: uid(),
      active: false,
      ambushGroup: true,
      patrolRange: 22,
      arenaMinX: tx(24),
      arenaMaxX: tx(42),
    }),
  );
  chests.push({
    id: `oc_ambush_clam_${uid()}`,
    x: tx(33),
    y: ty(21),
    opened: false,
    reward: "potion",
    style: "clam",
  });
  scenery.push({ kind: "kelp", x: tx(25), y: ty(21), variant: 0 });
  scenery.push({ kind: "coral_fan", x: tx(40), y: ty(21), variant: 0 });

  // ==================== SECTION 3: PROCEDURAL MID-LABYRINTH (COLS 49..88) ====================
  // Anchor tunnels: mid-level rows 11..14 AND lower rows 17..20 connect every module seamlessly!
  // Always include "ghost_spike_reef" (signature Ghost Blocks + harmless Ghost Spikes!), plus 1 shuffled module.
  const extraMid = pick(rng, ["bubble_coral_canyon", "sunken_kelp_maze"]);
  const midModules = shuffle(rng, ["ghost_spike_reef", extraMid]);

  const buildMidModule = (modType, cStart) => {
    if (modType === "ghost_spike_reef") {
      // Main mid-highway + upper detour + secret Ghost Blocks + Ghost Spikes chamber!
      carve(cStart, 11, 20, 4); // mid main corridor (rows 11..14)
      carve(cStart, 17, 7, 4); // lower approach
      carve(cStart + 3, 5, 4, 16); // vertical connector flush to row 21
      carve(cStart + 3, 5, 14, 3); // upper reef tunnel (rows 5..7)
      carve(cStart + 14, 5, 4, 16); // right vertical connector flush to row 21
      carve(cStart + 14, 17, 6, 4); // lower exit

      // Secret Ghost Blocks wall (col cStart+7, rows 17..20) hiding Ghost Spikes + Clam Chest!
      carve(cStart + 7, 17, 7, 4);
      ghostBlocks.push({
        id: `oc_ghost_wall_${uid()}`,
        x: tx(cStart + 7),
        y: ty(17),
        w: T,
        h: 4 * T,
        kind: "wall",
      });
      // Translucent harmless Ghost Spikes ("ghost blocks (also the spikes!)")
      spikes.push({
        x: tx(cStart + 8) + 2,
        y: ty(21),
        w: 3 * T,
        h: 7,
        ghost: true,
        safeDir: -1,
      });
      chests.push({
        id: `oc_ghost_clam_${uid()}`,
        x: tx(cStart + 12) + 4,
        y: ty(21),
        opened: false,
        reward: "potion",
        style: "clam",
      });

      pickups.push({ id: `oc_ac_${uid()}`, type: "acorn", x: tx(cStart + 10), y: ty(6) + 8, collected: false });
      enemies.push(spawnEnemy("shark", tx(cStart + 10), ty(13), { uid: uid(), patrolRange: 56 }));
      enemies.push(spawnEnemy("carnivorous_anemone", tx(cStart + 10), ty(15), { uid: uid(), patrolRange: 0 }));
      enemies.push(spawnEnemy("puffer_mine", tx(cStart + 10), ty(6) + 6, { uid: uid(), patrolRange: 20 }));
      scenery.push({ kind: "kelp", x: tx(cStart + 2), y: ty(15), variant: 1 });
      scenery.push({ kind: "coral_fan", x: tx(cStart + 16), y: ty(21), variant: 1 });
      return;
    }

    if (modType === "bubble_coral_canyon") {
      // Wide sunlit canyon with strong Bubble Vent lift, upper treasure shelf, & spike trench!
      carve(cStart, 11, 20, 4);
      carve(cStart, 17, 20, 4);
      carve(cStart + 4, 4, 12, 17); // tall sweeping central coral canyon!
      // Mid coral reef island inside canyon
      for (let r = 10; r < 12; r += 1) {
        for (let c = cStart + 8; c < cStart + 13; c += 1) {
          grid[r][c] = 1;
        }
      }
      // Small lower spike trench spur
      spikes.push({ x: tx(cStart + 9), y: ty(21), w: 3 * T, h: 7, safeDir: -1 });
      bubbleVents.push({
        id: `bv_${uid()}`,
        x: tx(cStart + 6),
        y: ty(21),
        height: 120,
      });
      chests.push({
        id: `oc_canyon_clam_${uid()}`,
        x: tx(cStart + 10) + 8,
        y: ty(10),
        opened: false,
        reward: "acorn_cache",
        style: "clam",
      });
      pickups.push({ id: `oc_ac_${uid()}`, type: "acorn", x: tx(cStart + 10), y: ty(6), collected: false });
      enemies.push(spawnEnemy("fatso_fish", tx(cStart + 13), ty(7), { uid: uid(), patrolRange: 44 }));
      enemies.push(spawnEnemy("glow_jelly", tx(cStart + 14), ty(14), { uid: uid(), patrolRange: 22 }));
      enemies.push(spawnEnemy("crab", tx(cStart + 14), ty(21), { uid: uid(), patrolRange: 32 }));
      enemies.push(spawnEnemy("skeleton_piranha", tx(cStart + 5), ty(13), { uid: uid(), patrolRange: 36 }));
      scenery.push({ kind: "kelp", x: tx(cStart + 17), y: ty(21), variant: 0 });
      return;
    }

    // "sunken_kelp_maze": dual-layer coral maze with Ghost Blocks false ceiling hiding upper treasure!
    carve(cStart, 11, 20, 4);
    carve(cStart, 17, 20, 4);
    carve(cStart + 2, 11, 4, 10);
    carve(cStart + 14, 11, 4, 10);
    // Secret upper pocket above Ghost Blocks ceiling (rows 4..8, cols cStart+6..cStart+13)
    carve(cStart + 6, 4, 8, 5);
    carve(cStart + 8, 9, 4, 2); // vertical swim opening covered by Ghost Blocks!
    ghostBlocks.push({
      id: `oc_ghost_ceil_${uid()}`,
      x: tx(cStart + 8),
      y: ty(9),
      w: 4 * T,
      h: T,
      kind: "wall",
    });
    chests.push({
      id: `oc_maze_clam_${uid()}`,
      x: tx(cStart + 10),
      y: ty(9),
      opened: false,
      reward: "potion",
      style: "clam",
    });
    pickups.push({ id: `oc_ac_${uid()}`, type: "acorn", x: tx(cStart + 8), y: ty(6), collected: false });
    enemies.push(spawnEnemy("shark", tx(cStart + 10), ty(13), { uid: uid(), patrolRange: 54 }));
    enemies.push(spawnEnemy("carnivorous_anemone", tx(cStart + 9), ty(21), { uid: uid(), patrolRange: 0 }));
    enemies.push(spawnEnemy("puffer_mine", tx(cStart + 16), ty(15), { uid: uid(), patrolRange: 18 }));
    enemies.push(spawnEnemy("glow_jelly", tx(cStart + 4), ty(15), { uid: uid(), patrolRange: 20 }));
    scenery.push({ kind: "kelp", x: tx(cStart + 6), y: ty(21), variant: 1 });
    scenery.push({ kind: "coral_fan", x: tx(cStart + 12), y: ty(21), variant: 0 });
  };

  buildMidModule(midModules[0], 49);
  buildMidModule(midModules[1], 69);

  // ==================== SECTION 4: MINIBOSS ARENA — ZAP THE BARNACLE ====================
  // Entry tunnel (cols 89..90, rows 11..14) -> Grand Miniboss Sanctuary (cols 91..105, rows 7..18)
  // Exit doorway sits lower at rows 15..18 (y = 80..144) so Zap the Barnacle clings directly
  // on the right wall ABOVE the exit door, attacking horizontally to the LEFT!
  carve(89, 11, 2, 4);
  carve(91, 7, 15, 12); // seabed at row 19 (y = 144)
  carve(106, 15, 3, 4); // lower-right exit tunnel flush with seabed (rows 15..18)

  // Coral Entry Door slams shut behind Pip upon entering Miniboss Sanctuary!
  doors.push({
    id: "temple_entry_door",
    x: tx(90),
    y: ty(11),
    w: T,
    h: 4 * T,
    style: "coral",
    open: true,
    openProgress: 1,
    closeOnZone: "temple",
    unlockOnEnemyId: "temple_miniboss",
  });

  // Coral Exit Door sits underneath Zap the Barnacle & unlocks when Zap is defeated!
  doors.push({
    id: "temple_exit_door",
    x: tx(106),
    y: ty(15),
    w: T,
    h: 4 * T,
    style: "coral",
    open: false,
    openProgress: 0,
    unlockOnEnemyId: "temple_miniboss",
  });

  const templeZone = {
    x: tx(91),
    y: ty(7),
    w: 15 * T,
    h: 12 * T,
    style: "ocean",
    entered: false,
  };

  // Helpful Bubble Vent on left side of Miniboss Sanctuary so Pip can easily swim up to strike Zap!
  bubbleVents.push({
    id: `bv_${uid()}`,
    x: tx(93),
    y: ty(19),
    height: 112,
  });

  // Zap the Barnacle clings sideways to the right sanctuary wall RIGHT ABOVE the exit door!
  // Base flush against x = tx(106); spires reach 40px LEFT across y = 32..78 (above exit door y = 80..144).
  const minibossX = tx(106) - 20;
  const minibossY = ty(15) - 2; // bottom edge y = 78, directly above exit door top y = 80!
  enemies.push(
    spawnEnemy("zap_barnacle", minibossX, minibossY, {
      id: "temple_miniboss",
      active: false,
      wallMount: "right",
      w: 40,
      h: 46,
      facing: -1,
      patrolRange: 0,
      arenaMinX: tx(91),
      arenaMaxX: tx(106),
    }),
  );
  scenery.push({ kind: "kelp", x: tx(95), y: ty(19), variant: 0 });
  scenery.push({ kind: "coral_fan", x: tx(103), y: ty(19), variant: 1 });

  // ==================== SECTION 5: EXPANDED POST-MINIBOSS GAUNTLET (COLS 109..161) ====================
  // 5A. Signature Post-Miniboss Fork: Upper Clam Spur, Mid Highway, & Lower Ghost-Blocks 3-Clam Vault!
  carve(109, 5, 4, 16); // tall vertical fork shaft (cols 109..112, rows 5..20)
  carve(109, 11, 17, 4); // main mid tunnel onward into the Deep-Reef Gauntlet (cols 109..125)

  // Upper Treasure Spur (cols 109..119, rows 5..8)
  carve(109, 5, 11, 4);
  chests.push({
    id: `oc_upper_clam_${uid()}`,
    x: tx(117) + 8,
    y: ty(9),
    opened: false,
    reward: "potion",
    style: "clam",
  });
  enemies.push(spawnEnemy("glow_jelly", tx(114), ty(7), { uid: uid(), patrolRange: 18 }));

  // Lower Ghost Blocks Vault (cols 113..122, rows 16..20) behind Ghost Wall at col 113!
  carve(113, 16, 10, 5);
  ghostBlocks.push({
    id: "ocean_post_ghost_wall",
    x: tx(113),
    y: ty(16),
    w: T,
    h: 5 * T,
    kind: "wall",
  });
  chests.push({
    id: `oc_vault_clam_${uid()}`,
    x: tx(115) + 4,
    y: ty(21),
    opened: false,
    reward: "acorn_cache",
    style: "clam",
  });
  chests.push({
    id: `oc_vault_clam_${uid()}`,
    x: tx(118) + 4,
    y: ty(21),
    opened: false,
    reward: "potion",
    style: "clam",
  });
  chests.push({
    id: `oc_vault_clam_${uid()}`,
    x: tx(121) + 4,
    y: ty(21),
    opened: false,
    reward: "acorn_cache",
    style: "clam",
  });
  enemies.push(spawnEnemy("skeleton_piranha", tx(118), ty(13), { uid: uid(), patrolRange: 44 }));
  scenery.push({ kind: "coral_fan", x: tx(111), y: ty(21), variant: 0 });
  bubbleVents.push({
    id: `bv_${uid()}`,
    x: tx(111),
    y: ty(21),
    height: 112,
  });

  // 5B. Expanded Post-Miniboss Deep-Reef Modules (cols 126..161 = +576px of rich reef adventure!)
  const postModules = shuffle(rng, ["deep_shark_trench", "coral_pillar_gauntlet"]);
  const buildPostModule = (modType, cStart) => {
    if (modType === "deep_shark_trench") {
      // Sweeping three-tier shark canyon with Bubble Vent updraft, seabed reef shelf & Sunken Clam!
      carve(cStart, 11, 18, 4); // entry/exit anchor (rows 11..14)
      carve(cStart + 2, 5, 14, 16); // grand deep-reef trench!
      // Mid-trench coral rock island creating high & low swim routes
      for (let r = 10; r < 12; r += 1) {
        for (let c = cStart + 6; c < cStart + 12; c += 1) {
          grid[r][c] = 1;
        }
      }
      bubbleVents.push({
        id: `bv_${uid()}`,
        x: tx(cStart + 4),
        y: ty(21),
        height: 122,
      });
      chests.push({
        id: `oc_trench_clam_${uid()}`,
        x: tx(cStart + 9),
        y: ty(10),
        opened: false,
        reward: "potion",
        style: "clam",
      });
      pickups.push({ id: `oc_ac_${uid()}`, type: "acorn", x: tx(cStart + 8), y: ty(6) + 6, collected: false });
      pickups.push({ id: `oc_ac_${uid()}`, type: "acorn", x: tx(cStart + 11), y: ty(17), collected: false });
      enemies.push(spawnEnemy("shark", tx(cStart + 9), ty(7), { uid: uid(), patrolRange: 48 }));
      enemies.push(spawnEnemy("puffer_mine", tx(cStart + 13), ty(14), { uid: uid(), patrolRange: 18 }));
      enemies.push(spawnEnemy("crab", tx(cStart + 10), ty(21), { uid: uid(), patrolRange: 38 }));
      enemies.push(spawnEnemy("carnivorous_anemone", tx(cStart + 7), ty(21), { uid: uid(), patrolRange: 0 }));
      scenery.push({ kind: "kelp", x: tx(cStart + 3), y: ty(21), variant: 1 });
      scenery.push({ kind: "coral_fan", x: tx(cStart + 14), y: ty(21), variant: 1 });
      return;
    }

    // "coral_pillar_gauntlet": undulating reef-pillar swim maze with hidden Ghost-Ceiling potion pocket!
    carve(cStart, 11, 18, 4); // anchor corridor
    carve(cStart + 2, 11, 4, 10); // drop shaft
    carve(cStart + 2, 17, 13, 4); // deep seabed bypass
    carve(cStart + 11, 5, 4, 16); // rising coral chimney
    carve(cStart + 5, 5, 10, 4); // upper reef crest
    // Hidden left upper alcove sealed behind translucent Ghost Blocks!
    carve(cStart + 1, 5, 4, 4);
    ghostBlocks.push({
      id: `oc_post_pillar_ghost_${uid()}`,
      x: tx(cStart + 5),
      y: ty(5),
      w: T,
      h: 4 * T,
      kind: "wall",
    });
    chests.push({
      id: `oc_pillar_clam_${uid()}`,
      x: tx(cStart + 2) + 8,
      y: ty(9),
      opened: false,
      reward: "acorn_cache",
      style: "clam",
    });
    spikes.push({ x: tx(cStart + 7), y: ty(21), w: 3 * T, h: 7, safeDir: -1 });
    bubbleVents.push({
      id: `bv_${uid()}`,
      x: tx(cStart + 13),
      y: ty(21),
      height: 118,
    });
    pickups.push({ id: `oc_ac_${uid()}`, type: "acorn", x: tx(cStart + 8), y: ty(18), collected: false });
    enemies.push(spawnEnemy("fatso_fish", tx(cStart + 9), ty(13), { uid: uid(), patrolRange: 44 }));
    enemies.push(spawnEnemy("glow_jelly", tx(cStart + 13), ty(11), { uid: uid(), patrolRange: 22 }));
    enemies.push(spawnEnemy("skeleton_piranha", tx(cStart + 9), ty(7), { uid: uid(), patrolRange: 34 }));
    enemies.push(spawnEnemy("puffer_mine", tx(cStart + 4), ty(16), { uid: uid(), patrolRange: 16 }));
    scenery.push({ kind: "kelp", x: tx(cStart + 3), y: ty(21), variant: 0 });
    scenery.push({ kind: "coral_fan", x: tx(cStart + 12), y: ty(21), variant: 0 });
  };

  buildPostModule(postModules[0], 126);
  buildPostModule(postModules[1], 144);

  // Lower Spike Spur tucked right below the Boss Arena approach (cols 158..161, rows 15..20)
  carve(158, 15, 4, 6);
  spikes.push({ x: tx(158) + 2, y: ty(21), w: 3 * T, h: 7, safeDir: -1 });

  // ==================== SECTION 6: STAGE BOSS ARENA (GULPER) & EXIT PORTAL ====================
  carve(162, 11, 1, 4); // entry doorway
  carve(163, 5, 21, 15); // spacious Grand Boss Cavern (cols 163..183, seabed row 20 = y 160)

  // Coral Entry Door slams shut behind Pip upon entering the Boss Cavern!
  doors.push({
    id: "boss_entry_door",
    x: tx(162),
    y: ty(11),
    w: T,
    h: 4 * T,
    style: "coral",
    open: true,
    openProgress: 1,
    closeOnZone: "boss",
  });

  const bossZone = {
    x: tx(163),
    y: ty(5),
    w: 21 * T,
    h: 15 * T,
    entered: false,
  };

  // Bubble Vent on left side of Boss Cavern for agile underwater evasion!
  bubbleVents.push({
    id: `bv_${uid()}`,
    x: tx(166),
    y: ty(20),
    height: 118,
  });

  const bossX = tx(177);
  enemies.push(
    spawnEnemy("gulper", bossX, ty(20), {
      id: "stage_boss",
      active: false,
      patrolRange: 64,
      arenaMinX: tx(165),
      arenaMaxX: tx(182),
    }),
  );

  // Swirling Stage Exit Portal appears on the far right seabed once Gulper is defeated!
  const portal = {
    x: tx(182) + 4,
    y: ty(20),
    unlocked: false,
    visible: false,
  };
  scenery.push({ kind: "kelp", x: tx(164) + 6, y: ty(20), variant: 1 });
  scenery.push({ kind: "coral_fan", x: tx(180), y: ty(20), variant: 1 });

  // ==================== MERGE SOLID CORAL-ROCK GRID INTO COMPACT RECTANGLES ====================
  const activeRuns = new Map(); // key "c0:c1" -> solid rect object
  for (let r = 0; r < rows; r += 1) {
    const rowRuns = new Map();
    let c = 0;
    while (c < cols) {
      if (grid[r][c] === 1) {
        const startC = c;
        while (c < cols && grid[r][c] === 1) c += 1;
        const key = `${startC}:${c}`;
        if (activeRuns.has(key)) {
          const prev = activeRuns.get(key);
          prev.h += T;
          rowRuns.set(key, prev);
        } else {
          const rect = {
            x: tx(startC),
            y: ty(r),
            w: (c - startC) * T,
            h: T,
            style: "coral_rock",
          };
          solids.push(rect);
          rowRuns.set(key, rect);
        }
      } else {
        c += 1;
      }
    }
    activeRuns.clear();
    for (const [k, v] of rowRuns.entries()) activeRuns.set(k, v);
  }

  const stageLength = cols * T;
  const maxHeroX = tx(183) + 10;

  return {
    stage: 3,
    theme: "ocean",
    name: "The Ocean",
    underwater: true,
    noSurfaceGround: true,
    seed: seed >>> 0,
    length: stageLength,
    maxHeroX,
    groundY,
    heroStartX,
    heroStartY,
    worldMinY: originY,
    worldMaxY: originY + rows * T,
    minibossMarkerX: minibossX,
    bossMarkerX: bossX,
    ambushZone,
    templeZone,
    secretRoom: null,
    bossZone,
    platforms,
    solids,
    floorGaps: [],
    waterZones: [],
    lavaZones: [],
    ladders: [],
    bubbleVents,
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

// ============================================================================
// STAGE 4: THE VOLCANO (Molten Caldera, Ladders, Lava Brick Dome & Big Rock)
// ============================================================================

const VOLCANO_CHUNKS = [
  "magma_stepping_stones",
  "iron_ladder_cliff",
  "rock_worm_ridge",
  "steam_vent_ascent",
  "caldera_lava_bridge",
  "ember_pillar_crossing",
];

function buildVolcanoChunk(ctx, kind, startX, difficulty) {
  const {
    rng,
    groundY,
    platforms,
    solids,
    floorGaps,
    lavaZones,
    ladders,
    springs,
    pickups,
    chests,
    enemies,
    scenery,
  } = ctx;
  const uid = () => {
    ctx.uid += 1;
    return ctx.uid;
  };
  const addLava = (x, w) => {
    floorGaps.push({ x, w });
    lavaZones.push({ x, y: groundY + 4, w, h: 24 });
  };
  const groundPool =
    difficulty === 0
      ? ["lava_worm", "cinder_imp", "lava_rock"]
      : ["lava_worm", "lava_rock", "cinder_imp", "magma_shell"];

  if (kind === "magma_stepping_stones") {
    addLava(startX + 12, 92);
    platforms.push({ x: startX + 20, y: groundY - 12, w: 24, h: 6, style: "volcanic" });
    platforms.push({ x: startX + 52, y: groundY - 24, w: 24, h: 6, style: "volcanic" });
    platforms.push({ x: startX + 82, y: groundY - 14, w: 20, h: 6, style: "volcanic" });
    enemies.push(spawnEnemy("lava_bubble", startX + 46, groundY + 2, { uid: uid(), patrolRange: 14 }));
    enemies.push(spawnEnemy("fire_bat", startX + 78, groundY - 52, { uid: uid(), patrolRange: 30 }));
    pickups.push({ id: `vac_${uid()}`, type: "acorn", x: startX + 64, y: groundY - 32, collected: false });
    enemies.push(spawnEnemy(pick(rng, groundPool), startX + 140, groundY, { uid: uid() }));
    scenery.push({ kind: "volcano_rock", x: startX + 158, y: groundY, variant: 0 });
    return 174;
  }

  if (kind === "iron_ladder_cliff") {
    solids.push({ x: startX + 28, y: groundY - 36, w: 72, h: 36, style: "volcanic_rock" });
    ladders.push({
      id: `vlad_${uid()}`,
      x: startX + 14,
      topY: groundY - 38,
      bottomY: groundY,
      w: 12,
    });
    chests.push({
      id: `vch_${uid()}`,
      x: startX + 56,
      y: groundY - 36,
      opened: false,
      reward: rng() < 0.5 ? "potion" : "acorn_cache",
    });
    enemies.push(
      spawnEnemy("lava_rock", startX + 82, groundY - 36, {
        uid: uid(),
        patrolRange: 18,
        arenaMinX: startX + 34,
        arenaMaxX: startX + 94,
      }),
    );
    addLava(startX + 106, 36);
    platforms.push({ x: startX + 114, y: groundY - 16, w: 22, h: 6, style: "volcanic" });
    enemies.push(spawnEnemy("cinder_imp", startX + 160, groundY, { uid: uid() }));
    return 178;
  }

  if (kind === "rock_worm_ridge") {
    solids.push({ x: startX + 14, y: groundY - 14, w: 46, h: 14, style: "volcanic_rock" });
    solids.push({ x: startX + 76, y: groundY - 22, w: 62, h: 22, style: "volcanic_rock" });
    enemies.push(
      spawnEnemy("lava_worm", startX + 36, groundY - 14, {
        uid: uid(),
        patrolRange: 14,
        arenaMinX: startX + 20,
        arenaMaxX: startX + 54,
      }),
    );
    enemies.push(spawnEnemy("rock_worm", startX + 106, groundY - 22, { uid: uid(), patrolRange: 0 }));
    platforms.push({ x: startX + 52, y: groundY - 44, w: 38, h: 6, style: "volcanic" });
    pickups.push({
      id: `vpk_${uid()}`,
      type: rng() < 0.45 ? "potion" : "acorn",
      x: startX + 71,
      y: groundY - 52,
      collected: false,
    });
    enemies.push(spawnEnemy("fire_bat", startX + 154, groundY - 46, { uid: uid(), patrolRange: 28 }));
    return 176;
  }

  if (kind === "steam_vent_ascent") {
    springs.push({ x: startX + 24, y: groundY, bounceTimer: 0, style: "steam_vent" });
    platforms.push({ x: startX + 44, y: groundY - 42, w: 46, h: 6, style: "volcanic" });
    platforms.push({ x: startX + 104, y: groundY - 56, w: 48, h: 6, style: "volcanic" });
    chests.push({
      id: `vch_${uid()}`,
      x: startX + 128,
      y: groundY - 56,
      opened: false,
      reward: "potion",
    });
    enemies.push(spawnEnemy("cinder_imp", startX + 66, groundY - 42, { uid: uid(), patrolRange: 14 }));
    enemies.push(spawnEnemy("magma_shell", startX + 98, groundY, { uid: uid(), patrolRange: 30 }));
    enemies.push(spawnEnemy("lava_worm", startX + 156, groundY, { uid: uid() }));
    return 178;
  }

  if (kind === "caldera_lava_bridge") {
    addLava(startX + 18, 42);
    solids.push({ x: startX + 60, y: groundY - 10, w: 38, h: 30, style: "lava_brick" });
    addLava(startX + 98, 44);
    platforms.push({ x: startX + 28, y: groundY - 16, w: 22, h: 6, style: "volcanic" });
    platforms.push({ x: startX + 108, y: groundY - 16, w: 22, h: 6, style: "volcanic" });
    enemies.push(
      spawnEnemy("magma_shell", startX + 78, groundY - 10, {
        uid: uid(),
        patrolRange: 12,
        arenaMinX: startX + 64,
        arenaMaxX: startX + 94,
      }),
    );
    enemies.push(spawnEnemy("lava_bubble", startX + 118, groundY + 2, { uid: uid(), patrolRange: 14 }));
    pickups.push({ id: `vac_${uid()}`, type: "acorn", x: startX + 78, y: groundY - 30, collected: false });
    return 176;
  }

  // ember_pillar_crossing
  solids.push({ x: startX + 22, y: groundY - 22, w: 18, h: 22, style: "lava_brick" });
  solids.push({ x: startX + 68, y: groundY - 34, w: 20, h: 34, style: "lava_brick" });
  solids.push({ x: startX + 116, y: groundY - 20, w: 18, h: 20, style: "lava_brick" });
  addLava(startX + 40, 28);
  addLava(startX + 88, 28);
  pickups.push({ id: `vac_${uid()}`, type: "acorn", x: startX + 78, y: groundY - 42, collected: false });
  enemies.push(spawnEnemy("fire_bat", startX + 102, groundY - 56, { uid: uid(), patrolRange: 28 }));
  enemies.push(spawnEnemy("rock_worm", startX + 154, groundY, { uid: uid(), patrolRange: 0 }));
  return 174;
}

export function generateVolcanoStage(seed = 4) {
  const rng = createSeededRng(seed);
  const groundY = WORLD_CONFIG.groundY;
  const platforms = [];
  const solids = [];
  const floorGaps = [];
  const lavaZones = [];
  const ladders = [];
  const ghostBlocks = [];
  const oneWayWalls = [];
  const doors = [];
  const springs = [];
  const spikes = [];
  const pickups = [];
  const chests = [];
  const enemies = [];
  const scenery = [];

  const ctx = {
    rng,
    groundY,
    platforms,
    solids,
    floorGaps,
    lavaZones,
    ladders,
    springs,
    pickups,
    chests,
    enemies,
    scenery,
    uid: 1,
  };

  const addLava = (x, w) => {
    floorGaps.push({ x, w });
    lavaZones.push({ x, y: groundY + 4, w, h: 24 });
  };

  // ==================== 1. CONSISTENT SKETCH INTRO (x = 0 .. 468) ====================
  scenery.push({ kind: "volcano_rock", x: 16, y: groundY, variant: 0 });
  scenery.push({ kind: "sign", x: 46, y: groundY, variant: 0 });

  // Lava Pool #1 -> volcanic arch mound -> Lava Pool #2
  addLava(74, 34);
  platforms.push({ x: 82, y: groundY - 14, w: 18, h: 6, style: "volcanic" });
  solids.push({ x: 112, y: groundY - 12, w: 62, h: 12, style: "volcanic_rock" });
  solids.push({ x: 124, y: groundY - 20, w: 38, h: 8, style: "volcanic_rock" });
  enemies.push(spawnEnemy("lava_bubble", 91, groundY + 2, { uid: ++ctx.uid, patrolRange: 10 }));
  enemies.push(
    spawnEnemy("lava_worm", 142, groundY - 20, {
      uid: ++ctx.uid,
      patrolRange: 12,
      arenaMinX: 128,
      arenaMaxX: 158,
    }),
  );
  addLava(180, 40);
  platforms.push({ x: 190, y: groundY - 12, w: 20, h: 6, style: "volcanic" });

  // Hidden Underground Vault ("ghost blocks" -> "chest" -> "ladder to climb out")
  const secX = 242;
  const secW = 114;
  const secFloorY = groundY + 54;
  const dropX = secX + 38;
  const dropW = 24;
  const exitX = secX + secW - 22;
  const exitW = 16;

  floorGaps.push({ x: dropX, w: dropW });
  floorGaps.push({ x: exitX, w: exitW });
  ghostBlocks.push({ id: "volcano_ghost_entry", x: dropX, y: groundY, w: dropW, h: 8, kind: "drop" });
  // One-way cap over the ladder exit shaft so Pip steps cleanly out onto the surface
  platforms.push({ x: exitX, y: groundY, w: exitW, h: 6, style: "ghost_return" });

  solids.push({ x: secX - 8, y: groundY + 8, w: 10, h: secFloorY - (groundY + 8) + 16, style: "underground_basalt" });
  solids.push({ x: secX + secW, y: groundY + 8, w: 10, h: secFloorY - (groundY + 8) + 16, style: "underground_basalt" });
  solids.push({ x: secX + 2, y: groundY + 8, w: dropX - (secX + 2), h: 10, style: "underground_basalt" });
  solids.push({ x: dropX + dropW, y: groundY + 8, w: exitX - (dropX + dropW), h: 10, style: "underground_basalt" });
  solids.push({ x: secX - 8, y: secFloorY, w: secW + 18, h: 18, style: "underground_basalt" });

  chests.push({
    id: "secret_potion_chest",
    x: secX + 26,
    y: secFloorY,
    opened: false,
    reward: "potion_bundle",
  });
  pickups.push({ id: `vsec_ac_${++ctx.uid}`, type: "acorn", x: secX + 62, y: secFloorY - 8, collected: false });
  ladders.push({
    id: "volcano_vault_exit_ladder",
    x: exitX + 2,
    topY: groundY - 2,
    bottomY: secFloorY,
    w: 12,
  });

  // Sky-Ladder Spire ("ladder" + high "chest" via floating stepping slabs)
  const spireX = 376;
  platforms.push({ x: spireX + 4, y: groundY - 18, w: 22, h: 5, style: "volcanic" });
  platforms.push({ x: spireX + 18, y: groundY - 36, w: 22, h: 5, style: "volcanic" });
  platforms.push({ x: spireX + 4, y: groundY - 54, w: 22, h: 5, style: "volcanic" });
  platforms.push({ x: spireX + 16, y: groundY - 70, w: 22, h: 5, style: "volcanic" });
  ladders.push({
    id: "volcano_sky_chest_ladder",
    x: spireX + 20,
    topY: groundY - 114,
    bottomY: groundY - 70,
    w: 12,
  });
  platforms.push({ x: spireX + 32, y: groundY - 112, w: 48, h: 6, style: "volcanic" });
  chests.push({
    id: "volcano_sky_chest",
    x: spireX + 58,
    y: groundY - 112,
    opened: false,
    reward: "potion",
  });
  enemies.push(spawnEnemy("fire_bat", spireX + 56, groundY - 52, { uid: ++ctx.uid, patrolRange: 26 }));

  // ==================== 2. PROCEDURAL VOLCANIC APPROACH (5 shuffled chunks) ====================
  const chosenChunks = shuffle(rng, VOLCANO_CHUNKS).slice(0, 5);
  let cursorX = 468;
  for (let i = 0; i < chosenChunks.length; i += 1) {
    const diff = i < 2 ? 0 : 1;
    cursorX += buildVolcanoChunk(ctx, chosenChunks[i], cursorX, diff) + randInt(rng, 10, 16);
  }

  // ==================== 3. LAVA BRICK MINIBOSS ARENA (Consistent with sketch) ====================
  const mbX = Math.max(1410, cursorX + 14);
  const mbW = 248;
  const mbTopY = groundY - 96;
  const mbDoorH = 30;
  const mbEntryTop = groundY - 36;

  // Enclosed roofed Lava Brick dome (roof blocks falling lava rocks!)
  solids.push({ x: mbX, y: mbTopY, w: mbW, h: 16, style: "lava_brick" });
  solids.push({ x: mbX, y: mbTopY + 16, w: 16, h: mbEntryTop - (mbTopY + 16), style: "lava_brick" });
  solids.push({
    x: mbX + mbW - 16,
    y: mbTopY + 16,
    w: 16,
    h: groundY - mbDoorH - (mbTopY + 16),
    style: "lava_brick",
  });

  // Left entrance One-Way Wall (safe entry lip mbX..mbX+20 before left lava pit!)
  oneWayWalls.push({
    id: "temple_entrance",
    x: mbX + 4,
    y: mbEntryTop,
    w: 8,
    h: groundY - mbEntryTop,
    allowDir: 1,
  });

  // Signature sketch floor: Left lava pit + Central basalt battle island + Right lava pit!
  addLava(mbX + 20, 26);
  solids.push({ x: mbX + 46, y: groundY - 4, w: mbW - 92, h: 24, style: "volcanic_rock" });
  addLava(mbX + mbW - 46, 26);

  // Mid-height dodge platform inside dome
  platforms.push({ x: mbX + 96, y: groundY - 38, w: 54, h: 6, style: "volcanic" });

  // Right locked exit door ("door opens when miniboss is killed")
  doors.push({
    id: "temple_exit_door",
    x: mbX + mbW - 16,
    y: groundY - mbDoorH,
    w: 16,
    h: mbDoorH,
    style: "lava_brick",
    open: false,
    openProgress: 0,
    unlockOnEnemyId: "temple_miniboss",
  });

  const templeZone = {
    x: mbX,
    y: mbTopY,
    w: mbW,
    h: groundY - mbTopY,
    style: "lava_brick",
    blocksFallingRocks: true,
    entered: false,
  };

  const minibossX = mbX + 148;
  enemies.push(
    spawnEnemy("bigback_lava_worm", minibossX, groundY - 4, {
      id: "temple_miniboss",
      active: false,
      state: "slither",
      patrolRange: 48,
      arenaMinX: mbX + 68,
      arenaMaxX: mbX + mbW - 68,
    }),
  );

  // ==================== 4. POST-MINIBOSS VOLCANIC GAUNTLET (~1,400 px, matching Start->Miniboss!) ====================
  let postX = mbX + mbW;
  // Sketch's wide stepping-stone lava crossing right outside the miniboss exit door
  addLava(postX + 14, 72);
  platforms.push({ x: postX + 22, y: groundY - 12, w: 22, h: 6, style: "volcanic" });
  platforms.push({ x: postX + 54, y: groundY - 18, w: 22, h: 6, style: "volcanic" });
  enemies.push(spawnEnemy("lava_bubble", postX + 48, groundY + 2, { uid: ++ctx.uid, patrolRange: 14 }));
  pickups.push({ id: `vpost_ac_${++ctx.uid}`, type: "acorn", x: postX + 65, y: groundY - 28, collected: false });
  postX += 104;

  // Full 6-chunk randomized volcanic gauntlet + mid-gauntlet Ladder Supply Outpost (~1,300+ px)
  const postChunksA = shuffle(rng, VOLCANO_CHUNKS).slice(0, 3);
  for (const ch of postChunksA) {
    postX += buildVolcanoChunk(ctx, ch, postX, 1) + randInt(rng, 10, 16);
  }

  // Mid-gauntlet Obsidian Ladder Outpost (potion chest + steam vent high road!)
  solids.push({ x: postX + 18, y: groundY - 42, w: 78, h: 42, style: "volcanic_rock" });
  ladders.push({
    id: `vpost_lad_${++ctx.uid}`,
    x: postX + 4,
    topY: groundY - 44,
    bottomY: groundY,
    w: 12,
  });
  chests.push({
    id: `vpost_ch_${++ctx.uid}`,
    x: postX + 56,
    y: groundY - 42,
    opened: false,
    reward: "potion_bundle",
  });
  enemies.push(
    spawnEnemy("rock_worm", postX + 82, groundY - 42, { uid: ++ctx.uid, patrolRange: 0 }),
  );
  addLava(postX + 102, 46);
  platforms.push({ x: postX + 114, y: groundY - 20, w: 24, h: 6, style: "volcanic" });
  enemies.push(spawnEnemy("fire_bat", postX + 124, groundY - 58, { uid: ++ctx.uid, patrolRange: 30 }));
  postX += 164;

  const postChunksB = shuffle(rng, VOLCANO_CHUNKS).slice(0, 3);
  for (const ch of postChunksB) {
    postX += buildVolcanoChunk(ctx, ch, postX, 1) + randInt(rng, 10, 16);
  }

  // ==================== 5. BIG ROCK BOSS ARENA & PORTAL ====================
  const bossX = postX + 16;
  const bossW = 268;
  const bossFloorY = groundY;

  oneWayWalls.push({
    id: "boss_arena_entry",
    x: bossX,
    y: groundY - 68,
    w: 8,
    h: 68,
    allowDir: 1,
  });

  floorGaps.push({ x: bossX, w: bossW + 64 });
  solids.push({ x: bossX - 4, y: bossFloorY, w: bossW + 4, h: 30, style: "boss_obsidian" });
  platforms.push({ x: bossX + 36, y: bossFloorY - 34, w: 40, h: 6, style: "volcanic" });
  platforms.push({ x: bossX + 162, y: bossFloorY - 34, w: 40, h: 6, style: "volcanic" });

  const bossZone = {
    x: bossX,
    y: bossFloorY - 78,
    w: bossW,
    h: 86,
    entered: false,
  };

  const bossMarkerX = bossX + 168;
  enemies.push(
    spawnEnemy("big_rock", bossMarkerX, bossFloorY, {
      id: "stage_boss",
      active: false,
      state: "normal",
      patrolRange: 64,
      arenaMinX: bossX + 36,
      arenaMaxX: bossX + bossW - 44,
    }),
  );

  const portal = {
    x: bossX + bossW - 18,
    y: bossFloorY,
    unlocked: false,
    visible: false,
  };

  // Right lava edge beyond arena so Pip stays safely in bounds
  const rightEdgeX = bossX + bossW;
  lavaZones.push({ x: rightEdgeX, y: groundY + 4, w: 68, h: 24 });

  const stageLength = rightEdgeX + 64;
  const maxHeroX = rightEdgeX - 6;

  return {
    stage: 4,
    theme: "volcano",
    name: "The Volcano",
    fallingLavaRocks: true,
    seed: seed >>> 0,
    length: stageLength,
    maxHeroX,
    groundY,
    worldMinY: -136,
    worldMaxY: 184,
    minibossMarkerX: minibossX,
    bossMarkerX,
    templeZone,
    secretRoom: { x: secX, y: groundY + 8, w: secW, h: secFloorY - (groundY + 8), style: "volcano" },
    bossZone,
    platforms,
    solids,
    floorGaps,
    waterZones: [],
    lavaZones,
    ladders,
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

export function generateStage(stageNum = 1, seed = 1) {
  if (stageNum === 2) {
    return generateForestStage(seed);
  }
  if (stageNum === 3) {
    return generateOceanStage(seed);
  }
  if (stageNum === 4) {
    return generateVolcanoStage(seed);
  }
  return generateGrasslandStage(seed);
}
