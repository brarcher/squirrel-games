/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import test from "node:test";
import assert from "node:assert/strict";

import { generateGrasslandStage } from "../src/levelGen.js";
import { GrasslandGameScene } from "../src/gameScene.js";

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

test("normal enemies can walk through stage spikes while staying out of temple and boss arena", () => {
  const stage = generateGrasslandStage(2026);
  const sceneStub = {
    stage,
    _isOverFloorGap: GrasslandGameScene.prototype._isOverFloorGap,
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
