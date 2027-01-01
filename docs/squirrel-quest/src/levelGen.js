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
    fireArrowOnly: Boolean(spec.fireArrowOnly),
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
    burnTimer: 0,
    burnTickTimer: 0,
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
  platforms.push({ x: bossX + 36, y: bossFloorY - 26, w: 40, h: 6, style: "volcanic" });
  platforms.push({ x: bossX + 162, y: bossFloorY - 26, w: 40, h: 6, style: "volcanic" });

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

/**
 * Generates Stage 5: The Mine — a dark, lantern-lit 3-floor underground cavern
 * strictly matching Branden's stitched 3-floor blueprint with a guaranteed
 * single-path progression through all 3 Wiggle Worm phases before the Boss Lair:
 *
 *   1. F1 Start -> mandatory C4 satchel -> optional sword-breakable 5-chest cavern
 *      -> Elevator #1 up to F2 Lower
 *   2. F2 Lower -> optional Ghost Wall (2 chests), breakable chest alcoves, 5s TNT Pit #1,
 *      optional Skull-Sign Trap Elevator (ceiling spikes -> 5 DMG + respawn before lift)
 *      -> Breakable floor block covering ladder down to F1 Mid
 *   3. F1 Mid -> Mineable Wall -> One-Way Wall -> Wiggle Worm Phase 1 -> Boss Gate #1
 *      -> Ladder straight up to F2 Upper Return Gallery (walled off from F2 Lower!)
 *   4. F2 Upper Return Gallery (Right -> Left) -> Far-Left Ladder up to F3 Left
 *   5. F3 Left -> One-Way Wall -> Wiggle Worm Phase 2 -> Boss Gate #2 -> C4 Ground
 *      (dotted C4 outline -> auto-plant & blast!) -> Spike Pit -> Vertical Shaft
 *      -> Grand Central Ladder down to F1 Right
 *   6. F1 Right -> TNT Pit #2 + chest fork -> Elevator #3 up to F2 Upper -> Timber ramp to F3
 *   7. F3 Mid-Right -> One-Way Wall -> 2s Unstable Earth Bridge (sealed Boss Barrier on right!)
 *      -> Pip drops cleanly through the crumbling floor to F1 4-Chest Vault
 *   8. F1 Far-Right -> 4 Chests -> One-Way Wall -> Wiggle Worm Phase 3 (Last Stand!)
 *      -> Boss Gate #3 -> Soaring Boss Ladder up to F3 Far-Right Boss Lair
 *   9. F3 Far-Right -> One-Way Wall -> The Squirrel God of Infection -> Portal!
 */
