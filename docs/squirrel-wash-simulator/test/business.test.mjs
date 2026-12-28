/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  buildSupplyFactory,
  buyBranchDecor,
  buyHqStandard,
  buyTunnelModule,
  claimGoldenAcornTrophy,
  fundLegacyProject,
  getBranchAutomationSpeeds,
  getBranchDemandInfo,
  getBranchQualityStars,
  getBrandPassiveCentsPer5s,
  getBusinessCoachHint,
  getChezSpawnMultiplier,
  getFranchiseRoyaltiesPer5s,
  getNextPhaseStatus,
  getUnlockedPhase,
  hireBranchManager,
  hireStaff,
  isLegacyComplete,
  launchMarketingCampaign,
  licenseRegionalFranchise,
  openTownBranch,
  setBranchPrice,
  tickBusinessSimulation,
  trainBranchStaff,
  unlockNextBusinessPhase,
  visitBranch,
} from "../src/business.js";
import {
  applyToolAt,
  awardWashCompletion,
  buyEquipmentUpgrade,
  buyStorefront,
  createInitialGameState,
  createWashSession,
  generateSquirrel,
  getNutSalePreviewCents,
  getTotalNutValue,
  sanitizeLoadedState,
} from "../src/state.js";

function setupStorefrontState(cashCents = 100000) {
  const state = createInitialGameState();
  state.wealth.cashCents = cashCents;
  buyEquipmentUpgrade(state, "hose");
  buyEquipmentUpgrade(state, "towel");
  buyEquipmentUpgrade(state, "dryer");
  buyStorefront(state);
  return state;
}

test("Phase 1 (Pricing & Demand) is user-unlocked, adjusts demand with Stars, and sets wash payout", () => {
  const state = setupStorefrontState(50000);
  assert.equal(getUnlockedPhase(state), 0);

  // Coach recommends Phase 1, and it stays locked until user explicitly unlocks it
  const hint = getBusinessCoachHint(state);
  assert.equal(hint.kind, "milestone");
  assert.match(hint.text, /Phase 1/i);
  assert.equal(setBranchPrice(state, 6), false);

  const unlocked = unlockNextBusinessPhase(state);
  assert.equal(unlocked.ok, true);
  assert.equal(getUnlockedPhase(state), 1);

  // Setting a very high price on a starter salon triggers 'too_high' demand & a helpful Coach hint
  assert.equal(setBranchPrice(state, 11), true);
  const badDemand = getBranchDemandInfo(state);
  assert.equal(badDemand.buzzMood, "too_high");

  const priceHint = getBusinessCoachHint(state);
  assert.match(priceHint.text, /too pricey/i);

  // Buying Salon Decor raises Shop Quality Stars and fair price!
  const starsBefore = getBranchQualityStars(state);
  assert.equal(buyBranchDecor(state, "cozy_plants").ok, true);
  assert.equal(buyBranchDecor(state, "treat_bar").ok, true);
  assert.equal(buyBranchDecor(state, "sparkle_chandelier").ok, true);
  assert.ok(getBranchQualityStars(state) > starsBefore + 2.0);

  // Hand-washing a squirrel now uses the player's menu Wash Price!
  setBranchPrice(state, 6);
  const sq = generateSquirrel(() => 0.4, new Set(), 0);
  const session = createWashSession(sq);
  session.chosenDry = null;
  session.chosenStyle = null;
  session.completed = true;
  const reward = awardWashCompletion(state, session, () => 0.9);
  assert.equal(reward.nutValueEarned, 7); // 6 menu price + 1 storefront bonus
});

