/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {
  CHEAP_SOAP_FREE_USES,
  CHEZ_CHEETO_CONFIG,
  DIAMOND_JEWELRY,
  DIRT_LEVELS,
  DRY_MODES,
  EQUIPMENT_UPGRADES,
  FUR_PALETTES,
  HQ_STANDARDS,
  KNICK_KNACKS,
  LEGACY_PROJECTS,
  MARKETING_CAMPAIGNS,
  NUT_PIPELINE_TIERS,
  NUT_TYPES,
  PERSONALITIES,
  REGIONAL_FRANCHISES,
  SALON_DECOR_UPGRADES,
  SAVE_VERSION,
  SQUIRREL_NAMES,
  SQUIRREL_ZONES,
  STAFF_CATALOG,
  STAFF_TRAINING_CONFIG,
  STOREFRONT_CONFIG,
  STRESS_THRESHOLDS,
  SUPPLY_CHAIN_FACTORIES,
  TOWN_BRANCHES,
  TREASURE_OUTLET_TIERS,
  TUNNEL_MODULES,
  WASH_STEPS,
  WISH_CATALOG,
} from "./constants.js";

let nextSquirrelId = 1;

function pick(list, rng = Math.random) {
  return list[Math.floor(rng() * list.length)];
}

export function createInitialGameState() {
  return {
    version: SAVE_VERSION,
    stats: {
      squirrelsWashed: 0,
      squirrelsSpooked: 0,
      totalSquirrelsSpawned: 0,
      totalCashEarnedCents: 0,
    },
    wealth: {
      cashCents: 0,
      nuts: {
        acorn: 0,
        hazelnut: 0,
        walnut: 0,
        pecan: 0,
      },
      knickKnacks: [],
    },
    business: {
      nutTierIndex: 0,
      treasureTierIndex: 0,
      autoSellNuts: false,
      autoSellTreasures: false,
    },
    supplies: {
      shampooUses: 12,
      maxShampooUses: 12,
      usingCheapSoap: false,
    },
    equipment: {
      location: "backyard_tub", // "backyard_tub" | "storefront_salon"
      hoseLevel: 0,
      scrubSoapLevel: 0,
      towelLevel: 0,
      dryerLevel: 0,
      stylerLevel: 0,
    },
    empire: _createDefaultEmpire(),
    settings: {
      soundEnabled: true,
      musicEnabled: true,
    },
    lastSavedAt: null,
  };
}

function _createDefaultEmpire() {
  const branches = {};
  for (const cfg of TOWN_BRANCHES) {
    branches[cfg.id] = {
      id: cfg.id,
      unlocked: cfg.id === "oak_park",
      washPrice: cfg.defaultPrice,
      decor: [],
      staffIds: [],
      trainingLevel: 0,
      tunnelModules: 0,
      hasManager: false,
      washesCompleted: 0,
    };
  }
  return {
    unlockedPhase: 0,
    activeBranchId: "oak_park",
    storefrontWashes: 0,
    branches,
    brand: {
      campaigns: [],
      factories: [],
    },
    world: {
      franchises: [],
      hqStandards: [],
    },
    legacy: {
      projects: [],
      trophyClaimed: false,
    },
  };
}

export function getTotalNutValue(nuts) {
  if (!nuts) return 0;
  return (
    (nuts.acorn || 0) * NUT_TYPES.acorn.nutValue +
    (nuts.hazelnut || 0) * NUT_TYPES.hazelnut.nutValue +
    (nuts.walnut || 0) * NUT_TYPES.walnut.nutValue +
    (nuts.pecan || 0) * NUT_TYPES.pecan.nutValue
  );
}

export function getTotalNutCount(nuts) {
  if (!nuts) return 0;
  return (
    (nuts.acorn || 0) +
    (nuts.hazelnut || 0) +
    (nuts.walnut || 0) +
    (nuts.pecan || 0)
  );
}

export function getKnickKnackTotalCents(knickKnacks) {
  if (!Array.isArray(knickKnacks)) return 0;
  return knickKnacks.reduce((sum, item) => sum + (item.cents || 0), 0);
}

export function formatCents(cents) {
  const safe = Math.max(0, Math.round(cents || 0));
  return `$${(safe / 100).toFixed(2)}`;
}

export function getCurrentNutTier(gameState) {
  const idx = Math.max(
    0,
    Math.min(
      NUT_PIPELINE_TIERS.length - 1,
      gameState?.business?.nutTierIndex || 0,
    ),
  );
  return NUT_PIPELINE_TIERS[idx];
}

export function getNextNutTier(gameState) {
  const idx = (gameState?.business?.nutTierIndex || 0) + 1;
  return NUT_PIPELINE_TIERS[idx] || null;
}

export function getCurrentTreasureTier(gameState) {
  const idx = Math.max(
    0,
    Math.min(
      TREASURE_OUTLET_TIERS.length - 1,
      gameState?.business?.treasureTierIndex || 0,
    ),
  );
  return TREASURE_OUTLET_TIERS[idx];
}

export function getNextTreasureTier(gameState) {
  const idx = (gameState?.business?.treasureTierIndex || 0) + 1;
  return TREASURE_OUTLET_TIERS[idx] || null;
}

export function hasBrandCampaign(gameState, campaignId) {
  return Boolean(gameState?.empire?.brand?.campaigns?.includes(campaignId));
}

export function hasSupplyFactory(gameState, factoryId) {
  return Boolean(gameState?.empire?.brand?.factories?.includes(factoryId));
}

