/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import test from "node:test";
import assert from "node:assert/strict";

import { ENEMY_SPECS } from "../src/constants.js";
import {
  generateForestStage,
  generateGrasslandStage,
  generateMineStage,
  generateOceanStage,
  generateSnowyPeaksStage,
  generateStage,
  generateSwampStage,
  generateVolcanoStage,
} from "../src/levelGen.js";
import { GrasslandGameScene } from "../src/gameScene.js";
import {
  drawBreakableWall,
  drawBurnableWood,
  drawDeadBareTree,
  drawElevator,
  drawEnemySprite,
  drawHangingIcicle,
  drawHeroSprite,
  drawHotSpringPool,
  drawHotWaterJet,
  drawIceBlockWall,
  drawQuagmireBog,
  drawShallowBog,
  drawSnowdrift,
  drawSwampCypress,
  drawTallPineTree,
  drawThinIceTile,
  drawTntPad,
  drawUnstableFloor,
  drawWallLantern,
} from "../src/sprites.js";
import { createInitialQuestState } from "../src/state.js";

test("procedurally generates deterministic ~4x Grassland stages with distinct modular layouts across seeds", () => {
  const a1 = generateGrasslandStage(42);
  const a2 = generateGrasslandStage(42);
  const b = generateGrasslandStage(9001);

  assert.ok(a1.length > 2000, `Expected expanded stage length > 2000, got ${a1.length}`);
  assert.deepEqual(a1.platforms, a2.platforms);
  assert.deepEqual(
    a1.enemies.map((e) => [e.type, e.x, e.y]),
    a2.enemies.map((e) => [e.type, e.x, e.y]),
  );

  assert.notEqual(JSON.stringify(a1.platforms), JSON.stringify(b.platforms));
});

test("Stage 1 blueprint includes Stone Temple (miniboss only), Ghost Block Secret Room, Spikes, and Boss Arena", () => {
  const stage = generateGrasslandStage(2026);

  // 1. Stone Temple invariants: one-way entrance, closed exit door, ONLY miniboss spawns inside!
  assert.ok(stage.templeZone);
  const templeWall = stage.oneWayWalls.find((w) => w.id === "temple_entrance");
  assert.ok(templeWall && templeWall.allowDir === 1);

  const templeDoor = stage.doors.find((d) => d.id === "temple_exit_door");
  assert.ok(templeDoor && templeDoor.open === false && templeDoor.unlockOnEnemyId === "temple_miniboss");

  const enemiesInTemple = stage.enemies.filter(
    (e) => e.x >= stage.templeZone.x && e.x <= stage.templeZone.x + stage.templeZone.w,
  );
  assert.equal(enemiesInTemple.length, 1);
  assert.equal(enemiesInTemple[0].type, "lost_robot");
  assert.equal(enemiesInTemple[0].active, false);

  // 2. Ghost Block underground Secret Room right past the Temple!
  assert.ok(stage.secretRoom);
  assert.ok(stage.secretRoom.x > stage.templeZone.x + stage.templeZone.w);
  assert.ok(stage.ghostBlocks.length >= 1);

  const secretChest = stage.chests.find((c) => c.id === "secret_potion_chest");
  assert.ok(secretChest && secretChest.reward === "potion_bundle");
  assert.ok(secretChest.y > stage.groundY);

  const undergroundSpring = stage.springs.find(
    (s) => s.x >= stage.secretRoom.x && s.x <= stage.secretRoom.x + stage.secretRoom.w && s.y > stage.groundY,
  );
  assert.ok(undergroundSpring, "Expected underground Spring Shroom to bounce hero back to surface");

  // 3. Boss Arena, hidden Portal until defeated, and bounce-back boundary Spikes!
  assert.ok(stage.bossZone);
  const boss = stage.enemies.find((e) => e.id === "stage_boss");
  assert.ok(boss && boss.type === "grassland_boss" && boss.active === false);
  assert.equal(stage.portal.visible, false);
  assert.equal(stage.portal.unlocked, false);

  const boundarySpikes = stage.spikes.filter((s) => s.x > stage.portal.x);
  assert.ok(boundarySpikes.length >= 1);
  assert.ok(boundarySpikes.every((s) => s.safeDir === -1));
  assert.ok(stage.maxHeroX < stage.length);
});

test("normal enemies can walk through stage spikes while staying out of temple, boss arena, and water", () => {
  const stage = generateGrasslandStage(2026);
  const sceneStub = {
    stage,
    _isOverFloorGap: GrasslandGameScene.prototype._isOverFloorGap,
    _isOverWater: GrasslandGameScene.prototype._isOverWater,
  };

  const fieldSpikes = stage.spikes.filter((s) => s.x < stage.bossZone.x);
  assert.ok(fieldSpikes.length >= 1, "Expected at least one non-boundary spike patch in Stage 1");

  for (const sp of fieldSpikes) {
    const midX = sp.x + sp.w / 2;
    assert.equal(
      GrasslandGameScene.prototype._isBlockedForNormalMob.call(sceneStub, midX),
      false,
      `Expected enemy to walk freely through spike at x=${midX}`,
    );
  }

  assert.equal(
    GrasslandGameScene.prototype._isBlockedForNormalMob.call(sceneStub, stage.templeZone.x + 20),
    true,
  );
  assert.equal(
    GrasslandGameScene.prototype._isBlockedForNormalMob.call(sceneStub, stage.bossZone.x + 20),
    true,
  );
});

test("Stage 2 Forest matches Stage 1 start-to-miniboss pacing and follows the stitched Forest blueprint", () => {
  const grass = generateStage(1, 2026);
  const forestA1 = generateStage(2, 2026);
  const forestA2 = generateForestStage(2026);
  const forestB = generateForestStage(7777);

  assert.equal(forestA1.stage, 2);
  assert.equal(forestA1.theme, "forest");
  assert.equal(forestA1.name, "The Forest");
  assert.deepEqual(forestA1.platforms, forestA2.platforms);
  assert.notEqual(JSON.stringify(forestA1.platforms), JSON.stringify(forestB.platforms));

  // Start-to-Miniboss distance roughly matches Stage 1 Grassland (~1,390px)
  const distDiff = Math.abs(forestA1.templeZone.x - grass.templeZone.x);
  assert.ok(
    distDiff <= 220,
    `Expected Forest start-to-miniboss (${forestA1.templeZone.x}) near Grassland (${grass.templeZone.x}), diff=${distDiff}`,
  );

  // 1. Early Ghost Block underground Secret Room near the start (before Wooden Miniboss Arena)
  assert.ok(forestA1.secretRoom && forestA1.secretRoom.x < forestA1.templeZone.x);
  assert.ok(forestA1.ghostBlocks.some((g) => g.id === "forest_ghost_entry"));
  const secretGlowshroom = forestA1.springs.find(
    (s) =>
      s.style === "glowshroom" &&
      s.x >= forestA1.secretRoom.x &&
      s.x <= forestA1.secretRoom.x + forestA1.secretRoom.w &&
      s.y > forestA1.groundY,
  );
  assert.ok(secretGlowshroom, "Expected underground Glowshroom bounce pad in Forest Secret Room");

  // 2. Wooden Miniboss Arena: one-way entrance, interior water trough, ONLY King Acid Spitter spawns inside
  assert.equal(forestA1.templeZone.style, "wood");
  const woodDoor = forestA1.doors.find((d) => d.id === "temple_exit_door");
  assert.ok(woodDoor && woodDoor.style === "wood" && woodDoor.unlockOnEnemyId === "temple_miniboss");
  const interiorWater = forestA1.waterZones.find(
    (w) => w.x >= forestA1.templeZone.x && w.x <= forestA1.templeZone.x + forestA1.templeZone.w,
  );
  assert.ok(interiorWater, "Expected interior water trough inside Wooden Miniboss Arena");

  const enemiesInWoodArena = forestA1.enemies.filter(
    (e) => e.x >= forestA1.templeZone.x && e.x <= forestA1.templeZone.x + forestA1.templeZone.w,
  );
  assert.equal(enemiesInWoodArena.length, 1);
  assert.equal(enemiesInWoodArena[0].type, "king_acid_spitter");
  assert.equal(enemiesInWoodArena[0].active, false);

  // 3. Huge vertical Sky-Climbing Tower + summit one-way wall + vertical camera headroom
  assert.ok(forestA1.worldMinY <= -120, `Expected high camera headroom worldMinY <= -120, got ${forestA1.worldMinY}`);
  const summitWall = forestA1.oneWayWalls.find((w) => w.id === "tower_summit_seal");
  assert.ok(summitWall && summitWall.allowDir === 1 && summitWall.y < 0);

  // 4. Forest Boss Arena (Sausage Assassin), hidden Portal until defeated, far-right water boundary
  const boss = forestA1.enemies.find((e) => e.id === "stage_boss");
  assert.ok(boss && boss.type === "sausage_assassin" && boss.active === false);
  assert.equal(forestA1.portal.visible, false);
  assert.equal(forestA1.portal.unlocked, false);
  assert.ok(forestA1.waterZones.some((w) => w.x >= forestA1.bossZone.x + forestA1.bossZone.w));
});

test("Forest water hazard deals exact 5 damage and teleports Pip back to the last safe land touched", () => {
  const qs = createInitialQuestState(11);
  let splashed = false;
  const popups = [];
  const sceneStub = {
    finished: false,
    questState: qs,
    shakeTimer: 0,
    hero: {
      x: 92,
      y: 112,
      lastSafeX: 60,
      lastSafeY: 106,
      vx: 40,
      vy: 90,
      knockbackVx: 0,
      knockbackTimer: 0,
      onGround: false,
      invulnTimer: 0,
    },
    sfx: {
      playWaterSplash() {
        splashed = true;
      },
      playHeroHurt() {},
    },
    _addPopup(x, y, text) {
      popups.push(text);
    },
    _emitHud() {},
    onHeroDefeated: null,
  };

  GrasslandGameScene.prototype._handleWaterFall.call(sceneStub, { x: 78, y: 110, w: 32, h: 24 });

  assert.equal(splashed, true);
  assert.equal(qs.hp, 25, "Expected flat 5 water damage (30 -> 25)");
  assert.equal(sceneStub.hero.x, 60);
  assert.equal(sceneStub.hero.y, 106);
  assert.equal(sceneStub.hero.onGround, true);
  assert.ok(sceneStub.hero.invulnTimer > 0);
  assert.ok(popups.includes("SPLASH!"));
  assert.ok(popups.includes("-5"));
});

test("King Acid Spitter flattens on defeat, remains flat on the floor, and lets Pip walk past safely", () => {
  const stage = generateForestStage(2026);
  const qs = createInitialQuestState(2026);
  const king = stage.enemies.find((e) => e.id === "temple_miniboss");
  assert.equal(king.type, "king_acid_spitter");
  king.active = true;
  king.y = king.homeY - 24; // mid-leap when defeated

  let heroDamaged = false;
  const sceneStub = {
    stage: { ...stage, enemies: [king] },
    questState: qs,
    shakeTimer: 0,
    stageStats: { enemiesDefeated: 0, xpEarned: 0, acornsEarned: 0, potionsUsed: 0 },
    hero: { x: king.x, y: king.homeY, invulnTimer: 0 },
    sfx: {
      playEnemyDefeat() {},
      playBossFall() {},
      playBossVictory() {},
      playPortal() {},
    },
    _addPopup() {},
    _damageHero() {
      heroDamaged = true;
    },
  };

  GrasslandGameScene.prototype._defeatEnemy.call(sceneStub, king);
  assert.equal(king.dying, true);
  assert.equal(king.state, "defeated");
  assert.equal(king.persistDefeated, true);
  assert.equal(king.y, king.homeY);

  // Mid-melt animation progresses fallProgress smoothly
  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 0.36);
  assert.ok(king.fallProgress > 0.4 && king.fallProgress < 0.7);
  assert.equal(king.defeated, false);

  // Completes melt into flat puddle -> defeated=true (unlocks door), stays persistDefeated=true!
  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 0.6);
  assert.equal(king.fallProgress, 1);
  assert.equal(king.dying, false);
  assert.equal(king.defeated, true);
  assert.equal(king.persistDefeated, true);

  // Pip walks right over/past the flattened King Acid Spitter -> zero damage!
  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 0.1);
  assert.equal(heroDamaged, false);
});

