/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {
  BUSINESS_PHASES,
  EQUIPMENT_UPGRADES,
  HQ_STANDARDS,
  KNICK_KNACKS,
  LEGACY_PROJECTS,
  MARKETING_CAMPAIGNS,
  NUT_PIPELINE_TIERS,
  NUT_TYPES,
  REGIONAL_FRANCHISES,
  SALON_DECOR_UPGRADES,
  STAFF_CATALOG,
  STAFF_TRAINING_CONFIG,
  STOREFRONT_CONFIG,
  SUPPLY_CHAIN_FACTORIES,
  TOWN_BRANCHES,
  TREASURE_OUTLET_TIERS,
  TUNNEL_MODULES,
} from "./constants.js";
import {
  canBuyStorefront,
  formatCents,
  getAffordableUpgradeCount,
  getAllTreasuresSalePreviewCents,
  getCurrentNutTier,
  getCurrentTreasureTier,
  getNextNutTier,
  getNextTreasureTier,
  getNutSalePreviewCents,
  getShampooRefillInfo,
  getTotalEquipmentUpgradesOwned,
  getTotalNutValue,
  hasBrandCampaign,
  hasStorefront,
  hasSupplyFactory,
  refillShampoo,
  sellAllNuts,
  sellAllTreasures,
} from "./state.js";

export function createDefaultBranchState(branchConfig, unlocked = false) {
  return {
    id: branchConfig.id,
    unlocked,
    washPrice: branchConfig.defaultPrice,
    decor: [],
    staffIds: [],
    trainingLevel: 0,
    tunnelModules: 0, // 0..4
    hasManager: false,
    washesCompleted: 0,
  };
}

export function createInitialEmpireState() {
  const branches = {};
  for (const cfg of TOWN_BRANCHES) {
    branches[cfg.id] = createDefaultBranchState(cfg, cfg.id === "oak_park");
  }
  return {
    unlockedPhase: 0, // 0 = Storefront only, 1 = Pricing, 2 = Staff, 3 = Automation, 4 = Franchising
    activeBranchId: "oak_park",
    storefrontWashes: 0,
    branches,
    seenPhaseModals: [],
  };
}

export function getBranchConfig(branchId) {
  return TOWN_BRANCHES.find((b) => b.id === branchId) || TOWN_BRANCHES[0];
}

export function getBranchState(gameState, branchId = null) {
  const id = branchId || gameState?.empire?.activeBranchId || "oak_park";
  return gameState?.empire?.branches?.[id] || gameState?.empire?.branches?.oak_park;
}

export function getActiveBranchConfig(gameState) {
  return getBranchConfig(gameState?.empire?.activeBranchId || "oak_park");
}

export function getActiveBranchState(gameState) {
  return getBranchState(gameState, gameState?.empire?.activeBranchId || "oak_park");
}

export function getUnlockedPhase(gameState) {
  return gameState?.empire?.unlockedPhase || 0;
}

export function getTotalHelpersHired(gameState) {
  const branches = Object.values(gameState?.empire?.branches || {});
  return branches.reduce((sum, b) => sum + (b.staffIds?.length || 0), 0);
}

export function getTotalTunnelModules(gameState) {
  const branches = Object.values(gameState?.empire?.branches || {});
  return branches.reduce((sum, b) => sum + (b.tunnelModules || 0), 0);
}

export function getOpenBranchCount(gameState) {
  const branches = Object.values(gameState?.empire?.branches || {});
  return branches.filter((b) => b.unlocked).length;
}

export function getBrandPassiveCentsPer5s(gameState) {
  return SUPPLY_CHAIN_FACTORIES.reduce(
    (sum, f) => sum + (hasSupplyFactory(gameState, f.id) ? f.passiveCentsPer5s : 0),
    0,
  );
}

export function getChezSpawnMultiplier(gameState) {
  return hasBrandCampaign(gameState, "chez_commercial") ? 2.5 : 1.0;
}

export function hasFranchise(gameState, franchiseId) {
  return Boolean(gameState?.empire?.world?.franchises?.includes(franchiseId));
}

export function hasHqStandard(gameState, hqId) {
  return Boolean(gameState?.empire?.world?.hqStandards?.includes(hqId));
}

export function hasLegacyProject(gameState, projectId) {
  return Boolean(gameState?.empire?.legacy?.projects?.includes(projectId));
}

export function isLegacyComplete(gameState) {
  const done = gameState?.empire?.legacy?.projects || [];
  return LEGACY_PROJECTS.every((p) => done.includes(p.id));
}

export function getFranchiseRoyaltyMultiplier(gameState) {
  let mult = 1.0;
  for (const hq of HQ_STANDARDS) {
    if (hasHqStandard(gameState, hq.id)) {
      mult += hq.royaltyBonus;
    }
  }
  return mult;
}

export function getFranchiseRoyaltiesPer5s(gameState) {
  const base = REGIONAL_FRANCHISES.reduce(
    (sum, f) => sum + (hasFranchise(gameState, f.id) ? f.royaltyCentsPer5s : 0),
    0,
  );
  return Math.round(base * getFranchiseRoyaltyMultiplier(gameState));
}

/**
 * Checks if the player is eligible to choose to advance to the next Business Phase.
 * Transitioning is ALWAYS a user choice — never forced automatically!
 */