export function getNutSaleMultiplier(gameState) {
  return hasSupplyFactory(gameState, "snack_company") ? 1.5 : 1.0;
}

export function getNutSalePreviewCents(gameState) {
  const nutValue = getTotalNutValue(gameState?.wealth?.nuts);
  const tier = getCurrentNutTier(gameState);
  return Math.round(nutValue * tier.centsPerNutValue * getNutSaleMultiplier(gameState));
}

export function sellAllNuts(gameState) {
  const nutValue = getTotalNutValue(gameState.wealth.nuts);
  const tier = getCurrentNutTier(gameState);
  if (nutValue <= 0) {
    return { soldNutValue: 0, centsEarned: 0, tier };
  }

  const centsEarned = getNutSalePreviewCents(gameState);
  for (const key of Object.keys(gameState.wealth.nuts)) {
    gameState.wealth.nuts[key] = 0;
  }
  gameState.wealth.cashCents += centsEarned;
  gameState.stats.totalCashEarnedCents =
    (gameState.stats.totalCashEarnedCents || 0) + centsEarned;

  return { soldNutValue: nutValue, centsEarned, tier };
}

export function upgradeNutPipeline(gameState) {
  const next = getNextNutTier(gameState);
  if (!next) {
    return { ok: false, reason: "max_tier", tier: getCurrentNutTier(gameState) };
  }
  if (gameState.wealth.cashCents < next.upgradeCostCents) {
    return { ok: false, reason: "insufficient_cash", tier: next };
  }
  gameState.wealth.cashCents -= next.upgradeCostCents;
  gameState.business.nutTierIndex += 1;
  return { ok: true, tier: next };
}

export function toggleAutoSellNuts(gameState) {
  const tier = getCurrentNutTier(gameState);
  if (!tier.unlocksAutoSell) {
    gameState.business.autoSellNuts = false;
    return false;
  }
  gameState.business.autoSellNuts = !gameState.business.autoSellNuts;
  return gameState.business.autoSellNuts;
}

export function getTreasureSellCents(item, gameState) {
  if (!item) return 0;
  const tier = getCurrentTreasureTier(gameState);
  return Math.round((item.cents || 0) * tier.multiplier);
}

export function getAllTreasuresSalePreviewCents(gameState) {
  const items = gameState?.wealth?.knickKnacks || [];
  return items.reduce((sum, item) => sum + getTreasureSellCents(item, gameState), 0);
}

export function sellTreasureAt(gameState, index) {
  const items = gameState.wealth.knickKnacks;
  if (!Array.isArray(items) || index < 0 || index >= items.length) {
    return { ok: false, item: null, centsEarned: 0 };
  }
  const [item] = items.splice(index, 1);
  const centsEarned = getTreasureSellCents(item, gameState);
  gameState.wealth.cashCents += centsEarned;
  gameState.stats.totalCashEarnedCents =
    (gameState.stats.totalCashEarnedCents || 0) + centsEarned;
  return { ok: true, item, centsEarned };
}

export function sellAllTreasures(gameState) {
  const items = gameState.wealth.knickKnacks;
  if (!Array.isArray(items) || items.length === 0) {
    return { count: 0, centsEarned: 0 };
  }
  const count = items.length;
  const centsEarned = getAllTreasuresSalePreviewCents(gameState);
  gameState.wealth.knickKnacks = [];
  gameState.wealth.cashCents += centsEarned;
  gameState.stats.totalCashEarnedCents =
    (gameState.stats.totalCashEarnedCents || 0) + centsEarned;
  return { count, centsEarned };
}

export function upgradeTreasureOutlet(gameState) {
  const next = getNextTreasureTier(gameState);
  if (!next) {
    return { ok: false, reason: "max_tier", tier: getCurrentTreasureTier(gameState) };
  }
  if (gameState.wealth.cashCents < next.upgradeCostCents) {
    return { ok: false, reason: "insufficient_cash", tier: next };
  }
  gameState.wealth.cashCents -= next.upgradeCostCents;
  gameState.business.treasureTierIndex += 1;
  return { ok: true, tier: next };
}

export function toggleAutoSellTreasures(gameState) {
  const tier = getCurrentTreasureTier(gameState);
  if (!tier.unlocksAutoSell) {
    gameState.business.autoSellTreasures = false;
    return false;
  }
  gameState.business.autoSellTreasures = !gameState.business.autoSellTreasures;
  return gameState.business.autoSellTreasures;
}

export function getEquipmentLevel(gameState, slot) {
  const key = `${slot}Level`;
  const tiers = EQUIPMENT_UPGRADES[slot] || [];
  const raw = gameState?.equipment?.[key] || 0;
  return Math.max(0, Math.min(tiers.length - 1, Math.floor(raw)));
}

export function getCurrentEquipment(gameState, slot) {
  const tiers = EQUIPMENT_UPGRADES[slot];
  if (!tiers) return null;
  return tiers[getEquipmentLevel(gameState, slot)];
}

export function getNextEquipment(gameState, slot) {
  const tiers = EQUIPMENT_UPGRADES[slot];
  if (!tiers) return null;
  return tiers[getEquipmentLevel(gameState, slot) + 1] || null;
}

export function getTotalEquipmentUpgradesOwned(gameState) {
  return Object.keys(EQUIPMENT_UPGRADES).reduce(
    (sum, slot) => sum + getEquipmentLevel(gameState, slot),
    0,
  );
}