test("Sausage Assassin remains on the ground as a grilled sausage after defeat while Portal opens", () => {
  const stage = generateForestStage(2026);
  const qs = createInitialQuestState(2026);
  const boss = stage.enemies.find((e) => e.id === "stage_boss");
  assert.equal(boss.type, "sausage_assassin");
  boss.active = true;

  let heroDamaged = false;
  const sceneStub = {
    stage: { ...stage, enemies: [boss] },
    questState: qs,
    shakeTimer: 0,
    stageStats: { enemiesDefeated: 0, xpEarned: 0, acornsEarned: 0, potionsUsed: 0 },
    hero: { x: boss.x, y: boss.homeY, invulnTimer: 0 },
    sfx: {
      playEnemyDefeat() {},
      playBossFall() {},
      playBossVictory() {},
      playPortal() {},
    },
    _addPopup() {},
    _damageHero() {
      heroDamaged = true;
    },
  };

  GrasslandGameScene.prototype._defeatEnemy.call(sceneStub, boss);
  assert.equal(boss.persistDefeated, true);
  assert.equal(boss.dying, true);

  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 1.7);
  assert.equal(boss.defeated, true);
  assert.equal(boss.dying, false);
  assert.equal(boss.fallProgress, 1);
  assert.equal(boss.persistDefeated, true);
  assert.equal(stage.portal.visible, true);
  assert.equal(stage.portal.unlocked, true);

  // Walking past the steaming grilled sausage to the Portal deals zero damage!
  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 0.1);
  assert.equal(heroDamaged, false);
});

test("Stage 3 Ocean generates a 2D underwater coral cavern with seed variation and all stitched landmarks", () => {
  const oceanA1 = generateStage(3, 2026);
  const oceanA2 = generateOceanStage(2026);
  const oceanB = generateOceanStage(777);

  assert.equal(oceanA1.stage, 3);
  assert.equal(oceanA1.theme, "ocean");
  assert.equal(oceanA1.name, "The Ocean");
  assert.equal(oceanA1.underwater, true);
  assert.equal(oceanA1.noSurfaceGround, true);
  assert.deepEqual(oceanA1.solids, oceanA2.solids);
  assert.notEqual(
    JSON.stringify(oceanA1.enemies.map((e) => [e.type, e.x, e.y])),
    JSON.stringify(oceanB.enemies.map((e) => [e.type, e.x, e.y])),
  );

  // 1. Left Ghost-Blocks secret alcove with 2 Sunken Clam chests
  assert.ok(oceanA1.ghostBlocks.some((g) => g.id === "ocean_start_ghost_wall"));
  const leftAlcoveChests = oceanA1.chests.filter((c) => c.x < oceanA1.heroStartX && c.style === "clam");
  assert.equal(leftAlcoveChests.length, 2);

  // 2. Monster Ambush Chamber with locking coral doors & 4 ambush monsters
  assert.ok(oceanA1.ambushZone);
  const ambushDoors = oceanA1.doors.filter((d) => d.closeOnZone === "ambush" && d.unlockOnAmbush);
  assert.equal(ambushDoors.length, 2);
  const ambushEnemies = oceanA1.enemies.filter((e) => e.ambushGroup);
  assert.equal(ambushEnemies.length, 4);
  assert.ok(ambushEnemies.every((e) => e.active === false));

  // 3. Translucent harmless Ghost Spikes ("ghost blocks (also the spikes!)")
  const ghostSpikes = oceanA1.spikes.filter((sp) => sp.ghost === true);
  assert.ok(ghostSpikes.length >= 1, "Expected translucent harmless Ghost Spikes in Stage 3");

  // 4. Zap the Barnacle Miniboss Sanctuary: mounted sideways right above the exit door!
  assert.equal(oceanA1.templeZone.style, "ocean");
  const zap = oceanA1.enemies.find((e) => e.id === "temple_miniboss");
  const exitDoor = oceanA1.doors.find((d) => d.id === "temple_exit_door" && d.unlockOnEnemyId === "temple_miniboss");
  assert.ok(zap && zap.type === "zap_barnacle" && zap.active === false);
  assert.equal(zap.wallMount, "right");
  assert.ok(exitDoor);
  assert.ok(zap.y <= exitDoor.y, `Expected Zap (y=${zap.y}) mounted above exit door (y=${exitDoor.y})`);
  assert.ok(
    Math.abs(zap.x + zap.w / 2 - exitDoor.x) <= 2,
    "Expected Zap's base flush against the right exit door wall",
  );
  assert.ok(oceanA1.doors.some((d) => d.id === "temple_entry_door" && d.closeOnZone === "temple"));

  // 5. Expanded Post-Miniboss stretch (>= 800px between Miniboss Sanctuary and Boss Arena) + 3-Clam Vault!
  const postMinibossSpan = oceanA1.bossZone.x - (oceanA1.templeZone.x + oceanA1.templeZone.w);
  assert.ok(
    postMinibossSpan >= 800,
    `Expected expanded post-miniboss stage span >= 800px, got ${postMinibossSpan}px`,
  );
  assert.ok(oceanA1.ghostBlocks.some((g) => g.id === "ocean_post_ghost_wall"));
  const vaultChests = oceanA1.chests.filter(
    (c) =>
      c.x > oceanA1.templeZone.x + oceanA1.templeZone.w &&
      c.x < oceanA1.templeZone.x + oceanA1.templeZone.w + 300 &&
      c.y === oceanA1.groundY,
  );
  assert.equal(vaultChests.length, 3);

  // 6. Gulper Boss Cavern & hidden Portal until defeated
  const gulper = oceanA1.enemies.find((e) => e.id === "stage_boss");
  assert.ok(gulper && gulper.type === "gulper" && gulper.active === false);
  assert.equal(oceanA1.portal.visible, false);
  assert.equal(oceanA1.portal.unlocked, false);
  assert.ok(oceanA1.bubbleVents.length >= 5);
});

test("Stage 3 Ocean allows mid-water Mario-style swim kicks, disables Bow underwater, ignores Ghost Spikes, locks/unlocks Ambush doors, and Zap attacks horizontally", () => {
  const stage = generateOceanStage(2026);
  const qs = createInitialQuestState(2026);
  qs.stage = 3;
  const popups = [];
  let swimKicks = 0;

  const sceneStub = {
    stage,
    questState: qs,
    finished: false,
    time: 0,
    shakeTimer: 0,
    projectiles: [],
    popups: [],
    stageStats: { enemiesDefeated: 0, xpEarned: 0, acornsEarned: 0, potionsUsed: 0 },
    input: { left: false, right: false, jumpPressed: true, swordPressed: false, bowPressed: true, potionPressed: false },
    hero: {
      ...GrasslandGameScene.prototype._createHeroRuntime(),
      x: stage.heroStartX,
      y: stage.heroStartY - 24, // floating in mid-water!
      onGround: false,
      coyoteTimer: 0,
    },
    sfx: {
      playSwimKick() {
        swimKicks += 1;
      },
      playElectricZap() {},
      playJump() {},
      playSword() {},
      playBow() {},
      playPortal() {},
      playHeroHurt() {},
      playSpring() {},
    },
    _addPopup(x, y, text) {
      popups.push(text);
    },
    _getActiveSolids: GrasslandGameScene.prototype._getActiveSolids,
    _isOverFloorGap: GrasslandGameScene.prototype._isOverFloorGap,
    _isOverWater: GrasslandGameScene.prototype._isOverWater,
    _checkHeroSwordHits() {},
    _damageHero() {
      throw new Error("Ghost spikes should not damage Pip!");
    },
    _emitHud() {},
  };

  // 1. Mid-water swim kick launches upward & Bow is blocked underwater!
  GrasslandGameScene.prototype._updateHero.call(sceneStub, 0.05);
  assert.equal(swimKicks, 1);
  assert.ok(sceneStub.hero.vy < 0, "Expected upward swim kick velocity in mid-water");
  assert.equal(sceneStub.projectiles.length, 0, "Bow must not fire arrows underwater");
  assert.ok(popups.includes("No Bow Underwater!"));

  // 2. Swimming over translucent Ghost Spikes deals zero damage & reveals popup
  const ghostSp = stage.spikes.find((s) => s.ghost === true);
  sceneStub.hero.x = ghostSp.x + 10;
  sceneStub.hero.y = ghostSp.y - 1;
  sceneStub.hero.vy = 0;
  GrasslandGameScene.prototype._updateHero.call(sceneStub, 0.016);
  assert.equal(ghostSp.revealed, true);
  assert.ok(popups.includes("GHOST SPIKES!"));

  // 3. Entering Ambush Chamber slams both coral doors shut and activates all 4 ambush monsters
  sceneStub.hero.x = stage.ambushZone.x + 40;
  sceneStub.hero.y = stage.ambushZone.y + 40;
  GrasslandGameScene.prototype._checkZoneTriggers.call(sceneStub);
  assert.equal(stage.ambushZone.entered, true);
  const ambushDoors = stage.doors.filter((d) => d.closeOnZone === "ambush");
  assert.ok(ambushDoors.every((d) => d.open === false));
  const ambushFoes = stage.enemies.filter((e) => e.ambushGroup);
  assert.ok(ambushFoes.every((e) => e.active === true));

  // 4. Defeating all ambush foes unlocks both coral doors!
  for (const foe of ambushFoes) foe.defeated = true;
  GrasslandGameScene.prototype._updateDoors.call(sceneStub, 0.1);
  assert.equal(stage.ambushZone.cleared, true);
  assert.ok(ambushDoors.every((d) => d.open === true));
  assert.ok(popups.includes("AMBUSH CLEARED!"));

  // 5. Zap the Barnacle shoots its horizontal lightning beam ALL THE WAY across the Miniboss Sanctuary!
  const zap = stage.enemies.find((e) => e.id === "temple_miniboss");
  zap.active = true;
  zap.state = "charge";
  zap.stateTimer = 0.6;
  let zapHits = 0;
  sceneStub._damageHero = () => {
    zapHits += 1;
  };
  // Place Pip all the way at the FAR LEFT side of the Miniboss Sanctuary, in Zap's horizontal lane!
  sceneStub.hero.x = stage.templeZone.x + 12;
  sceneStub.hero.y = zap.y - 18;
  GrasslandGameScene.prototype._updateZapBarnacle.call(sceneStub, zap, 0.1, sceneStub.hero.x - zap.x, Math.abs(sceneStub.hero.x - zap.x), zap.homeY);
  assert.equal(zap.state, "zap");
  GrasslandGameScene.prototype._updateZapBarnacle.call(sceneStub, zap, 0.1, sceneStub.hero.x - zap.x, Math.abs(sceneStub.hero.x - zap.x), zap.homeY);
  assert.equal(zapHits, 1, "Expected Zap horizontal beam to strike Pip all the way across the Miniboss Sanctuary");

  // Ducking down near the sanctuary seabed safely dodges the horizontal beam!
  zapHits = 0;
  sceneStub.hero.y = stage.templeZone.y + stage.templeZone.h - 4;
  GrasslandGameScene.prototype._updateZapBarnacle.call(sceneStub, zap, 0.1, sceneStub.hero.x - zap.x, Math.abs(sceneStub.hero.x - zap.x), zap.homeY);
  assert.equal(zapHits, 0, "Expected Pip swimming below the beam to dodge cleanly");
});

test("Puffer Mine seeks Pip out, puffs up spiky when attacked, and unpuffs after a few moments", () => {
  const stage = generateOceanStage(2026);
  const qs = createInitialQuestState(2026);
  qs.stage = 3;
  const puffer = stage.enemies.find((e) => e.type === "puffer_mine" && !e.ambushGroup);
  assert.ok(puffer, "Expected a free-swimming Puffer Mine in Stage 3");
  puffer.active = true;
  puffer.state = "patrol";
  puffer.x = stage.ambushZone.x + 120;
  puffer.y = stage.ambushZone.y + 44;

  const popups = [];
  let clangs = 0;
  const sceneStub = {
    stage: { ...stage, enemies: [puffer] },
    questState: qs,
    shakeTimer: 0,
    stageStats: { enemiesDefeated: 0, xpEarned: 0, acornsEarned: 0, potionsUsed: 0 },
    hero: {
      ...GrasslandGameScene.prototype._createHeroRuntime(),
      x: puffer.x - 50,
      y: puffer.y - 10,
    },
    sfx: {
      playHit() {},
      playShieldClang() {
        clangs += 1;
      },
      playEnemyDefeat() {},
    },
    _addPopup(x, y, text) {
      popups.push(text);
    },
    _getActiveSolids: GrasslandGameScene.prototype._getActiveSolids,
    _isWaterPointClear: GrasslandGameScene.prototype._isWaterPointClear,
    _damageHero() {},
    _defeatEnemy: GrasslandGameScene.prototype._defeatEnemy,
  };

  // 1. Unpuffed Puffer Mine seeks Pip out (moves closer toward hero)
  const startDist = Math.hypot(sceneStub.hero.x - puffer.x, sceneStub.hero.y - puffer.y);
  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 0.4);
  const afterSeekDist = Math.hypot(sceneStub.hero.x - puffer.x, sceneStub.hero.y - puffer.y);
  assert.ok(afterSeekDist < startDist, `Expected Puffer Mine to seek Pip (${afterSeekDist} < ${startDist})`);
  assert.equal(puffer.state, "patrol");

  // 2. Attacking Puffer Mine causes it to puff up spiky for a few moments!
  GrasslandGameScene.prototype._damageEnemy.call(sceneStub, puffer, 8, 20);
  assert.equal(puffer.state, "puffed");
  assert.ok(puffer.puffTimer >= 2.0);
  assert.equal(puffer.w, 24);
  assert.ok(popups.includes("PUFF!"));

  // 3. Hitting it again while puffed clangs spiky armor for 1 damage
  const hpBeforeClang = puffer.hp;
  GrasslandGameScene.prototype._damageEnemy.call(sceneStub, puffer, 8, 20);
  assert.equal(clangs, 1);
  assert.equal(puffer.hp, hpBeforeClang - 1);

  // 4. After a few moments, it unpuffs cleanly back to patrol and shrinks back to 16x16!
  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 1.2);
  assert.equal(puffer.state, "puffed");
  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 1.4);
  assert.equal(puffer.state, "patrol");
  assert.equal(puffer.w, 16);
});