export function generateMineStage(seed = 1) {
  const rng = createSeededRng(seed);
  let uid = 0;
  const nextUid = () => ++uid;

  // 3 stacked underground cavern floors + Upper F2 Return Gallery
  const F3_Y = 104;     // Floor 3 surface (ceiling at y = 12)
  const F2_UP_Y = 176;  // Floor 2 Upper Return Gallery (ceiling at y = 118)
  const F2_Y = 272;     // Floor 2 Lower Main Tunnel (ceiling at y = 188)
  const F1_Y = 368;     // Floor 1 Bottom Floor (ceiling at y = 286)
  const WORLD_W = 2070;
  const WORLD_H = 388;

  const solids = [];
  const platforms = [];
  const breakableWalls = []; // sword-breakable cracked mine walls & C4 ground
  const ghostBlocks = [];
  const elevators = [];
  const ladders = [];
  const tntPads = [];
  const unstableFloors = [];
  const oneWayWalls = [];
  const doors = [];
  const spikes = [];
  const pickups = [];
  const chests = [];
  const enemies = [];
  const scenery = [];
  const lanterns = [];

  const addSolid = (x, y, w, h, style = "mine_rock") => {
    solids.push({ x, y, w, h, style });
  };

  // ==================== OUTER CAVERN BOUNDARIES ====================
  addSolid(0, 0, WORLD_W, 12, "mine_rock");             // Top cavern ceiling
  addSolid(0, F1_Y, WORLD_W, 24, "mine_rock");          // Floor 1 bedrock
  addSolid(0, 0, 12, WORLD_H, "mine_rock");             // Left cavern boundary
  addSolid(WORLD_W - 14, 0, 14, WORLD_H, "mine_rock");  // Right cavern boundary

  // ==================== FLOOR 3 SLABS (y = 104..118) ====================
  // Hatch at x = 14..42 for Far-Left F2-Upper -> F3 Ladder
  addSolid(42, F3_Y, 890, 14, "mine_rock");             // F3 Left + Wiggle #2 + C4 + Spikes + Shaft
  // Hatch at x = 932..962 for Grand Central Ladder (F3 -> F1)
  addSolid(962, F3_Y, 236, 14, "mine_rock");            // F3 central divider slab (x=962..1198)
  // Wide open hatch at x = 1198..1278 for Elevator #3 timber ramp ascent onto F3 (full headroom!)
  addSolid(1278, F3_Y, 36, 14, "mine_rock");            // Pre-Unstable bridge ledge (1278..1314)
  // NOTE: x = 1314..1474 is 2-second UNSTABLE EARTH BRIDGE (open chute underneath!)
  addSolid(1474, F3_Y, 258, 14, "mine_rock");           // Between drop chute & Boss Ladder
  // Hatch at x = 1732..1764 for Soaring Boss Ladder (F1 -> F3)
  addSolid(1764, F3_Y, WORLD_W - 1764, 14, "mine_boss"); // Boss Lair Floor!

  // ==================== FLOOR 2 UPPER RETURN GALLERY SLABS (y = 176..188) ====================
  // Completely separates F2 Upper Return Gallery (East->West) from F2 Lower so Pip CANNOT sequence-break!
  addSolid(12, F2_UP_Y, 894, 12, "mine_rock");          // x = 12..906 (far-left F3 ladder rests on this!)
  // Hatch at x = 906..934 for Wiggle #1 Exit Ladder (F1 -> F2 Upper!)
  // Shaft wall at x = 934 separates Wiggle #1 Exit Ladder from Grand Central Ladder!
  addSolid(962, F2_UP_Y, 170, 12, "mine_rock");         // x = 962..1132
  // Hatch at x = 1132..1168 for Elevator #3 (F1 -> F2 Upper!)
  addSolid(1168, F2_UP_Y, 146, 12, "mine_rock");        // x = 1168..1314 (landing + timber ramp to F3)
  // NOTE: x = 1314..1474 is OPEN DROP CHUTE from F3 Unstable Earth straight to F1!
  addSolid(1474, F2_UP_Y, 258, 12, "mine_rock");        // x = 1474..1732
  // Hatch at x = 1732..1764 for Soaring Boss Ladder
  addSolid(1764, F2_UP_Y, WORLD_W - 1764, 12, "mine_rock");

  // ==================== FLOOR 2 LOWER MAIN TUNNEL SLABS (y = 272..286) ====================
  addSolid(12, F2_Y, 120, 14, "mine_rock");             // F2 Left ghost-wall 2-chest alcove
  // Hatch at x = 132..166 for Elevator #1 (F1 -> F2 Lower!)
  addSolid(166, F2_Y, 428, 14, "mine_rock");            // F2 Main Tunnel + TNT #1 + Trap Lift base
  // Hatch at x = 594..626 covered by BREAKABLE FLOOR BLOCK (ladder underneath down to F1 Mid!)
  addSolid(626, F2_Y, 280, 14, "mine_rock");            // Right of breakable floor hatch
  // Hatch at x = 906..934 for Wiggle #1 Exit Ladder (walled shaft passing through F2 Lower!)
  // Hatch at x = 934..962 for Grand Central Ladder (walled shaft passing through F2 Lower!)
  addSolid(962, F2_Y, 170, 14, "mine_rock");
  // Hatch at x = 1132..1168 for Elevator #3 shaft
  addSolid(1168, F2_Y, 146, 14, "mine_rock");
  // Open drop chute x = 1314..1474!
  addSolid(1474, F2_Y, 258, 14, "mine_rock");
  // Hatch at x = 1732..1764 for Soaring Boss Ladder
  addSolid(1764, F2_Y, WORLD_W - 1764, 14, "mine_rock");

  // ==================== VERTICAL CAVERN WALLS (ENFORCING STRICT SINGLE-PATH PROGRESSION!) ====================
  // 1. F1 Start vs F1 Mid divider (blocks walking straight from Start 5-chest cavern to Wiggle #1!)
  addSolid(398, F2_Y + 14, 16, F1_Y - (F2_Y + 14), "mine_rock");
  // 2. F2 Lower right seal (blocks walking past the Breakable Floor Ladder into shafts!)
  addSolid(638, F2_UP_Y + 12, 16, F2_Y - (F2_UP_Y + 12), "mine_rock");
  // 3. Walled shafts for Wiggle #1 Exit Ladder (x=906..934) & Grand Central Ladder (x=934..962)
  addSolid(894, F2_UP_Y + 12, 12, F2_Y - (F2_UP_Y + 12), "mine_rock"); // Left of Wiggle #1 ladder in F2 Lower
  addSolid(930, F2_UP_Y + 12, 8, F1_Y - (F2_UP_Y + 12), "mine_rock");  // Divider between Wiggle #1 ladder & Central ladder!
  addSolid(930, F3_Y + 14, 8, F2_UP_Y - (F3_Y + 14), "mine_rock");     // Seals F2 Upper right end from Central ladder!
  addSolid(962, F3_Y + 14, 12, F2_Y - (F3_Y + 14), "mine_rock");       // Right wall of Grand Central Ladder shaft
  // 4. F3 divider wall separating Central Shaft from Elevator #3 upper ramp (forces descent to F1 Right!)
  addSolid(968, 12, 16, F3_Y - 12, "mine_rock");
  // 5. F1 divider separating TNT #2 / Elevator #3 corridor from the 4-Chest Vault!
  addSolid(1300, F2_Y + 14, 14, F1_Y - (F2_Y + 14), "mine_rock");
  // 6. Drop Chute walls framing F2 (guides falling Pip cleanly from F3 Unstable Earth into F1 4-Chest Vault!)
  addSolid(1300, F3_Y + 14, 14, F2_Y - (F3_Y + 14), "mine_rock");
  addSolid(1474, F3_Y + 14, 14, F2_Y - (F3_Y + 14), "mine_rock");
  // 7. SEALED BOSS BARRIER WALL right after F3 Unstable Earth (no way forward on F3 -> MUST fall!)
  addSolid(1474, 12, 18, F3_Y - 12, "mine_sealed");
  // 8. Soaring Boss Ladder shaft walls (x = 1732..1764) isolating the final climb to Boss Lair!
  addSolid(1720, F3_Y + 14, 12, F2_Y - (F3_Y + 14), "mine_rock");
  addSolid(1764, F3_Y + 14, 12, F1_Y - (F3_Y + 14), "mine_rock");
  // 9. F1 right seal past Boss Ladder
  addSolid(1764, F2_Y + 14, 16, F1_Y - (F2_Y + 14), "mine_rock");

  // ==================== 1. FLOOR 1 START, MANDATORY C4 & SECRET 5-CHEST CAVERN ====================
  const heroStartX = 34;
  const heroStartY = F1_Y;

  // Mandatory C4 Item right in front of Start (hard to miss on the way to Elevator #1!)
  pickups.push({
    id: "mine_c4_item",
    type: "c4",
    x: 84,
    y: F1_Y - 12,
    collected: false,
  });

  // Elevator #1 (F1 -> F2 Lower)
  elevators.push({
    id: "mine_elev_1",
    x: 134,
    w: 30,
    h: 6,
    y: F1_Y - 6,
    yBottom: F1_Y - 6,
    yTop: F2_Y,
    state: "idle_bottom",
    pauseTimer: 0,
    trap: false,
  });

  // Sword-breakable Mineable Wall guarding the 5-Chest Secret Cavern!
  breakableWalls.push({
    id: "mine_wall_vault",
    x: 178,
    y: F2_Y + 14,
    w: 16,
    h: F1_Y - (F2_Y + 14),
    hp: 3,
    maxHp: 3,
    kind: "mineable",
    broken: false,
    hurtTimer: 0,
  });

  // Secret 5-Chest Cavern shelves + spike & ladder spur
  platforms.push({ x: 214, y: F1_Y - 26, w: 62, h: 6, style: "mine_wood" });
  platforms.push({ x: 288, y: F1_Y - 46, w: 66, h: 6, style: "mine_wood" });
  platforms.push({ x: 216, y: F1_Y - 52, w: 48, h: 6, style: "mine_wood" });
  chests.push(
    { id: `mch_${nextUid()}`, x: 228, y: F1_Y - 26, opened: false, reward: "acorn_cache", style: "wood" },
    { id: `mch_${nextUid()}`, x: 256, y: F1_Y - 26, opened: false, reward: "potion", style: "wood" },
    { id: `mch_${nextUid()}`, x: 304, y: F1_Y - 46, opened: false, reward: "acorn_cache", style: "wood" },
    { id: `mch_${nextUid()}`, x: 336, y: F1_Y - 46, opened: false, reward: "potion", style: "wood" },
    { id: `mch_${nextUid()}`, x: 238, y: F1_Y - 52, opened: false, reward: "acorn_cache", style: "wood" },
  );
  spikes.push({ x: 326, y: F1_Y, w: 30, h: 7, safeDir: -1 });
  ladders.push({ id: `mlad_${nextUid()}`, x: 368, topY: F1_Y - 48, bottomY: F1_Y, w: 12 });
  pickups.push({ id: `mac_${nextUid()}`, type: "acorn", x: 374, y: F1_Y - 56, collected: false });

  // ==================== 2. FLOOR 2 LOWER (GHOST WALL, TNT #1, SKULL TRAP ELEVATOR & BREAKABLE FLOOR) ====================
  // Shimmering Ghost Wall on F2 Left hiding 2-Chest Secret Room
  ghostBlocks.push({
    id: "mine_f2_ghost_wall",
    x: 96,
    y: F2_UP_Y + 12,
    w: 12,
    h: F2_Y - (F2_UP_Y + 12),
  });
  chests.push(
    { id: `mch_${nextUid()}`, x: 40, y: F2_Y, opened: false, reward: "potion", style: "wood" },
    { id: `mch_${nextUid()}`, x: 70, y: F2_Y, opened: false, reward: "acorn_cache", style: "wood" },
  );

  // Mineable Wall guarding a F2 side treasure shelf
  platforms.push({ x: 200, y: F2_Y - 26, w: 54, h: 6, style: "mine_wood" });
  breakableWalls.push({
    id: "mine_wall_f2_chest",
    x: 202,
    y: F2_Y - 62,
    w: 14,
    h: 36,
    hp: 2,
    maxHp: 2,
    kind: "mineable",
    broken: false,
    hurtTimer: 0,
  });
  chests.push({ id: `mch_${nextUid()}`, x: 234, y: F2_Y - 26, opened: false, reward: "acorn_cache", style: "wood" });

  // TNT Pit #1 (5-second fuse -> 50 HP explosion!) with escape ladder
  tntPads.push({
    id: "mine_tnt_1",
    x: 286,
    y: F2_Y - 6,
    w: 52,
    h: 6,
    state: "armed", // "armed" | "counting" | "exploded" | "cooldown"
    timer: 0,
    lastBeepSec: 6,
  });
  platforms.push({ x: 294, y: F2_Y - 38, w: 38, h: 6, style: "mine_wood" });
  ladders.push({ id: `mlad_${nextUid()}`, x: 348, topY: F2_Y - 40, bottomY: F2_Y, w: 12 });
  pickups.push({ id: `mac_${nextUid()}`, type: "acorn", x: 312, y: F2_Y - 48, collected: false });

  // Skull-and-Crossbones Warning Sign right before the Trap Elevator!
  scenery.push({ kind: "skull_sign", x: 458, y: F2_Y });
  elevators.push({
    id: "mine_elev_trap",
    x: 486,
    w: 30,
    h: 6,
    y: F2_Y - 6,
    yBottom: F2_Y - 6,
    yTop: F2_UP_Y + 26,
    state: "idle_bottom",
    pauseTimer: 0,
    trap: true,
    respawnX: 456,
    respawnY: F2_Y,
  });
  // Ceiling Spikes at the top of the Trap Elevator shaft -> 5 DMG + respawn right before entering elevator!
  spikes.push({
    x: 482,
    y: F2_UP_Y + 12,
    w: 38,
    h: 9,
    ceiling: true,
    trapRespawnX: 456,
    trapRespawnY: F2_Y,
  });

  // Vertical sword-breakable wall guarding the ladder shaft down to Floor 1 Mid!
  breakableWalls.push({
    id: "mine_wall_f2_ladder",
    x: 576,
    y: F2_UP_Y + 12,
    w: 16,
    h: F2_Y - (F2_UP_Y + 12),
    hp: 2,
    maxHp: 2,
    kind: "mineable",
    broken: false,
    hurtTimer: 0,
  });
  ladders.push({ id: `mlad_f2_f1`, x: 604, topY: F2_Y, bottomY: F1_Y, w: 12 });

  // Procedural F2 Lower enemies (free to walk onto stopped elevators AND across TNT Pit #1!)
  const f2LowerPool = ["mine_blob", "mine_parasite", "infected_miner", "infected_beetle"];
  enemies.push(
    spawnEnemy(pick(rng, ["mine_blob", "mine_parasite"]), 224 + randInt(rng, -12, 12), F2_Y, {
      uid: nextUid(),
      arenaMinX: 114,
      arenaMaxX: 356,
    }),
    spawnEnemy(pick(rng, f2LowerPool), 430 + randInt(rng, -12, 12), F2_Y, {
      uid: nextUid(),
      arenaMinX: 260,
      arenaMaxX: 568,
    }),
    spawnEnemy(pick(rng, ["hunk_o_coal", "infected_miner"]), 536 + randInt(rng, -8, 8), F2_Y, {
      uid: nextUid(),
      arenaMinX: 460,
      arenaMaxX: 568,
    }),
  );

  // ==================== 3. FLOOR 1 MID — WIGGLE WORM PHASE 1 ARENA ====================
  breakableWalls.push({
    id: "mine_wall_pre_wiggle1",
    x: 636,
    y: F2_Y + 14,
    w: 16,
    h: F1_Y - (F2_Y + 14),
    hp: 2,
    maxHp: 2,
    kind: "mineable",
    broken: false,
    hurtTimer: 0,
  });

  oneWayWalls.push({
    id: "mine_wiggle1_entry",
    x: 676,
    y: F2_Y + 14,
    w: 8,
    h: F1_Y - (F2_Y + 14),
    allowDir: 1,
  });

  // Arena #1 Exit Door -> opens when Wiggle Worm Phase 1 is defeated!
  doors.push({
    id: "mine_wiggle1_door",
    x: 894,
    y: F1_Y - 46,
    w: 14,
    h: 46,
    style: "mine_iron",
    open: false,
    openProgress: 0,
    unlockOnEnemyId: "mine_miniboss_1",
  });
  addSolid(894, F2_Y + 14, 14, F1_Y - 46 - (F2_Y + 14), "mine_rock");

  // Wiggle Worm Phase 1 (Base HP + Jab & Haymaker Dash!)
  enemies.push(
    spawnEnemy("wiggle_worm", 812, F1_Y, {
      id: "mine_miniboss_1",
      name: "Wiggle Worm · Phase 1",
      phase: 1,
      hp: 165,
      maxHp: 165,
      attack: 14,
      active: false,
      state: "stalk",
      patrolRange: 54,
      arenaMinX: 696,
      arenaMaxX: 882,
    }),
  );

  // Tall Ladder climbing out of Wiggle Worm #1 straight up to Floor 2 Upper Return Gallery!
  ladders.push({ id: "mlad_wiggle1_up", x: 912, topY: F2_UP_Y, bottomY: F1_Y, w: 12 });

  // ==================== 4. FLOOR 2 UPPER RETURN GALLERY (EAST -> WEST) -> FAR-LEFT LADDER TO F3 ====================
  // Bonus chest along the F2 Upper Return Gallery
  chests.push({ id: `mch_${nextUid()}`, x: 740, y: F2_UP_Y, opened: false, reward: "potion", style: "wood" });
  pickups.push(
    { id: `mac_${nextUid()}`, type: "acorn", x: 520, y: F2_UP_Y - 12, collected: false },
    { id: `mac_${nextUid()}`, type: "acorn", x: 240, y: F2_UP_Y - 12, collected: false },
  );

  // Procedural patrols along the dark Upper F2 Return Gallery (including Crystal Bat & Spore Floater!)
  const f2UpperSlots = [
    { x: 810, air: false, pool: ["infected_beetle", "mine_blob"] },
    { x: 640, air: true, pool: ["crystal_bat", "spore_floater"] },
    { x: 460, air: false, pool: ["infected_miner", "hunk_o_coal"] },
    { x: 310, air: true, pool: ["spore_floater", "crystal_bat"] },
    { x: 165, air: false, pool: ["mine_parasite", "infected_beetle"] },
  ];
  for (const sl of f2UpperSlots) {
    const kind = pick(rng, sl.pool);
    const sx = sl.x + randInt(rng, -16, 16);
    enemies.push(
      spawnEnemy(kind, sx, sl.air ? F2_UP_Y - 26 : F2_UP_Y, {
        uid: nextUid(),
        arenaMinX: 60,
        arenaMaxX: 880,
        patrolRange: 44,
      }),
    );
  }

  // Far-Left Ladder ascending from F2 Upper Return Gallery up to Floor 3 Left!
  ladders.push({ id: "mlad_f2_f3", x: 22, topY: F3_Y, bottomY: F2_UP_Y, w: 12 });

  // ==================== 5. FLOOR 3 LEFT — WIGGLE WORM PHASE 2 & C4 GROUND ====================
  oneWayWalls.push({
    id: "mine_wiggle2_entry",
    x: 84,
    y: 12,
    w: 8,
    h: F3_Y - 12,
    allowDir: 1,
  });

  doors.push({
    id: "mine_wiggle2_door",
    x: 316,
    y: F3_Y - 46,
    w: 14,
    h: 46,
    style: "mine_iron",
    open: false,
    openProgress: 0,
    unlockOnEnemyId: "mine_miniboss_2",
  });
  addSolid(316, 12, 14, F3_Y - 46 - 12, "mine_rock");

  // Wiggle Worm Phase 2 ("The Wiggle Worm is Back!" — +HP & adds Seismic Uppercut!)
  enemies.push(
    spawnEnemy("wiggle_worm", 232, F3_Y, {
      id: "mine_miniboss_2",
      name: "Wiggle Worm · Phase 2",
      phase: 2,
      hp: 225,
      maxHp: 225,
      attack: 16,
      active: false,
      state: "stalk",
      patrolRange: 60,
      arenaMinX: 104,
      arenaMaxX: 304,
    }),
  );

  // C4 GROUND BLOCK right past Boss Gate #2 (dotted C4 outline -> auto-plant & countdown -> BOOM!)
  breakableWalls.push({
    id: "mine_c4_ground",
    x: 356,
    y: 12,
    w: 24,
    h: F3_Y - 12,
    hp: 99,
    maxHp: 99,
    kind: "c4",
    broken: false,
    c4Planted: false,
    c4Timer: 0,
    lastBeepSec: 4,
    outlineX: 344,
    outlineY: F3_Y - 14,
  });

  // Floor 3 Spike Pit (stepping timber platforms + climb-out ladder)
  spikes.push({ x: 404, y: F3_Y, w: 146, h: 7, safeDir: -1 });
  platforms.push(
    { x: 416, y: F3_Y - 22, w: 34, h: 6, style: "mine_wood" },
    { x: 464, y: F3_Y - 32, w: 36, h: 6, style: "mine_wood" },
    { x: 512, y: F3_Y - 22, w: 32, h: 6, style: "mine_wood" },
  );
  ladders.push({ id: `mlad_${nextUid()}`, x: 554, topY: F3_Y - 26, bottomY: F3_Y, w: 12 });
  pickups.push({ id: `mac_${nextUid()}`, type: "acorn", x: 482, y: F3_Y - 42, collected: false });

  // Floor 3 Mid Cavern & Vertical Stepping-Platform Shaft + Chest
  platforms.push(
    { x: 696, y: F3_Y - 22, w: 36, h: 6, style: "mine_wood" },
    { x: 744, y: F3_Y - 44, w: 38, h: 6, style: "mine_wood" },
    { x: 796, y: F3_Y - 24, w: 36, h: 6, style: "mine_wood" },
  );
  chests.push({ id: `mch_${nextUid()}`, x: 762, y: F3_Y - 44, opened: false, reward: "potion", style: "wood" });
  chests.push({ id: `mch_${nextUid()}`, x: 726, y: F3_Y, opened: false, reward: "acorn_cache", style: "wood" });

  // Procedural F3 enemies between Spike Pit and Grand Central Ladder
  enemies.push(
    spawnEnemy(pick(rng, ["hunk_o_coal", "infected_miner"]), 622 + randInt(rng, -12, 12), F3_Y, {
      uid: nextUid(),
      arenaMinX: 572,
      arenaMaxX: 688,
    }),
    spawnEnemy(pick(rng, ["crystal_bat", "spore_floater"]), 758, F3_Y - 62, {
      uid: nextUid(),
      arenaMinX: 686,
      arenaMaxX: 846,
      patrolRange: 40,
    }),
    spawnEnemy(pick(rng, ["infected_beetle", "mine_parasite"]), 876 + randInt(rng, -10, 10), F3_Y, {
      uid: nextUid(),
      arenaMinX: 826,
      arenaMaxX: 920,
    }),
  );

  // Grand Central Ladder descending from Floor 3 straight down to Floor 1 Right!
  ladders.push({ id: "mlad_central_down", x: 942, topY: F3_Y, bottomY: F1_Y, w: 12 });

  // ==================== 6. FLOOR 1 RIGHT — TNT #2, CHEST FORK & ELEVATOR #3 BACK TO F3 ====================
  tntPads.push({
    id: "mine_tnt_2",
    x: 988,
    y: F1_Y - 6,
    w: 54,
    h: 6,
    state: "armed",
    timer: 0,
    lastBeepSec: 6,
  });
  platforms.push({ x: 998, y: F1_Y - 36, w: 38, h: 6, style: "mine_wood" });
  chests.push({ id: `mch_${nextUid()}`, x: 1084, y: F1_Y, opened: false, reward: "potion", style: "wood" });
  enemies.push(
    spawnEnemy(pick(rng, ["mine_blob", "infected_beetle"]), 1072, F1_Y, {
      uid: nextUid(),
      arenaMinX: 970,
      arenaMaxX: 1200,
    }),
    spawnEnemy(pick(rng, ["spore_floater", "crystal_bat"]), 1218, F1_Y - 36, {
      uid: nextUid(),
      arenaMinX: 1170,
      arenaMaxX: 1290,
    }),
  );

  // Elevator #3: rides up from F1 Right -> F2 Upper landing -> stepped timber ramp onto F3!
  elevators.push({
    id: "mine_elev_3",
    x: 1136,
    w: 30,
    h: 6,
    y: F1_Y - 6,
    yBottom: F1_Y - 6,
    yTop: F2_UP_Y,
    state: "idle_bottom",
    pauseTimer: 0,
    trap: false,
  });

  // Stepped timber climb from F2 Upper (y = 176) up through wide F3 hatch (x = 1198..1278) onto F3 (y = 104)!
  platforms.push(
    { x: 1174, y: F2_UP_Y - 24, w: 34, h: 6, style: "mine_wood" },
    { x: 1212, y: F2_UP_Y - 48, w: 34, h: 6, style: "mine_wood" },
    { x: 1244, y: F3_Y + 4, w: 32, h: 6, style: "mine_wood" },
  );
  pickups.push({ id: `mac_${nextUid()}`, type: "acorn", x: 1228, y: F2_UP_Y - 58, collected: false });

  // ==================== 7. FLOOR 3 MID-RIGHT — 2-SECOND UNSTABLE EARTH COLLAPSE TRAP! ====================
  // One-way wall sits right at the edge of the collapsing bridge so there is no way back!
  oneWayWalls.push({
    id: "mine_unstable_entry",
    x: 1306,
    y: 12,
    w: 8,
    h: F3_Y - 12,
    allowDir: 1,
  });

  // 8 crumbling Unstable Earth tiles across x = 1314..1474 (each crumbles in 2.0s once stepped on!)
  const tileCount = 8;
  const tileW = 20;
  for (let i = 0; i < tileCount; i += 1) {
    unstableFloors.push({
      id: `mine_unstable_${i}`,
      x: 1314 + i * tileW,
      y: F3_Y,
      w: tileW,
      h: 12,
      state: "solid", // "solid" | "shaking" | "fallen"
      timer: 0,
      fallOffset: 0,
    });
  }

  // ==================== 8. FLOOR 1 4-CHEST VAULT & WIGGLE WORM PHASE 3 (LAST STAND!) ====================
  platforms.push(
    { x: 1326, y: F1_Y - 26, w: 54, h: 6, style: "mine_wood" },
    { x: 1396, y: F1_Y - 34, w: 58, h: 6, style: "mine_wood" },
  );
  chests.push(
    { id: `mch_${nextUid()}`, x: 1340, y: F1_Y - 26, opened: false, reward: "potion", style: "wood" },
    { id: `mch_${nextUid()}`, x: 1366, y: F1_Y - 26, opened: false, reward: "acorn_cache", style: "wood" },
    { id: `mch_${nextUid()}`, x: 1412, y: F1_Y - 34, opened: false, reward: "potion_bundle", style: "wood" },
    { id: `mch_${nextUid()}`, x: 1440, y: F1_Y - 34, opened: false, reward: "acorn_cache", style: "wood" },
  );

  oneWayWalls.push({
    id: "mine_wiggle3_entry",
    x: 1488,
    y: F2_Y + 14,
    w: 8,
    h: F1_Y - (F2_Y + 14),
    allowDir: 1,
  });

  doors.push({
    id: "mine_wiggle3_door",
    x: 1718,
    y: F1_Y - 46,
    w: 14,
    h: 46,
    style: "mine_iron",
    open: false,
    openProgress: 0,
    unlockOnEnemyId: "mine_miniboss_3",
  });
  addSolid(1718, F2_Y + 14, 14, F1_Y - 46 - (F2_Y + 14), "mine_rock");

  // Wiggle Worm Phase 3 ("Wiggle Worm's Last Stand!" — Highest HP + adds Spinning Wiggle Whirlwind!)
  enemies.push(
    spawnEnemy("wiggle_worm", 1624, F1_Y, {
      id: "mine_miniboss_3",
      name: "Wiggle Worm · Last Stand",
      phase: 3,
      hp: 285,
      maxHp: 285,
      attack: 18,
      active: false,
      state: "stalk",
      patrolRange: 66,
      arenaMinX: 1508,
      arenaMaxX: 1706,
    }),
  );

  // Soaring Boss Ladder climbing straight up from Wiggle Worm #3 (F1) into F3 Boss Lair!
  ladders.push({ id: "mlad_boss_climb", x: 1742, topY: F3_Y, bottomY: F1_Y, w: 12 });

  // ==================== 9. FLOOR 3 FAR-RIGHT — THE SQUIRREL GOD OF INFECTION BOSS LAIR & PORTAL ====================
  oneWayWalls.push({
    id: "boss_arena_entry",
    x: 1776,
    y: 12,
    w: 8,
    h: F3_Y - 12,
    allowDir: 1,
  });

  // Helpful elevated mine timbers inside Boss Arena for dodging Spore Cleaves & Spore Waves
  platforms.push(
    { x: 1814, y: F3_Y - 30, w: 40, h: 6, style: "mine_wood" },
    { x: 1942, y: F3_Y - 30, w: 40, h: 6, style: "mine_wood" },
  );

  const bossZone = {
    x: 1784,
    y: 12,
    w: 270,
    h: F3_Y - 12,
    entered: false,
  };

  const bossMarkerX = 1942;
  enemies.push(
    spawnEnemy("squirrel_god", bossMarkerX, F3_Y, {
      id: "stage_boss",
      active: false,
      state: "stalk",
      patrolRange: 72,
      arenaMinX: 1806,
      arenaMaxX: 2028,
    }),
  );

  const portal = {
    x: 2032,
    y: F3_Y,
    unlocked: false,
    visible: false,
  };

  // ==================== 3 MINIBOSS ARENA TRIGGERS ====================
  const minibossZones = [
    {
      id: "mine_arena_1",
      enemyId: "mine_miniboss_1",
      x: 684,
      y: F2_Y + 14,
      w: 212,
      h: F1_Y - (F2_Y + 14),
      entered: false,
    },
    {
      id: "mine_arena_2",
      enemyId: "mine_miniboss_2",
      x: 92,
      y: 12,
      w: 226,
      h: F3_Y - 12,
      entered: false,
    },
    {
      id: "mine_arena_3",
      enemyId: "mine_miniboss_3",
      x: 1496,
      y: F2_Y + 14,
      w: 224,
      h: F1_Y - (F2_Y + 14),
      entered: false,
    },
  ];

  // ==================== WALL LANTERNS LIGHTING THE DARK MINE CAVERN ====================
  for (let lx = 52; lx < WORLD_W - 24; lx += 84) {
    lanterns.push({ x: lx, y: F1_Y - 42 });
    if (lx < 1300 || lx > 1490) {
      lanterns.push({ x: lx + 24, y: F2_Y - 44 });
      lanterns.push({ x: lx + 10, y: F2_UP_Y - 34 });
    }
    lanterns.push({ x: lx + 18, y: F3_Y - 44 });
  }

  return {
    stage: 5,
    theme: "mine",
    name: "The Mine",
    noSurfaceGround: true,
    multiFloor: true,
    seed: seed >>> 0,
    length: WORLD_W,
    maxHeroX: WORLD_W - 22,
    heroStartX,
    heroStartY,
    groundY: F1_Y,
    worldMinY: 0,
    worldMaxY: WORLD_H,
    minibossMarkerX: 1624,
    bossMarkerX,
    templeZone: null,
    minibossZones,
    secretRoom: null,
    bossZone,
    platforms,
    solids,
    breakableWalls,
    elevators,
    tntPads,
    unstableFloors,
    lanterns,
    floorGaps: [],
    waterZones: [],
    lavaZones: [],
    ladders,
    ghostBlocks,
    oneWayWalls,
    doors,
    springs: [],
    spikes,
    pickups,
    chests,
    enemies,
    scenery,
    portal,
  };
}

