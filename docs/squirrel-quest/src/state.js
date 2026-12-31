/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {
  MAX_PLAYABLE_STAGE,
  ROGUELIKE_PERKS,
  SAVE_KEY,
  SAVE_VERSION,
  STAGE_THEMES,
  TOTAL_QUEST_STAGES,
  WORLD_CONFIG,
} from "./constants.js";

export { MAX_PLAYABLE_STAGE, SAVE_KEY, SAVE_VERSION, TOTAL_QUEST_STAGES };

export function xpForLevel(level) {
  return 70 + Math.max(0, level - 1) * 45;
}

export const KONAMI_CODE_SEQUENCE = Object.freeze([
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
  "Enter",
]);

const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta"]);

/**
 * Normalizes a KeyboardEvent (or event-like object) into a token for the Konami code tracker.
 * Returns null for key repeats and modifier-only presses so they don't disrupt the sequence.
 */
export function normalizeKonamiKey(ev) {
  if (!ev || ev.repeat) return null;
  const key = typeof ev.key === "string" ? ev.key : "";
  const code = typeof ev.code === "string" ? ev.code : "";
  if (MODIFIER_KEYS.has(key)) return null;

  if (code === "ArrowUp" || key === "ArrowUp") return "ArrowUp";
  if (code === "ArrowDown" || key === "ArrowDown") return "ArrowDown";
  if (code === "ArrowLeft" || key === "ArrowLeft") return "ArrowLeft";
  if (code === "ArrowRight" || key === "ArrowRight") return "ArrowRight";
  if (code === "KeyB" || key.toLowerCase() === "b") return "b";
  if (code === "KeyA" || key.toLowerCase() === "a") return "a";
  if (code === "Enter" || code === "NumpadEnter" || key === "Enter") return "Enter";

  return code || key || "unknown";
}

/**
 * Creates a rolling-buffer key sequence tracker for the title-screen Konami code.
 */
export function createKonamiTracker(sequence = KONAMI_CODE_SEQUENCE) {
  const target = Array.from(sequence);
  let buffer = [];

  return {
    push(ev) {
      const token = normalizeKonamiKey(ev);
      if (token === null) return false;
      buffer.push(token);
      if (buffer.length > target.length) {
        buffer.shift();
      }
      if (buffer.length === target.length && target.every((step, i) => buffer[i] === step)) {
        buffer = [];
        return true;
      }
      return false;
    },
    reset() {
      buffer = [];
    },
  };
}

export function createInitialQuestState(seed = Date.now() & 0x7fffffff) {
  return {
    version: SAVE_VERSION,
    heroName: "Pip",
    stage: 1,
    location: STAGE_THEMES[0].name,
    level: 1,
    xp: 0,
    xpToNext: xpForLevel(1),
    maxHp: 30,
    hp: 30,
    attack: 6,
    defense: 2,
    bowBonus: 0,
    bowCooldownMul: 1,
    speedMul: 1,
    potionBonus: 0,
    potions: 2,
    acorns: 0,
    enemiesDefeated: 0,
    stagesCleared: 0,
    perks: [],
    runSeed: seed >>> 0,
    musicEnabled: false,
    sfxEnabled: true,
    startedAt: new Date().toISOString(),
    lastSavedAt: null,
  };
}

/**
 * Creates a ready-to-play quest state starting directly at `stageNum` (1..TOTAL_QUEST_STAGES),
 * scaling Pip's level, stats, and potions appropriately so the journey can continue naturally.
 */
export function createQuestStateForStage(stageNum, seed = Date.now() & 0x7fffffff) {
  const clampedStage = Math.min(
    TOTAL_QUEST_STAGES,
    Math.max(1, Number.isInteger(stageNum) ? stageNum : 1)
  );
  const state = createInitialQuestState(seed);
  if (clampedStage === 1) {
    return state;
  }

  const priorStages = clampedStage - 1;
  const theme = STAGE_THEMES[clampedStage - 1];
  state.stage = clampedStage;
  state.location = theme ? theme.name : "Coming Soon";
  state.stagesCleared = priorStages;
  state.level = 1 + priorStages * 2;
  state.xp = 0;
  state.xpToNext = xpForLevel(state.level);
  state.maxHp = 30 + priorStages * 18;
  state.hp = state.maxHp;
  state.attack = 6 + priorStages * 5;
  state.defense = 2 + priorStages * 3;
  state.potions = 2 + priorStages;
  state.potionBonus = priorStages * 3;
  return state;
}