export function hasStorefront(gameState) {
  return gameState?.equipment?.location === STOREFRONT_CONFIG.id;
}

export function canBuyStorefront(gameState) {
  if (hasStorefront(gameState)) {
    return { ok: false, reason: "already_owned" };
  }
  const owned = getTotalEquipmentUpgradesOwned(gameState);
  if (owned < STOREFRONT_CONFIG.requiredEquipmentUpgrades) {
    return {
      ok: false,
      reason: "needs_upgrades",
      owned,
      required: STOREFRONT_CONFIG.requiredEquipmentUpgrades,
    };
  }
  if (gameState.wealth.cashCents < STOREFRONT_CONFIG.costCents) {
    return {
      ok: false,
      reason: "insufficient_cash",
      shortfall: STOREFRONT_CONFIG.costCents - gameState.wealth.cashCents,
    };
  }
  return { ok: true };
}

export function buyEquipmentUpgrade(gameState, slot) {
  const next = getNextEquipment(gameState, slot);
  if (!next) {
    return { ok: false, reason: "max_tier", tier: getCurrentEquipment(gameState, slot) };
  }
  if (gameState.wealth.cashCents < next.costCents) {
    return { ok: false, reason: "insufficient_cash", tier: next };
  }
  gameState.wealth.cashCents -= next.costCents;
  gameState.equipment[`${slot}Level`] = getEquipmentLevel(gameState, slot) + 1;

  // Upgrading Scrub & Soap also tops up the brand-new bigger shampoo bottle!
  if (slot === "scrubSoap") {
    gameState.supplies.maxShampooUses = next.maxShampooUses;
    gameState.supplies.shampooUses = next.maxShampooUses;
    gameState.supplies.usingCheapSoap = false;
  }

  return { ok: true, tier: next };
}

export function buyStorefront(gameState) {
  const check = canBuyStorefront(gameState);
  if (!check.ok) return check;
  gameState.wealth.cashCents -= STOREFRONT_CONFIG.costCents;
  gameState.equipment.location = STOREFRONT_CONFIG.id;
  return { ok: true, location: STOREFRONT_CONFIG };
}

export function getAffordableUpgradeCount(gameState) {
  let count = 0;
  for (const slot of Object.keys(EQUIPMENT_UPGRADES)) {
    const next = getNextEquipment(gameState, slot);
    if (next && gameState.wealth.cashCents >= next.costCents) {
      count += 1;
    }
  }
  if (canBuyStorefront(gameState).ok) {
    count += 1;
  }
  return count;
}

export function getShampooRefillInfo(gameState) {
  const soapTier = getCurrentEquipment(gameState, "scrubSoap");
  const freeFromFactory = hasSupplyFactory(gameState, "soap_factory");
  const costCents = freeFromFactory ? 0 : soapTier ? soapTier.refillCostCents : 0;
  const maxUses = soapTier ? soapTier.maxShampooUses : 12;
  const canAffordPaid = gameState.wealth.cashCents >= costCents;
  const isUpgraded = costCents > 0;
  return {
    isUpgraded,
    freeFromFactory,
    costCents,
    maxUses,
    canAffordPaid,
    cheapSoapUses: CHEAP_SOAP_FREE_USES,
  };
}

/**
 * Refills shampoo:
 * - Starter soap: free full refill (12 uses).
 * - Upgraded soap: costs $0.50 for a full bottle (24 uses).
 * - Soft-edge fallback: if the player cannot afford $0.50, they can always get
 *   free cheap soap (+6 uses) so they never get stuck!
 */
export function refillShampoo(gameState, { useCheapSoap = false } = {}) {
  const info = getShampooRefillInfo(gameState);
  if (!info.isUpgraded) {
    gameState.supplies.maxShampooUses = info.maxUses;
    gameState.supplies.shampooUses = info.maxUses;
    gameState.supplies.usingCheapSoap = false;
    return { ok: true, kind: "starter_free", costCents: 0, uses: info.maxUses };
  }

  if (useCheapSoap || !info.canAffordPaid) {
    gameState.supplies.shampooUses = Math.min(
      info.maxUses,
      Math.max(gameState.supplies.shampooUses, CHEAP_SOAP_FREE_USES),
    );
    gameState.supplies.usingCheapSoap = true;
    return {
      ok: true,
      kind: "cheap_free",
      costCents: 0,
      uses: gameState.supplies.shampooUses,
    };
  }

  gameState.wealth.cashCents -= info.costCents;
  gameState.supplies.maxShampooUses = info.maxUses;
  gameState.supplies.shampooUses = info.maxUses;
  gameState.supplies.usingCheapSoap = false;
  return { ok: true, kind: "paid", costCents: info.costCents, uses: info.maxUses };
}

function buildDirtSpotsAndLeaves(dirtLevel, rng, isCheetoDust = false) {
  const dirtSpots = [];
  for (let i = 0; i < dirtLevel.spotCount; i++) {
    const zone = SQUIRREL_ZONES[i % SQUIRREL_ZONES.length];
    const angle = rng() * Math.PI * 2;
    const dist = rng() * 0.14;
    dirtSpots.push({
      zoneIndex: i % SQUIRREL_ZONES.length,
      x: zone.x + Math.cos(angle) * dist,
      y: zone.y + Math.sin(angle) * dist,
      radius: 0.08 + rng() * 0.07,
      hueShift: rng(),
      isCheetoDust,
    });
  }

  const leaves = [];
  for (let i = 0; i < dirtLevel.leafCount; i++) {
    const zoneIdx = Math.floor(rng() * SQUIRREL_ZONES.length);
    const zone = SQUIRREL_ZONES[zoneIdx];
    leaves.push({
      zoneIndex: zoneIdx,
      x: zone.x + (rng() - 0.5) * 0.12,
      y: zone.y + (rng() - 0.5) * 0.12,
      angle: rng() * Math.PI * 2,
      color: isCheetoDust ? "#ff9f1c" : rng() < 0.5 ? "#5a8f3d" : "#c77d2b",
    });
  }

  return { dirtSpots, leaves };
}