export function getNextPhaseStatus(gameState) {
  if (!hasStorefront(gameState)) {
    return { available: false, ready: false, nextPhase: null, reason: "needs_storefront" };
  }

  const current = getUnlockedPhase(gameState);
  const next = BUSINESS_PHASES.find((p) => p.phase === current + 1);
  if (!next) {
    return { available: false, ready: false, nextPhase: null, reason: "all_unlocked" };
  }

  const requirements = [];
  let metAll = true;

  if (next.minStorefrontWashes) {
    const washes = gameState.empire.storefrontWashes || 0;
    const ok = washes >= next.minStorefrontWashes;
    if (!ok) metAll = false;
    requirements.push({
      label: `Wash ${next.minStorefrontWashes} squirrels in your Storefront`,
      progress: `${Math.min(washes, next.minStorefrontWashes)} / ${next.minStorefrontWashes}`,
      done: ok,
    });
  }

  if (next.minHelpersHired) {
    const helpers = getTotalHelpersHired(gameState);
    const ok = helpers >= next.minHelpersHired;
    if (!ok) metAll = false;
    requirements.push({
      label: `Hire at least ${next.minHelpersHired} staff helper`,
      progress: `${Math.min(helpers, next.minHelpersHired)} / ${next.minHelpersHired}`,
      done: ok,
    });
  }

  if (next.minTunnelModules) {
    const mods = getTotalTunnelModules(gameState);
    const ok = mods >= next.minTunnelModules;
    if (!ok) metAll = false;
    requirements.push({
      label: `Build at least ${next.minTunnelModules} Automated Wash Tunnel module`,
      progress: `${Math.min(mods, next.minTunnelModules)} / ${next.minTunnelModules}`,
      done: ok,
    });
  }

  if (next.minBranchesOpen) {
    const openCount = getOpenBranchCount(gameState);
    const ok = openCount >= next.minBranchesOpen;
    if (!ok) metAll = false;
    requirements.push({
      label: `Open at least ${next.minBranchesOpen} Squirrelville branches on the Town Map`,
      progress: `${Math.min(openCount, next.minBranchesOpen)} / ${next.minBranchesOpen}`,
      done: ok,
    });
  }

  if (next.minFactoriesBuilt) {
    const built = gameState?.empire?.brand?.factories?.length || 0;
    const ok = built >= next.minFactoriesBuilt;
    if (!ok) metAll = false;
    requirements.push({
      label: `Build at least ${next.minFactoriesBuilt} Supply Chain Factory`,
      progress: `${Math.min(built, next.minFactoriesBuilt)} / ${next.minFactoriesBuilt}`,
      done: ok,
    });
  }

  if (next.minCampaignsLaunched) {
    const launched = gameState?.empire?.brand?.campaigns?.length || 0;
    const ok = launched >= next.minCampaignsLaunched;
    if (!ok) metAll = false;
    requirements.push({
      label: `Launch at least ${next.minCampaignsLaunched} Marketing Campaign`,
      progress: `${Math.min(launched, next.minCampaignsLaunched)} / ${next.minCampaignsLaunched}`,
      done: ok,
    });
  }

  if (next.minFranchisesLicensed) {
    const licensed = gameState?.empire?.world?.franchises?.length || 0;
    const ok = licensed >= next.minFranchisesLicensed;
    if (!ok) metAll = false;
    requirements.push({
      label: `License at least ${next.minFranchisesLicensed} Regional Franchises`,
      progress: `${Math.min(licensed, next.minFranchisesLicensed)} / ${next.minFranchisesLicensed}`,
      done: ok,
    });
  }

  if (next.unlockCostCents > 0) {
    const cash = gameState.wealth.cashCents;
    const ok = cash >= next.unlockCostCents;
    if (!ok) metAll = false;
    requirements.push({
      label: `Save ${formatCents(next.unlockCostCents)} cash to invest`,
      progress: `${formatCents(cash)} / ${formatCents(next.unlockCostCents)}`,
      done: ok,
    });
  }

  return {
    available: true,
    ready: metAll,
    nextPhase: next,
    requirements,
  };
}

export function unlockNextBusinessPhase(gameState) {
  const status = getNextPhaseStatus(gameState);
  if (!status.available || !status.ready || !status.nextPhase) {
    return { ok: false, reason: status.reason || "requirements_not_met", status };
  }

  const next = status.nextPhase;
  gameState.wealth.cashCents -= next.unlockCostCents;
  gameState.empire.unlockedPhase = next.phase;
  return { ok: true, phase: next };
}

/**
 * Computes Shop Quality Stars (1.0 to 5.0) for a branch based on equipment,
 * salon decor, clerk charm, and wash tunnel sophistication.
 */
export function getBranchQualityStars(gameState, branchId = null) {
  const branch = getBranchState(gameState, branchId);
  if (!branch) return 1.0;

  let stars = 1.5; // Clean Storefront base
  // Equipment upgrades contribute up to +1.0★
  const equipCount = getTotalEquipmentUpgradesOwned(gameState);
  stars += Math.min(1.0, equipCount * 0.2);

  // Branch decor upgrades
  for (const decorId of branch.decor || []) {
    const d = SALON_DECOR_UPGRADES.find((item) => item.id === decorId);
    if (d) stars += d.starBonus;
  }

  // Front-desk clerk adds welcoming charm
  if ((branch.staffIds || []).includes("hazel_clerk")) {
    stars += 0.3;
  }

  // Tunnel adds modern sparkle
  stars += Math.min(0.4, (branch.tunnelModules || 0) * 0.1);

  // Phase 5 Dancing Mascot boosts Brand Appeal at EVERY shop!
  if (hasBrandCampaign(gameState, "dancing_mascot")) {
    stars += 0.5;
  }

  return Math.min(5.0, Math.round(stars * 10) / 10);
}

/**
 * Computes squirrel demand & fair price for a branch.
 * Teaches supply & demand: higher Stars let you charge higher prices;
 * charging too much slows down arrivals and causes window-peekers to walk away!
 */
