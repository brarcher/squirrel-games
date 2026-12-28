/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  CHEZ_CHEETO_CONFIG,
  DIAMOND_JEWELRY,
  SQUIRREL_ZONES,
  STOREFRONT_CONFIG,
  WASH_STEPS,
} from "../src/constants.js";
import {
  advancePendingStep,
  applyToolAt,
  awardWashCompletion,
  buyEquipmentUpgrade,
  buyStorefront,
  canBuyStorefront,
  createInitialGameState,
  createWashSession,
  generateSquirrel,
  getAllTreasuresSalePreviewCents,
  getCurrentEquipment,
  getCurrentNutTier,
  getCurrentStep,
  getCurrentTreasureTier,
  getNutSalePreviewCents,
  getStepProgress,
  getTotalNutValue,
  hasStorefront,
  refillShampoo,
  refillShampooFree,
  sanitizeLoadedState,
  sellAllNuts,
  sellAllTreasures,
  sellTreasureAt,
  toggleAutoSellNuts,
  toggleAutoSellTreasures,
  updateSessionStress,
  upgradeNutPipeline,
  upgradeTreasureOutlet,
} from "../src/state.js";
import { clearSavedGame, hasSavedGame, loadSavedGame, saveGame } from "../src/storage.js";

function makeDeterministicRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test("completes all 6 wash steps with pointer-release gating and awards matched dry/style wishes", () => {
  const rng = makeDeterministicRng(7);
  const gameState = createInitialGameState();
  const squirrel = generateSquirrel(rng, new Set(), 0);
  assert.ok(squirrel.wishes.length >= 1 && squirrel.wishes.length <= 2);

  const session = createWashSession(squirrel);
  if (squirrel.preferredDry) {
    session.dryMode = squirrel.preferredDry === "dryer" ? "dryer_low" : "towel";
  }
  if (squirrel.preferredStyle) {
    session.styleMode = squirrel.preferredStyle;
  }

  for (let stepIdx = 0; stepIdx < WASH_STEPS.length; stepIdx++) {
    const expectedId = WASH_STEPS[stepIdx].id;
    assert.equal(getCurrentStep(session).id, expectedId);

    let completed = false;
    for (let tick = 0; tick < 80 && !completed; tick++) {
      for (const zone of SQUIRREL_ZONES) {
        const res = applyToolAt(session, gameState, zone.x, zone.y, 0.2);
        if (res.stepCompleted) {
          completed = true;
          break;
        }
      }
    }
    assert.equal(completed, true, `Step ${expectedId} should complete`);

    if (stepIdx < WASH_STEPS.length - 1) {
      // Must wait for mouse/tap release before advancing to the next phase!
      assert.equal(session.pendingNextStep, true);
      assert.equal(getCurrentStep(session).id, expectedId);

      // Continuing to drag while mouse is still down must NOT bleed into the next step
      const extraDrag = applyToolAt(session, gameState, 0, 0, 0.2);
      assert.equal(extraDrag.worked, false);
      assert.equal(getStepProgress(session, WASH_STEPS[stepIdx + 1].id), 0);

      // Releasing pointer advances cleanly
      assert.equal(advancePendingStep(session), true);
      assert.equal(session.pendingNextStep, false);
      assert.equal(getCurrentStep(session).id, WASH_STEPS[stepIdx + 1].id);
    }
  }

  assert.equal(session.completed, true);
  assert.equal(gameState.supplies.shampooUses, gameState.supplies.maxShampooUses - 1);

  const reward = awardWashCompletion(gameState, session, rng);
  assert.equal(reward.matchedWishCount, squirrel.wishes.length);
  assert.equal(reward.nutValueEarned, squirrel.dirtLevel.baseNuts + squirrel.wishes.length);
  assert.equal(getTotalNutValue(gameState.wealth.nuts), reward.nutValueEarned);
  assert.equal(gameState.stats.squirrelsWashed, 1);
});