test("Gulper suction pulls Pip at an angle in front (or slightly above) and has zero effect behind or directly above", () => {
  const stage = generateOceanStage(2026);
  const gulper = stage.enemies.find((e) => e.id === "stage_boss");
  assert.equal(gulper.type, "gulper");
  gulper.active = true;
  gulper.state = "suction";
  gulper.stateTimer = 0;
  gulper.facing = -1;
  gulper.suctionDir = -1;
  gulper.y = gulper.homeY - 8;

  const sceneStub = {
    stage,
    time: 0,
    hero: {
      ...GrasslandGameScene.prototype._createHeroRuntime(),
      x: gulper.x - 80,
      y: gulper.y - 34, // in front AND slightly above Gulper's mouth!
    },
    _addPopup() {},
    _getActiveSolids: GrasslandGameScene.prototype._getActiveSolids,
    _isWaterPointClear: GrasslandGameScene.prototype._isWaterPointClear,
  };

  // 1. In front and slightly above: pulled diagonally toward Gulper (right AND down)!
  const x0 = sceneStub.hero.x;
  const y0 = sceneStub.hero.y;
  GrasslandGameScene.prototype._updateGulper.call(sceneStub, gulper, 0.2, sceneStub.hero.x - gulper.x, Math.abs(sceneStub.hero.x - gulper.x), gulper.homeY);
  assert.ok(sceneStub.hero.x > x0, "Expected horizontal pull toward Gulper");
  assert.ok(sceneStub.hero.y > y0, "Expected downward angled pull toward Gulper's mouth");

  // 2. Directly above Gulper's body (not in front of its mouth): ZERO effect!
  sceneStub.hero.x = gulper.x;
  sceneStub.hero.y = gulper.y - 44;
  const aboveX = sceneStub.hero.x;
  const aboveY = sceneStub.hero.y;
  GrasslandGameScene.prototype._updateGulper.call(sceneStub, gulper, 0.2, 0, 0, gulper.homeY);
  assert.equal(sceneStub.hero.x, aboveX, "Expected no horizontal push when directly above Gulper");
  assert.equal(sceneStub.hero.y, aboveY, "Expected no vertical pull when directly above Gulper");

  // 3. Behind Gulper: ZERO effect and Gulper does not flip mid-suction!
  sceneStub.hero.x = gulper.x + 56;
  sceneStub.hero.y = gulper.y - 10;
  const behindX = sceneStub.hero.x;
  const behindY = sceneStub.hero.y;
  GrasslandGameScene.prototype._updateGulper.call(sceneStub, gulper, 0.2, 56, 56, gulper.homeY);
  assert.equal(gulper.facing, -1, "Gulper should stay facing its locked suction direction");
  assert.equal(sceneStub.hero.x, behindX, "Expected zero suction behind Gulper");
  assert.equal(sceneStub.hero.y, behindY, "Expected zero vertical suction behind Gulper");
});

test("Stage 4 Volcano balances Start->Miniboss and Miniboss->Boss lengths, includes sketched landmarks, ladders, lava pools, and varies across seeds", () => {
  const s1 = generateStage(4, 404);
  const s2 = generateStage(4, 909);
  assert.equal(s1.stage, 4);
  assert.equal(s1.theme, "volcano");
  assert.equal(s1.name, "The Volcano");
  assert.equal(s1.fallingLavaRocks, true);

  // Start -> Miniboss and Miniboss Exit -> Boss Arena match ~1:1 (~1,410 px each!)
  const startToMiniboss = s1.templeZone.x;
  const minibossToBoss = s1.bossZone.x - (s1.templeZone.x + s1.templeZone.w);
  assert.ok(startToMiniboss >= 1380 && startToMiniboss <= 1520, `Unexpected pre-miniboss length ${startToMiniboss}`);
  assert.ok(
    Math.abs(minibossToBoss - startToMiniboss) <= 140,
    `Expected post-miniboss (${minibossToBoss}) to match pre-miniboss (${startToMiniboss})`,
  );

  // Consistent opening landmarks: Lava Pools, Ghost Blocks underground vault + exit ladder, Sky Ladder + chest
  assert.ok(s1.lavaZones.length >= 6, "Expected multiple bubbling lava pools");
  assert.ok(s1.ghostBlocks.some((g) => g.id === "volcano_ghost_entry"));
  assert.ok(s1.ladders.some((l) => l.id === "volcano_vault_exit_ladder"));
  assert.ok(s1.ladders.some((l) => l.id === "volcano_sky_chest_ladder"));
  assert.ok(s1.chests.some((c) => c.id === "volcano_sky_chest"));

  // Roofed Lava Brick Miniboss Arena with Bigback Lava Worm + Big Rock Boss Arena + Portal
  assert.equal(s1.templeZone.style, "lava_brick");
  assert.equal(s1.templeZone.blocksFallingRocks, true);
  const miniboss = s1.enemies.find((e) => e.id === "temple_miniboss");
  assert.equal(miniboss.type, "bigback_lava_worm");
  assert.equal(miniboss.active, false);
  const boss = s1.enemies.find((e) => e.id === "stage_boss");
  assert.equal(boss.type, "big_rock");
  assert.ok(boss.maxHp >= 500, `Expected tough Big Rock HP >= 500, got ${boss.maxHp}`);
  assert.equal(boss.active, false);
  assert.equal(s1.portal.visible, false);

  // Boss arena platforms must sit comfortably within Pip's jump reach (~31px max jump)
  const bossPlatforms = s1.platforms.filter(
    (p) => p.x >= s1.bossZone.x && p.x + p.w <= s1.bossZone.x + s1.bossZone.w,
  );
  assert.equal(bossPlatforms.length, 2, "Expected 2 platforms in Big Rock's arena");
  for (const p of bossPlatforms) {
    const heightAboveFloor = s1.groundY - p.y;
    assert.ok(
      heightAboveFloor >= 20 && heightAboveFloor <= 28,
      `Expected Volcano boss platform height in 20..28px for comfortable jumping, got ${heightAboveFloor}px`,
    );
  }

  // Procedural variation across seeds
  const types1 = s1.enemies.map((e) => `${e.type}@${Math.round(e.x)}`).join(",");
  const types2 = s2.enemies.map((e) => `${e.type}@${Math.round(e.x)}`).join(",");
  assert.notEqual(types1, types2, "Expected procedural enemy/chunk variation across seeds");
});

test("Stage 4 Lava Pool deals 15 damage and teleports Pip back to the last safe land touched", () => {
  const stage = generateVolcanoStage(404);
  const questState = createInitialQuestState(404);
  questState.maxHp = 45;
  questState.hp = 45;
  let lavaSfxCount = 0;

  const sceneStub = {
    stage,
    questState,
    finished: false,
    shakeTimer: 0,
    hero: {
      ...GrasslandGameScene.prototype._createHeroRuntime(),
      x: stage.lavaZones[0].x + 10,
      y: stage.lavaZones[0].y + 4,
      lastSafeX: 52,
      lastSafeY: stage.groundY,
    },
    sfx: {
      playLavaSplash() {
        lavaSfxCount += 1;
      },
      playHeroHurt() {},
    },
    _addPopup() {},
    _emitHud() {},
  };

  GrasslandGameScene.prototype._handleLavaFall.call(sceneStub, stage.lavaZones[0]);
  assert.equal(lavaSfxCount, 1);
  assert.equal(questState.hp, 30, "Expected exact 15 lava damage");
  assert.equal(sceneStub.hero.x, 52, "Expected teleport back to last safe X");
  assert.equal(sceneStub.hero.y, stage.groundY, "Expected teleport back to last safe Y");
});

test("Stage 4 climbable iron ladders lift Pip smoothly and Miniboss dome blocks falling lava rocks", () => {
  const stage = generateVolcanoStage(404);
  const vaultLadder = stage.ladders.find((l) => l.id === "volcano_vault_exit_ladder");
  assert.ok(vaultLadder);

  const sceneStub = {
    stage,
    questState: createInitialQuestState(404),
    finished: false,
    time: 0,
    cameraX: stage.templeZone.x,
    cameraY: 0,
    shakeTimer: 0,
    input: { left: false, right: false, up: true, down: false, jumpPressed: false, swordPressed: false, bowPressed: false, potionPressed: false },
    hero: {
      ...GrasslandGameScene.prototype._createHeroRuntime(),
      x: vaultLadder.x + 5,
      y: vaultLadder.bottomY - 4,
    },
    projectiles: [],
    fallingRocks: [
      {
        x: stage.templeZone.x + 80,
        y: stage.templeZone.y - 4,
        vx: 0,
        vy: 32,
        floorY: stage.templeZone.y,
        shatterTimer: 0,
      },
    ],
    lavaRockSpawnTimer: 5,
    sfx: {
      playLadderStep() {},
      playRockShatter() {},
      playJump() {},
    },
    _getActiveSolids: GrasslandGameScene.prototype._getActiveSolids,
    _isOverFloorGap: GrasslandGameScene.prototype._isOverFloorGap,
    _isOverWater: GrasslandGameScene.prototype._isOverWater,
    _isOverLava: GrasslandGameScene.prototype._isOverLava,
    _addPopup() {},
    _damageHero() {},
  };

  const yBefore = sceneStub.hero.y;
  GrasslandGameScene.prototype._updateHero.call(sceneStub, 0.25);
  assert.equal(sceneStub.hero.onLadder, true);
  assert.ok(sceneStub.hero.y < yBefore, "Expected Pip to climb upward on ladder");

  // Falling lava rock shatters cleanly on top of the Lava Brick Miniboss Arena roof!
  GrasslandGameScene.prototype._updateFallingLavaRocks.call(sceneStub, 0.2);
  assert.ok(sceneStub.fallingRocks[0].shatterTimer > 0, "Expected lava rock to shatter on dome roof");
  assert.ok(sceneStub.fallingRocks[0].y <= stage.templeZone.y, "Lava rock must not pass through dome roof");
});

test("Stage 4 Boss Big Rock unleashes Quake Eruption shockwaves + magma fountain, Boulder Barrage, Magma Rush, and persists crumbled upon defeat", () => {
  const stage = generateVolcanoStage(404);
  const boss = stage.enemies.find((e) => e.id === "stage_boss");
  boss.active = true;
  boss.state = "windup";
  boss.stateTimer = 0.52;

  let slamSfx = 0;
  let fireballSfx = 0;
  const sceneStub = {
    stage,
    questState: createInitialQuestState(404),
    stageStats: { enemiesDefeated: 0, xpEarned: 0, acornsEarned: 0, potionsUsed: 0 },
    shakeTimer: 0,
    projectiles: [],
    sfx: {
      playBossSlam() {
        slamSfx += 1;
      },
      playBossFall() {},
      playFireball() {
        fireballSfx += 1;
      },
      playLavaSplash() {},
      playRockShatter() {},
    },
    _addPopup() {},
  };

  // 1. Quake Eruption spawns 2 ground shockwaves AND 3 erupting magma boulders!
  GrasslandGameScene.prototype._updateBigRock.call(sceneStub, boss, 0.08, -60, 60, boss.homeY);
  assert.equal(boss.state, "slam");
  assert.equal(slamSfx, 1);
  assert.equal(sceneStub.projectiles.filter((p) => p.kind === "quake_wave").length, 2);
  assert.equal(sceneStub.projectiles.filter((p) => p.kind === "lava_boulder").length, 3);

  // 2. Boulder Barrage hurls a 3-boulder multi-arc spread!
  sceneStub.projectiles = [];
  boss.state = "toss";
  boss.stateTimer = 0.25;
  boss.actionFired = false;
  GrasslandGameScene.prototype._updateBigRock.call(sceneStub, boss, 0.08, -90, 90, boss.homeY);
  assert.equal(fireballSfx, 1);
  assert.equal(sceneStub.projectiles.filter((p) => p.kind === "lava_boulder").length, 3);

  // 3. Magma Rush bull-rushes across the arena!
  boss.state = "charge";
  boss.chargeDir = -1;
  boss.stateTimer = 0;
  const xBeforeRush = boss.x;
  GrasslandGameScene.prototype._updateBigRock.call(sceneStub, boss, 0.2, -90, 90, boss.homeY);
  assert.ok(boss.x < xBeforeRush - 15, "Expected fast Magma Rush movement across arena");

  GrasslandGameScene.prototype._defeatEnemy.call(sceneStub, boss);
  assert.equal(boss.persistDefeated, true, "Big Rock should remain as a smoking boulder pile on defeat");
});