/**
 * Generates Stage 6: The Snowy Peaks — a Volcano-length (~3,400px) HD-2D alpine expedition:
 * 1. Alpine Base Camp & Towering Snow-Draped Pine Ridge (uphill climb)
 * 2. Downhill Glacier Slalom (slick ice slides, Slide Penguins, Snowball Rollers)
 * 3. Frozen Mountain Tunnel (carved through a towering snowy mountain; Frosthorn Yeti miniboss)
 * 4. Secret Healing Hot-Spring Vault (8 individual Thin Ice tiles where only stepped tiles fall,
 *    steaming turquoise Healing Hot Spring, 2 treasure chests, and tall Hot Water Jet boost up!)
 * 5. Blizzard Summit Ascent (long uphill mountain climb with swirling wind & heavy driving snow)
 * 6. Borealis Mountain Summit Boss Arena (Borealis Frost Dragon + Stage 7 Exit Portal)
 */
export function generateSnowyPeaksStage(seed = 6) {
  const rng = createSeededRng(seed);
  const WORLD_MAX_Y = 295;
  const solids = [];
  const platforms = [];
  const icePatches = [];
  const icicles = [];
  const breakableWalls = [];
  const snowdrifts = [];
  const blizzardZones = [];
  const oneWayWalls = [];
  const doors = [];
  const thinIceTiles = [];
  const hotSpringPools = [];
  const hotWaterJets = [];
  const enemies = [];
  const pickups = [];
  const chests = [];
  const pines = [];
  const scenery = [];

  let uid = 1;
  const nextUid = () => ++uid;

  function addGround(x, w, y) {
    solids.push({ x, y, w, h: WORLD_MAX_Y - y + 40, style: "snow_ground" });
  }

  function addPine(x, y, scale = 1.0) {
    pines.push({ x, y, h: Math.round(56 * scale) });
  }

  function addIcicle(x, y, extra = {}) {
    icicles.push({
      id: `icicle_${nextUid()}`,
      x,
      y,
      homeY: y,
      vy: 0,
      state: "hanging", // "hanging" | "wiggling" | "falling" | "shattered"
      timer: 0,
      respawnTimer: 0,
      ...extra,
    });
  }

  function addIceBlock(x, y, w, h, id) {
    breakableWalls.push({
      id: id || `ice_wall_${nextUid()}`,
      x,
      y,
      w,
      h,
      hp: 3,
      maxHp: 3,
      broken: false,
      flashTimer: 0,
      style: "ice_block",
    });
  }

  // ==================== 1. ALPINE BASE CAMP (x = 0..240, y = 176) ====================
  const heroStartX = 36;
  const heroStartY = 176;
  addGround(0, 240, 176);
  icePatches.push({ x: 102, w: 72, y: 176 });
  addPine(28, 176, 1.15);
  addPine(76, 176, 1.32);
  addPine(152, 176, 1.08);
  addPine(210, 176, 1.25);
  pickups.push({ id: `sp_${nextUid()}`, kind: "acorn", x: 118, y: 168, collected: false });
  pickups.push({ id: `sp_${nextUid()}`, kind: "acorn", x: 136, y: 168, collected: false });
  enemies.push(spawnEnemy("frost_slime", 150, 176, { uid: nextUid(), patrolRange: 30 }));
  enemies.push(spawnEnemy("snowball_roller", 206, 176, { uid: nextUid(), patrolRange: 28 }));

  // ==================== 2. UPHILL PINE RIDGE CLIMB (y: 176 -> ~104) ====================
  let cursorX = 240;
  let curY = 176;
  const uphillKinds = shuffle(rng, ["up_steps", "up_arch", "up_cache", "up_drift"]);
  for (const kind of uphillKinds) {
    if (kind === "up_steps") {
      addGround(cursorX, 54, curY - 8);
      addPine(cursorX + 20, curY - 8, 1.22);
      enemies.push(spawnEnemy("frost_slime", cursorX + 34, curY - 8, { uid: nextUid(), patrolRange: 18 }));

      addGround(cursorX + 54, 58, curY - 16);
      icePatches.push({ x: cursorX + 60, w: 46, y: curY - 16 });
      enemies.push(spawnEnemy("slide_penguin", cursorX + 86, curY - 16, { uid: nextUid(), patrolRange: 22 }));

      addGround(cursorX + 112, 56, curY - 22);
      addPine(cursorX + 144, curY - 22, 1.15);
      platforms.push({ x: cursorX + 76, y: curY - 42, w: 42, h: 6, style: "snow" });
      pickups.push({ id: `sp_${nextUid()}`, kind: "acorn", x: cursorX + 97, y: curY - 52, collected: false });
      enemies.push(spawnEnemy("frost_wisp", cursorX + 100, curY - 62, { uid: nextUid(), patrolRange: 28 }));

      curY -= 22;
      cursorX += 168;
    } else if (kind === "up_arch") {
      addGround(cursorX, 66, curY - 8);
      addGround(cursorX + 66, 86, curY - 16);
      icePatches.push({ x: cursorX + 72, w: 72, y: curY - 16 });
      platforms.push({ x: cursorX + 24, y: curY - 64, w: 112, h: 10, style: "snow_arch" });
      addIcicle(cursorX + 44, curY - 54);
      addIcicle(cursorX + 78, curY - 54);
      addIcicle(cursorX + 112, curY - 54);
      enemies.push(spawnEnemy("snow_brawler", cursorX + 116, curY - 16, { uid: nextUid(), patrolRange: 24 }));
      addPine(cursorX + 14, curY - 8, 1.12);
      curY -= 16;
      cursorX += 152;
    } else if (kind === "up_cache") {
      addGround(cursorX, 148, curY - 14);
      platforms.push({ x: cursorX + 28, y: curY - 40, w: 80, h: 6, style: "snow" });
      addIceBlock(cursorX + 48, curY - 40, 18, 26);
      chests.push({ id: `sch_${nextUid()}`, x: cursorX + 82, y: curY - 14, opened: false, reward: "potion", style: "wood" });
      enemies.push(spawnEnemy("snowball_roller", cursorX + 26, curY - 14, { uid: nextUid(), patrolRange: 16 }));
      enemies.push(spawnEnemy("glacier_ram", cursorX + 124, curY - 14, { uid: nextUid(), patrolRange: 22 }));
      addPine(cursorX + 132, curY - 14, 1.26);
      curY -= 14;
      cursorX += 148;
    } else {
      addGround(cursorX, 52, curY);
      snowdrifts.push({ id: `sd_${nextUid()}`, x: cursorX + 22, y: curY, w: 22, bounceTimer: 0 });
      // Alpine ravine gap (44px) with midpoint platform
      platforms.push({ x: cursorX + 54, y: curY - 28, w: 42, h: 6, style: "snow" });
      pickups.push({ id: `sp_${nextUid()}`, kind: "acorn", x: cursorX + 75, y: curY - 38, collected: false });
      addGround(cursorX + 96, 68, curY - 20);
      addPine(cursorX + 142, curY - 20, 1.2);
      enemies.push(spawnEnemy("frost_wisp", cursorX + 74, curY - 52, { uid: nextUid(), patrolRange: 26 }));
      enemies.push(spawnEnemy("frost_slime", cursorX + 124, curY - 20, { uid: nextUid(), patrolRange: 20 }));
      curY -= 20;
      cursorX += 164;
    }
  }

  // Scenic Alpine Overlook Plateau
  addGround(cursorX, 110, curY);
  addPine(cursorX + 26, curY, 1.32);
  addPine(cursorX + 82, curY, 1.15);
  platforms.push({ x: cursorX + 34, y: curY - 26, w: 44, h: 6, style: "snow" });
  chests.push({ id: `sch_${nextUid()}`, x: cursorX + 56, y: curY - 26, opened: false, reward: "acorn_cache", style: "wood" });
  cursorX += 110;

  // ==================== 3. DOWNHILL GLACIER SLALOM (y: ~104 -> 184) ====================
  const downhillSteps = [
    { w: 96, dy: 18, foe: "slide_penguin", icy: true },
    { w: 108, dy: 20, foe: "snowball_roller", icy: true },
    { w: 94, dy: 20, foe: "glacier_ram", icy: false },
    { w: 112, dy: 22, foe: "slide_penguin", icy: true },
  ];
  for (let i = 0; i < downhillSteps.length; i += 1) {
    const st = downhillSteps[i];
    curY += st.dy;
    addGround(cursorX, st.w, curY);
    if (st.icy) {
      icePatches.push({ x: cursorX + 8, w: st.w - 16, y: curY });
    }
    if (i % 2 === 0) {
      addPine(cursorX + 18, curY, 1.12);
      platforms.push({ x: cursorX + 32, y: curY - 26, w: 42, h: 6, style: "ice" });
      pickups.push({ id: `sp_${nextUid()}`, kind: "acorn", x: cursorX + 53, y: curY - 36, collected: false });
    } else {
      addPine(cursorX + st.w - 18, curY, 1.26);
      enemies.push(spawnEnemy("frost_wisp", cursorX + Math.floor(st.w / 2), curY - 46, { uid: nextUid(), patrolRange: 28 }));
    }
    enemies.push(spawnEnemy(st.foe, cursorX + Math.floor(st.w * 0.62), curY, { uid: nextUid(), patrolRange: 28 }));
    cursorX += st.w;
  }

  // Approach flat into the Frozen Mountain base
  const tunnelY = curY; // 184
  addGround(cursorX, 82, tunnelY);
  addPine(cursorX + 26, tunnelY, 1.35);
  enemies.push(spawnEnemy("snow_brawler", cursorX + 54, tunnelY, { uid: nextUid(), patrolRange: 20 }));
  cursorX += 82;

  // ==================== 4. FROZEN MOUNTAIN TUNNEL — MINIBOSS (Frosthorn Yeti) ====================
  const tunnelX = cursorX;
  const tunnelW = 286;
  const tunnelCeilY = tunnelY - 78;
  addGround(tunnelX, tunnelW, tunnelY);
  // Solid ice-rock tunnel ceiling inside the towering mountain
  solids.push({ x: tunnelX, y: tunnelCeilY - 12, w: tunnelW, h: 20, style: "ice_ceiling" });
  icePatches.push({ x: tunnelX + 58, w: 176, y: tunnelY });
  oneWayWalls.push({
    id: "temple_entry",
    x: tunnelX + 8,
    y: tunnelCeilY + 8,
    w: 8,
    h: tunnelY - (tunnelCeilY + 8),
    allowDir: 1,
    style: "ice_gate",
  });
  platforms.push({ x: tunnelX + 18, y: tunnelY - 26, w: 38, h: 6, style: "snow" }); // drop-in ledge

  // 4 hanging ceiling icicles Frosthorn Yeti shakes loose on stomp!
  addIcicle(tunnelX + 88, tunnelCeilY + 8, { tunnelIcicle: true });
  addIcicle(tunnelX + 136, tunnelCeilY + 8, { tunnelIcicle: true });
  addIcicle(tunnelX + 184, tunnelCeilY + 8, { tunnelIcicle: true });
  addIcicle(tunnelX + 228, tunnelCeilY + 8, { tunnelIcicle: true });

  const minibossMarkerX = tunnelX + 194;
  enemies.push(
    spawnEnemy("frosthorn_yeti", minibossMarkerX, tunnelY, {
      id: "temple_miniboss",
      active: false,
      state: "stalk",
      patrolRange: 64,
      arenaMinX: tunnelX + 56,
      arenaMaxX: tunnelX + tunnelW - 34,
    }),
  );

  doors.push({
    id: "temple_exit",
    x: tunnelX + tunnelW - 10,
    y: tunnelCeilY + 8,
    w: 10,
    h: tunnelY - (tunnelCeilY + 8),
    open: false,
    openProgress: 0,
    style: "ice_gate",
    unlockOnEnemyId: "temple_miniboss",
  });

  const templeZone = {
    x: tunnelX,
    y: tunnelCeilY,
    w: tunnelW,
    h: tunnelY - tunnelCeilY,
    entered: false,
    style: "mountain_tunnel",
    peakY: tunnelCeilY - 76,
    floorY: tunnelY,
    ceilY: tunnelCeilY,
  };
  cursorX = tunnelX + tunnelW;

  // ==================== 5. SECRET HEALING HOT-SPRING VAULT ====================
  addGround(cursorX, 30, tunnelY);
  addPine(cursorX + 14, tunnelY, 1.15);
  cursorX += 30;

  const secretX = cursorX;
  const secretW = 184;
  const secretFloorY = tunnelY + 58; // 242

  // Vault floor & side enclosure walls
  solids.push({ x: secretX - 10, y: secretFloorY, w: secretW + 20, h: 48, style: "snow_vault_floor" });
  solids.push({ x: secretX - 10, y: tunnelY + 6, w: 10, h: secretFloorY - (tunnelY + 6), style: "snow_ground" });
  solids.push({ x: secretX + secretW, y: tunnelY + 6, w: 10, h: secretFloorY - (tunnelY + 6), style: "snow_ground" });

  // 8 individual Thin Ice tiles spanning across the Hot Spring (ONLY stepped tile cracks & falls!)
  const thinTileW = 19;
  for (let i = 0; i < 8; i += 1) {
    thinIceTiles.push({
      id: `snow_thin_ice_${i}`,
      x: secretX + i * thinTileW,
      y: tunnelY,
      w: thinTileW,
      h: 6,
      state: "solid", // "solid" | "cracking" | "fallen"
      timer: 0,
      fallOffset: 0,
    });
  }

  // Healing Hot-Spring Pool (+HP when Pip wades in!) + 2 Treasure Chests + Tall Hot Water Jet back up!
  hotSpringPools.push({
    id: "snow_hot_spring",
    x: secretX + 44,
    y: secretFloorY,
    w: 68,
    h: 10,
  });
  hotWaterJets.push({
    id: "snow_hot_jet",
    x: secretX + 154,
    y: secretFloorY,
    w: 28,
    topY: tunnelY - 14,
  });
  chests.push({ id: `sch_${nextUid()}`, x: secretX + 20, y: secretFloorY, opened: false, reward: "potion_bundle", style: "wood" });
  chests.push({ id: `sch_${nextUid()}`, x: secretX + 130, y: secretFloorY, opened: false, reward: "acorn_cache", style: "wood" });

  const secretRoom = {
    x: secretX,
    y: tunnelY + 6,
    w: secretW,
    h: secretFloorY - (tunnelY + 6),
    surfaceY: tunnelY,
    floorY: secretFloorY,
    style: "hot_spring",
  };
  cursorX = secretX + secretW;

  // ==================== 6. BLIZZARD SUMMIT ASCENT (Uphill y: 184 -> 66 with Wind & Heavy Snow!) ====================
  addGround(cursorX, 64, tunnelY);
  addPine(cursorX + 28, tunnelY, 1.3);
  cursorX += 64;
  curY = tunnelY;

  const summitChunks = shuffle(rng, [
    "blizzard_gap",
    "blizzard_stairs",
    "blizzard_icicles",
    "blizzard_ram_cliff",
    "blizzard_fortress",
    "blizzard_drift_leap",
  ]);

  for (let i = 0; i < summitChunks.length; i += 1) {
    const ch = summitChunks[i];
    const intensity = Number((0.45 + (i / (summitChunks.length - 1)) * 0.55).toFixed(2));
    const startX = cursorX;

    if (ch === "blizzard_gap") {
      addGround(cursorX, 50, curY);
      snowdrifts.push({ id: `sd_${nextUid()}`, x: cursorX + 20, y: curY, w: 22, bounceTimer: 0 });
      platforms.push({ x: cursorX + 60, y: curY - 26, w: 40, h: 6, style: "ice" });
      pickups.push({ id: `sp_${nextUid()}`, kind: "acorn", x: cursorX + 80, y: curY - 36, collected: false });
      enemies.push(spawnEnemy("frost_wisp", cursorX + 82, curY - 54, { uid: nextUid(), patrolRange: 28 }));
      addGround(cursorX + 112, 74, curY - 20);
      icePatches.push({ x: cursorX + 120, w: 58, y: curY - 20 });
      enemies.push(spawnEnemy("slide_penguin", cursorX + 150, curY - 20, { uid: nextUid(), patrolRange: 24 }));
      curY -= 20;
      cursorX += 186;
    } else if (ch === "blizzard_stairs") {
      addGround(cursorX, 58, curY - 8);
      addPine(cursorX + 18, curY - 8, 1.05);
      enemies.push(spawnEnemy("snowball_roller", cursorX + 40, curY - 8, { uid: nextUid(), patrolRange: 16 }));
      addGround(cursorX + 58, 62, curY - 16);
      icePatches.push({ x: cursorX + 66, w: 46, y: curY - 16 });
      enemies.push(spawnEnemy("frost_slime", cursorX + 94, curY - 16, { uid: nextUid(), patrolRange: 18 }));
      addGround(cursorX + 120, 62, curY - 22);
      platforms.push({ x: cursorX + 98, y: curY - 46, w: 40, h: 6, style: "snow" });
      enemies.push(spawnEnemy("snow_brawler", cursorX + 154, curY - 22, { uid: nextUid(), patrolRange: 20 }));
      curY -= 22;
      cursorX += 182;
    } else if (ch === "blizzard_icicles") {
      addGround(cursorX, 166, curY - 16);
      icePatches.push({ x: cursorX + 18, w: 128, y: curY - 16 });
      platforms.push({ x: cursorX + 24, y: curY - 64, w: 118, h: 10, style: "snow_arch" });
      addIcicle(cursorX + 44, curY - 54);
      addIcicle(cursorX + 82, curY - 54);
      addIcicle(cursorX + 120, curY - 54);
      enemies.push(spawnEnemy("glacier_ram", cursorX + 114, curY - 16, { uid: nextUid(), patrolRange: 34 }));
      curY -= 16;
      cursorX += 166;
    } else if (ch === "blizzard_ram_cliff") {
      addGround(cursorX, 164, curY - 18);
      platforms.push({ x: cursorX + 34, y: curY - 42, w: 38, h: 6, style: "snow" });
      platforms.push({ x: cursorX + 96, y: curY - 42, w: 38, h: 6, style: "snow" });
      enemies.push(spawnEnemy("glacier_ram", cursorX + 106, curY - 18, { uid: nextUid(), patrolRange: 36 }));
      enemies.push(spawnEnemy("frost_wisp", cursorX + 68, curY - 68, { uid: nextUid(), patrolRange: 30 }));
      addPine(cursorX + 148, curY - 18, 0.96);
      curY -= 18;
      cursorX += 164;
    } else if (ch === "blizzard_fortress") {
      addGround(cursorX, 168, curY - 20);
      platforms.push({ x: cursorX + 30, y: curY - 46, w: 84, h: 6, style: "snow" });
      addIceBlock(cursorX + 54, curY - 46, 18, 26);
      chests.push({ id: `sch_${nextUid()}`, x: cursorX + 88, y: curY - 20, opened: false, reward: "potion", style: "wood" });
      enemies.push(spawnEnemy("snow_brawler", cursorX + 26, curY - 20, { uid: nextUid(), patrolRange: 16 }));
      enemies.push(spawnEnemy("slide_penguin", cursorX + 134, curY - 20, { uid: nextUid(), patrolRange: 22 }));
      curY -= 20;
      cursorX += 168;
    } else {
      addGround(cursorX, 58, curY - 8);
      snowdrifts.push({ id: `sd_${nextUid()}`, x: cursorX + 26, y: curY - 8, w: 22, bounceTimer: 0 });
      addGround(cursorX + 74, 92, curY - 24);
      icePatches.push({ x: cursorX + 82, w: 68, y: curY - 24 });
      enemies.push(spawnEnemy("frost_wisp", cursorX + 66, curY - 56, { uid: nextUid(), patrolRange: 24 }));
      enemies.push(spawnEnemy("snowball_roller", cursorX + 126, curY - 24, { uid: nextUid(), patrolRange: 24 }));
      curY -= 24;
      cursorX += 166;
    }

    blizzardZones.push({ x: startX, w: cursorX - startX, intensity });
  }

  // ==================== 7. BOREALIS MOUNTAIN SUMMIT BOSS ARENA & PORTAL ====================
  const summitY = Math.max(66, curY);
  const summitX = cursorX + 10;
  const summitW = 286;
  addGround(cursorX, 14, summitY);
  addGround(summitX, summitW, summitY);
  icePatches.push({ x: summitX + 58, w: 164, y: summitY });

  oneWayWalls.push({
    id: "boss_arena_entry",
    x: summitX,
    y: summitY - 70,
    w: 8,
    h: 70,
    allowDir: 1,
    style: "ice_gate",
  });

  // 2 comfortable jump platforms (26px above summit floor — well inside Pip's ~31px jump reach!)
  platforms.push({ x: summitX + 38, y: summitY - 26, w: 40, h: 6, style: "snow" });
  platforms.push({ x: summitX + 168, y: summitY - 26, w: 40, h: 6, style: "snow" });

  const bossZone = {
    x: summitX,
    y: summitY - 78,
    w: summitW,
    h: 88,
    floorY: summitY,
    entered: false,
  };

  const bossMarkerX = summitX + 184;
  enemies.push(
    spawnEnemy("borealis_dragon", bossMarkerX, summitY, {
      id: "stage_boss",
      active: false,
      state: "stalk",
      patrolRange: 72,
      arenaMinX: summitX + 36,
      arenaMaxX: summitX + summitW - 44,
    }),
  );
  blizzardZones.push({ x: summitX, w: summitW, intensity: 0.68 });

  const portal = {
    x: summitX + summitW - 22,
    y: summitY,
    unlocked: false,
    visible: false,
  };

  const stageLength = summitX + summitW + 44;
  const maxHeroX = summitX + summitW - 8;

  return {
    stage: 6,
    theme: "snowy_peaks",
    name: "The Snowy Peaks",
    winterHero: true,
    noSurfaceGround: true,
    seed: seed >>> 0,
    length: stageLength,
    maxHeroX,
    heroStartX,
    heroStartY,
    groundY: heroStartY,
    worldMinY: -40,
    worldMaxY: WORLD_MAX_Y,
    minibossMarkerX,
    bossMarkerX,
    templeZone,
    secretRoom,
    bossZone,
    platforms,
    solids,
    breakableWalls,
    icePatches,
    icicles,
    snowdrifts,
    blizzardZones,
    thinIceTiles,
    hotSpringPools,
    hotWaterJets,
    pines,
    floorGaps: [],
    waterZones: [],
    lavaZones: [],
    ladders: [],
    ghostBlocks: [],
    oneWayWalls,
    doors,
    springs: [],
    spikes: [],
    pickups,
    chests,
    enemies,
    scenery,
    portal,
  };
}