test("Phase 2 (Staff & 2nd Tub) hires helpers, trains staff, auto-refills soap, and runs Tub #2", () => {
  const state = setupStorefrontState(50000);
  unlockNextBusinessPhase(state); // Phase 1

  // Phase 2 requires 2 storefront washes first
  assert.equal(getNextPhaseStatus(state).ready, false);
  state.empire.storefrontWashes = 2;
  assert.equal(getNextPhaseStatus(state).ready, true);
  assert.equal(unlockNextBusinessPhase(state).ok, true);
  assert.equal(getUnlockedPhase(state), 2);

  // Hire Barnaby (washer) and Hazel (clerk)
  assert.equal(hireStaff(state, "barnaby_groomer").ok, true);
  assert.equal(hireStaff(state, "hazel_clerk").ok, true);
  assert.equal(trainBranchStaff(state).ok, true);

  // Empty shampoo -> Hazel automatically refills it on tick!
  state.supplies.shampooUses = 0;
  const runtime = { staffTimer: 0, staffProgress: 0, tunnelTimer: 0, tunnelProgress: 0, remoteTimers: {} };
  const events1 = tickBusinessSimulation(state, runtime, 0.5, () => 0.9);
  assert.ok(events1.some((e) => e.type === "clerk_refill"));
  assert.ok(state.supplies.shampooUses > 1);

  // Advance enough time for Barnaby to complete a Tub #2 wash and earn nuts!
  const nutsBefore = getTotalNutValue(state.wealth.nuts);
  const speeds = getBranchAutomationSpeeds(state);
  assert.equal(speeds.hasStaffWasher, true);
  const events2 = tickBusinessSimulation(state, runtime, speeds.staffCycleSeconds + 0.5, () => 0.9);
  assert.ok(events2.some((e) => e.type === "staff_wash"));
  assert.ok(getTotalNutValue(state.wealth.nuts) > nutsBefore);
});

test("Phase 3 (Automated Tunnel) builds modules 1-4 and accelerates automated washes", () => {
  const state = setupStorefrontState(200000);
  unlockNextBusinessPhase(state); // Phase 1
  state.empire.storefrontWashes = 2;
  unlockNextBusinessPhase(state); // Phase 2

  // Phase 3 requires at least 1 helper hired first
  assert.equal(getNextPhaseStatus(state).ready, false);
  hireStaff(state, "barnaby_groomer");
  assert.equal(getNextPhaseStatus(state).ready, true);
  assert.equal(unlockNextBusinessPhase(state).ok, true);
  assert.equal(getUnlockedPhase(state), 3);

  assert.equal(buyTunnelModule(state).ok, true);
  const lv1Speed = getBranchAutomationSpeeds(state).tunnelCycleSeconds;
  assert.equal(buyTunnelModule(state).ok, true);
  assert.equal(buyTunnelModule(state).ok, true);
  assert.equal(buyTunnelModule(state).ok, true);
  const lv4Speed = getBranchAutomationSpeeds(state).tunnelCycleSeconds;
  assert.ok(lv4Speed < lv1Speed, "Upgrading tunnel modules should speed up washes");

  const runtime = { staffTimer: 0, staffProgress: 0, tunnelTimer: 0, tunnelProgress: 0, remoteTimers: {} };
  const events = tickBusinessSimulation(state, runtime, lv4Speed + 0.2, () => 0.9);
  assert.ok(events.some((e) => e.type === "tunnel_wash"));
});

test("Phase 4 (Town Map & Franchising) opens branches, visits them, and earns passive managed revenue", () => {
  const state = setupStorefrontState(300000);
  unlockNextBusinessPhase(state); // Phase 1
  state.empire.storefrontWashes = 2;
  unlockNextBusinessPhase(state); // Phase 2
  hireStaff(state, "barnaby_groomer");
  unlockNextBusinessPhase(state); // Phase 3
  buyTunnelModule(state);

  // Unlock Phase 4 by user choice
  assert.equal(getNextPhaseStatus(state).ready, true);
  assert.equal(unlockNextBusinessPhase(state).ok, true);
  assert.equal(getUnlockedPhase(state), 4);

  // Open Pecan Heights Luxury Spa and hire a Branch Manager for Oak Park
  assert.equal(openTownBranch(state, "pecan_heights").ok, true);
  assert.equal(hireBranchManager(state, "oak_park").ok, true);
  assert.equal(visitBranch(state, "pecan_heights"), true);
  assert.equal(state.empire.activeBranchId, "pecan_heights");

  // Pecan Heights luxury market tolerates higher prices than Acorn Mall!
  const pecanDemand = getBranchDemandInfo(state, "pecan_heights");
  const oakDemand = getBranchDemandInfo(state, "oak_park");
  assert.ok(pecanDemand.fairPrice > oakDemand.fairPrice);

  // Remote managed Oak Park branch earns nuts automatically while visiting Pecan Heights!
  const runtime = { staffTimer: 0, staffProgress: 0, tunnelTimer: 0, tunnelProgress: 0, remoteTimers: {} };
  const nutsBefore = getTotalNutValue(state.wealth.nuts);
  const events = tickBusinessSimulation(state, runtime, 12.0, () => 0.9);
  assert.ok(events.some((e) => e.type === "remote_wash"));
  assert.ok(getTotalNutValue(state.wealth.nuts) > nutsBefore);

  // Save/load preserves full empire state cleanly
  const restored = sanitizeLoadedState(state);
  assert.equal(restored.empire.unlockedPhase, 4);
  assert.equal(restored.empire.activeBranchId, "pecan_heights");
  assert.equal(restored.empire.branches.pecan_heights.unlocked, true);
  assert.equal(restored.empire.branches.oak_park.hasManager, true);
});