test("Stage 5 Mine generates a deterministic 3-floor single-path cavern with 3 escalating Wiggle Worms, C4, TNT, Elevators, Unstable Earth, and Squirrel God Boss", () => {
  const m1 = generateStage(5, 505);
  const m2 = generateMineStage(505);
  const mOther = generateMineStage(999);

  assert.equal(m1.stage, 5);
  assert.equal(m1.theme, "mine");
  assert.equal(m1.name, "The Mine");
  assert.equal(m1.multiFloor, true);
  assert.equal(m1.noSurfaceGround, true);
  assert.deepEqual(m1.solids, m2.solids);
  assert.notEqual(
    JSON.stringify(m1.enemies.map((e) => [e.type, e.x, e.y])),
    JSON.stringify(mOther.enemies.map((e) => [e.type, e.x, e.y])),
  );

  // Mandatory C4 pickup right near Start + C4 ground block on Floor 3
  const c4Pickup = m1.pickups.find((p) => p.type === "c4");
  assert.ok(c4Pickup && c4Pickup.x > m1.heroStartX && c4Pickup.x < 120);
  const c4Wall = m1.breakableWalls.find((bw) => bw.kind === "c4");
  assert.ok(c4Wall && !c4Wall.broken && !c4Wall.c4Planted);

  // 3 escalating Wiggle Worm encounters each gating a locked iron Boss Gate!
  const worms = m1.enemies.filter((e) => e.type === "wiggle_worm").sort((a, b) => a.phase - b.phase);
  assert.equal(worms.length, 3);
  assert.deepEqual(worms.map((w) => w.phase), [1, 2, 3]);
  assert.ok(worms[0].maxHp < worms[1].maxHp && worms[1].maxHp < worms[2].maxHp);
  assert.equal(m1.minibossZones.length, 3);
  for (const w of worms) {
    assert.equal(w.active, false);
    const gate = m1.doors.find((d) => d.unlockOnEnemyId === w.id);
    assert.ok(gate && gate.open === false, `Expected locked Boss Gate for ${w.id}`);
  }

  // Stage 5 Boss (Squirrel God of Infection) + hidden Portal until defeated
  const boss = m1.enemies.find((e) => e.id === "stage_boss");
  assert.ok(boss && boss.type === "squirrel_god" && boss.active === false);
  assert.equal(m1.portal.visible, false);
  assert.equal(m1.portal.unlocked, false);

  // Elevators (including 1 Skull-Sign Trap Elevator with ceiling spikes!), 2 TNT Pits, 8 Unstable Earth tiles, Wall Lanterns
  assert.equal(m1.elevators.length, 3);
  assert.equal(m1.elevators.filter((el) => el.trap).length, 1);
  assert.ok(m1.spikes.some((sp) => sp.ceiling && sp.trapRespawnX != null));
  assert.ok(m1.scenery.some((sc) => sc.kind === "skull_sign"));
  assert.equal(m1.tntPads.length, 2);
  assert.equal(m1.unstableFloors.length, 8);
  assert.ok(m1.lanterns.length >= 20, "Expected dark mine wall lanterns across all 3 floors");

  // Regression check: enemy walking on Floor 2 (y=272) directly over Floor 1 divider wall (x=398..414, y=286)
  // must stay firmly on top of Floor 2 (y=272) and never drop into the floor onto the lower wall!
  const supportY = GrasslandGameScene.prototype._getSupportYForEnemy.call(
    { stage: m1, _isOverFloorGap: () => false },
    405,
    272,
  );
  assert.equal(supportY, 272);

  // Regression check: EVERY suspended platform in Stage 5 must have >= 24px ceiling headroom (Pip h=17)
  for (const p of m1.platforms) {
    let minClear = Infinity;
    for (const s of m1.solids) {
      if (s.x + s.w > p.x + 3 && s.x < p.x + p.w - 3 && s.y + s.h <= p.y) {
        minClear = Math.min(minClear, p.y - (s.y + s.h));
      }
    }
    assert.ok(minClear >= 24, `Platform (${p.x}..${p.x + p.w}, y=${p.y}) only has ${minClear}px headroom`);
  }
});

test("Stage 5 Mine mechanics: C4 pickup & auto-plant blast, sword-breakable walls, elevators, 5s TNT (50 HP), and 2s unstable earth collapse", () => {
  const stage = generateMineStage(505);
  const qs = createInitialQuestState(505);
  qs.maxHp = 80;
  qs.hp = 80;

  let exploded = 0;
  let brokenWallSfx = 0;
  let elevatorSfx = 0;
  let crumbleSfx = 0;

  const sceneStub = {
    stage,
    questState: qs,
    time: 0,
    shakeTimer: 0,
    finished: false,
    stageStats: { enemiesDefeated: 0, xpEarned: 0, acornsEarned: 0, potionsUsed: 0 },
    hero: {
      x: 84,
      y: stage.heroStartY,
      w: 10,
      h: 17,
      facing: 1,
      vx: 0,
      vy: 0,
      knockbackVx: 0,
      knockbackTimer: 0,
      onGround: true,
      hasC4: false,
      invulnTimer: 0,
      swordHitIds: new Set(),
    },
    sfx: {
      playPickup() {},
      playHit() {},
      playWallBreak() { brokenWallSfx += 1; },
      playElevator() { elevatorSfx += 1; },
      playTntTick() {},
      playExplosion() { exploded += 1; },
      playEarthCrumble() { crumbleSfx += 1; },
      playHeroHurt() {},
    },
    _addPopup() {},
    _emitHud() {},
    _openChest() {},
    _damageEnemy() {},
    onHeroDefeated: null,
  };

  // 1. Pick up mandatory C4 right near Start
  GrasslandGameScene.prototype._updatePickupsAndChests.call(sceneStub);
  assert.equal(sceneStub.hero.hasC4, true);

  // 2. Walk to C4 Ground dotted outline -> auto-plants C4 and blasts wall open after countdown!
  const c4Wall = stage.breakableWalls.find((bw) => bw.kind === "c4");
  sceneStub.hero.x = c4Wall.outlineX;
  sceneStub.hero.y = c4Wall.y + c4Wall.h;
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 0.1);
  assert.equal(c4Wall.c4Planted, true);
  assert.equal(c4Wall.broken, false);
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 2.5);
  assert.equal(c4Wall.broken, true);
  assert.equal(exploded, 1);

  // 3. All breakable walls are vertical (no unbreakable horizontal floor blockers!) & sword slashes smash them!
  for (const bw of stage.breakableWalls) {
    assert.ok(bw.h > bw.w, `Expected vertical breakable wall (${bw.id}: ${bw.w}x${bw.h})`);
  }
  const mineWall = stage.breakableWalls.find((bw) => bw.id === "mine_wall_f2_ladder");
  sceneStub.hero.x = mineWall.x - 6;
  sceneStub.hero.y = mineWall.y + mineWall.h;
  sceneStub.hero.facing = 1;
  for (let i = 0; i < mineWall.maxHp; i += 1) {
    sceneStub.hero.swordHitIds.clear();
    GrasslandGameScene.prototype._checkHeroSwordHits.call(sceneStub);
  }
  assert.equal(mineWall.broken, true);
  assert.equal(brokenWallSfx, 1);

  // 4. Baddies can walk cleanly across shaft seams onto BOTH bottom-stopped AND top-stopped elevators!
  const trapElev = stage.elevators.find((e) => e.trap);
  const f2Mob = { x: trapElev.x - 4, y: trapElev.yBottom + 6, w: 16, h: 16, kind: "mine_miner", arenaMinX: 358, arenaMaxX: 568 };
  const mobChecker = { stage, _isOverFloorGap: () => false, _isOverWater: () => false, _isOverLava: () => false };
  for (const probeX of [trapElev.x - 2, trapElev.x, trapElev.x + 12, trapElev.x + trapElev.w + 2]) {
    assert.equal(
      GrasslandGameScene.prototype._isBlockedForNormalMob.call(mobChecker, probeX, f2Mob),
      false,
      `Expected baddie to walk freely across bottom-stopped elevator at x=${probeX}`,
    );
  }
  const elevSupportY = GrasslandGameScene.prototype._getSupportYForEnemy.call(
    { stage, _isOverFloorGap: () => false },
    trapElev.x + 12,
    f2Mob.y,
  );
  assert.equal(elevSupportY, trapElev.y);

  // Also test top-stopped Elevator #1 on Floor 2 (exact seam x=166..164 between floor slab and elevator!)
  const elev1 = stage.elevators[0];
  elev1.y = elev1.yTop;
  elev1.state = "paused_top";
  const blobTop = { x: 170, y: elev1.yTop, w: 16, h: 12, kind: "ground", arenaMinX: 114, arenaMaxX: 356 };
  for (const probeX of [167, 166, 165, 164, 150, 134, 133, 132]) {
    assert.equal(
      GrasslandGameScene.prototype._isBlockedForNormalMob.call(mobChecker, probeX, blobTop),
      false,
      `Expected baddie to cross top-stopped elevator seam at x=${probeX}`,
    );
  }
  // Reset elev1 to bottom for step 5
  elev1.y = elev1.yBottom;
  elev1.state = "idle_bottom";

  // 5. Elevator activates when Pip steps on it, rises to yTop, pauses, and lowers automatically!
  const elev = stage.elevators[0];
  sceneStub.hero.x = elev.x + 12;
  sceneStub.hero.y = elev.y;
  sceneStub.hero.onGround = true;
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 0.1);
  assert.equal(elev.state, "rising");
  assert.equal(elevatorSfx, 1);
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 3.0);
  assert.equal(elev.y, elev.yTop);
  assert.equal(elev.state, "paused_top");
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 2.0);
  assert.equal(elev.state, "lowering");

  // 6. TNT Surface counts down 5 seconds, deals 50 HP on ground level, and NEVER recharges (one-time use)!
  const tnt = stage.tntPads[0];
  sceneStub.hero.x = tnt.x + 20;
  sceneStub.hero.y = tnt.y + tnt.h;
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 0.1);
  assert.equal(tnt.state, "counting");
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 5.1);
  assert.equal(qs.hp, 30, "Expected flat 50 HP TNT explosion damage (80 -> 30)");
  assert.equal(tnt.state, "spent");
  assert.equal(exploded, 2);
  // Waiting long after detonation must keep TNT permanently spent (never re-arms!)
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 10.0);
  assert.equal(tnt.state, "spent");

  // 7. Jumping ~1/2 jump upward (or standing on a platform above TNT) takes ZERO blast damage,
  // while a baddie walking on the TNT pad sets it off AND takes 50 HP explosion damage!
  const tnt2 = stage.tntPads[1];
  const tntMob = stage.enemies.find((e) => !e.isBoss && !e.isMiniboss);
  tntMob.active = true;
  tntMob.hp = 60;
  tntMob.maxHp = 60;
  tntMob.x = tnt2.x + 22;
  tntMob.y = tnt2.y + tnt2.h;
  // Pip is safely away while the baddie steps onto TNT #2 and triggers the fuse!
  sceneStub.hero.x = tnt2.x + 20;
  sceneStub.hero.y = tnt2.y + tnt2.h - 16;
  sceneStub._defeatEnemy = () => {};
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 0.1);
  assert.equal(tnt2.state, "counting", "Expected baddie stepping on TNT pad to start countdown");
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 5.1);
  assert.equal(tnt2.state, "spent");
  assert.equal(qs.hp, 30, "Jumping ~1/2 jump upward above TNT should take zero blast damage");
  assert.equal(tntMob.hp, 10, "Expected baddie on TNT to take 50 HP explosion damage (60 -> 10)");

  // 8. Unstable Earth crumbles & falls away left-to-right in 2 seconds once Pip walks onto it!
  const uf = stage.unstableFloors[0];
  const ufRight = stage.unstableFloors[stage.unstableFloors.length - 1];
  sceneStub.hero.x = uf.x + 8;
  sceneStub.hero.y = uf.y;
  sceneStub.hero.onGround = true;
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 0.1);
  assert.equal(uf.state, "shaking");
  assert.ok(crumbleSfx >= 1);
  assert.ok(
    uf.timer < ufRight.timer,
    `Expected left tile to collapse before right tile (${uf.timer} < ${ufRight.timer})`,
  );
  // Advance partway: leftmost tile falls first while rightmost tile is still shaking!
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 1.45);
  assert.equal(uf.state, "fallen", "Expected leftmost unstable tile to fall first");
  assert.equal(ufRight.state, "shaking", "Expected rightmost unstable tile to fall last");
  // Advance remainder: entire unstable bridge has fallen by ~2s
  GrasslandGameScene.prototype._updateMineMechanics.call(sceneStub, 0.8);
  assert.ok(stage.unstableFloors.every((t) => t.state === "fallen"));
});