export function getBranchDemandInfo(gameState, branchId = null) {
  const cfg = getBranchConfig(branchId || gameState?.empire?.activeBranchId);
  const branch = getBranchState(gameState, cfg.id);
  const stars = getBranchQualityStars(gameState, cfg.id);

  const radioBonus = hasBrandCampaign(gameState, "radio_jingle") ? 1 : 0;
  const flyerTrafficBoost = hasBrandCampaign(gameState, "tree_flyers") ? 1.25 : 1.0;

  // Fair price scales cleanly with Star Rating + neighborhood market tolerance + Radio Jingle!
  const fairPrice = Math.max(
    2,
    Math.round(1.5 + stars * 1.45 + cfg.priceToleranceOffset + radioBonus),
  );
  const price = branch ? branch.washPrice : cfg.defaultPrice;
  const diff = price - fairPrice;

  // Accept probability & arrival pace
  let acceptRate = 1.0;
  let arrivalRateMultiplier = cfg.trafficMultiplier * flyerTrafficBoost;
  let buzzLabel = "Steady & Happy";
  let buzzMood = "good"; // "great" | "good" | "slow" | "too_high"

  if (diff <= -1) {
    acceptRate = 1.0;
    arrivalRateMultiplier = cfg.trafficMultiplier * flyerTrafficBoost * 1.35;
    buzzLabel = "Packed Line! (Bargain Price)";
    buzzMood = "great";
  } else if (diff === 0) {
    acceptRate = 1.0;
    arrivalRateMultiplier = cfg.trafficMultiplier * flyerTrafficBoost * 1.08;
    buzzLabel = "Sweet Spot! Great Value";
    buzzMood = "great";
  } else if (diff === 1) {
    acceptRate = 0.82;
    arrivalRateMultiplier = cfg.trafficMultiplier * flyerTrafficBoost * 0.88;
    buzzLabel = "Premium Price (Some Walk Past)";
    buzzMood = "good";
  } else if (diff === 2) {
    acceptRate = 0.55;
    arrivalRateMultiplier = cfg.trafficMultiplier * flyerTrafficBoost * 0.65;
    buzzLabel = "Pricey! Only Fancy Squirrels Pay";
    buzzMood = "slow";
  } else {
    acceptRate = 0.22;
    arrivalRateMultiplier = cfg.trafficMultiplier * flyerTrafficBoost * 0.42;
    buzzLabel = "Way Too Pricey! Raise Stars or Lower Price";
    buzzMood = "too_high";
  }

  return {
    stars,
    price,
    fairPrice,
    diff,
    acceptRate,
    arrivalRateMultiplier,
    buzzLabel,
    buzzMood,
  };
}

export function setBranchPrice(gameState, newPrice, branchId = null) {
  if (getUnlockedPhase(gameState) < 1) return false;
  const branch = getBranchState(gameState, branchId);
  if (!branch || !branch.unlocked) return false;
  branch.washPrice = Math.max(2, Math.min(12, Math.round(newPrice)));
  return true;
}

export function buyBranchDecor(gameState, decorId, branchId = null) {
  const branch = getBranchState(gameState, branchId);
  const decor = SALON_DECOR_UPGRADES.find((d) => d.id === decorId);
  if (!branch || !branch.unlocked || !decor) {
    return { ok: false, reason: "invalid" };
  }
  if (branch.decor.includes(decor.id)) {
    return { ok: false, reason: "already_owned" };
  }
  if (gameState.wealth.cashCents < decor.costCents) {
    return { ok: false, reason: "insufficient_cash" };
  }
  gameState.wealth.cashCents -= decor.costCents;
  branch.decor.push(decor.id);
  return { ok: true, decor };
}

export function hireStaff(gameState, staffId, branchId = null) {
  if (getUnlockedPhase(gameState) < 2) {
    return { ok: false, reason: "phase_locked" };
  }
  const branch = getBranchState(gameState, branchId);
  const staff = STAFF_CATALOG.find((s) => s.id === staffId);
  if (!branch || !branch.unlocked || !staff) {
    return { ok: false, reason: "invalid" };
  }
  if (branch.staffIds.includes(staff.id)) {
    return { ok: false, reason: "already_hired" };
  }
  if (gameState.wealth.cashCents < staff.costCents) {
    return { ok: false, reason: "insufficient_cash" };
  }
  gameState.wealth.cashCents -= staff.costCents;
  branch.staffIds.push(staff.id);
  return { ok: true, staff };
}

export function getStaffTrainingCostCents(branch) {
  const level = branch?.trainingLevel || 0;
  if (level >= STAFF_TRAINING_CONFIG.maxLevel) return null;
  return (
    STAFF_TRAINING_CONFIG.baseCostCents + level * STAFF_TRAINING_CONFIG.costStepCents
  );
}

export function trainBranchStaff(gameState, branchId = null) {
  if (getUnlockedPhase(gameState) < 2) {
    return { ok: false, reason: "phase_locked" };
  }
  const branch = getBranchState(gameState, branchId);
  if (!branch || !branch.unlocked) return { ok: false, reason: "invalid" };
  const cost = getStaffTrainingCostCents(branch);
  if (cost === null) return { ok: false, reason: "max_level" };
  if (gameState.wealth.cashCents < cost) {
    return { ok: false, reason: "insufficient_cash" };
  }
  gameState.wealth.cashCents -= cost;
  branch.trainingLevel += 1;
  return { ok: true, level: branch.trainingLevel, cost };
}

export function buyTunnelModule(gameState, branchId = null) {
  if (getUnlockedPhase(gameState) < 3) {
    return { ok: false, reason: "phase_locked" };
  }
  const branch = getBranchState(gameState, branchId);
  if (!branch || !branch.unlocked) return { ok: false, reason: "invalid" };
  const nextMod = TUNNEL_MODULES[branch.tunnelModules];
  if (!nextMod) return { ok: false, reason: "max_level" };
  if (gameState.wealth.cashCents < nextMod.costCents) {
    return { ok: false, reason: "insufficient_cash" };
  }
  gameState.wealth.cashCents -= nextMod.costCents;
  branch.tunnelModules += 1;
  return { ok: true, module: nextMod, level: branch.tunnelModules };
}

