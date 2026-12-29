/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import test from "node:test";
import assert from "node:assert/strict";

import { generateGrasslandStage } from "../src/levelGen.js";

test("procedurally generates deterministic Grassland stages for a given seed and varies across seeds", () => {
  const a1 = generateGrasslandStage(42);
  const a2 = generateGrasslandStage(42);
  const b = generateGrasslandStage(9001);

  assert.deepEqual(a1.platforms, a2.platforms);
  assert.deepEqual(
    a1.enemies.map((e) => [e.type, e.x, e.y]),
    a2.enemies.map((e) => [e.type, e.x, e.y]),
  );

  // Different seeds yield genuinely different procedural layouts
  const platSigA = JSON.stringify(a1.platforms);
  const platSigB = JSON.stringify(b.platforms);
  assert.notEqual(platSigA, platSigB);
});

test("Stage 1 Grassland always includes Lost Robot miniboss, 4-form Grassland Boss, locked exit portal, and chests", () => {
  const stage = generateGrasslandStage(2026);
  assert.equal(stage.stage, 1);
  assert.equal(stage.name, "The Grassland");
  assert.ok(stage.platforms.length >= 4);
  assert.ok(stage.chests.length >= 1);

  const miniboss = stage.enemies.find((e) => e.type === "lost_robot");
  const boss = stage.enemies.find((e) => e.type === "grassland_boss");
  assert.ok(miniboss, "Expected Lost Robot miniboss");
  assert.ok(boss, "Expected Grassland Boss");
  assert.equal(miniboss.state, "hover");
  assert.equal(boss.state, "normal");
  assert.ok(miniboss.x < boss.x);
  assert.ok(boss.x < stage.portal.x);
  assert.equal(stage.portal.unlocked, false);
});