function buildSquirrelWishes(rng, forceBoth = false) {
  const dryChoice = rng() < 0.5 ? "towel" : "dryer";
  const styleChoice = rng() < 0.5 ? "comb" : "gel";

  const includeBoth = forceBoth || rng() < 0.6;
  const wishes = [];
  let preferredDry = null;
  let preferredStyle = null;

  if (includeBoth) {
    preferredDry = dryChoice;
    preferredStyle = styleChoice;
    wishes.push({ ...WISH_CATALOG.dry[dryChoice] });
    wishes.push({ ...WISH_CATALOG.style[styleChoice] });
  } else if (rng() < 0.5) {
    preferredDry = dryChoice;
    wishes.push({ ...WISH_CATALOG.dry[dryChoice] });
  } else {
    preferredStyle = styleChoice;
    wishes.push({ ...WISH_CATALOG.style[styleChoice] });
  }

  return { wishes, preferredDry, preferredStyle };
}

/**
 * Generates a customer squirrel.
 * "Chez Cheeto Fingerz" is a rare VIP squirrel that can never appear among the
 * first 10 squirrels (totalSpawnedBefore < 10) and tips valuable diamond jewelry.
 */
export function generateSquirrel(
  rng = Math.random,
  usedNames = new Set(),
  totalSpawnedBefore = 0,
  chezMultiplier = 1.0,
) {
  const eligibleForChez =
    totalSpawnedBefore >= CHEZ_CHEETO_CONFIG.minSquirrelsBeforeEligible &&
    !usedNames.has(CHEZ_CHEETO_CONFIG.name);

  const chezChance = Math.min(0.45, CHEZ_CHEETO_CONFIG.spawnChance * chezMultiplier);
  if (eligibleForChez && rng() < chezChance) {
    const { wishes, preferredDry, preferredStyle } = buildSquirrelWishes(rng, true);
    const { dirtSpots, leaves } = buildDirtSpotsAndLeaves(
      CHEZ_CHEETO_CONFIG.dirtLevel,
      rng,
      true,
    );
    return {
      id: nextSquirrelId++,
      specialId: CHEZ_CHEETO_CONFIG.specialId,
      isRare: true,
      name: CHEZ_CHEETO_CONFIG.name,
      fur: CHEZ_CHEETO_CONFIG.fur,
      personality: CHEZ_CHEETO_CONFIG.personality,
      dirtLevel: CHEZ_CHEETO_CONFIG.dirtLevel,
      wishes,
      preferredDry,
      preferredStyle,
      dirtSpots,
      leaves,
    };
  }

  const availableNames = SQUIRREL_NAMES.filter((n) => !usedNames.has(n));
  const name = pick(availableNames.length > 0 ? availableNames : SQUIRREL_NAMES, rng);
  const fur = pick(FUR_PALETTES, rng);
  const personality = pick(PERSONALITIES, rng);
  const dirtLevel = pick(DIRT_LEVELS, rng);
  const { wishes, preferredDry, preferredStyle } = buildSquirrelWishes(rng, false);
  const { dirtSpots, leaves } = buildDirtSpotsAndLeaves(dirtLevel, rng, false);

  return {
    id: nextSquirrelId++,
    specialId: null,
    isRare: false,
    name,
    fur,
    personality,
    dirtLevel,
    wishes,
    preferredDry,
    preferredStyle,
    dirtSpots,
    leaves,
  };
}

export function createWashSession(squirrel) {
  const zoneCount = SQUIRREL_ZONES.length;
  return {
    squirrel,
    stepIndex: 0,
    pendingNextStep: false,
    dryMode: "towel",
    styleMode: "comb",
    zones: {
      wet: new Array(zoneCount).fill(0),
      shampoo: new Array(zoneCount).fill(0),
      scrub: new Array(zoneCount).fill(0),
      rinse: new Array(zoneCount).fill(0),
      dry: new Array(zoneCount).fill(0),
      style: new Array(zoneCount).fill(0),
    },
    shampooCharged: false,
    stress: 0,
    maxStressTimer: 0,
    spooked: false,
    completed: false,
    chosenDry: null,
    chosenStyle: null,
    dryCounts: { towel: 0, dryer: 0 },
    styleCounts: { comb: 0, gel: 0 },
    matchedDry: false,
    matchedStyle: false,
  };
}

export function getCurrentStep(session) {
  if (!session) return null;
  return WASH_STEPS[session.stepIndex] || null;
}

export function getNextStep(session) {
  if (!session) return null;
  return WASH_STEPS[session.stepIndex + 1] || null;
}

export function getStepProgress(session, stepId) {
  const arr = session?.zones?.[stepId];
  if (!arr || arr.length === 0) return 0;
  const sum = arr.reduce((acc, v) => acc + v, 0);
  return Math.min(1, sum / arr.length);
}

/**
 * Advances to the next wash phase once the player releases their mouse/touch tap.
 */