test("Stage 5 Wiggle Worm scales across 3 phases and Squirrel God rotates 4 attacks with active yellow cleave arc damage", () => {
  const stage = generateMineStage(505);
  const worms = stage.enemies.filter((e) => e.type === "wiggle_worm").sort((a, b) => a.phase - b.phase);
  const boss = stage.enemies.find((e) => e.id === "stage_boss");
  const qs = createInitialQuestState(505);
  let heroHits = 0;
  const sceneStub = {
    stage,
    questState: qs,
    time: 0,
    shakeTimer: 0,
    finished: false,
    projectiles: [],
    hero: { x: boss.x - 32, y: boss.homeY, w: 10, h: 17, invulnTimer: 0 },
    sfx: { playWormPunch() {}, playSword() {}, playFireball() {}, playBossSlam() {}, playBossFall() {}, playHeroHurt() {} },
    stageStats: { enemiesDefeated: 0, xpEarned: 0, acornsEarned: 0, potionsUsed: 0 },
    _addPopup() {},
    _damageHero() {
      heroHits += 1;
    },
  };

  // Phase 2 Wiggle Worm uppercut launches a ground-skimming seismic_wave!
  const w2 = worms[1];
  w2.active = true;
  w2.state = "uppercut";
  w2.stateTimer = 0.34;
  w2.waveFired = false;
  GrasslandGameScene.prototype._updateWiggleWorm.call(sceneStub, w2, 0.05, -40, 40, w2.homeY);
  assert.equal(sceneStub.projectiles.filter((p) => p.kind === "seismic_wave").length, 1);

  // Phase 3 Wiggle Worm whirlwind moves across arena!
  const w3 = worms[2];
  w3.active = true;
  w3.state = "whirlwind";
  w3.spinDir = -1;
  w3.stateTimer = 0;
  const w3StartX = w3.x;
  GrasslandGameScene.prototype._updateWiggleWorm.call(sceneStub, w3, 0.25, -40, 40, w3.homeY);
  assert.ok(w3.x < w3StartX - 15);

  // Squirrel God strictly rotates all 4 attacks even when Pip stays right next to him (absDist = 32)!
  boss.active = true;
  const seenMoves = [];
  for (let i = 0; i < 4; i += 1) {
    boss.state = "stalk";
    boss.stateTimer = 0.7;
    GrasslandGameScene.prototype._updateSquirrelGod.call(sceneStub, boss, 0.05, -32, 32, boss.homeY);
    seenMoves.push(boss.state);
  }
  assert.deepEqual(seenMoves, ["cleave", "volley", "dash", "leap_slam"]);

  // Touching the yellow cleave arc MID-SLASH (after initial frame 0.42s) MUST damage Pip!
  boss.state = "cleave";
  boss.cleaveDir = -1;
  boss.cleaveSfxDone = true;
  boss.stateTimer = 0.65;
  sceneStub.hero.x = boss.x - 36;
  sceneStub.hero.y = boss.homeY - 22; // right inside the upper yellow cleave arc!
  GrasslandGameScene.prototype._updateSquirrelGod.call(sceneStub, boss, 0.05, -36, 36, boss.homeY);
  assert.equal(heroHits, 1, "Expected touching the yellow cleave arc mid-slash to damage Pip");

  // Squirrel God Spore Volley fires 4 spore_orbs!
  sceneStub.projectiles = [];
  boss.state = "volley";
  boss.stateTimer = 0.32;
  boss.volleyWavesFired = 0;
  GrasslandGameScene.prototype._updateSquirrelGod.call(sceneStub, boss, 0.05, -60, 60, boss.homeY);
  assert.equal(sceneStub.projectiles.filter((p) => p.kind === "spore_orb").length, 4);

  // Squirrel God Spore Slam lands and unleashes 2 seismic_waves + 3 arcing spore_orbs!
  sceneStub.projectiles = [];
  boss.state = "leap_slam";
  boss.slamLanded = false;
  boss.y = boss.homeY - 4;
  boss.vy = 180;
  GrasslandGameScene.prototype._updateSquirrelGod.call(sceneStub, boss, 0.05, -20, 20, boss.homeY);
  assert.equal(boss.slamLanded, true);
  assert.equal(sceneStub.projectiles.filter((p) => p.kind === "seismic_wave").length, 2);
  assert.equal(sceneStub.projectiles.filter((p) => p.kind === "spore_orb").length, 3);

  GrasslandGameScene.prototype._defeatEnemy.call(sceneStub, boss);
  assert.equal(boss.persistDefeated, true);
});

test("Every enemy sprite in ENEMY_SPECS and all Mine props render cleanly across all animation states without throwing", () => {
  const noop = () => {};
  const ctx = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    globalAlpha: 1,
    fillRect: noop,
    strokeRect: noop,
    setLineDash: noop,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    closePath: noop,
    fill: noop,
    stroke: noop,
    arc: noop,
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    rotate: noop,
  };
  const states = [
    "patrol",
    "attack",
    "spin",
    "puffed",
    "slither",
    "charge",
    "normal",
    "windup",
    "slam",
    "toss",
    "stalk",
    "jab",
    "uppercut",
    "whirlwind",
    "cleave",
    "volley",
    "dash",
    "leap_slam",
    "defeated",
  ];
  for (const spec of Object.values(ENEMY_SPECS)) {
    for (const st of states) {
      const blooms = [];
      drawEnemySprite(
        ctx,
        {
          ...spec,
          type: spec.id,
          homeX: 50,
          facing: -1,
          phase: 3,
          state: st,
          stateTimer: 0.45,
          hurtTimer: 0.1,
          dying: st === "defeated",
          defeated: st === "defeated",
          deathTimer: 0.5,
          fallProgress: 0.8,
        },
        100,
        100,
        1.25,
        blooms,
      );
      for (const b of blooms) {
        assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y) && b.r > 0, `Invalid bloom on ${spec.id}/${st}`);
      }
    }
  }

  // Verify Stage 5 Mine & Stage 6 Snowy Peaks prop renderers + Winter Pip cleanly too
  const blooms = [];
  drawBreakableWall(ctx, { x: 10, y: 10, w: 16, h: 48, hp: 2, maxHp: 3, kind: "mineable", broken: false }, 10, 10, 1.0, blooms);
  drawBreakableWall(ctx, { x: 40, y: 10, w: 24, h: 64, kind: "c4", broken: false, c4Planted: false }, 40, 10, 1.0, blooms);
  drawBreakableWall(ctx, { x: 40, y: 10, w: 24, h: 64, kind: "c4", broken: false, c4Planted: true, c4Timer: 1.2 }, 40, 10, 1.0, blooms);
  drawElevator(ctx, { x: 20, y: 80, w: 30, h: 6, yTop: 20, yBottom: 80, state: "idle_bottom", trap: true }, 20, 80, 1.0, blooms);
  drawTntPad(ctx, { x: 30, y: 80, w: 50, h: 6, state: "counting", timer: 2.0 }, 30, 80, 1.0, blooms);
  drawUnstableFloor(ctx, { x: 30, y: 80, w: 20, h: 12, state: "shaking", fallOffset: 0 }, 30, 80, 1.0);
  drawWallLantern(ctx, 50, 50, 1.0, blooms);
  drawTallPineTree(ctx, 80, 140, 62, 1.0);
  drawThinIceTile(ctx, { x: 100, y: 120, w: 16, h: 6, state: "cracking", fallOffset: 0 }, 100, 120, 1.0);
  drawHangingIcicle(ctx, { x: 120, y: 60, w: 8, h: 14, state: "wiggling" }, 120, 60, 1.0);
  drawSnowdrift(ctx, { x: 140, y: 120, w: 20, h: 9, bounceAnim: 0.5 }, 140, 120, 1.0);
  drawIceBlockWall(ctx, { x: 160, y: 90, w: 18, h: 32, hp: 2, maxHp: 3, broken: false }, 160, 90, blooms);
  drawHotSpringPool(ctx, { x: 180, y: 140, w: 96, h: 12 }, 180, 140, 1.0, blooms);
  drawHotWaterJet(ctx, { x: 240, y: 142, topY: 90, w: 28 }, 240, 142, 90, 1.0, blooms);
  for (const act of ["idle", "walk", "attack", "bow", "drink"]) {
    drawHeroSprite(ctx, 60, 100, { facing: 1, action: act, actionProgress: 0.4, winter: true }, 1.2, blooms);
  }
  assert.ok(blooms.length > 0);
});

test("Stage 6 Snowy Peaks has Volcano-like length, uphill/downhill elevation, Frozen Mountain Tunnel, Hot-Spring Vault, Blizzard Ascent, and Borealis Summit", () => {
  const s1 = generateStage(6, 606);
  const s2 = generateSnowyPeaksStage(606);
  const s3 = generateSnowyPeaksStage(919);

  assert.equal(s1.theme, "snowy_peaks");
  assert.equal(s1.winterHero, true);
  assert.equal(s1.noSurfaceGround, true);
  assert.ok(s1.length >= 3000, `Expected Volcano-scale length >= 3000px, got ${s1.length}`);
  assert.deepEqual(s1.platforms, s2.platforms);
  assert.notEqual(
    JSON.stringify(s1.enemies.map((e) => [e.type, e.x, e.y])),
    JSON.stringify(s3.enemies.map((e) => [e.type, e.x, e.y])),
    "Expected procedural variation across seeds in Snowy Peaks",
  );

  // Varied uphill & downhill elevation (summit climbs high while valley drops low!)
  const snowGrounds = s1.solids.filter((so) => so.style === "snow_ground");
  const minGroundY = Math.min(...snowGrounds.map((so) => so.y));
  const maxGroundY = Math.max(...snowGrounds.map((so) => so.y));
  assert.ok(minGroundY <= 72, `Expected high snowy summit <= 72, got ${minGroundY}`);
  assert.ok(maxGroundY >= 176, `Expected downhill valley >= 176, got ${maxGroundY}`);

  // Tall snow-draped pine trees in the background
  assert.ok((s1.pines || []).length >= 12);
  assert.ok(s1.pines.every((t) => t.h >= 50));

  // Frozen Mountain Tunnel miniboss arena with Frosthorn Yeti + 4 hanging tunnel icicles
  assert.equal(s1.templeZone.style, "mountain_tunnel");
  const yeti = s1.enemies.find((e) => e.id === "temple_miniboss");
  assert.equal(yeti.type, "frosthorn_yeti");
  assert.equal(yeti.isMiniboss, true);
  const tunnelIcicles = s1.icicles.filter((ic) => ic.tunnelIcicle);
  assert.equal(tunnelIcicles.length, 4);

  // Secret Healing Hot-Spring Vault with 8 individual Thin Ice tiles, Healing Pool, 2 chests, and Hot Water Jet
  assert.equal(s1.secretRoom.style, "hot_spring");
  assert.equal(s1.thinIceTiles.length, 8);
  assert.equal(s1.hotSpringPools.length, 1);
  assert.equal(s1.hotWaterJets.length, 1);
  const vaultChests = s1.chests.filter((c) => c.x >= s1.secretRoom.x && c.x <= s1.secretRoom.x + s1.secretRoom.w);
  assert.equal(vaultChests.length, 2);

  // Blizzard Summit Ascent zones climb toward the Borealis Mountain Summit
  assert.ok((s1.blizzardZones || []).length >= 4);

  // Borealis Frost Dragon summit boss + 2 reachable jump platforms (20..28px above summit floor)
  const boss = s1.enemies.find((e) => e.id === "stage_boss");
  assert.equal(boss.type, "borealis_dragon");
  assert.equal(boss.isBoss, true);
  const summitPlats = s1.platforms.filter(
    (p) => p.x >= s1.bossZone.x && p.x <= s1.bossZone.x + s1.bossZone.w,
  );
  assert.equal(summitPlats.length, 2);
  for (const p of summitPlats) {
    const clearance = s1.bossZone.floorY - p.y;
    assert.ok(clearance >= 20 && clearance <= 28, `Summit platform should be reachable, got clearance=${clearance}`);
  }
});