export function openTownBranch(gameState, branchId) {
  if (getUnlockedPhase(gameState) < 4) {
    return { ok: false, reason: "phase_locked" };
  }
  const cfg = getBranchConfig(branchId);
  const branch = getBranchState(gameState, branchId);
  if (!cfg || !branch) return { ok: false, reason: "invalid" };
  if (branch.unlocked) return { ok: false, reason: "already_open" };
  if (gameState.wealth.cashCents < cfg.openCostCents) {
    return { ok: false, reason: "insufficient_cash" };
  }
  gameState.wealth.cashCents -= cfg.openCostCents;
  branch.unlocked = true;
  return { ok: true, branchConfig: cfg };
}

export function hireBranchManager(gameState, branchId) {
  if (getUnlockedPhase(gameState) < 4) {
    return { ok: false, reason: "phase_locked" };
  }
  const cfg = getBranchConfig(branchId);
  const branch = getBranchState(gameState, branchId);
  if (!cfg || !branch || !branch.unlocked) return { ok: false, reason: "invalid" };
  if (branch.hasManager) return { ok: false, reason: "already_hired" };
  if (gameState.wealth.cashCents < cfg.managerCostCents) {
    return { ok: false, reason: "insufficient_cash" };
  }
  gameState.wealth.cashCents -= cfg.managerCostCents;
  branch.hasManager = true;
  return { ok: true, branchConfig: cfg };
}

export function visitBranch(gameState, branchId) {
  const branch = getBranchState(gameState, branchId);
  if (!branch || !branch.unlocked) return false;
  gameState.empire.activeBranchId = branch.id;
  return true;
}

export function launchMarketingCampaign(gameState, campaignId) {
  if (getUnlockedPhase(gameState) < 5) {
    return { ok: false, reason: "phase_locked" };
  }
  const campaign = MARKETING_CAMPAIGNS.find((c) => c.id === campaignId);
  if (!campaign) return { ok: false, reason: "invalid" };
  if (hasBrandCampaign(gameState, campaign.id)) {
    return { ok: false, reason: "already_launched" };
  }
  if (gameState.wealth.cashCents < campaign.costCents) {
    return { ok: false, reason: "insufficient_cash" };
  }
  gameState.wealth.cashCents -= campaign.costCents;
  gameState.empire.brand.campaigns.push(campaign.id);
  return { ok: true, campaign };
}

export function buildSupplyFactory(gameState, factoryId) {
  if (getUnlockedPhase(gameState) < 5) {
    return { ok: false, reason: "phase_locked" };
  }
  const factory = SUPPLY_CHAIN_FACTORIES.find((f) => f.id === factoryId);
  if (!factory) return { ok: false, reason: "invalid" };
  if (hasSupplyFactory(gameState, factory.id)) {
    return { ok: false, reason: "already_built" };
  }
  if (gameState.wealth.cashCents < factory.costCents) {
    return { ok: false, reason: "insufficient_cash" };
  }
  gameState.wealth.cashCents -= factory.costCents;
  gameState.empire.brand.factories.push(factory.id);

  // Soap Factory immediately tops up deluxe soap for free forever!
  if (factory.freeUnlimitedSoap) {
    gameState.supplies.shampooUses = gameState.supplies.maxShampooUses;
    gameState.supplies.usingCheapSoap = false;
  }

  return { ok: true, factory };
}

export function licenseRegionalFranchise(gameState, franchiseId) {
  if (getUnlockedPhase(gameState) < 6) {
    return { ok: false, reason: "phase_locked" };
  }
  const franchise = REGIONAL_FRANCHISES.find((f) => f.id === franchiseId);
  if (!franchise) return { ok: false, reason: "invalid" };
  if (hasFranchise(gameState, franchise.id)) {
    return { ok: false, reason: "already_licensed" };
  }
  if (gameState.wealth.cashCents < franchise.costCents) {
    return { ok: false, reason: "insufficient_cash" };
  }
  gameState.wealth.cashCents -= franchise.costCents;
  gameState.empire.world.franchises.push(franchise.id);
  return { ok: true, franchise };
}

export function buyHqStandard(gameState, hqId) {
  if (getUnlockedPhase(gameState) < 6) {
    return { ok: false, reason: "phase_locked" };
  }
  const standard = HQ_STANDARDS.find((h) => h.id === hqId);
  if (!standard) return { ok: false, reason: "invalid" };
  if (hasHqStandard(gameState, standard.id)) {
    return { ok: false, reason: "already_owned" };
  }
  if (gameState.wealth.cashCents < standard.costCents) {
    return { ok: false, reason: "insufficient_cash" };
  }
  gameState.wealth.cashCents -= standard.costCents;
  gameState.empire.world.hqStandards.push(standard.id);
  return { ok: true, standard };
}

export function fundLegacyProject(gameState, projectId) {
  if (getUnlockedPhase(gameState) < 7) {
    return { ok: false, reason: "phase_locked" };
  }
  const project = LEGACY_PROJECTS.find((p) => p.id === projectId);
  if (!project) return { ok: false, reason: "invalid" };
  if (hasLegacyProject(gameState, project.id)) {
    return { ok: false, reason: "already_funded" };
  }
  if (gameState.wealth.cashCents < project.costCents) {
    return { ok: false, reason: "insufficient_cash" };
  }
  gameState.wealth.cashCents -= project.costCents;
  gameState.empire.legacy.projects.push(project.id);
  const completedAll = isLegacyComplete(gameState);
  return { ok: true, project, completedAll };
}

export function claimGoldenAcornTrophy(gameState) {
  if (!isLegacyComplete(gameState)) {
    return false;
  }
  gameState.empire.legacy.trophyClaimed = true;
  return true;
}

/**
 * Computes net nut payout for an automated or staff-completed wash at a branch.
 * Staff take a friendly 15% tip share (minimum 1 nut kept by owner),
 * while Automated Tunnel washes keep 100% + tunnel module bonuses!
 */