test("Dryer Low safely fulfills Warm Blow-Dry wish with zero stress", () => {
  const gameState = createInitialGameState();
  const squirrel = generateSquirrel(makeDeterministicRng(10), new Set(), 0);
  squirrel.preferredDry = "dryer";
  squirrel.preferredStyle = null;
  squirrel.wishes = [{ type: "dry", choice: "dryer", icon: "💨", label: "Warm Blow-Dry" }];

  const session = createWashSession(squirrel);
  session.stepIndex = 4; // dry step
  session.dryMode = "dryer_low";

  for (let tick = 0; tick < 80 && !session.pendingNextStep; tick++) {
    updateSessionStress(session, true, 0.15);
    for (const zone of SQUIRREL_ZONES) {
      const res = applyToolAt(session, gameState, zone.x, zone.y, 0.15);
      if (res.stepCompleted) break;
    }
  }

  assert.equal(session.chosenDry, "dryer");
  assert.equal(session.matchedDry, true);
  assert.equal(session.stress, 0);
});

test("Chez Cheeto Fingerz never appears in the first 10 squirrels and pays valuable diamond jewelry", () => {
  const alwaysLowRng = () => 0.0;

  // First 10 squirrels (indices 0..9) must NEVER be Chez Cheeto Fingerz
  for (let i = 0; i < 10; i++) {
    const sq = generateSquirrel(alwaysLowRng, new Set(), i);
    assert.notEqual(sq.name, CHEZ_CHEETO_CONFIG.name);
    assert.equal(sq.isRare, false);
  }

  // Once past the first 10 squirrels, rare roll spawns Chez Cheeto Fingerz
  const chez = generateSquirrel(alwaysLowRng, new Set(), 10);
  assert.equal(chez.name, "Chez Cheeto Fingerz");
  assert.equal(chez.isRare, true);
  assert.equal(chez.fur.id, "midnight_black");
  assert.equal(chez.fur.darkFur, true);
  assert.equal(chez.dirtSpots[0].isCheetoDust, true);

  // High roll (> spawnChance) still yields a normal squirrel (so it stays rare)
  const normalAfterTen = generateSquirrel(() => 0.5, new Set(), 10);
  assert.notEqual(normalAfterTen.name, "Chez Cheeto Fingerz");
  assert.equal(normalAfterTen.isRare, false);

  // Washing Chez Cheeto Fingerz guarantees valuable diamond jewelry!
  const gameState = createInitialGameState();
  const session = createWashSession(chez);
  session.chosenDry = chez.preferredDry;
  session.chosenStyle = chez.preferredStyle;
  session.completed = true;

  const reward = awardWashCompletion(gameState, session, makeDeterministicRng(5));
  assert.ok(reward.foundKnickKnack, "Chez Cheeto Fingerz must gift diamond jewelry");
  assert.equal(reward.foundKnickKnack.isRareJewelry, true);
  assert.ok(reward.foundKnickKnack.cents >= 5000, "Diamond jewelry should be worth at least $50.00");
  assert.equal(gameState.wealth.knickKnacks.length, 1);
  assert.equal(gameState.wealth.knickKnacks[0].id, reward.foundKnickKnack.id);
});

test("high hair dryer raises stress, warns, calms when stopped/slowed, and spooks if ignored", () => {
  const rng = makeDeterministicRng(13);
  const squirrel = generateSquirrel(rng, new Set(), 0);
  const session = createWashSession(squirrel);
  session.stepIndex = 4; // dry step
  session.dryMode = "dryer_high";

  // Blow on High until warning triggers
  let lastState = null;
  for (let i = 0; i < 40; i++) {
    lastState = updateSessionStress(session, true, 0.1);
  }
  assert.ok(session.stress >= 65, "Stress should reach warning threshold on High dryer");
  assert.equal(lastState.status, "warning");
  assert.equal(session.spooked, false);

  // Switch to Low (or stop) -> squirrel calms back down and stays!
  session.dryMode = "dryer_low";
  const stressBeforeCalm = session.stress;
  for (let i = 0; i < 20; i++) {
    lastState = updateSessionStress(session, true, 0.1);
  }
  assert.ok(session.stress < stressBeforeCalm, "Stress should decrease on Low dryer");
  assert.equal(session.spooked, false);

  // Now hold High continuously past max + grace timer -> squirrel leaves unpaid
  session.dryMode = "dryer_high";
  let spookedNow = false;
  for (let i = 0; i < 120; i++) {
    const res = updateSessionStress(session, true, 0.1);
    if (res.spookedNow) {
      spookedNow = true;
      break;
    }
  }
  assert.equal(spookedNow, true);
  assert.equal(session.spooked, true);
});

