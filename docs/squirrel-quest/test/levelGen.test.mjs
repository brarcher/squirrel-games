/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import test from "node:test";
import assert from "node:assert/strict";

import { generateForestStage, generateGrasslandStage, generateStage } from "../src/levelGen.js";
import { GrasslandGameScene } from "../src/gameScene.js";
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