export function grantAutomatedWashPayout(
  gameState,
  branchId,
  { source = "staff", rng = Math.random } = {},
) {
  const cfg = getBranchConfig(branchId);
  const branch = getBranchState(gameState, branchId);
  const demand = getBranchDemandInfo(gameState, branchId);
  const phase = getUnlockedPhase(gameState);

  const baseNuts = phase >= 1 ? demand.price : 3;
  const brandBonus = hasBrandCampaign(gameState, "chez_commercial") ? 1 : 0;
  let totalNuts = baseNuts + cfg.extraDirtNuts + STOREFRONT_CONFIG.bonusNuts + brandBonus;

  if (source === "tunnel" && branch.tunnelModules > 0) {
    const mod = TUNNEL_MODULES[branch.tunnelModules - 1];
    totalNuts += mod.bonusNuts || 0;
  } else if (source === "staff") {
    // Trained staff occasionally nail squirrel wishes for a bonus nut!
    const wishChance = 0.35 + (branch.trainingLevel || 0) * STAFF_TRAINING_CONFIG.wishBonusPerLevel;
    if (rng() < wishChance) {
      totalNuts += 1;
    }
    // Helper keeps ~15% share (rounded down, always leaving at least 1 nut for owner)
    const helperShare = Math.floor(totalNuts * 0.15);
    totalNuts = Math.max(1, totalNuts - helperShare);
  }

  // Convert total nut value into assorted nuts
  let rem = totalNuts;
  if (rem >= 5 && rng() < 0.35) {
    gameState.wealth.nuts.pecan += 1;
    rem -= 5;
  }
  while (rem >= 3 && rng() < 0.45) {
    gameState.wealth.nuts.walnut += 1;
    rem -= 3;
  }
  while (rem >= 2 && rng() < 0.55) {
    gameState.wealth.nuts.hazelnut += 1;
    rem -= 2;
  }
  if (rem > 0) {
    gameState.wealth.nuts.acorn += rem;
  }

  // Occasional small found coin/trinket on automated/staff washes too (never steals Chez!)
  let foundTreasure = null;
  if (rng() < cfg.treasureChance * 0.35) {
    const item = KNICK_KNACKS[Math.floor(rng() * KNICK_KNACKS.length)];
    foundTreasure = { ...item };
    if (foundTreasure.directCash) {
      gameState.wealth.cashCents += foundTreasure.cents;
      gameState.stats.totalCashEarnedCents =
        (gameState.stats.totalCashEarnedCents || 0) + foundTreasure.cents;
    } else {
      gameState.wealth.knickKnacks.push(foundTreasure);
    }
  }

  gameState.stats.squirrelsWashed += 1;
  branch.washesCompleted = (branch.washesCompleted || 0) + 1;

  // Auto-sell nuts if Bakery Wholesale Auto-Sell is ON
  let autoSoldCents = 0;
  const nutTier = getCurrentNutTier(gameState);
  if (nutTier.unlocksAutoSell && gameState.business.autoSellNuts) {
    const sold = sellAllNuts(gameState);
    autoSoldCents = sold.centsEarned;
  }

  // Auto-sell treasures if Auction House Auto-Sell is ON
  let autoSoldTreasureCents = 0;
  const treasureTier = getCurrentTreasureTier(gameState);
  if (
    treasureTier.unlocksAutoSell &&
    gameState.business.autoSellTreasures &&
    gameState.wealth.knickKnacks.length > 0
  ) {
    const soldTreasures = sellAllTreasures(gameState);
    autoSoldTreasureCents = soldTreasures.centsEarned;
  }

  return {
    source,
    branchId: cfg.id,
    nutValueEarned: totalNuts,
    foundTreasure,
    autoSoldCents,
    autoSoldTreasureCents,
  };
}

/**
 * Computes effective wash interval (in seconds) for a branch's Staff Washers and Wash Tunnel.
 */
export function getBranchAutomationSpeeds(gameState, branchId = null) {
  const branch = getBranchState(gameState, branchId);
  if (!branch || !branch.unlocked) {
    return { hasStaffWasher: false, staffCycleSeconds: null, hasTunnel: false, tunnelCycleSeconds: null };
  }

  const demand = getBranchDemandInfo(gameState, branch.id);
  // Demand slows down automated throughput if price is set too high!
  const demandPace = Math.max(0.25, demand.acceptRate);
  const trainMult = 1 + (branch.trainingLevel || 0) * STAFF_TRAINING_CONFIG.speedBonusPerLevel;

  const washers = STAFF_CATALOG.filter(
    (s) => s.role === "washer" && branch.staffIds.includes(s.id),
  );
  let staffCycleSeconds = null;
  if (washers.length > 0) {
    // Combined throughput rate of hired washer helpers
    const washesPerSec = washers.reduce((acc, w) => acc + (1 / w.washSeconds) * trainMult, 0);
    staffCycleSeconds = 1 / (washesPerSec * demandPace);
  }

  let tunnelCycleSeconds = null;
  if (branch.tunnelModules > 0) {
    const mod = TUNNEL_MODULES[branch.tunnelModules - 1];
    tunnelCycleSeconds = mod.cycleSeconds / demandPace;
  }

  return {
    hasStaffWasher: washers.length > 0,
    staffCycleSeconds,
    hasTunnel: branch.tunnelModules > 0,
    tunnelCycleSeconds,
  };
}

/**
 * Runs one real-time tick of the empire simulation:
 * - Active shop's Staff Helper (Tub #2) & Automated Wash Tunnel
 * - Front-desk Clerk automatic shampoo refill when low & affordable
 * - Passive managed remote branches (Phase 4)
 * Returns an array of completed wash events + live visual progress ratios for rendering!
 */