export function advancePendingStep(session) {
  if (!session || !session.pendingNextStep || session.completed || session.spooked) {
    return false;
  }
  session.pendingNextStep = false;
  session.stepIndex += 1;
  return true;
}

/**
 * Applies interactive tool brushing at normalized squirrel-local coordinates (nx, ny).
 * When a non-final phase completes, sets `session.pendingNextStep = true` instead of
 * switching immediately so the player must release the mouse/touch tap first.
 */
export function applyToolAt(session, gameState, nx, ny, dtSeconds) {
  const result = {
    worked: false,
    stepCompleted: false,
    completedStepId: null,
    pendingNextStep: Boolean(session?.pendingNextStep),
    shampooUsed: false,
    needsShampooRefill: false,
    finished: false,
  };

  if (!session || session.completed || session.spooked || session.pendingNextStep) {
    return result;
  }
  const step = getCurrentStep(session);
  if (!step) return result;

  // For shampoo step: free & unlimited once Squirrel Suds Soap Factory is built!
  if (step.id === "shampoo" && !session.shampooCharged) {
    if (hasSupplyFactory(gameState, "soap_factory")) {
      gameState.supplies.shampooUses = gameState.supplies.maxShampooUses;
      gameState.supplies.usingCheapSoap = false;
      session.shampooCharged = true;
    } else {
      if (gameState.supplies.shampooUses <= 0) {
        result.needsShampooRefill = true;
        return result;
      }
      gameState.supplies.shampooUses = Math.max(0, gameState.supplies.shampooUses - 1);
      session.shampooCharged = true;
      result.shampooUsed = true;
    }
  }

  let speedMultiplier = 1.0;
  if (step.id === "wet" || step.id === "rinse") {
    speedMultiplier = getCurrentEquipment(gameState, "hose").speedMultiplier;
  } else if (step.id === "scrub") {
    const soapTier = getCurrentEquipment(gameState, "scrubSoap");
    // Free cheap backup soap still works fine, just at base scrub speed
    speedMultiplier = gameState.supplies.usingCheapSoap ? 1.0 : soapTier.scrubMultiplier;
  } else if (step.id === "dry") {
    const mode = DRY_MODES[session.dryMode] || DRY_MODES.towel;
    const gearMult =
      session.dryMode === "towel"
        ? getCurrentEquipment(gameState, "towel").speedMultiplier
        : getCurrentEquipment(gameState, "dryer").speedMultiplier;
    speedMultiplier = mode.speed * gearMult;
  } else if (step.id === "style") {
    speedMultiplier = getCurrentEquipment(gameState, "styler").speedMultiplier;
  }

  const baseRates = {
    wet: 1.55,
    shampoo: 1.65,
    scrub: 1.4,
    rinse: 1.65,
    dry: 1.15,
    style: 1.75,
  };
  const rate = (baseRates[step.id] || 1.5) * speedMultiplier;
  const zoneArr = session.zones[step.id];

  let touchedAny = false;
  for (let i = 0; i < SQUIRREL_ZONES.length; i++) {
    const z = SQUIRREL_ZONES[i];
    const dx = nx - z.x;
    const dy = ny - z.y;
    const dist = Math.hypot(dx, dy);
    // Generous brush overlap so kids never fight tiny hitboxes
    const reach = z.r + 0.16;
    if (dist <= reach) {
      const falloff = 1 - (dist / reach) * 0.45;
      const before = zoneArr[i];
      if (before < 1) {
        zoneArr[i] = Math.min(1, before + rate * falloff * dtSeconds);
        if (zoneArr[i] > before) {
          touchedAny = true;
        }
      }
    }
  }

  if (touchedAny) {
    result.worked = true;
    if (step.id === "dry") {
      const dryBucket = session.dryMode === "towel" ? "towel" : "dryer";
      session.dryCounts[dryBucket] = (session.dryCounts[dryBucket] || 0) + dtSeconds;
    } else if (step.id === "style") {
      session.styleCounts[session.styleMode] =
        (session.styleCounts[session.styleMode] || 0) + dtSeconds;
    }
  }

  const progress = getStepProgress(session, step.id);
  // Snap cleanly to 100% once >= 91% covered so no tiny frustrating specks remain
  if (progress >= 0.91) {
    for (let i = 0; i < zoneArr.length; i++) {
      zoneArr[i] = 1;
    }
    result.stepCompleted = true;
    result.completedStepId = step.id;

    if (step.id === "dry") {
      session.chosenDry =
        session.dryCounts.dryer > session.dryCounts.towel ? "dryer" : "towel";
      session.matchedDry = Boolean(
        session.squirrel.preferredDry &&
          session.chosenDry === session.squirrel.preferredDry,
      );
      result.matchedWish = session.matchedDry
        ? WISH_CATALOG.dry[session.squirrel.preferredDry]
        : null;
      session.pendingNextStep = true;
      result.pendingNextStep = true;
    } else if (step.id === "style") {
      session.chosenStyle =
        session.styleCounts.gel > session.styleCounts.comb ? "gel" : "comb";
      session.matchedStyle = Boolean(
        session.squirrel.preferredStyle &&
          session.chosenStyle === session.squirrel.preferredStyle,
      );
      result.matchedWish = session.matchedStyle
        ? WISH_CATALOG.style[session.squirrel.preferredStyle]
        : null;
      session.completed = true;
      result.finished = true;
    } else {
      session.pendingNextStep = true;
      result.pendingNextStep = true;
    }
  }

  return result;
}