/**
 * Stage 7: The Dreary Swamp / Bog (~3,400 px, Volcano/Snowy-Peaks length!)
 * Faithfully expands Branden's stitched swamp sketch with procedural variation:
 * 1. Misty Bog Entrance & Fire Arrow Upgrade Shrine (permanent for Stage 7 only!)
 * 2. Sunken Marshland (4 shuffled procedural chunks: burnable swamp trees, mossy hillocks,
 *    shallow Gator marshes, bog water pit + floating platform chest)
 * 3. Moss-Block Miniboss Ruins (Snapping Turtle miniboss + exit door opening on defeat)
 * 4. Signature Sinking Quagmire Bog (pulls Pip down & slows walk speed without drowning; jump to pop out!)
 *    + Tall Bare Dead Swamp Tree (jumpable leafless branch platforms OR slow-burnable to ash!)
 * 5. Deep Dreary Mire (3 shuffled procedural chunks with 2nd bare dead tree, burnable wood, & bog foes)
 * 6. Chad Frog's Boss Arena (3 jump platforms; Chad Frog can ONLY be damaged by Fire Arrows!) + Portal
 */
export function generateSwampStage(seed = 7) {
  const rng = createSeededRng(seed);
  const BASE_Y = 148;
  const WORLD_MAX_Y = 232;
  const solids = [];
  const platforms = [];
  const waterZones = [];
  const shallowBogs = [];
  const quagmires = [];
  const burnableWoods = [];
  const deadTrees = [];
  const oneWayWalls = [];
  const doors = [];
  const pickups = [];
  const chests = [];
  const enemies = [];
  const scenery = [];
  const cypressTrees = [];

  let uid = 1;
  const nextUid = () => (uid += 1);

  const addGround = (x, w, y = BASE_Y) => {
    solids.push({ x, y, w, h: WORLD_MAX_Y - y + 40, style: "moss_ground" });
  };

  const addCypress = (x, y = BASE_Y, h = 76) => {
    cypressTrees.push({ x, y, h });
  };

  const addAcorns = (startX, y, count, spacing = 18) => {
    for (let i = 0; i < count; i += 1) {
      pickups.push({
        id: `sw_ac_${nextUid()}`,
        type: "acorn",
        x: startX + i * spacing,
        y: y - 10,
        collected: false,
      });
    }
  };

  const addBurnableWood = (x, y, w, h, opts = {}) => {
    burnableWoods.push({
      id: `sw_wood_${nextUid()}`,
      x,
      y: y - h,
      baseY: y,
      w,
      h,
      isTree: Boolean(opts.isTree),
      state: "intact", // "intact" | "burning" | "ash"
      burnTimer: 0,
      burnDuration: opts.burnDuration || WORLD_CONFIG.woodBurnDuration || 2.5,
    });
  };

  const addDeadBareTree = (centerX, groundY, h = 88, branches = []) => {
    const trunkW = 14;
    const id = `sw_dtree_${nextUid()}`;
    const branchPlats = branches.map((b, bi) => ({
      id: `${id}_br_${bi}`,
      x: b.x,
      y: b.y,
      w: b.w,
      h: 5,
      style: "dead_branch",
      deadTreeId: id,
    }));
    for (const bp of branchPlats) platforms.push(bp);
    deadTrees.push({
      id,
      x: centerX,
      trunkX: centerX - Math.floor(trunkW / 2),
      trunkW,
      y: groundY,
      h,
      branches: branchPlats,
      state: "intact", // "intact" | "burning" | "ash"
      burnTimer: 0,
      burnDuration: WORLD_CONFIG.deadTreeBurnDuration || 5.0,
    });
  };

  let cursorX = 0;
  const heroStartX = 28;
  const heroStartY = BASE_Y;

  // ==================== 1. MISTY BOG START & FIRE ARROW SHRINE ====================
  addGround(0, 224, BASE_Y);
  addCypress(54, BASE_Y, 82);
  addCypress(148, BASE_Y, 74);

  // Permanent-for-Stage-7 Fire Arrow Upgrade Pickup right near Start (impossible to miss!)
  pickups.push({
    id: "swamp_fire_arrows_upgrade",
    type: "fire_arrows",
    x: 82,
    y: BASE_Y - 12,
    collected: false,
  });

  // First shallow ankle-deep wading bog puddle + practice Burnable Wood barricade!
  shallowBogs.push({ x: 118, y: BASE_Y, w: 60 });
  addBurnableWood(190, BASE_Y, 18, 38);
  cursorX = 224;

  // First Deep Bog Water Pit (from sketch!) with comfortable mossy stepping platform
  waterZones.push({ x: cursorX, y: BASE_Y + 6, w: 64, h: 48, style: "bog" });
  platforms.push({ x: cursorX + 14, y: BASE_Y - 22, w: 36, h: 6, style: "moss" });
  addAcorns(cursorX + 24, BASE_Y - 22, 2, 16);
  cursorX += 64;

  // ==================== 2. SUNKEN MARSHLAND — PROCEDURAL SEGMENT A ====================
  const segA = shuffle(rng, [
    "twin_burn_trees",
    "mossy_hillock_skeleton",
    "shallow_gator_marsh",
    "bog_pit_chest",
  ]);
  for (const chunk of segA) {
    if (chunk === "twin_burn_trees") {
      // Twin Burnable Swamp Trees directly from Branden's sketch + Evil Axolotl & Living Fungi!
      addGround(cursorX, 276, BASE_Y);
      addCypress(cursorX + 68, BASE_Y, 86);
      addCypress(cursorX + 216, BASE_Y, 78);
      shallowBogs.push({ x: cursorX + 24, y: BASE_Y, w: 80 });
      enemies.push(spawnEnemy("evil_axolotl", cursorX + 74, BASE_Y, { uid: nextUid(), patrolRange: 34 }));
      addBurnableWood(cursorX + 132, BASE_Y, 18, 46, { isTree: true });
      addBurnableWood(cursorX + 158, BASE_Y, 18, 42, { isTree: true });
      enemies.push(spawnEnemy("living_fungi", cursorX + 220, BASE_Y, { uid: nextUid(), patrolRange: 26 }));
      addAcorns(cursorX + 196, BASE_Y, 3, 18);
      cursorX += 276;
    } else if (chunk === "mossy_hillock_skeleton") {
      // Rolling mossy hillock + Bog Skeleton + Swamp Mosquito + Wood-Sealed Chest!
      addGround(cursorX, 86, BASE_Y);
      addGround(cursorX + 86, 118, BASE_Y - 14);
      addGround(cursorX + 204, 100, BASE_Y);
      addCypress(cursorX + 44, BASE_Y, 74);
      addCypress(cursorX + 260, BASE_Y, 82);
      enemies.push(spawnEnemy("bog_skeleton", cursorX + 144, BASE_Y - 14, { uid: nextUid(), patrolRange: 34 }));
      enemies.push(spawnEnemy("swamp_mosquito", cursorX + 64, BASE_Y - 46, { uid: nextUid(), patrolRange: 38 }));
      addBurnableWood(cursorX + 224, BASE_Y, 16, 36);
      chests.push({ id: `sw_ch_${nextUid()}`, x: cursorX + 272, y: BASE_Y, opened: false, reward: "potion_bundle", style: "wood" });
      addAcorns(cursorX + 114, BASE_Y - 14, 3, 20);
      cursorX += 304;
    } else if (chunk === "shallow_gator_marsh") {
      // Shallow wadeable bog marsh with Bog Gators + raised cypress platforms + Marsh Will-o'-Wisp!
      addGround(cursorX, 280, BASE_Y);
      shallowBogs.push({ x: cursorX + 34, y: BASE_Y, w: 204 });
      addCypress(cursorX + 138, BASE_Y, 90);
      enemies.push(spawnEnemy("bog_gator", cursorX + 98, BASE_Y, { uid: nextUid(), patrolRange: 36 }));
      enemies.push(spawnEnemy("bog_gator", cursorX + 186, BASE_Y, { uid: nextUid(), patrolRange: 36 }));
      platforms.push({ x: cursorX + 62, y: BASE_Y - 26, w: 46, h: 6, style: "moss" });
      platforms.push({ x: cursorX + 150, y: BASE_Y - 28, w: 46, h: 6, style: "moss" });
      enemies.push(spawnEnemy("marsh_wisp", cursorX + 134, BASE_Y - 52, { uid: nextUid(), patrolRange: 30 }));
      addAcorns(cursorX + 74, BASE_Y - 26, 2, 18);
      addAcorns(cursorX + 162, BASE_Y - 28, 2, 18);
      cursorX += 280;
    } else {
      // Bog Water Pit + Floating Platform Chest directly from Branden's sketch!
      addGround(cursorX, 58, BASE_Y);
      waterZones.push({ x: cursorX + 58, y: BASE_Y + 6, w: 90, h: 48, style: "bog" });
      platforms.push({ x: cursorX + 76, y: BASE_Y - 26, w: 54, h: 6, style: "moss" });
      chests.push({ id: `sw_ch_${nextUid()}`, x: cursorX + 103, y: BASE_Y - 26, opened: false, reward: "acorn_cache", style: "wood" });
      addGround(cursorX + 148, 126, BASE_Y);
      addCypress(cursorX + 220, BASE_Y, 80);
      enemies.push(spawnEnemy("evil_axolotl", cursorX + 196, BASE_Y, { uid: nextUid(), patrolRange: 30 }));
      enemies.push(spawnEnemy("living_fungi", cursorX + 242, BASE_Y, { uid: nextUid(), patrolRange: 22 }));
      cursorX += 274;
    }
  }

  // ==================== 3. MOSS-BLOCK MINIBOSS RUINS (SNAPPING TURTLE!) ====================
  addGround(cursorX, 56, BASE_Y);
  addCypress(cursorX + 24, BASE_Y, 76);
  cursorX += 56;

  const miniX = cursorX;
  const miniW = 252;
  const miniCeilY = BASE_Y - 82;
  addGround(miniX, miniW, BASE_Y);
  // Tall mossy stone entrance column + Moss-Block ceiling directly from Branden's sketch!
  solids.push({ x: miniX, y: miniCeilY - 46, w: 12, h: 56, style: "moss_brick" });
  solids.push({ x: miniX, y: miniCeilY, w: miniW, h: 10, style: "moss_brick" });

  oneWayWalls.push({
    id: "temple_entry_wall",
    x: miniX,
    y: miniCeilY + 10,
    w: 8,
    h: BASE_Y - (miniCeilY + 10),
    allowDir: 1,
    style: "moss_gate",
  });

  // Two interior dodge platforms for jumping over Snapping Turtle's shell slide & snap!
  platforms.push({ x: miniX + 46, y: BASE_Y - 26, w: 46, h: 6, style: "moss" });
  platforms.push({ x: miniX + 152, y: BASE_Y - 26, w: 46, h: 6, style: "moss" });

  const minibossMarkerX = miniX + 178;
  enemies.push(
    spawnEnemy("snapping_turtle", minibossMarkerX, BASE_Y, {
      id: "temple_miniboss",
      active: false,
      state: "lumber",
      patrolRange: 66,
      arenaMinX: miniX + 36,
      arenaMaxX: miniX + miniW - 36,
    }),
  );

  doors.push({
    id: "temple_exit",
    x: miniX + miniW - 10,
    y: miniCeilY + 10,
    w: 10,
    h: BASE_Y - (miniCeilY + 10),
    open: false,
    openProgress: 0,
    style: "moss_gate",
    unlockOnEnemyId: "temple_miniboss",
  });

  const templeZone = {
    x: miniX,
    y: miniCeilY,
    w: miniW,
    h: BASE_Y - miniCeilY,
    floorY: BASE_Y,
    ceilY: miniCeilY,
    entered: false,
    style: "moss_ruins",
  };
  cursorX = miniX + miniW;

  // Post-miniboss shallow puddle & rolling mossy mound (from sketch!)
  addGround(cursorX, 58, BASE_Y);
  shallowBogs.push({ x: cursorX + 6, y: BASE_Y, w: 44 });
  addGround(cursorX + 58, 92, BASE_Y - 14);
  addGround(cursorX + 150, 56, BASE_Y);
  addCypress(cursorX + 102, BASE_Y - 14, 78);
  addAcorns(cursorX + 76, BASE_Y - 14, 3, 20);
  cursorX += 206;

  // ==================== 4. SIGNATURE SINKING QUAGMIRE BOG & BARE DEAD TREE ====================
  addGround(cursorX, 42, BASE_Y);
  cursorX += 42;

  const quagX = cursorX;
  const quagW = 166;
  // Solid ground sits beneath the quagmire so Pip sinks cleanly up to quagmireMaxSink (head always above mud!)
  addGround(quagX, quagW, BASE_Y);
  quagmires.push({
    id: "swamp_quagmire_main",
    x: quagX,
    y: BASE_Y,
    w: quagW,
    h: 24,
  });
  addCypress(quagX + 80, BASE_Y, 84);
  enemies.push(spawnEnemy("swamp_mosquito", quagX + 58, BASE_Y - 48, { uid: nextUid(), patrolRange: 40 }));
  enemies.push(spawnEnemy("marsh_wisp", quagX + 124, BASE_Y - 52, { uid: nextUid(), patrolRange: 30 }));
  cursorX = quagX + quagW;

  // Tall Leafless Bare Dead Tree (Jump up staggered branch platforms OR burn slowly to ash with Fire Arrows!)
  addGround(cursorX, 206, BASE_Y);
  const deadTree1X = cursorX + 102;
  addDeadBareTree(deadTree1X, BASE_Y, 86, [
    { x: deadTree1X - 44, y: BASE_Y - 24, w: 36 },
    { x: deadTree1X - 24, y: BASE_Y - 48, w: 34 },
    { x: deadTree1X - 42, y: BASE_Y - 72, w: 34 },
    { x: deadTree1X + 8, y: BASE_Y - 56, w: 38 },
  ]);
  chests.push({ id: `sw_ch_${nextUid()}`, x: deadTree1X + 26, y: BASE_Y - 56, opened: false, reward: "potion_bundle", style: "wood" });
  addAcorns(cursorX + 18, BASE_Y, 2, 18);
  cursorX += 206;

  // ==================== 5. DEEP DREARY MIRE — PROCEDURAL SEGMENT B ====================
  const segB = shuffle(rng, [
    "gator_timber_crossing",
    "bog_pit_mound",
    "second_bare_tree_cache",
  ]);
  for (const chunk of segB) {
    if (chunk === "gator_timber_crossing") {
      addGround(cursorX, 276, BASE_Y);
      shallowBogs.push({ x: cursorX + 28, y: BASE_Y, w: 118 });
      addCypress(cursorX + 84, BASE_Y, 82);
      enemies.push(spawnEnemy("bog_gator", cursorX + 88, BASE_Y, { uid: nextUid(), patrolRange: 38 }));
      addBurnableWood(cursorX + 158, BASE_Y, 18, 40);
      platforms.push({ x: cursorX + 194, y: BASE_Y - 26, w: 48, h: 6, style: "moss" });
      enemies.push(spawnEnemy("bog_skeleton", cursorX + 216, BASE_Y, { uid: nextUid(), patrolRange: 32 }));
      addAcorns(cursorX + 204, BASE_Y - 26, 2, 18);
      cursorX += 276;
    } else if (chunk === "bog_pit_mound") {
      addGround(cursorX, 56, BASE_Y);
      waterZones.push({ x: cursorX + 56, y: BASE_Y + 6, w: 68, h: 48, style: "bog" });
      platforms.push({ x: cursorX + 70, y: BASE_Y - 22, w: 40, h: 6, style: "moss" });
      addGround(cursorX + 124, 158, BASE_Y - 12);
      addCypress(cursorX + 214, BASE_Y - 12, 86);
      enemies.push(spawnEnemy("living_fungi", cursorX + 170, BASE_Y - 12, { uid: nextUid(), patrolRange: 26 }));
      enemies.push(spawnEnemy("evil_axolotl", cursorX + 236, BASE_Y - 12, { uid: nextUid(), patrolRange: 32 }));
      enemies.push(spawnEnemy("marsh_wisp", cursorX + 204, BASE_Y - 58, { uid: nextUid(), patrolRange: 32 }));
      cursorX += 282;
    } else {
      addGround(cursorX, 276, BASE_Y);
      const t2X = cursorX + 106;
      addDeadBareTree(t2X, BASE_Y, 70, [
        { x: t2X - 42, y: BASE_Y - 24, w: 35 },
        { x: t2X - 38, y: BASE_Y - 48, w: 31 },
        { x: t2X + 8, y: BASE_Y - 38, w: 36 },
      ]);
      addBurnableWood(cursorX + 188, BASE_Y, 16, 36);
      chests.push({ id: `sw_ch_${nextUid()}`, x: cursorX + 236, y: BASE_Y, opened: false, reward: "acorn_cache", style: "wood" });
      enemies.push(spawnEnemy("bog_skeleton", cursorX + 46, BASE_Y, { uid: nextUid(), patrolRange: 24 }));
      enemies.push(spawnEnemy("swamp_mosquito", cursorX + 152, BASE_Y - 52, { uid: nextUid(), patrolRange: 36 }));
      cursorX += 276;
    }
  }

  // Final Mossy Mound leading into Chad Frog's Boss Arena (from sketch!)
  addGround(cursorX, 74, BASE_Y - 16);
  addGround(cursorX + 74, 48, BASE_Y);
  addCypress(cursorX + 36, BASE_Y - 16, 82);
  pickups.push({ id: `sw_pot_${nextUid()}`, type: "potion", x: cursorX + 94, y: BASE_Y - 10, collected: false });
  cursorX += 122;

  // ==================== 6. CHAD FROG'S BOSS ARENA (FIRE ARROWS ONLY!) + PORTAL ====================
  const bossX = cursorX;
  const bossW = 314;
  addGround(bossX, bossW, BASE_Y);
  shallowBogs.push({ x: bossX + 34, y: BASE_Y, w: 224 });
  addCypress(bossX + 76, BASE_Y, 92);
  addCypress(bossX + 236, BASE_Y, 88);

  oneWayWalls.push({
    id: "boss_arena_entry",
    x: bossX,
    y: BASE_Y - 82,
    w: 8,
    h: 82,
    allowDir: 1,
    style: "moss_gate",
  });

  // 3 jump platforms spaced across Chad Frog's arena directly from Branden's sketch!
  platforms.push({ x: bossX + 44, y: BASE_Y - 26, w: 44, h: 6, style: "moss" });
  platforms.push({ x: bossX + 132, y: BASE_Y - 30, w: 46, h: 6, style: "moss" });
  platforms.push({ x: bossX + 220, y: BASE_Y - 26, w: 44, h: 6, style: "moss" });

  const bossZone = {
    x: bossX,
    y: BASE_Y - 94,
    w: bossW,
    h: 100,
    floorY: BASE_Y,
    entered: false,
  };

  const bossMarkerX = bossX + 204;
  enemies.push(
    spawnEnemy("chad_frog", bossMarkerX, BASE_Y, {
      id: "stage_boss",
      active: false,
      state: "stalk",
      patrolRange: 96,
      arenaMinX: bossX + 34,
      arenaMaxX: bossX + bossW - 44,
    }),
  );

  const portal = {
    x: bossX + bossW - 22,
    y: BASE_Y,
    unlocked: false,
    visible: false,
  };

  const stageLength = bossX + bossW + 44;
  const maxHeroX = bossX + bossW - 8;

  return {
    stage: 7,
    theme: "swamp",
    name: "The Dreary Swamp",
    noSurfaceGround: true,
    seed: seed >>> 0,
    length: stageLength,
    maxHeroX,
    heroStartX,
    heroStartY,
    groundY: BASE_Y,
    worldMinY: -24,
    worldMaxY: WORLD_MAX_Y,
    minibossMarkerX,
    bossMarkerX,
    templeZone,
    bossZone,
    platforms,
    solids,
    waterZones,
    shallowBogs,
    quagmires,
    burnableWoods,
    deadTrees,
    cypressTrees,
    floorGaps: [],
    lavaZones: [],
    ladders: [],
    ghostBlocks: [],
    oneWayWalls,
    doors,
    springs: [],
    spikes: [],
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
  if (stageNum === 5) {
    return generateMineStage(seed);
  }
  if (stageNum === 6) {
    return generateSnowyPeaksStage(seed);
  }
  if (stageNum === 7) {
    return generateSwampStage(seed);
  }
  return generateGrasslandStage(seed);
}