test("Stage 6 Thin Ice drops ONLY walked-on tiles, Hot Spring heals Pip, Hot Water Jet boosts Pip up, Icicles fall, and Ice Blocks shatter", () => {
  const stage = generateSnowyPeaksStage(606);
  const qs = createInitialQuestState(606);
  qs.maxHp = 80;
  qs.hp = 40;
  let crackSfx = 0;
  let shatterSfx = 0;
  let bounceSfx = 0;
  let healSfx = 0;

  const sceneStub = {
    stage,
    questState: qs,
    time: 0,
    shakeTimer: 0,
    finished: false,
    hero: {
      x: 40,
      y: stage.heroStartY,
      w: 10,
      h: 17,
      facing: 1,
      vx: 0,
      vy: 0,
      onGround: true,
      invulnTimer: 0,
      swordHitIds: new Set(),
    },
    sfx: {
      playIcicleCrack() { crackSfx += 1; },
      playIceShatter() { shatterSfx += 1; },
      playSteamVent() { bounceSfx += 1; },
      playBounce() { bounceSfx += 1; },
      playPotion() { healSfx += 1; },
      playHit() {},
    },
    _getActiveSolids: GrasslandGameScene.prototype._getActiveSolids,
    _addPopup() {},
    _emitHud() {},
    _damageHero() {},
    _damageEnemy() {},
  };

  // 1. Step onto Thin Ice tile #1 -> ONLY tile #1 cracks and falls; untouched tiles #0 and #2..7 stay solid!
  const t1 = stage.thinIceTiles[1];
  sceneStub.hero.x = t1.x + t1.w / 2;
  sceneStub.hero.y = t1.y;
  sceneStub.hero.onGround = true;
  GrasslandGameScene.prototype._updateSnowyPeaksMechanics.call(sceneStub, 0.05);
  assert.equal(t1.state, "cracking");
  assert.equal(crackSfx, 1);
  assert.equal(stage.thinIceTiles[0].state, "solid");
  assert.equal(stage.thinIceTiles[2].state, "solid");
  GrasslandGameScene.prototype._updateSnowyPeaksMechanics.call(sceneStub, 0.4);
  assert.equal(t1.state, "fallen");
  for (let i = 0; i < stage.thinIceTiles.length; i += 1) {
    if (i === 1) continue;
    assert.equal(stage.thinIceTiles[i].state, "solid", `Untouched thin ice tile #${i} must remain solid`);
  }

  // 2. Wading into the Healing Hot-Spring Pool heals Pip steadily up to maxHp!
  const pool = stage.hotSpringPools[0];
  sceneStub.hero.x = pool.x + pool.w / 2;
  sceneStub.hero.y = pool.y + 4;
  GrasslandGameScene.prototype._updateSnowyPeaksMechanics.call(sceneStub, 1.0);
  assert.ok(qs.hp > 40, `Expected Hot Spring to heal Pip above 40 HP, got ${qs.hp}`);
  assert.ok(healSfx >= 1);
  GrasslandGameScene.prototype._updateSnowyPeaksMechanics.call(sceneStub, 4.0);
  assert.equal(qs.hp, qs.maxHp);

  // 3. Hot Water Jet boosts Pip cleanly back up toward surface level!
  const jet = stage.hotWaterJets[0];
  sceneStub.hero.x = jet.x + jet.w / 2;
  sceneStub.hero.y = jet.y - 4;
  sceneStub.hero.vy = 0;
  GrasslandGameScene.prototype._updateSnowyPeaksMechanics.call(sceneStub, 0.05);
  assert.ok(sceneStub.hero.vy <= -180, `Expected Hot Water Jet upward velocity <= -180, got ${sceneStub.hero.vy}`);
  assert.ok(bounceSfx >= 1);

  // 4. Hanging Icicle wiggles when Pip walks underneath, falls, and shatters on impact!
  const ic = stage.icicles.find((c) => !c.tunnelIcicle);
  sceneStub.hero.x = ic.x;
  sceneStub.hero.y = ic.y + 38;
  GrasslandGameScene.prototype._updateSnowyPeaksMechanics.call(sceneStub, 0.05);
  assert.equal(ic.state, "wiggling");
  GrasslandGameScene.prototype._updateSnowyPeaksMechanics.call(sceneStub, 0.5);
  assert.equal(ic.state, "falling");
  GrasslandGameScene.prototype._updateSnowyPeaksMechanics.call(sceneStub, 1.2);
  assert.equal(ic.state, "shattered");
  assert.ok(shatterSfx >= 1);

  // 5. Sword slashes shatter a Glacier Ice Block wall!
  const iceWall = stage.breakableWalls.find((bw) => bw.style === "ice_block");
  assert.ok(iceWall, "Expected at least one breakable glacier ice block in Stage 6");
  sceneStub.hero.x = iceWall.x - 6;
  sceneStub.hero.y = iceWall.y + iceWall.h;
  sceneStub.hero.facing = 1;
  for (let i = 0; i < iceWall.maxHp; i += 1) {
    sceneStub.hero.swordHitIds.clear();
    GrasslandGameScene.prototype._checkHeroSwordHits.call(sceneStub);
  }
  assert.equal(iceWall.broken, true);
});

test("Stage 6 Frosthorn Yeti shakes tunnel icicles loose and Borealis Frost Dragon rotates all 4 attacks with Aurora Breath hitbox", () => {
  const stage = generateSnowyPeaksStage(606);
  const yeti = stage.enemies.find((e) => e.id === "temple_miniboss");
  const boss = stage.enemies.find((e) => e.id === "stage_boss");
  const qs = createInitialQuestState(606);
  let heroHits = 0;

  const sceneStub = {
    stage,
    questState: qs,
    time: 0,
    shakeTimer: 0,
    finished: false,
    projectiles: [],
    hero: { x: boss.x - 32, y: boss.homeY, w: 10, h: 17, invulnTimer: 0 },
    sfx: {
      playYetiRoar() {},
      playIceSlide() {},
      playSnowGust() {},
      playIcicleCrack() {},
      playBossFall() {},
      playEnemyDefeat() {},
    },
    stageStats: { enemiesDefeated: 0, xpEarned: 0, acornsEarned: 0, potionsUsed: 0 },
    _addPopup() {},
    _damageHero() {
      heroHits += 1;
    },
  };

  // Walking straight through the Frozen Mountain Tunnel one-way gate on the ground floor (y = tz.floorY,
  // below stage.groundY!) must immediately activate Frosthorn Yeti without jumping onto the platform!
  const tz = stage.templeZone;
  assert.equal(yeti.active, false);
  sceneStub.hero.x = tz.x + 15;
  sceneStub.hero.y = tz.floorY;
  GrasslandGameScene.prototype._checkZoneTriggers.call(sceneStub);
  assert.equal(tz.entered, true, "Expected entering the Frozen Mountain Tunnel on the floor to trigger templeZone");
  assert.equal(yeti.active, true, "Expected Frosthorn Yeti to spawn immediately past the one-way wall");

  // Frosthorn Yeti strictly rotates stomp -> roll -> breath
  const yetiMoves = [];
  for (let i = 0; i < 3; i += 1) {
    yeti.state = "stalk";
    yeti.stateTimer = 1.2;
    GrasslandGameScene.prototype._updateFrosthornYeti.call(sceneStub, yeti, 0.05, -40, 40, yeti.homeY);
    yetiMoves.push(yeti.state);
  }
  assert.deepEqual(yetiMoves, ["stomp", "roll", "breath"]);

  // Frosthorn Yeti stomp shakes hanging tunnel icicles loose & spawns twin ground ice_waves!
  yeti.state = "stomp";
  yeti.stateTimer = 0.44;
  yeti.moveFired = false;
  GrasslandGameScene.prototype._updateFrosthornYeti.call(sceneStub, yeti, 0.05, -40, 40, yeti.homeY);
  assert.equal(sceneStub.projectiles.filter((p) => p.kind === "ice_wave").length, 2);
  const wigglingTunnelIcicles = stage.icicles.filter((ic) => ic.tunnelIcicle && ic.state === "wiggling");
  assert.equal(wigglingTunnelIcicles.length, 4);

  // Borealis Frost Dragon strictly rotates all 4 attacks: breath -> swoop -> barrage -> slam
  boss.active = true;
  const dragonMoves = [];
  for (let i = 0; i < 4; i += 1) {
    boss.state = "stalk";
    boss.stateTimer = 1.2;
    GrasslandGameScene.prototype._updateBorealisDragon.call(sceneStub, boss, 0.05, -40, 40, boss.homeY);
    dragonMoves.push(boss.state);
  }
  assert.deepEqual(dragonMoves, ["breath", "swoop", "barrage", "slam"]);

  // Aurora Frost Breath damages Pip continuously in front of the dragon & fires frost bolts
  sceneStub.projectiles = [];
  boss.state = "breath";
  boss.breathDir = -1;
  boss.stateTimer = 0.45;
  boss.moveFired = false;
  sceneStub.hero.x = boss.x - 36;
  sceneStub.hero.y = boss.homeY;
  GrasslandGameScene.prototype._updateBorealisDragon.call(sceneStub, boss, 0.05, -36, 36, boss.homeY);
  assert.equal(heroHits, 1, "Expected Aurora Frost Breath beam to damage Pip");
  assert.equal(sceneStub.projectiles.filter((p) => p.kind === "frost_bolt").length, 2);

  // Enrages below 45% HP into BOREALIS FURY and persists peacefully snoozing on defeat
  boss.hp = Math.floor(boss.maxHp * 0.4);
  GrasslandGameScene.prototype._updateBorealisDragon.call(sceneStub, boss, 0.05, -36, 36, boss.homeY);
  assert.equal(boss.enraged, true);

  GrasslandGameScene.prototype._defeatEnemy.call(sceneStub, boss);
  assert.equal(boss.persistDefeated, true);

  // Defeating Frosthorn Yeti completes its defeat collapse and automatically opens the tunnel exit door!
  const exitDoor = stage.doors.find((d) => d.id === "temple_exit");
  assert.equal(exitDoor.unlockOnEnemyId, "temple_miniboss");
  assert.equal(exitDoor.open, false);
  sceneStub.sfx.playPortal = () => {};
  sceneStub.sfx.playBossVictory = () => {};
  sceneStub._isBlockedForNormalMob = () => false;
  sceneStub._getSupportYForEnemy = (_x, y) => y;
  GrasslandGameScene.prototype._defeatEnemy.call(sceneStub, yeti);
  assert.equal(yeti.persistDefeated, true);
  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 0.9);
  assert.equal(yeti.defeated, true);
  GrasslandGameScene.prototype._updateDoors.call(sceneStub, 0.1);
  assert.equal(exitDoor.open, true, "Expected Frozen Mountain Tunnel exit door to open when Frosthorn Yeti is defeated");
  GrasslandGameScene.prototype._updateDoors.call(sceneStub, 1.0);
  assert.equal(exitDoor.openProgress, 1);
});

test("Stage 6 Slide Penguin slides down drop-off ledges toward Pip and bounces off upward ledges instead of climbing", () => {
  const stage = {
    theme: "snowy_peaks",
    noSurfaceGround: true,
    groundY: 160,
    portal: { x: 800, y: 160 },
    solids: [
      { x: 0, y: 140, w: 120, h: 80, style: "snow_ground" },   // left high ledge
      { x: 120, y: 162, w: 100, h: 60, style: "snow_ground" }, // lower valley terrace
      { x: 220, y: 140, w: 120, h: 80, style: "snow_ground" }, // right raised wall/ledge
    ],
    breakableWalls: [],
    floorGaps: [],
    waterZones: [],
    lavaZones: [],
    enemies: [
      {
        id: "test_penguin",
        type: "slide_penguin",
        kind: "slide_penguin",
        active: true,
        defeated: false,
        dying: false,
        x: 108,
        y: 140,
        homeX: 90,
        homeY: 140,
        w: 14,
        h: 14,
        speed: 44,
        facing: 1,
        patrolDir: 1,
        patrolRange: 26,
        state: "waddle",
        stateTimer: 1.0,
        hurtTimer: 0,
        vy: 0,
      },
    ],
  };

  const penguin = stage.enemies[0];
  const sceneStub = {
    stage,
    time: 0,
    projectiles: [],
    hero: { x: 175, y: 162, w: 10, h: 17, invulnTimer: 0 },
    sfx: { playIceSlide() {} },
    _getSupportYForEnemy: GrasslandGameScene.prototype._getSupportYForEnemy,
    _isBlockedForNormalMob: GrasslandGameScene.prototype._isBlockedForNormalMob,
    _isOverFloorGap: () => false,
    _isOverWater: () => false,
    _isOverLava: () => false,
    _damageHero() {},
  };

  // 1. Penguin spots Pip down on the lower terrace (y=162), starts sliding right, drops off edge x=120, and lands on y=162!
  for (let i = 0; i < 20; i += 1) {
    GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 0.04);
  }
  assert.equal(penguin.state, "slide");
  assert.ok(penguin.x > 130, `Expected penguin to slide off ledge past x=120, got x=${penguin.x}`);
  assert.equal(penguin.y, 162, `Expected penguin to drop smoothly to lower terrace y=162, got y=${penguin.y}`);

  // 2. Keep sliding right into the raised ledge at x=220 (y=140): penguin MUST NOT ride up, and bounces left!
  penguin.x = 212;
  penguin.y = 162;
  penguin.facing = 1;
  penguin.state = "slide";
  penguin.stateTimer = 0.2;
  penguin.slideBounced = false;
  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 0.04);
  assert.equal(penguin.y, 162, "Penguin must not climb up onto the raised ledge");
  assert.equal(penguin.facing, -1, "Penguin should bounce and slide the opposite direction off the wall");
  assert.equal(penguin.slideBounced, true);

  // 3. Second wall hit during the same slide stands the penguin cleanly back up into waddle!
  penguin.x = 126;
  penguin.facing = -1;
  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 0.04);
  assert.equal(penguin.state, "waddle");
});