/**
 * Advances real-time squirrel stress dynamics.
 * High dryer increases stress while actively blowing on the squirrel;
 * stopping the dryer or switching to Low / Towel calms the squirrel smoothly.
 */
export function updateSessionStress(session, isActivelyApplying, dtSeconds, gameState = null) {
  if (!session || session.completed || session.spooked) {
    return { status: "calm", spookedNow: false };
  }

  const step = getCurrentStep(session);
  const dryMode = DRY_MODES[session.dryMode] || DRY_MODES.towel;
  const personality = session.squirrel.personality;
  const dryerTier = gameState ? getCurrentEquipment(gameState, "dryer") : null;
  const isQuietDryer = Boolean(dryerTier?.zeroStressHigh);

  const isLoudDryerActive =
    !isQuietDryer &&
    !session.pendingNextStep &&
    step &&
    step.id === "dry" &&
    isActivelyApplying &&
    dryMode.stressPerSec > 0;

  if (isLoudDryerActive) {
    const delta = dryMode.stressPerSec * personality.stressFactor * dtSeconds;
    session.stress = Math.min(STRESS_THRESHOLDS.max, session.stress + delta);
    if (session.stress >= STRESS_THRESHOLDS.max) {
      session.maxStressTimer += dtSeconds;
      if (session.maxStressTimer >= STRESS_THRESHOLDS.fleeGraceSeconds) {
        session.spooked = true;
        return { status: "spooked", spookedNow: true };
      }
    }
  } else {
    // Stopping the dryer, switching to Low, or using Towel calms the squirrel right down
    const extraCalm = step && step.id === "dry" && isActivelyApplying ? dryMode.calmBonus : 0;
    const calmRate =
      (STRESS_THRESHOLDS.baseCalmPerSec + extraCalm) * personality.calmFactor;
    session.stress = Math.max(0, session.stress - calmRate * dtSeconds);
    session.maxStressTimer = Math.max(0, session.maxStressTimer - dtSeconds * 2);
  }

  let status = "calm";
  if (session.stress >= STRESS_THRESHOLDS.warning) {
    status = "warning";
  } else if (session.stress >= STRESS_THRESHOLDS.nervous) {
    status = "nervous";
  }
  return { status, spookedNow: false };
}

/**
 * Computes and grants nut & occasional knick-knack rewards when a squirrel wash completes.
 * Chez Cheeto Fingerz always gifts a valuable piece of diamond jewelry!
 */
export function awardWashCompletion(gameState, session, rng = Math.random) {
  const { squirrel, chosenDry, chosenStyle } = session;
  const matchedDry = Boolean(squirrel.preferredDry && chosenDry === squirrel.preferredDry);
  const matchedStyle = Boolean(
    squirrel.preferredStyle && chosenStyle === squirrel.preferredStyle,
  );
  const matchedWishes = [];
  if (matchedDry) {
    matchedWishes.push({ ...WISH_CATALOG.dry[squirrel.preferredDry] });
  }
  if (matchedStyle) {
    matchedWishes.push({ ...WISH_CATALOG.style[squirrel.preferredStyle] });
  }

  const stylerBonus = getCurrentEquipment(gameState, "styler").bonusNuts || 0;
  const isSalon = hasStorefront(gameState);
  const storefrontBonus = isSalon ? STOREFRONT_CONFIG.bonusNuts : 0;

  // Once Phase 1 (Wash Menu & Pricing) is unlocked, customers pay your set Wash Price!
  const activeBranchId = gameState?.empire?.activeBranchId || "oak_park";
  const activeBranch = gameState?.empire?.branches?.[activeBranchId];
  const activeBranchCfg = TOWN_BRANCHES.find((b) => b.id === activeBranchId) || TOWN_BRANCHES[0];
  const usesMenuPricing = isSalon && (gameState?.empire?.unlockedPhase || 0) >= 1 && activeBranch;

  const baseWashNuts = usesMenuPricing
    ? activeBranch.washPrice + activeBranchCfg.extraDirtNuts
    : squirrel.dirtLevel.baseNuts;

  const brandBonus = hasBrandCampaign(gameState, "chez_commercial") ? 1 : 0;

  const totalNutTarget =
    baseWashNuts + matchedWishes.length + stylerBonus + storefrontBonus + brandBonus;

  // Convert target nut value into fun assortment of nut types
  const nutsEarned = { acorn: 0, hazelnut: 0, walnut: 0, pecan: 0 };
  let remaining = totalNutTarget;

  if (remaining >= 5 && (squirrel.isRare || rng() < 0.3)) {
    nutsEarned.pecan += 1;
    remaining -= 5;
  }
  while (remaining >= 3 && rng() < 0.45) {
    nutsEarned.walnut += 1;
    remaining -= 3;
  }
  while (remaining >= 2 && rng() < 0.55) {
    nutsEarned.hazelnut += 1;
    remaining -= 2;
  }
  if (remaining > 0) {
    nutsEarned.acorn += remaining;
  }

  for (const key of Object.keys(nutsEarned)) {
    gameState.wealth.nuts[key] = (gameState.wealth.nuts[key] || 0) + nutsEarned[key];
  }

  let foundKnickKnack = null;
  const treasureChance = isSalon ? activeBranchCfg.treasureChance : 0.38;
  if (squirrel.specialId === CHEZ_CHEETO_CONFIG.specialId) {
    const ownedIds = new Set(gameState.wealth.knickKnacks.map((k) => k.id));
    const freshChoices = DIAMOND_JEWELRY.filter((d) => !ownedIds.has(d.id));
    const pool = freshChoices.length > 0 ? freshChoices : DIAMOND_JEWELRY;
    foundKnickKnack = { ...pick(pool, rng) };
    gameState.wealth.knickKnacks.push(foundKnickKnack);
  } else if (rng() < treasureChance) {
    foundKnickKnack = { ...pick(KNICK_KNACKS, rng) };
    if (foundKnickKnack.directCash) {
      gameState.wealth.cashCents += foundKnickKnack.cents;
    } else {
      gameState.wealth.knickKnacks.push(foundKnickKnack);
    }
  }

  if (foundKnickKnack && foundKnickKnack.directCash) {
    gameState.stats.totalCashEarnedCents =
      (gameState.stats.totalCashEarnedCents || 0) + foundKnickKnack.cents;
  }

  gameState.stats.squirrelsWashed += 1;
  if (isSalon && gameState.empire) {
    gameState.empire.storefrontWashes = (gameState.empire.storefrontWashes || 0) + 1;
    if (activeBranch) {
      activeBranch.washesCompleted = (activeBranch.washesCompleted || 0) + 1;
    }
  }

  // If the player unlocked & enabled Auto-Sell Nuts (Bakery Wholesale tier), convert nuts automatically!
  let autoSoldCents = 0;
  const currentNutTier = getCurrentNutTier(gameState);
  if (currentNutTier.unlocksAutoSell && gameState.business.autoSellNuts) {
    const sold = sellAllNuts(gameState);
    autoSoldCents = sold.centsEarned;
  }

  // If the player unlocked & enabled Auto-Sell Treasures (Auction House tier), convert treasures automatically!
  let autoSoldTreasureCents = 0;
  const currentTreasureTier = getCurrentTreasureTier(gameState);
  if (
    currentTreasureTier.unlocksAutoSell &&
    gameState.business.autoSellTreasures &&
    gameState.wealth.knickKnacks.length > 0
  ) {
    const soldTreasures = sellAllTreasures(gameState);
    autoSoldTreasureCents = soldTreasures.centsEarned;
  }

  return {
    matchedDry,
    matchedStyle,
    matchedWishes,
    matchedWishCount: matchedWishes.length,
    stylerBonus,
    storefrontBonus,
    brandBonus,
    nutsEarned,
    nutValueEarned: getTotalNutValue(nutsEarned),
    foundKnickKnack,
    autoSoldCents,
    autoSoldTreasureCents,
  };
}