export function tickBusinessSimulation(gameState, runtime, dtSeconds, rng = Math.random) {
  const events = [];
  if (!hasStorefront(gameState)) {
    return events;
  }

  const activeBranch = getActiveBranchState(gameState);

  // 1. Front-desk Clerk automatically refills upgraded shampoo when empty/low & affordable
  if (activeBranch && activeBranch.staffIds.includes("hazel_clerk")) {
    const info = getShampooRefillInfo(gameState);
    if (gameState.supplies.shampooUses <= 1 && (!info.isUpgraded || info.canAffordPaid)) {
      const res = refillShampoo(gameState);
      if (res.ok) {
        events.push({ type: "clerk_refill", costCents: res.costCents });
      }
    }
  }

  // 2. Active shop Staff Helper (Tub #2) & Automated Tunnel
  if (activeBranch) {
    const speeds = getBranchAutomationSpeeds(gameState, activeBranch.id);

    if (speeds.hasStaffWasher && speeds.staffCycleSeconds) {
      runtime.staffTimer += dtSeconds;
      runtime.staffProgress = Math.min(1, runtime.staffTimer / speeds.staffCycleSeconds);
      if (runtime.staffTimer >= speeds.staffCycleSeconds) {
        runtime.staffTimer = 0;
        runtime.staffProgress = 0;
        const payout = grantAutomatedWashPayout(gameState, activeBranch.id, {
          source: "staff",
          rng,
        });
        events.push({ type: "staff_wash", payout });
      }
    } else {
      runtime.staffTimer = 0;
      runtime.staffProgress = 0;
    }

    if (speeds.hasTunnel && speeds.tunnelCycleSeconds) {
      runtime.tunnelTimer += dtSeconds;
      runtime.tunnelProgress = Math.min(1, runtime.tunnelTimer / speeds.tunnelCycleSeconds);
      if (runtime.tunnelTimer >= speeds.tunnelCycleSeconds) {
        runtime.tunnelTimer = 0;
        runtime.tunnelProgress = 0;
        const payout = grantAutomatedWashPayout(gameState, activeBranch.id, {
          source: "tunnel",
          rng,
        });
        events.push({ type: "tunnel_wash", payout });
      }
    } else {
      runtime.tunnelTimer = 0;
      runtime.tunnelProgress = 0;
    }
  }

  // 3. Remote opened branches (Phase 4): run passively in the background when managed or automated!
  if (getUnlockedPhase(gameState) >= 4) {
    for (const cfg of TOWN_BRANCHES) {
      if (cfg.id === activeBranch?.id) continue;
      const b = gameState.empire.branches[cfg.id];
      if (!b || !b.unlocked) continue;

      const speeds = getBranchAutomationSpeeds(gameState, b.id);
      const hasAnyAuto = speeds.hasStaffWasher || speeds.hasTunnel || b.hasManager;
      if (!hasAnyAuto) continue;

      // Branch Manager runs a steady baseline wash even before buying staff/tunnel, and boosts all automation!
      let ratePerSec = 0;
      if (speeds.staffCycleSeconds) ratePerSec += 1 / speeds.staffCycleSeconds;
      if (speeds.tunnelCycleSeconds) ratePerSec += 1 / speeds.tunnelCycleSeconds;
      if (b.hasManager) {
        ratePerSec = Math.max(ratePerSec, 1 / 10) * 1.25;
      }

      if (ratePerSec > 0) {
        const key = b.id;
        runtime.remoteTimers[key] = (runtime.remoteTimers[key] || 0) + dtSeconds;
        const cycle = 1 / ratePerSec;
        if (runtime.remoteTimers[key] >= cycle) {
          runtime.remoteTimers[key] -= cycle;
          const source = speeds.hasTunnel ? "tunnel" : "staff";
          const payout = grantAutomatedWashPayout(gameState, b.id, { source, rng });
          events.push({ type: "remote_wash", branchName: cfg.name, payout });
        }
      }
    }
  }

  // 4. Phase 5 Supply Chain Factories: passive retail sales every 5 seconds!
  if (getUnlockedPhase(gameState) >= 5) {
    const passiveCents = getBrandPassiveCentsPer5s(gameState);
    if (passiveCents > 0) {
      runtime.brandTimer = (runtime.brandTimer || 0) + dtSeconds;
      if (runtime.brandTimer >= 5.0) {
        runtime.brandTimer -= 5.0;
        gameState.wealth.cashCents += passiveCents;
        gameState.stats.totalCashEarnedCents =
          (gameState.stats.totalCashEarnedCents || 0) + passiveCents;
        events.push({ type: "brand_sales", centsEarned: passiveCents });
      }
    }
  }

  // 5. Phase 6 Regional Franchises: passive worldwide royalties every 5 seconds!
  if (getUnlockedPhase(gameState) >= 6) {
    const royaltyCents = getFranchiseRoyaltiesPer5s(gameState);
    if (royaltyCents > 0) {
      runtime.franchiseTimer = (runtime.franchiseTimer || 0) + dtSeconds;
      if (runtime.franchiseTimer >= 5.0) {
        runtime.franchiseTimer -= 5.0;
        gameState.wealth.cashCents += royaltyCents;
        gameState.stats.totalCashEarnedCents =
          (gameState.stats.totalCashEarnedCents || 0) + royaltyCents;
        events.push({ type: "franchise_royalties", centsEarned: royaltyCents });
      }
    }
  }

  return events;
}

/**
 * Returns one friendly, actionable Business Coach hint tailored to what the player
 * can do RIGHT NOW to improve their shop or advance to the next phase (by choice!).
 */