test("shampoo supply blocks gently when empty and refills cleanly", () => {
  const gameState = createInitialGameState();
  gameState.supplies.shampooUses = 0;
  const session = createWashSession(generateSquirrel(makeDeterministicRng(99), new Set(), 0));
  session.stepIndex = 1; // shampoo step

  const blocked = applyToolAt(session, gameState, 0, 0, 0.2);
  assert.equal(blocked.needsShampooRefill, true);
  assert.equal(getStepProgress(session, "shampoo"), 0);

  refillShampooFree(gameState);
  assert.equal(gameState.supplies.shampooUses, gameState.supplies.maxShampooUses);

  const afterRefill = applyToolAt(session, gameState, 0, 0, 0.2);
  assert.equal(afterRefill.needsShampooRefill, false);
  assert.equal(afterRefill.shampooUsed, true);
});

test("single-slot local storage save/load round-trips safely", () => {
  const mem = createMemoryStorage();
  assert.equal(hasSavedGame(mem), false);

  const state = createInitialGameState();
  state.wealth.nuts.acorn = 5;
  state.wealth.nuts.walnut = 2;
  state.wealth.cashCents = 125;
  state.stats.squirrelsWashed = 3;
  state.stats.totalSquirrelsSpawned = 12;
  state.settings.musicEnabled = false;

  assert.equal(saveGame(state, mem), true);
  assert.equal(hasSavedGame(mem), true);

  const loaded = loadSavedGame(mem);
  assert.equal(loaded.stats.squirrelsWashed, 3);
  assert.equal(loaded.stats.totalSquirrelsSpawned, 12);
  assert.equal(loaded.wealth.cashCents, 125);
  assert.equal(loaded.settings.musicEnabled, false);
  assert.equal(getTotalNutValue(loaded.wealth.nuts), 11);

  const sanitizedBad = sanitizeLoadedState({ wealth: { cashCents: -50, nuts: { acorn: -3 } } });
  assert.equal(sanitizedBad.wealth.cashCents, 0);
  assert.equal(sanitizedBad.wealth.nuts.acorn, 0);

  clearSavedGame(mem);
  assert.equal(hasSavedGame(mem), false);
});

test("nut pipeline converts nuts to cash, upgrades tiers, and supports auto-sell at max tier", () => {
  const state = createInitialGameState();
  state.wealth.nuts.acorn = 4; // 4 val
  state.wealth.nuts.walnut = 2; // 6 val -> 10 total nut value

  assert.equal(getCurrentNutTier(state).id, "acorn_flour");
  assert.equal(getNutSalePreviewCents(state), 150); // 10 * $0.15 = $1.50
  assert.equal(toggleAutoSellNuts(state), false); // locked until Bakery Wholesale

  const sale = sellAllNuts(state);
  assert.equal(sale.soldNutValue, 10);
  assert.equal(sale.centsEarned, 150);
  assert.equal(state.wealth.cashCents, 150);
  assert.equal(getTotalNutValue(state.wealth.nuts), 0);

  // Can't upgrade to Roasted Cart ($4.00) yet
  const tooPoor = upgradeNutPipeline(state);
  assert.equal(tooPoor.ok, false);
  assert.equal(tooPoor.reason, "insufficient_cash");

  // Earn cash and upgrade through all tiers
  state.wealth.cashCents = 10000;
  assert.equal(upgradeNutPipeline(state).ok, true);
  assert.equal(getCurrentNutTier(state).id, "roasted_cart");
  assert.equal(upgradeNutPipeline(state).ok, true);
  assert.equal(getCurrentNutTier(state).id, "nut_butter");
  assert.equal(upgradeNutPipeline(state).ok, true);
  assert.equal(getCurrentNutTier(state).id, "bakery_wholesale");
  assert.equal(upgradeNutPipeline(state).ok, false);

  // Unlock & enable Auto-Sell at Bakery Wholesale ($1.50 / nut val)
  assert.equal(toggleAutoSellNuts(state), true);
  const sq = generateSquirrel(makeDeterministicRng(3), new Set(), 0);
  const session = createWashSession(sq);
  session.chosenDry = sq.preferredDry;
  session.chosenStyle = sq.preferredStyle;
  session.completed = true;

  const cashBefore = state.wealth.cashCents;
  const reward = awardWashCompletion(state, session, makeDeterministicRng(3));
  assert.equal(reward.autoSoldCents, reward.nutValueEarned * 150);
  assert.equal(getTotalNutValue(state.wealth.nuts), 0);
  assert.ok(state.wealth.cashCents >= cashBefore + reward.autoSoldCents);
});