test("Lethal damage plays Pip KO fall-over animation for ~1.85s before invoking onHeroDefeated, and renders KO pose across all outfits", () => {
  const stage = generateSnowyPeaksStage(606);
  const qs = createInitialQuestState(606);
  qs.hp = 4;
  qs.defense = 0;

  let defeatCalls = 0;
  let defeatSfxCalls = 0;
  const hudSnapshots = [];
  const sceneStub = {
    stage,
    questState: qs,
    paused: false,
    finished: false,
    time: 0,
    shakeTimer: 0,
    cameraX: 0,
    cameraY: 0,
    popups: [],
    stageStats: { enemiesDefeated: 2, xpEarned: 45, acornsEarned: 9, potionsUsed: 1 },
    hero: {
      ...GrasslandGameScene.prototype._createHeroRuntime.call({}),
      x: stage.heroStartX + 12,
      y: stage.heroStartY - 14, // mid-air when taking the final blow!
      facing: 1,
      onGround: false,
    },
    sfx: {
      playHeroHurt() {},
      playHeroDefeat() { defeatSfxCalls += 1; },
    },
    clearInputs() {},
    _addPopup() {},
    _updatePopups: GrasslandGameScene.prototype._updatePopups,
    _getActiveSolids: GrasslandGameScene.prototype._getActiveSolids,
    _isOverFloorGap: GrasslandGameScene.prototype._isOverFloorGap,
    _updateCamera: GrasslandGameScene.prototype._updateCamera,
    _triggerHeroDefeat: GrasslandGameScene.prototype._triggerHeroDefeat,
    _updateHeroDying: GrasslandGameScene.prototype._updateHeroDying,
    _emitHud() {
      hudSnapshots.push({ hp: this.questState.hp, heroDying: this.hero.dying });
    },
    onHeroDefeated() {
      defeatCalls += 1;
    },
  };

  // Final blow drops HP to 0 -> starts KO animation & plays defeat cue, does NOT open dialog immediately!
  GrasslandGameScene.prototype._damageHero.call(sceneStub, 10, -1);
  assert.equal(qs.hp, 0);
  assert.equal(sceneStub.hero.dying, true);
  assert.equal(sceneStub.hero.action, "ko");
  assert.equal(sceneStub.finished, false);
  assert.equal(defeatCalls, 0, "Dialog must not pop up immediately on final blow");
  assert.equal(defeatSfxCalls, 1);
  assert.equal(hudSnapshots[hudSnapshots.length - 1].heroDying, true);

  // Mid-animation (~1.0s): Pip has landed on solid snow ground and is in the dizzy beat; dialog still hidden
  for (let i = 0; i < 20; i += 1) {
    GrasslandGameScene.prototype.update.call(sceneStub, 0.05);
  }
  assert.equal(sceneStub.finished, false);
  assert.equal(defeatCalls, 0);
  assert.equal(sceneStub.hero.onGround, true, "Pip should settle onto solid ground during KO fall");

  // Complete remaining KO beat (~1.9s total) -> dialog triggers cleanly once!
  for (let i = 0; i < 20; i += 1) {
    GrasslandGameScene.prototype.update.call(sceneStub, 0.05);
  }
  assert.equal(sceneStub.finished, true);
  assert.equal(defeatCalls, 1);

  // Smoke-test KO sprite rendering across recoil, fall, and dizzy stars for all 3 outfits!
  const noop = () => {};
  const ctx = {
    fillStyle: "",
    globalAlpha: 1,
    fillRect: noop,
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    rotate: noop,
  };
  for (const variant of [
    { winter: false, underwater: false },
    { winter: true, underwater: false },
    { winter: false, underwater: true },
  ]) {
    for (const koTimer of [0.1, 0.55, 1.25]) {
      const blooms = [];
      drawHeroSprite(ctx, 80, 120, { facing: 1, action: "ko", koTimer, ...variant }, 1.5, blooms);
      if (koTimer >= 1.0) {
        assert.ok(blooms.length > 0, "Expected dizzy star bloom on lying KO pose");
      }
    }
  }
});

test("Stage 7 Dreary Swamp has Volcano/Winter-scale length, procedural variation, Fire Arrow shrine, Quagmire, Dead Trees, Snapping Turtle Ruins, and Chad Frog Arena", () => {
  const s1 = generateStage(7, 707);
  const s2 = generateSwampStage(707);
  const s3 = generateSwampStage(989);

  assert.equal(s1.theme, "swamp");
  assert.equal(s1.name, "The Dreary Swamp");
  assert.equal(s1.noSurfaceGround, true);
  assert.ok(s1.length >= 3000, `Expected Stage 7 length >= 3000px, got ${s1.length}`);
  assert.deepEqual(s1.platforms, s2.platforms);
  assert.notEqual(
    JSON.stringify(s1.enemies.map((e) => [e.type, e.x, e.y])),
    JSON.stringify(s3.enemies.map((e) => [e.type, e.x, e.y])),
    "Expected procedural chunk variation across Stage 7 seeds",
  );

  // Fire Arrow Upgrade Shrine right near Start
  const firePickup = s1.pickups.find((p) => p.type === "fire_arrows");
  assert.ok(firePickup && firePickup.x < 120, "Expected Fire Arrow shrine right near Stage 7 start");

  // Shallow wadeable bogs, deep bog water pits, sinking Quagmire, burnable wood & bare dead trees!
  assert.ok((s1.shallowBogs || []).length >= 3);
  assert.ok((s1.waterZones || []).length >= 2);
  assert.equal((s1.quagmires || []).length, 1);
  assert.ok((s1.burnableWoods || []).length >= 4);
  assert.ok((s1.deadTrees || []).length >= 2);

  // Every bare dead tree must have climbable branch platforms reachable with Pip's ~31px jump AND clear its trunk!
  for (const dt of s1.deadTrees) {
    assert.ok(dt.branches.length >= 3);
    const leftBranches = dt.branches
      .filter((b) => b.x < dt.x)
      .sort((a, b) => b.y - a.y);
    assert.ok(leftBranches.length >= 2);
    let prevY = dt.y;
    for (const br of leftBranches) {
      const stepH = prevY - br.y;
      assert.ok(stepH > 0 && stepH <= 26, `Dead tree branch step ${stepH}px exceeds comfortable jump height`);
      prevY = br.y;
    }
    const topBranchY = leftBranches[leftBranches.length - 1].y;
    const trunkTopY = dt.y - dt.h;
    assert.ok(
      topBranchY - trunkTopY <= 26,
      `Top branch (${topBranchY}) must allow jumping cleanly over trunk top (${trunkTopY})`,
    );
  }

  // Moss-Block Miniboss Ruins + Snapping Turtle + exit door unlocked on defeat
  assert.equal(s1.templeZone.style, "moss_ruins");
  const turtle = s1.enemies.find((e) => e.id === "temple_miniboss");
  assert.equal(turtle.type, "snapping_turtle");
  assert.equal(turtle.isMiniboss, true);
  const exitDoor = s1.doors.find((d) => d.id === "temple_exit");
  assert.equal(exitDoor.unlockOnEnemyId, "temple_miniboss");

  // Chad Frog Boss Arena: Fire-Arrow-Only flag + 3 reachable jump platforms
  const boss = s1.enemies.find((e) => e.id === "stage_boss");
  assert.equal(boss.type, "chad_frog");
  assert.equal(boss.isBoss, true);
  assert.equal(boss.fireArrowOnly, true);
  const bossPlats = s1.platforms.filter((p) => p.x >= s1.bossZone.x && p.x <= s1.bossZone.x + s1.bossZone.w);
  assert.equal(bossPlats.length, 3);
  for (const bp of bossPlats) {
    const clearance = s1.bossZone.floorY - bp.y;
    assert.ok(clearance >= 22 && clearance <= 30, `Boss arena platform clearance ${clearance}px out of range`);
  }
});