test("Phase 5 (Brand, Marketing & Supply Chain) boosts all shops, makes soap free, multiplies nuts 1.5x, and earns passive retail cash", () => {
  const state = setupStorefrontState(500000);
  unlockNextBusinessPhase(state); // Phase 1
  state.empire.storefrontWashes = 2;
  unlockNextBusinessPhase(state); // Phase 2
  hireStaff(state, "barnaby_groomer");
  unlockNextBusinessPhase(state); // Phase 3
  buyTunnelModule(state);
  unlockNextBusinessPhase(state); // Phase 4

  // Phase 5 stays locked until at least 2 Town Map branches are open
  assert.equal(getNextPhaseStatus(state).ready, false);
  openTownBranch(state, "acorn_mall");
  assert.equal(getNextPhaseStatus(state).ready, true);
  assert.equal(unlockNextBusinessPhase(state).ok, true);
  assert.equal(getUnlockedPhase(state), 5);

  // Marketing Campaigns boost stars, traffic, price tolerance, and Chez spawn rate!
  const starsBefore = getBranchQualityStars(state, "acorn_mall");
  const demandBefore = getBranchDemandInfo(state, "oak_park");

  assert.equal(launchMarketingCampaign(state, "tree_flyers").ok, true);
  assert.equal(launchMarketingCampaign(state, "dancing_mascot").ok, true);
  assert.equal(launchMarketingCampaign(state, "radio_jingle").ok, true);
  assert.equal(launchMarketingCampaign(state, "chez_commercial").ok, true);

  assert.ok(getBranchQualityStars(state, "acorn_mall") >= starsBefore + 0.5);
  assert.ok(getBranchDemandInfo(state, "oak_park").fairPrice >= demandBefore.fairPrice + 1);
  assert.equal(getChezSpawnMultiplier(state), 2.5);

  // Supply Chain Factories: Soap Factory (unlimited free soap + $1.50/5s) & Snack Co. (1.5x nut sales + $2.50/5s)
  state.wealth.nuts.acorn = 10; // 10 nut val -> $1.50 base
  const nutSaleBefore = getNutSalePreviewCents(state);
  assert.equal(buildSupplyFactory(state, "soap_factory").ok, true);
  assert.equal(buildSupplyFactory(state, "snack_company").ok, true);

  // Snack Co. boosts nut sale preview by 1.5x
  assert.equal(getNutSalePreviewCents(state), Math.round(nutSaleBefore * 1.5));

  // Soap Factory makes shampoo free & unlimited even if bottle starts at 0!
  state.supplies.shampooUses = 0;
  const sq = generateSquirrel(() => 0.5, new Set(), 0);
  const session = createWashSession(sq);
  session.stepIndex = 1; // shampoo
  const washRes = applyToolAt(session, state, 0, 0, 0.2);
  assert.equal(washRes.needsShampooRefill, false);
  assert.equal(state.supplies.shampooUses, state.supplies.maxShampooUses);

  // Both factories earn $4.00 passive retail cash every 5 seconds!
  assert.equal(getBrandPassiveCentsPer5s(state), 400);
  const cashBefore = state.wealth.cashCents;
  const runtime = {
    staffTimer: 0,
    staffProgress: 0,
    tunnelTimer: 0,
    tunnelProgress: 0,
    remoteTimers: {},
    brandTimer: 0,
  };
  const events = tickBusinessSimulation(state, runtime, 5.1, () => 0.9);
  assert.ok(events.some((e) => e.type === "brand_sales" && e.centsEarned === 400));
  assert.ok(state.wealth.cashCents >= cashBefore + 400);

  // Save/load preserves Phase 5 brand campaigns & factories
  const restored = sanitizeLoadedState(state);
  assert.equal(restored.empire.unlockedPhase, 5);
  assert.equal(restored.empire.brand.campaigns.length, 4);
  assert.equal(restored.empire.brand.factories.length, 2);
});