test("treasure outlet sells knick-knacks & diamond jewelry individually or all at once with multiplier upgrades", () => {
  const state = createInitialGameState();
  state.wealth.knickKnacks.push(
    { id: "toy_ring", name: "Sparkly Toy Ring", cents: 50, icon: "💍", directCash: false },
    { id: "diamond_ring", name: "Sparkling Diamond Ring", cents: 5000, icon: "💎", directCash: false, isRareJewelry: true },
  );

  assert.equal(getCurrentTreasureTier(state).id, "yard_sale_box");
  assert.equal(getAllTreasuresSalePreviewCents(state), 5050);

  // Sell diamond ring individually -> immediate $50.00!
  const soldDiamond = sellTreasureAt(state, 1);
  assert.equal(soldDiamond.ok, true);
  assert.equal(soldDiamond.centsEarned, 5000);
  assert.equal(state.wealth.cashCents, 5000);
  assert.equal(state.wealth.knickKnacks.length, 1);

  // Upgrade to Flea Market Booth ($10.00 -> 1.25x) and Neighborhood Jeweler ($35.00 -> 1.5x)
  assert.equal(upgradeTreasureOutlet(state).ok, true);
  assert.equal(getCurrentTreasureTier(state).id, "flea_market");
  assert.equal(upgradeTreasureOutlet(state).ok, true);
  assert.equal(getCurrentTreasureTier(state).id, "jeweler_partner");

  // Remaining $0.50 toy ring now sells for 1.5x = $0.75!
  const soldAll = sellAllTreasures(state);
  assert.equal(soldAll.count, 1);
  assert.equal(soldAll.centsEarned, 75);
  assert.equal(state.wealth.knickKnacks.length, 0);

  // Auto-sell treasures stays locked until Tier 4 (Squirrelville Auction House, $75.00, 2x)
  assert.equal(toggleAutoSellTreasures(state), false);
  state.wealth.cashCents = 10000;
  assert.equal(upgradeTreasureOutlet(state).ok, true);
  assert.equal(getCurrentTreasureTier(state).id, "auction_house");
  assert.equal(toggleAutoSellTreasures(state), true);

  // Washing Chez Cheeto Fingerz with Auto-Sell Treasures ON sells diamond jewelry automatically at 2x!
  const chez = generateSquirrel(() => 0.0, new Set(), 10);
  const session = createWashSession(chez);
  session.chosenDry = chez.preferredDry;
  session.chosenStyle = chez.preferredStyle;
  session.completed = true;
  const cashBefore = state.wealth.cashCents;
  const reward = awardWashCompletion(state, session, makeDeterministicRng(9));
  assert.equal(reward.autoSoldTreasureCents, reward.foundKnickKnack.cents * 2);
  assert.equal(state.wealth.knickKnacks.length, 0);
  assert.equal(state.wealth.cashCents, cashBefore + reward.autoSoldTreasureCents);

  // Persistence round-trip preserves business tiers & autoSellTreasures
  const sanitized = sanitizeLoadedState(state);
  assert.equal(sanitized.business.treasureTierIndex, 3);
  assert.equal(sanitized.business.autoSellTreasures, true);
});