export function sanitizeQuestState(raw) {
  const base = createInitialQuestState();
  if (!raw || typeof raw !== "object") {
    return base;
  }

  const heroName =
    typeof raw.heroName === "string" && raw.heroName.trim().length > 0
      ? raw.heroName.trim().slice(0, 24)
      : base.heroName;

  const stage =
    Number.isInteger(raw.stage) && raw.stage >= 1 && raw.stage <= 10
      ? raw.stage
      : Number.isInteger(raw.chapter) && raw.chapter >= 1
        ? raw.chapter
        : base.stage;

  const stageTheme = STAGE_THEMES[stage - 1];
  const location = stageTheme
    ? stageTheme.name
    : typeof raw.location === "string" && raw.location.trim().length > 0
      ? raw.location.trim().slice(0, 48)
      : base.location;

  const level = Number.isInteger(raw.level) && raw.level >= 1 ? raw.level : base.level;
  const xpToNext = xpForLevel(level);
  const xp = Number.isFinite(raw.xp) && raw.xp >= 0 ? Math.floor(raw.xp) : 0;

  const maxHp = Number.isFinite(raw.maxHp) && raw.maxHp >= 10 ? Math.floor(raw.maxHp) : base.maxHp;
  const hp = Number.isFinite(raw.hp)
    ? Math.max(1, Math.min(maxHp, Math.floor(raw.hp)))
    : maxHp;

  const attack = Number.isFinite(raw.attack) && raw.attack >= 1 ? Math.floor(raw.attack) : base.attack;
  const defense = Number.isFinite(raw.defense) && raw.defense >= 0 ? Math.floor(raw.defense) : base.defense;
  const potions = Number.isFinite(raw.potions) && raw.potions >= 0 ? Math.floor(raw.potions) : base.potions;
  const acorns = Number.isFinite(raw.acorns) && raw.acorns >= 0 ? Math.floor(raw.acorns) : 0;
  const enemiesDefeated =
    Number.isFinite(raw.enemiesDefeated) && raw.enemiesDefeated >= 0
      ? Math.floor(raw.enemiesDefeated)
      : 0;
  const stagesCleared =
    Number.isFinite(raw.stagesCleared) && raw.stagesCleared >= 0
      ? Math.floor(raw.stagesCleared)
      : 0;

  const perks = Array.isArray(raw.perks)
    ? raw.perks.filter((p) => typeof p === "string").slice(0, 20)
    : [];

  return {
    version: SAVE_VERSION,
    heroName,
    stage,
    location,
    level,
    xp,
    xpToNext,
    maxHp,
    hp,
    attack,
    defense,
    bowBonus: Number.isFinite(raw.bowBonus) && raw.bowBonus >= 0 ? Math.floor(raw.bowBonus) : 0,
    bowCooldownMul:
      Number.isFinite(raw.bowCooldownMul) && raw.bowCooldownMul >= 0.4 && raw.bowCooldownMul <= 1
        ? raw.bowCooldownMul
        : 1,
    speedMul:
      Number.isFinite(raw.speedMul) && raw.speedMul >= 1 && raw.speedMul <= 1.8
        ? raw.speedMul
        : 1,
    potionBonus:
      Number.isFinite(raw.potionBonus) && raw.potionBonus >= 0 ? Math.floor(raw.potionBonus) : 0,
    potions,
    acorns,
    enemiesDefeated,
    stagesCleared,
    perks,
    runSeed: Number.isInteger(raw.runSeed) ? raw.runSeed >>> 0 : base.runSeed,
    musicEnabled: typeof raw.musicEnabled === "boolean" ? raw.musicEnabled : base.musicEnabled,
    sfxEnabled: typeof raw.sfxEnabled === "boolean" ? raw.sfxEnabled : base.sfxEnabled,
    startedAt: typeof raw.startedAt === "string" ? raw.startedAt : base.startedAt,
    lastSavedAt: typeof raw.lastSavedAt === "string" ? raw.lastSavedAt : null,
  };
}

export function calculateDamage(rawAttack, targetDefense) {
  const reduced = Math.round(rawAttack - targetDefense * 0.6);
  return Math.max(1, reduced);
}

export function getHeroSwordDamage(state) {
  return Math.max(2, state.attack);
}

export function getHeroBowDamage(state) {
  return Math.max(1, Math.round(state.attack * 0.65) + (state.bowBonus || 0));
}