test("Stage 7 Fire Arrows ignite wood & slow-burn dead trees to ash, Quagmire sinks/slows without drowning & pops up on jumps", () => {
  const stage = generateSwampStage(707);
  const qs = createInitialQuestState(707);
  let burnSfx = 0;
  let fireSfx = 0;
  let squelchSfx = 0;

  const sceneStub = {
    stage,
    questState: qs,
    time: 0,
    shakeTimer: 0,
    finished: false,
    projectiles: [],
    input: { left: false, right: true, up: false, down: false, jumpPressed: false, swordPressed: false, bowPressed: false, potionPressed: false },
    hero: {
      ...GrasslandGameScene.prototype._createHeroRuntime.call({}),
      x: stage.heroStartX,
      y: stage.heroStartY,
      onGround: true,
    },
    sfx: {
      playPickup() {},
      playFireArrow() { fireSfx += 1; },
      playWoodBurn() { burnSfx += 1; },
      playMudSquelch() { squelchSfx += 1; },
      playJump() {},
      playHit() {},
      playEnemyDefeat() {},
    },
    stageStats: { enemiesDefeated: 0, xpEarned: 0, acornsEarned: 0, potionsUsed: 0 },
    _getActiveSolids: GrasslandGameScene.prototype._getActiveSolids,
    _isOverFloorGap: GrasslandGameScene.prototype._isOverFloorGap,
    _isOverWater: GrasslandGameScene.prototype._isOverWater,
    _isOverLava: GrasslandGameScene.prototype._isOverLava,
    _addPopup() {},
    _damageEnemy: GrasslandGameScene.prototype._damageEnemy,
    _defeatEnemy: GrasslandGameScene.prototype._defeatEnemy,
    _damageHero() {},
  };

  // 1. Collect Fire Arrow Upgrade Shrine near start!
  const shrine = stage.pickups.find((p) => p.type === "fire_arrows");
  sceneStub.hero.x = shrine.x;
  sceneStub.hero.y = stage.heroStartY;
  GrasslandGameScene.prototype._updatePickupsAndChests.call(sceneStub);
  assert.equal(shrine.collected, true);
  assert.equal(sceneStub.hero.hasFireArrows, true);
  assert.ok(fireSfx >= 1);

  // 2. Shooting a Fire Arrow into a Burnable Swamp Wood barricade ignites it and turns it to ash in ~2.5s!
  const wood = stage.burnableWoods[0];
  assert.equal(wood.state, "intact");
  sceneStub.projectiles.push({
    fromHero: true,
    kind: "fire_arrow",
    isFireArrow: true,
    x: wood.x - 1,
    y: wood.baseY - 12,
    vx: 190,
    vy: 0,
    damage: 14,
    life: 1.0,
  });
  GrasslandGameScene.prototype._updateProjectiles.call(sceneStub, 0.02);
  assert.equal(wood.state, "burning");
  assert.equal(burnSfx, 1);
  // While burning, wood is still solid; after 2.6s it crumbles to ash and clears!
  assert.ok(sceneStub._getActiveSolids().some((s) => s.x === wood.x && s.isBurnableWood));
  GrasslandGameScene.prototype._updateSwampMechanics.call(sceneStub, 2.6);
  assert.equal(wood.state, "ash");
  assert.equal(sceneStub._getActiveSolids().some((s) => s.x === wood.x && s.isBurnableWood), false);

  // 3. Shooting a Fire Arrow into a Bare Dead Tree triggers a slower ~5.0s burn to ash & drops its tree chest to the ground!
  const tree = stage.deadTrees[0];
  const treeChest = stage.chests.find((c) => Math.abs(c.x - (tree.x + 26)) < 6);
  assert.ok(treeChest && treeChest.y < tree.y, "Expected a treasure chest perched high on deadTrees[0]");
  sceneStub.projectiles.push({
    fromHero: true,
    kind: "fire_arrow",
    isFireArrow: true,
    x: tree.trunkX - 1,
    y: tree.y - 16,
    vx: 190,
    vy: 0,
    damage: 14,
    life: 1.0,
  });
  GrasslandGameScene.prototype._updateProjectiles.call(sceneStub, 0.02);
  assert.equal(tree.state, "burning");
  GrasslandGameScene.prototype._updateSwampMechanics.call(sceneStub, 2.5);
  assert.equal(tree.state, "burning", "Dead tree should take longer (~5s) to burn than wood barricade");
  GrasslandGameScene.prototype._updateSwampMechanics.call(sceneStub, 2.45);
  assert.equal(tree.state, "burning");
  GrasslandGameScene.prototype._updateSwampMechanics.call(sceneStub, 0.1);
  assert.equal(tree.state, "ash");
  assert.equal(treeChest.falling, true, "Chest perched in burned-down tree should start falling");
  for (let i = 0; i < 30; i += 1) {
    GrasslandGameScene.prototype._updateSwampMechanics.call(sceneStub, 0.05);
  }
  assert.equal(treeChest.falling, false);
  assert.equal(treeChest.y, tree.y, "Burned-tree chest must land cleanly on the ground below");

  // 4. Sinking Quagmire Bog: pulls Pip down up to max cap (never drowns!), slows walk speed, & jumps lift Pip out!
  const quag = stage.quagmires[0];
  sceneStub.hero.x = quag.x + 30;
  sceneStub.hero.y = quag.y;
  sceneStub.hero.onGround = true;
  const hpBefore = qs.hp;
  for (let i = 0; i < 40; i += 1) {
    GrasslandGameScene.prototype._updateSwampMechanics.call(sceneStub, 0.1);
  }
  assert.equal(qs.hp, hpBefore, "Pip must never drown or take drowning damage in Quagmire");
  assert.equal(sceneStub.hero.quagmireDepth, 10, "Pip sinks smoothly up to quagmireMaxSink cap");
  assert.ok(squelchSfx >= 1);

  // Verify walk speed slows sharply while deeply sunk!
  GrasslandGameScene.prototype._updateHero.call(sceneStub, 0.02);
  assert.ok(sceneStub.hero.vx < 30, `Expected slow wade speed in deep quagmire, got vx=${sceneStub.hero.vx}`);

  // Jumping lifts Pip upward partway (takes multiple jumps when fully sunk -> free after 3 jumps!)
  sceneStub.hero.onGround = true;
  sceneStub.hero.coyoteTimer = 0.1;
  sceneStub.input.jumpPressed = true;
  GrasslandGameScene.prototype._updateHero.call(sceneStub, 0.02);
  assert.ok(sceneStub.hero.quagmireDepth > 0 && sceneStub.hero.quagmireDepth < 10, "First jump should lift partway out");
  sceneStub.hero.onGround = true;
  sceneStub.hero.coyoteTimer = 0.1;
  sceneStub.input.jumpPressed = true;
  GrasslandGameScene.prototype._updateHero.call(sceneStub, 0.02);
  sceneStub.hero.onGround = true;
  sceneStub.hero.coyoteTimer = 0.1;
  sceneStub.input.jumpPressed = true;
  GrasslandGameScene.prototype._updateHero.call(sceneStub, 0.02);
  assert.equal(sceneStub.hero.quagmireDepth, 0, "Repeated jumps should lift Pip completely free of the quagmire");
});

test("Stage 7 Snapping Turtle unlocks Moss Ruins door, Chad Frog resists sword/normal arrows & takes Fire Arrow + burn DoT across all 3 attacks", () => {
  const stage = generateSwampStage(707);
  const turtle = stage.enemies.find((e) => e.id === "temple_miniboss");
  const frog = stage.enemies.find((e) => e.id === "stage_boss");
  const qs = createInitialQuestState(707);
  let clangSfx = 0;

  const sceneStub = {
    stage,
    questState: qs,
    time: 0,
    shakeTimer: 0,
    finished: false,
    projectiles: [],
    hero: {
      ...GrasslandGameScene.prototype._createHeroRuntime.call({}),
      x: frog.x - 60,
      y: frog.homeY,
    },
    sfx: {
      playShieldClang() { clangSfx += 1; },
      playHit() {},
      playTurtleSnap() {},
      playFrogCroak() {},
      playMudSquelch() {},
      playBossSlam() {},
      playBossFall() {},
      playBossVictory() {},
      playEnemyDefeat() {},
      playPortal() {},
    },
    stageStats: { enemiesDefeated: 0, xpEarned: 0, acornsEarned: 0, potionsUsed: 0 },
    _getActiveSolids: GrasslandGameScene.prototype._getActiveSolids,
    _isBlockedForNormalMob: () => false,
    _getSupportYForEnemy: (_x, y) => y,
    _addPopup() {},
    _damageHero() {},
    _defeatEnemy: GrasslandGameScene.prototype._defeatEnemy,
  };

  // 1. Entering Moss-Block Ruins triggers Snapping Turtle; standing on a floating platform triggers aimed Bog Volley!
  const tz = stage.templeZone;
  sceneStub.hero.x = tz.x + 18;
  sceneStub.hero.y = tz.floorY;
  GrasslandGameScene.prototype._checkZoneTriggers.call(sceneStub);
  assert.equal(tz.entered, true);
  assert.equal(turtle.active, true);

  // Perch Pip on the left floating moss platform (y = tz.floorY - 26) -> Snapping Turtle fires 3 aimed Bog Volley globs upward!
  sceneStub.hero.x = tz.x + 68;
  sceneStub.hero.y = tz.floorY - 26;
  turtle.state = "lumber";
  turtle.stateTimer = 1.0;
  GrasslandGameScene.prototype._updateSnappingTurtle.call(sceneStub, turtle, 0.05, sceneStub.hero.x - turtle.x, Math.abs(sceneStub.hero.x - turtle.x), turtle.homeY);
  assert.equal(turtle.state, "spit", "Snapping Turtle should counter platform camping with Bog Volley");
  sceneStub.projectiles = [];
  turtle.stateTimer = 0.36;
  GrasslandGameScene.prototype._updateSnappingTurtle.call(sceneStub, turtle, 0.05, sceneStub.hero.x - turtle.x, Math.abs(sceneStub.hero.x - turtle.x), turtle.homeY);
  const volleyGlobs = sceneStub.projectiles.filter((p) => p.kind === "mud_glob");
  assert.equal(volleyGlobs.length, 3, "Bog Volley should launch 3 aimed mud globs");
  assert.ok(volleyGlobs.every((g) => g.vy < 0), "Bog Volley globs should arc upward toward elevated platforms");

  // Shell Slide wall impact also splashes 2 upward mud globs toward the floating platforms!
  sceneStub.projectiles = [];
  turtle.state = "shell";
  turtle.stateTimer = 0.2;
  turtle.chargeDir = -1;
  turtle.x = turtle.arenaMinX + 1;
  GrasslandGameScene.prototype._updateSnappingTurtle.call(sceneStub, turtle, 0.05, sceneStub.hero.x - turtle.x, Math.abs(sceneStub.hero.x - turtle.x), turtle.homeY);
  assert.equal(sceneStub.projectiles.filter((p) => p.kind === "mud_glob").length, 2, "Shell Slide wall slam should splash 2 upward mud globs");

  // Defeating Snapping Turtle opens temple_exit door!
  GrasslandGameScene.prototype._defeatEnemy.call(sceneStub, turtle);
  assert.equal(turtle.persistDefeated, true);
  GrasslandGameScene.prototype._updateEnemies.call(sceneStub, 0.9);
  assert.equal(turtle.defeated, true);
  const exitDoor = stage.doors.find((d) => d.id === "temple_exit");
  GrasslandGameScene.prototype._updateDoors.call(sceneStub, 0.1);
  assert.equal(exitDoor.open, true);

  // 2. Chad Frog is IMMUNE to melee sword & non-fire arrows, but takes damage + 5s burn DoT from Fire Arrows!
  frog.active = true;
  const frogFullHp = frog.hp;
  GrasslandGameScene.prototype._damageEnemy.call(sceneStub, frog, 40, 20, false);
  assert.equal(frog.hp, frogFullHp, "Chad Frog must ignore non-fire attacks");
  assert.equal(clangSfx, 1);

  GrasslandGameScene.prototype._damageEnemy.call(sceneStub, frog, 40, 14, true);
  assert.ok(frog.hp < frogFullHp, "Chad Frog must take damage from Fire Arrows");
  assert.ok(frog.burnTimer >= 4.5, "Fire Arrow must ignite Chad Frog with burn DoT");
  const hpAfterHit = frog.hp;
  GrasslandGameScene.prototype._updateSwampMechanics.call(sceneStub, 1.05);
  assert.ok(frog.hp < hpAfterHit, "Burn DoT must tick fire damage on Chad Frog");

  // 3. Chad Frog rotates all 3 attacks: tongue -> bubbles -> leap!
  sceneStub.hero.x = frog.x - 64;
  sceneStub.hero.y = frog.homeY;
  const frogMoves = [];
  for (let i = 0; i < 3; i += 1) {
    frog.state = "stalk";
    frog.stateTimer = 1.4;
    GrasslandGameScene.prototype._updateChadFrog.call(sceneStub, frog, 0.05, -64, 64, frog.homeY);
    frogMoves.push(frog.state);
  }
  assert.deepEqual(frogMoves, ["tongue", "bubbles", "leap"]);

  // Bubble Volley fires bouncing bog_bubbles!
  sceneStub.projectiles = [];
  frog.state = "bubbles";
  frog.stateTimer = 0.45;
  frog.actionFired = false;
  GrasslandGameScene.prototype._updateChadFrog.call(sceneStub, frog, 0.05, -64, 64, frog.homeY);
  assert.ok(sceneStub.projectiles.filter((p) => p.kind === "bog_bubble").length >= 3);

  // Belly-Flop landing spawns twin mud_wave shockwaves!
  sceneStub.projectiles = [];
  frog.state = "leap";
  frog.leapStartX = frog.x;
  frog.leapTargetX = sceneStub.hero.x;
  frog.leapDur = 0.9;
  frog.stateTimer = 0.92;
  GrasslandGameScene.prototype._updateChadFrog.call(sceneStub, frog, 0.05, -64, 64, frog.homeY);
  assert.equal(sceneStub.projectiles.filter((p) => p.kind === "mud_wave").length, 2);

  // Smoke-check all Stage 7 Swamp prop renderers + Fire Arrow Pip render cleanly without errors!
  const noop = () => {};
  const ctx = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    globalAlpha: 1,
    fillRect: noop,
    strokeRect: noop,
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    rotate: noop,
  };
  const blooms = [];
  drawSwampCypress(ctx, { x: 40, y: 140, h: 80 }, 40, 140);
  drawShallowBog(ctx, { x: 20, y: 140, w: 60 }, 20, 140, 1.0);
  drawQuagmireBog(ctx, { x: 40, y: 140, w: 120, h: 24 }, 40, 140, 1.0, blooms);
  drawBurnableWood(ctx, { x: 50, y: 100, baseY: 140, w: 18, h: 40, state: "intact" }, 50, 100, 1.0, blooms);
  drawBurnableWood(ctx, { x: 50, y: 100, baseY: 140, w: 18, h: 40, state: "burning", burnTimer: 1.2, burnDuration: 2.5 }, 50, 100, 1.0, blooms);
  drawBurnableWood(ctx, { x: 50, y: 100, baseY: 140, w: 18, h: 40, state: "ash" }, 50, 100, 1.0, blooms);
  drawDeadBareTree(ctx, { x: 90, trunkX: 83, trunkW: 14, y: 140, h: 84, state: "intact" }, 90, 140, 1.0, blooms);
  drawDeadBareTree(ctx, { x: 90, trunkX: 83, trunkW: 14, y: 140, h: 84, state: "burning", burnTimer: 2.5, burnDuration: 5.0 }, 90, 140, 1.0, blooms);
  drawDeadBareTree(ctx, { x: 90, trunkX: 83, trunkW: 14, y: 140, h: 84, state: "ash" }, 90, 140, 1.0, blooms);
  drawHeroSprite(ctx, 60, 120, { facing: 1, action: "bow", actionProgress: 0.25, fireArrows: true }, 1.2, blooms);
  assert.ok(blooms.length > 0);
});