test("upgraded soap refills cost cash when affordable and fall back to free cheap soap when broke", () => {
  const state = createInitialGameState();
  state.wealth.cashCents = 600; // $6.00

  // Upgrade scrub & soap ($5.00 -> leaves $1.00, capacity 24)
  const up = buyEquipmentUpgrade(state, "scrubSoap");
  assert.equal(up.ok, true);
  assert.equal(state.supplies.maxShampooUses, 24);
  assert.equal(state.supplies.shampooUses, 24);
  assert.equal(state.wealth.cashCents, 100);

  // Empty bottle and refill with cash -> costs $0.50, full 24 uses
  state.supplies.shampooUses = 0;
  const paid = refillShampoo(state);
  assert.equal(paid.kind, "paid");
  assert.equal(paid.costCents, 50);
  assert.equal(state.wealth.cashCents, 50);
  assert.equal(state.supplies.shampooUses, 24);
  assert.equal(state.supplies.usingCheapSoap, false);

  // Spend remaining cash, empty bottle -> free cheap soap fallback (+6 uses, $0 cost)
  state.wealth.cashCents = 0;
  state.supplies.shampooUses = 0;
  const cheap = refillShampoo(state);
  assert.equal(cheap.kind, "cheap_free");
  assert.equal(cheap.costCents, 0);
  assert.equal(state.supplies.shampooUses, 6);
  assert.equal(state.supplies.usingCheapSoap, true);
});

test("Whisper-Quiet Dryer removes High-speed stress and Storefront requires 3 upgrades before unlocking", () => {
  const state = createInitialGameState();
  state.wealth.cashCents = 10000; // $100.00

  // Cannot buy Storefront yet even with $100 because 0 equipment upgrades owned
  const blocked = canBuyStorefront(state);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, "needs_upgrades");

  // Buy 3 upgrades (hose, towel, whisper-quiet dryer)
  assert.equal(buyEquipmentUpgrade(state, "hose").ok, true);
  assert.equal(buyEquipmentUpgrade(state, "towel").ok, true);
  assert.equal(buyEquipmentUpgrade(state, "dryer").ok, true);
  assert.equal(getCurrentEquipment(state, "dryer").zeroStressHigh, true);

  // Holding High speed with Whisper-Quiet Dryer causes ZERO stress!
  const sq = generateSquirrel(makeDeterministicRng(17), new Set(), 0);
  const session = createWashSession(sq);
  session.stepIndex = 4; // dry
  session.dryMode = "dryer_high";
  for (let i = 0; i < 60; i++) {
    updateSessionStress(session, true, 0.1, state);
  }
  assert.equal(session.stress, 0);
  assert.equal(session.spooked, false);

  // Now Storefront can be purchased for fixed $50.00 (no rent)
  assert.equal(canBuyStorefront(state).ok, true);
  const bought = buyStorefront(state);
  assert.equal(bought.ok, true);
  assert.equal(hasStorefront(state), true);
  assert.equal(state.equipment.location, STOREFRONT_CONFIG.id);

  // Persistence preserves upgrades and Storefront location
  const restored = sanitizeLoadedState(state);
  assert.equal(hasStorefront(restored), true);
  assert.equal(restored.equipment.dryerLevel, 1);
});

test("Chez Cheeto Fingerz has many varied VIP diamond jewelry options without immediate repeats", () => {
  assert.ok(DIAMOND_JEWELRY.length >= 10, "Chez should have at least 10 varied VIP treasures");

  const state = createInitialGameState();
  const rng = makeDeterministicRng(21);
  const seenIds = new Set();

  for (let i = 0; i < 5; i++) {
    const chez = generateSquirrel(() => 0.0, new Set(), 10 + i);
    const session = createWashSession(chez);
    session.chosenDry = chez.preferredDry;
    session.chosenStyle = chez.preferredStyle;
    session.completed = true;
    const reward = awardWashCompletion(state, session, rng);
    assert.equal(reward.foundKnickKnack.isRareJewelry, true);
    seenIds.add(reward.foundKnickKnack.id);
  }

  assert.equal(seenIds.size, 5, "5 Chez visits should yield 5 distinct diamond jewelry pieces");
});