test("Phase 6 (Regional Franchising) & Phase 7 (Legacy & Optional Endgame Trophy) unlock by user choice, pay royalties, and persist", () => {
  const state = setupStorefrontState(5000000); // $50,000 for testing full empire progression
  unlockNextBusinessPhase(state); // Phase 1
  state.empire.storefrontWashes = 2;
  unlockNextBusinessPhase(state); // Phase 2
  hireStaff(state, "barnaby_groomer");
  unlockNextBusinessPhase(state); // Phase 3
  buyTunnelModule(state);
  unlockNextBusinessPhase(state); // Phase 4
  openTownBranch(state, "acorn_mall");
  unlockNextBusinessPhase(state); // Phase 5

  // Phase 6 stays locked until 1 factory + 1 marketing campaign
  assert.equal(getNextPhaseStatus(state).ready, false);
  buildSupplyFactory(state, "soap_factory");
  launchMarketingCampaign(state, "tree_flyers");
  assert.equal(getNextPhaseStatus(state).ready, true);
  assert.equal(unlockNextBusinessPhase(state).ok, true);
  assert.equal(getUnlockedPhase(state), 6);

  // License 2 regional franchises + HQ standard -> multiplies royalties
  assert.equal(licenseRegionalFranchise(state, "redwood_forest").ok, true);
  assert.equal(licenseRegionalFranchise(state, "big_city_park").ok, true);
  assert.equal(getFranchiseRoyaltiesPer5s(state), 2000); // $6 + $14 = $20.00 / 5s

  assert.equal(buyHqStandard(state, "franchise_handbook").ok, true); // +25%
  assert.equal(getFranchiseRoyaltiesPer5s(state), 2500); // $25.00 / 5s

  const runtime = {
    staffTimer: 0,
    staffProgress: 0,
    tunnelTimer: 0,
    tunnelProgress: 0,
    remoteTimers: {},
    brandTimer: 0,
    franchiseTimer: 0,
  };
  const cashBefore = state.wealth.cashCents;
  const events = tickBusinessSimulation(state, runtime, 5.1, () => 0.9);
  assert.ok(events.some((e) => e.type === "franchise_royalties" && e.centsEarned === 2500));
  assert.ok(state.wealth.cashCents >= cashBefore + 2500);

  // Unlock Phase 7 by user choice once 2 franchises licensed
  assert.equal(getNextPhaseStatus(state).ready, true);
  assert.equal(unlockNextBusinessPhase(state).ok, true);
  assert.equal(getUnlockedPhase(state), 7);

  // Fund all 3 Community Legacy landmarks -> completes optional endgame trophy!
  assert.equal(isLegacyComplete(state), false);
  assert.equal(claimGoldenAcornTrophy(state), false);
  assert.equal(fundLegacyProject(state, "treehouse_park").completedAll, false);
  assert.equal(fundLegacyProject(state, "bubble_dome").completedAll, false);
  assert.equal(fundLegacyProject(state, "golden_acorn").completedAll, true);
  assert.equal(isLegacyComplete(state), true);

  // Coach immediately celebrates & links directly to the Trophy modal!
  const trophyHint = getBusinessCoachHint(state);
  assert.equal(trophyHint.actionTarget, "victory");

  assert.equal(claimGoldenAcornTrophy(state), true);
  assert.equal(state.empire.legacy.trophyClaimed, true);

  // Save/load preserves full Phase 6 & 7 state cleanly
  const restored = sanitizeLoadedState(state);
  assert.equal(restored.empire.unlockedPhase, 7);
  assert.equal(restored.empire.world.franchises.length, 2);
  assert.equal(restored.empire.world.hqStandards.length, 1);
  assert.equal(restored.empire.legacy.projects.length, 3);
  assert.equal(restored.empire.legacy.trophyClaimed, true);
});