export function getHeroBowCooldown(state) {
  return Math.max(0.22, WORLD_CONFIG.bowCooldown * (state.bowCooldownMul || 1));
}

export function drinkHealingPotion(state) {
  if (!state || state.potions <= 0 || state.hp >= state.maxHp) {
    return { healed: 0, used: false };
  }
  const amount = WORLD_CONFIG.potionHealBase + (state.potionBonus || 0);
  const before = state.hp;
  state.potions -= 1;
  state.hp = Math.min(state.maxHp, state.hp + amount);
  return { healed: state.hp - before, used: true };
}

export function awardEnemyRewards(state, xpGain, acornGain = 0) {
  state.xp += Math.max(0, Math.floor(xpGain));
  state.acorns += Math.max(0, Math.floor(acornGain));
  state.enemiesDefeated += 1;
}

/**
 * Applies any earned level-ups at the end of a stage:
 * improves stats (+6 Max HP, +2 Attack, +1 Defense per level) and heals to full HP.
 */
export function resolveStageLevelUps(state) {
  let levelsGained = 0;
  let hpGained = 0;
  let atkGained = 0;
  let defGained = 0;

  while (state.xp >= state.xpToNext) {
    state.xp -= state.xpToNext;
    state.level += 1;
    state.xpToNext = xpForLevel(state.level);
    state.maxHp += 6;
    state.attack += 2;
    state.defense += 1;
    levelsGained += 1;
    hpGained += 6;
    atkGained += 2;
    defGained += 1;
  }

  let healedToFull = false;
  if (levelsGained > 0) {
    state.hp = state.maxHp;
    healedToFull = true;
  }

  return {
    levelsGained,
    hpGained,
    atkGained,
    defGained,
    healedToFull,
  };
}

export function isStageImplemented(stageNum) {
  return Number.isInteger(stageNum) && stageNum >= 1 && stageNum <= MAX_PLAYABLE_STAGE;
}

/**
 * Advances questState to the start checkpoint of the next stage
 * with a fresh procedural run seed.
 */
export function advanceToNextStage(state, totalStages = TOTAL_QUEST_STAGES) {
  const nextStage = Math.min(totalStages, Math.max(1, (state.stage || 1) + 1));
  const theme = STAGE_THEMES[nextStage - 1];
  state.stage = nextStage;
  state.location = theme ? theme.name : "Coming Soon";
  state.runSeed = ((state.runSeed * 1664525 + 1013904223) >>> 0) || 1;
  return {
    stage: state.stage,
    location: state.location,
    implemented: isStageImplemented(state.stage),
  };
}

export function pickRoguelikePerks(rng = Math.random, count = 3) {
  const pool = [...ROGUELIKE_PERKS];
  const chosen = [];
  while (pool.length > 0 && chosen.length < count) {
    const idx = Math.floor(rng() * pool.length);
    chosen.push(pool.splice(idx, 1)[0]);
  }
  return chosen;
}

export function applyRoguelikePerk(state, perkId) {
  const perk = ROGUELIKE_PERKS.find((p) => p.id === perkId);
  if (!perk) return null;

  state.perks.push(perk.id);
  switch (perk.id) {
    case "keen_blade":
      state.attack += 3;
      break;
    case "iron_bark":
      state.defense += 2;
      state.maxHp += 6;
      state.hp = Math.min(state.maxHp, state.hp + 6);
      break;
    case "hearty_acorn":
      state.maxHp += 14;
      state.hp = state.maxHp;
      break;
    case "swift_quiver":
      state.bowCooldownMul = Math.max(0.5, Number((state.bowCooldownMul * 0.78).toFixed(2)));
      state.bowBonus += 2;
      break;
    case "alchemist_pouch":
      state.potions += 2;
      state.potionBonus += 6;
      break;
    case "nimble_paws":
      state.speedMul = Math.min(1.5, Number((state.speedMul + 0.14).toFixed(2)));
      state.attack += 2;
      break;
    default:
      break;
  }
  return perk;
}

export function formatSaveSummary(state) {
  if (!state) {
    return "";
  }
  const safe = sanitizeQuestState(state);
  const acornLabel = safe.acorns === 1 ? "1 Acorn" : `${safe.acorns} Acorns`;
  return `Saved Quest: ${safe.heroName} · Lv.${safe.level} · Stage ${safe.stage}: ${safe.location} · ${acornLabel}`;
}