export function getBusinessCoachHint(gameState) {
  const cash = gameState.wealth.cashCents;
  const nutVal = getTotalNutValue(gameState.wealth.nuts);
  const treasureCents = getAllTreasuresSalePreviewCents(gameState);
  const nextPhase = getNextPhaseStatus(gameState);
  const phase = getUnlockedPhase(gameState);

  // 1. Celebrate when the user can CHOOSE to unlock the next major Business Phase!
  if (nextPhase.available && nextPhase.ready) {
    return {
      kind: "milestone",
      text: `🌟 Ready for ${nextPhase.nextPhase.title}! Whenever you'd like to expand, open the Business menu to unlock it!`,
      actionLabel: "Open Business",
      actionTarget: "business:overview",
    };
  }

  // 1b. Celebrate when all 3 Legacy Landmarks are built and Trophy is ready to claim!
  if (phase >= 7 && isLegacyComplete(gameState) && !gameState.empire.legacy.trophyClaimed) {
    return {
      kind: "milestone",
      text: "🏆 All 3 Squirrelville Legacy Landmarks are complete! Claim your Golden Acorn Empire Trophy!",
      actionLabel: "Claim Trophy",
      actionTarget: "victory",
    };
  }

  // 2. Storefront ready to open!
  if (!hasStorefront(gameState) && canBuyStorefront(gameState).ok) {
    return {
      kind: "milestone",
      text: "🎉 You unlocked all requirements for the Storefront Salon! Open Upgrades → Storefront whenever you're ready to move indoors!",
      actionLabel: "Open Storefront",
      actionTarget: "shop:location",
    };
  }

  // 3. Pricing feedback once Phase 1 is active (teaches Supply & Demand right away!)
  if (hasStorefront(gameState) && phase >= 1) {
    const demand = getBranchDemandInfo(gameState);
    const branchCfg = getActiveBranchConfig(gameState);
    if (demand.buzzMood === "too_high") {
      return {
        kind: "tip",
        text: `💡 ${branchCfg.name}: Squirrels think ${demand.price} Nuts is too pricey for a ${demand.stars}★ shop! Lower your price or buy Salon Decor to raise Stars.`,
        actionLabel: "Adjust Price",
        actionTarget: "business:pricing",
      };
    }
    if (demand.diff <= -2 && demand.stars >= 3.0) {
      return {
        kind: "tip",
        text: `💡 Your ${demand.stars}★ salon is super nice! Try raising your price toward ${demand.fairPrice} Nuts to earn more per squirrel!`,
        actionLabel: "Adjust Price",
        actionTarget: "business:pricing",
      };
    }
  }

  // 4. Big valuable treasure sitting in pouch (e.g., Chez Cheeto Fingerz's diamond jewelry!)
  if (treasureCents >= 2000) {
    return {
      kind: "tip",
      text: `💎 You have ${formatCents(treasureCents)} in shiny treasures! Sell them in Sell & Convert to fund big shop upgrades!`,
      actionLabel: "Sell Treasures",
      actionTarget: "convert:treasures",
    };
  }

  // 5. Phase 2 unlocked, no helper hired yet & can afford Barnaby
  const activeBranch = getActiveBranchState(gameState);
  if (phase >= 2 && activeBranch && activeBranch.staffIds.length === 0 && cash >= STAFF_CATALOG[0].costCents) {
    return {
      kind: "tip",
      text: "🤝 You can hire Barnaby the Gentle Groomer right now so your shop washes TWO squirrels at once!",
      actionLabel: "Hire Staff",
      actionTarget: "business:staff",
    };
  }

  // 6. Phase 3 unlocked, can afford next Automated Tunnel module
  if (phase >= 3 && activeBranch && activeBranch.tunnelModules < TUNNEL_MODULES.length) {
    const nextMod = TUNNEL_MODULES[activeBranch.tunnelModules];
    if (cash >= nextMod.costCents) {
      return {
        kind: "tip",
        text: `⚙️ You can afford the ${nextMod.name}! Add it in Business → Tunnel to automate squirrel washing!`,
        actionLabel: "Build Tunnel",
        actionTarget: "business:automation",
      };
    }
  }

  // 7. Phase 4 unlocked, can open a new neighborhood branch or hire a Branch Manager
  if (phase >= 4) {
    const openable = TOWN_BRANCHES.find(
      (b) => !gameState.empire.branches[b.id]?.unlocked && cash >= b.openCostCents,
    );
    if (openable) {
      return {
        kind: "milestone",
        text: `🗺️ Ready to expand to a new neighborhood? You can open ${openable.icon} ${openable.name} on the Town Map!`,
        actionLabel: "Town Map",
        actionTarget: "map",
      };
    }
    const unmanaged = TOWN_BRANCHES.find((b) => {
      const st = gameState.empire.branches[b.id];
      return st && st.unlocked && !st.hasManager && b.id !== activeBranch?.id && cash >= b.managerCostCents;
    });
    if (unmanaged) {
      return {
        kind: "tip",
        text: `👔 Hire a Branch Manager for ${unmanaged.name} so it runs automatically while you work elsewhere!`,
        actionLabel: "Town Map",
        actionTarget: "map",
      };
    }
  }

  // 7b. Phase 5 unlocked: suggest affordable Marketing Campaign or Supply Chain Factory!
  if (phase >= 5) {
    const nextFactory = SUPPLY_CHAIN_FACTORIES.find(
      (f) => !hasSupplyFactory(gameState, f.id) && cash >= f.costCents,
    );
    if (nextFactory) {
      return {
        kind: "tip",
        text: `🏭 You can build ${nextFactory.icon} ${nextFactory.name} in Business → Brand & Factory for passive sales & bigger profits!`,
        actionLabel: "Build Factory",
        actionTarget: "business:brand",
      };
    }
    const nextCampaign = MARKETING_CAMPAIGNS.find(
      (c) => !hasBrandCampaign(gameState, c.id) && cash >= c.costCents,
    );
    if (nextCampaign) {
      return {
        kind: "tip",
        text: `📣 Launch ${nextCampaign.icon} ${nextCampaign.name} in Business → Brand & Factory to boost EVERY shop at once!`,
        actionLabel: "Launch Ad",
        actionTarget: "business:brand",
      };
    }
  }

  // 7c. Phase 6 unlocked: suggest licensing Regional Franchises or HQ Standards!
  if (phase >= 6) {
    const nextFranchise = REGIONAL_FRANCHISES.find(
      (f) => !hasFranchise(gameState, f.id) && cash >= f.costCents,
    );
    if (nextFranchise) {
      return {
        kind: "tip",
        text: `🌎 License a franchise in ${nextFranchise.icon} ${nextFranchise.name} to earn +${formatCents(nextFranchise.royaltyCentsPer5s)} royalties every 5s!`,
        actionLabel: "Franchises",
        actionTarget: "business:franchises",
      };
    }
    const nextHq = HQ_STANDARDS.find(
      (h) => !hasHqStandard(gameState, h.id) && cash >= h.costCents,
    );
    if (nextHq && (gameState.empire.world.franchises?.length || 0) > 0) {
      return {
        kind: "tip",
        text: `📘 Upgrade ${nextHq.name} in Business → Franchises to boost ALL franchise royalties!`,
        actionLabel: "Upgrade HQ",
        actionTarget: "business:franchises",
      };
    }
  }

  // 7d. Phase 7 unlocked: suggest funding Community Legacy landmarks or claiming the Trophy!
  if (phase >= 7) {
    if (isLegacyComplete(gameState) && !gameState.empire.legacy.trophyClaimed) {
      return {
        kind: "milestone",
        text: "🏆 All 3 Squirrelville Legacy Landmarks are complete! Claim your Golden Acorn Empire Trophy!",
        actionLabel: "Claim Trophy",
        actionTarget: "business:legacy",
      };
    }
    const nextLegacy = LEGACY_PROJECTS.find(
      (p) => !hasLegacyProject(gameState, p.id) && cash >= p.costCents,
    );
    if (nextLegacy) {
      return {
        kind: "milestone",
        text: `🏆 You can fund ${nextLegacy.icon} ${nextLegacy.name} in Business → Legacy to give back to Squirrelville!`,
        actionLabel: "Fund Legacy",
        actionTarget: "business:legacy",
      };
    }
  }

  // 8. Affordable Nut Stand or Treasure Outlet upgrade
  const nextNut = getNextNutTier(gameState);
  if (nextNut && cash >= nextNut.upgradeCostCents) {
    return {
      kind: "tip",
      text: `🌾 Upgrade to ${nextNut.name} in Sell & Convert so every nut pays ${formatCents(nextNut.centsPerNutValue)}!`,
      actionLabel: "Upgrade Stand",
      actionTarget: "convert:nuts",
    };
  }

  // 9. Affordable Equipment Upgrade
  if (getAffordableUpgradeCount(gameState) > 0) {
    return {
      kind: "tip",
      text: "🧽 You have enough cash for a new equipment upgrade! Better gear washes faster and unlocks the Storefront.",
      actionLabel: "Open Upgrades",
      actionTarget: "shop:equipment",
    };
  }

  // 10. Plenty of unconverted nuts sitting in stash
  if (nutVal >= 8) {
    return {
      kind: "tip",
      text: `🌰 You have ${nutVal} Nut Value (${formatCents(getNutSalePreviewCents(gameState))}) ready to turn into cash!`,
      actionLabel: "Sell Nuts",
      actionTarget: "convert:nuts",
    };
  }

  // 11. Next Treasure Outlet upgrade affordable
  const nextTreasure = getNextTreasureTier(gameState);
  if (nextTreasure && cash >= nextTreasure.upgradeCostCents) {
    return {
      kind: "tip",
      text: `💎 Upgrade to ${nextTreasure.name} so shiny finds and diamond jewelry sell for ${nextTreasure.multiplier}× cash!`,
      actionLabel: "Upgrade Outlet",
      actionTarget: "convert:treasures",
    };
  }

  // 12. Friendly goal guidance for current phase
  if (!hasStorefront(gameState)) {
    const owned = getTotalEquipmentUpgradesOwned(gameState);
    if (owned < STOREFRONT_CONFIG.requiredEquipmentUpgrades) {
      return {
        kind: "guide",
        text: `💡 Goal: Match squirrel Wish Badges for bonus nuts, sell nuts for cash, and buy ${STOREFRONT_CONFIG.requiredEquipmentUpgrades - owned} more equipment upgrade${STOREFRONT_CONFIG.requiredEquipmentUpgrades - owned === 1 ? "" : "s"} toward your Storefront!`,
        actionLabel: null,
        actionTarget: null,
      };
    }
    return {
      kind: "guide",
      text: `💡 Goal: Save ${formatCents(STOREFRONT_CONFIG.costCents - cash)} more cash to open your Cozy Squirrel Wash Storefront!`,
      actionLabel: "View Storefront",
      actionTarget: "shop:location",
    };
  }

  if (nextPhase.available && nextPhase.nextPhase) {
    const pending = nextPhase.requirements.find((r) => !r.done);
    return {
      kind: "guide",
      text: `💡 Next Milestone (${nextPhase.nextPhase.title}): ${pending ? `${pending.label} (${pending.progress})` : "Ready when you are!"}`,
      actionLabel: "Business Plan",
      actionTarget: "business:overview",
    };
  }

  if (isLegacyComplete(gameState)) {
    return {
      kind: "milestone",
      text: "🏆 Golden Acorn Legend! You built a worldwide Squirrel Wash Empire and gave back to Squirrelville — keep playing anytime!",
      actionLabel: "View Trophy",
      actionTarget: "victory",
    };
  }

  return {
    kind: "guide",
    text: "🏆 Squirrel Wash Empire! Keep expanding branches, franchises, and community landmarks!",
    actionLabel: "Open Business",
    actionTarget: "business:overview",
  };
}