export function refillShampooFree(gameState) {
  return refillShampoo(gameState, { useCheapSoap: true });
}

export function sanitizeLoadedState(raw) {
  const base = createInitialGameState();
  if (!raw || typeof raw !== "object") return base;

  if (raw.stats && typeof raw.stats === "object") {
    base.stats.squirrelsWashed = Math.max(0, Number(raw.stats.squirrelsWashed) || 0);
    base.stats.squirrelsSpooked = Math.max(0, Number(raw.stats.squirrelsSpooked) || 0);
    base.stats.totalSquirrelsSpawned = Math.max(
      base.stats.squirrelsWashed + base.stats.squirrelsSpooked,
      Number(raw.stats.totalSquirrelsSpawned) || 0,
    );
    base.stats.totalCashEarnedCents = Math.max(
      0,
      Number(raw.stats.totalCashEarnedCents) || 0,
    );
  }

  if (raw.business && typeof raw.business === "object") {
    base.business.nutTierIndex = Math.max(
      0,
      Math.min(
        NUT_PIPELINE_TIERS.length - 1,
        Math.floor(Number(raw.business.nutTierIndex) || 0),
      ),
    );
    base.business.treasureTierIndex = Math.max(
      0,
      Math.min(
        TREASURE_OUTLET_TIERS.length - 1,
        Math.floor(Number(raw.business.treasureTierIndex) || 0),
      ),
    );
    const tier = NUT_PIPELINE_TIERS[base.business.nutTierIndex];
    base.business.autoSellNuts = Boolean(tier.unlocksAutoSell && raw.business.autoSellNuts);
    const tTier = TREASURE_OUTLET_TIERS[base.business.treasureTierIndex];
    base.business.autoSellTreasures = Boolean(
      tTier.unlocksAutoSell && raw.business.autoSellTreasures,
    );
  }

  if (raw.wealth && typeof raw.wealth === "object") {
    base.wealth.cashCents = Math.max(0, Number(raw.wealth.cashCents) || 0);
    if (raw.wealth.nuts && typeof raw.wealth.nuts === "object") {
      for (const k of Object.keys(base.wealth.nuts)) {
        base.wealth.nuts[k] = Math.max(0, Number(raw.wealth.nuts[k]) || 0);
      }
    }
    if (Array.isArray(raw.wealth.knickKnacks)) {
      base.wealth.knickKnacks = raw.wealth.knickKnacks
        .filter((item) => item && typeof item.name === "string")
        .slice(0, 200)
        .map((item) => ({
          id: String(item.id || "item"),
          name: String(item.name),
          cents: Math.max(0, Number(item.cents) || 0),
          icon: String(item.icon || "✨"),
          directCash: Boolean(item.directCash),
          isRareJewelry: Boolean(item.isRareJewelry),
        }));
    }
  }

  if (raw.equipment && typeof raw.equipment === "object") {
    base.equipment.location =
      raw.equipment.location === STOREFRONT_CONFIG.id
        ? STOREFRONT_CONFIG.id
        : "backyard_tub";
    for (const slot of Object.keys(EQUIPMENT_UPGRADES)) {
      const key = `${slot}Level`;
      const maxLevel = EQUIPMENT_UPGRADES[slot].length - 1;
      base.equipment[key] = Math.max(
        0,
        Math.min(maxLevel, Math.floor(Number(raw.equipment[key]) || 0)),
      );
    }
  }

  const soapTier = EQUIPMENT_UPGRADES.scrubSoap[base.equipment.scrubSoapLevel];
  base.supplies.maxShampooUses = soapTier.maxShampooUses;
  if (raw.supplies && typeof raw.supplies === "object") {
    base.supplies.shampooUses = Math.min(
      base.supplies.maxShampooUses,
      Math.max(0, Number(raw.supplies.shampooUses ?? base.supplies.maxShampooUses)),
    );
    base.supplies.usingCheapSoap = Boolean(raw.supplies.usingCheapSoap);
  } else {
    base.supplies.shampooUses = base.supplies.maxShampooUses;
  }

  if (raw.empire && typeof raw.empire === "object") {
    base.empire.unlockedPhase = Math.max(
      0,
      Math.min(7, Math.floor(Number(raw.empire.unlockedPhase) || 0)),
    );
    base.empire.storefrontWashes = Math.max(
      0,
      Math.floor(Number(raw.empire.storefrontWashes) || 0),
    );
    const validDecorIds = new Set(SALON_DECOR_UPGRADES.map((d) => d.id));
    const validStaffIds = new Set(STAFF_CATALOG.map((s) => s.id));
    const validCampaignIds = new Set(MARKETING_CAMPAIGNS.map((c) => c.id));
    const validFactoryIds = new Set(SUPPLY_CHAIN_FACTORIES.map((f) => f.id));
    const validFranchiseIds = new Set(REGIONAL_FRANCHISES.map((f) => f.id));
    const validHqIds = new Set(HQ_STANDARDS.map((h) => h.id));
    const validLegacyIds = new Set(LEGACY_PROJECTS.map((l) => l.id));
    if (raw.empire.brand && typeof raw.empire.brand === "object") {
      base.empire.brand.campaigns = Array.isArray(raw.empire.brand.campaigns)
        ? [...new Set(raw.empire.brand.campaigns.filter((id) => validCampaignIds.has(id)))]
        : [];
      base.empire.brand.factories = Array.isArray(raw.empire.brand.factories)
        ? [...new Set(raw.empire.brand.factories.filter((id) => validFactoryIds.has(id)))]
        : [];
    }
    if (raw.empire.world && typeof raw.empire.world === "object") {
      base.empire.world.franchises = Array.isArray(raw.empire.world.franchises)
        ? [...new Set(raw.empire.world.franchises.filter((id) => validFranchiseIds.has(id)))]
        : [];
      base.empire.world.hqStandards = Array.isArray(raw.empire.world.hqStandards)
        ? [...new Set(raw.empire.world.hqStandards.filter((id) => validHqIds.has(id)))]
        : [];
    }
    if (raw.empire.legacy && typeof raw.empire.legacy === "object") {
      base.empire.legacy.projects = Array.isArray(raw.empire.legacy.projects)
        ? [...new Set(raw.empire.legacy.projects.filter((id) => validLegacyIds.has(id)))]
        : [];
      base.empire.legacy.trophyClaimed = Boolean(raw.empire.legacy.trophyClaimed);
    }
    if (raw.empire.branches && typeof raw.empire.branches === "object") {
      for (const cfg of TOWN_BRANCHES) {
        const rb = raw.empire.branches[cfg.id];
        if (!rb || typeof rb !== "object") continue;
        const target = base.empire.branches[cfg.id];
        target.unlocked = cfg.id === "oak_park" ? true : Boolean(rb.unlocked);
        target.washPrice = Math.max(
          2,
          Math.min(12, Math.round(Number(rb.washPrice) || cfg.defaultPrice)),
        );
        target.decor = Array.isArray(rb.decor)
          ? [...new Set(rb.decor.filter((id) => validDecorIds.has(id)))]
          : [];
        target.staffIds = Array.isArray(rb.staffIds)
          ? [...new Set(rb.staffIds.filter((id) => validStaffIds.has(id)))]
          : [];
        target.trainingLevel = Math.max(
          0,
          Math.min(
            STAFF_TRAINING_CONFIG.maxLevel,
            Math.floor(Number(rb.trainingLevel) || 0),
          ),
        );
        target.tunnelModules = Math.max(
          0,
          Math.min(TUNNEL_MODULES.length, Math.floor(Number(rb.tunnelModules) || 0)),
        );
        target.hasManager = Boolean(rb.hasManager);
        target.washesCompleted = Math.max(0, Math.floor(Number(rb.washesCompleted) || 0));
      }
    }
    const reqActive = raw.empire.activeBranchId;
    if (reqActive && base.empire.branches[reqActive]?.unlocked) {
      base.empire.activeBranchId = reqActive;
    }
  }

  if (raw.settings && typeof raw.settings === "object") {
    base.settings.soundEnabled = raw.settings.soundEnabled !== false;
    base.settings.musicEnabled = raw.settings.musicEnabled !== false;
  }

  if (raw.lastSavedAt) {
    base.lastSavedAt = raw.lastSavedAt;
  }

  return base;
}
