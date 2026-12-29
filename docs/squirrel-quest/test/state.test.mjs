/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  SAVE_KEY,
  applyRoguelikePerk,
  awardEnemyRewards,
  calculateDamage,
  createInitialQuestState,
  drinkHealingPotion,
  formatSaveSummary,
  getHeroBowDamage,
  getHeroSwordDamage,
  pickRoguelikePerks,
  resolveStageLevelUps,
  sanitizeQuestState,
} from "../src/state.js";
import {
  clearSavedQuest,
  hasSavedQuest,
  loadSavedQuest,
  saveQuest,
} from "../src/storage.js";
import { QuestMusic } from "../src/music.js";

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(k) {
      return store.has(k) ? store.get(k) : null;
    },
    setItem(k, v) {
      store.set(k, String(v));
    },
    removeItem(k) {
      store.delete(k);
    },
  };
}

test("creates clean initial quest state and formats empty vs saved summary", () => {
  const initial = createInitialQuestState(12345);
  assert.equal(initial.heroName, "Pip");
  assert.equal(initial.stage, 1);
  assert.equal(initial.location, "The Grassland");
  assert.equal(initial.level, 1);
  assert.equal(initial.hp, 30);
  assert.equal(initial.maxHp, 30);
  assert.equal(initial.potions, 2);
  assert.equal(initial.musicEnabled, false);
  assert.equal(formatSaveSummary(null), "");
  assert.match(formatSaveSummary(initial), /Pip.*Lv\.1.*Stage 1.*The Grassland.*0 Acorns/);
});

test("single-slot quest save/load/clear round-trips safely", () => {
  const storage = createMemoryStorage();
  assert.equal(hasSavedQuest(storage), false);
  assert.equal(loadSavedQuest(storage), null);

  const state = createInitialQuestState(99);
  state.heroName = "Hazel";
  state.stage = 2;
  state.level = 3;
  state.acorns = 14;
  state.potions = 4;
  state.musicEnabled = true;

  assert.equal(saveQuest(state, storage), true);
  assert.equal(hasSavedQuest(storage), true);
  assert.ok(state.lastSavedAt);

  const loaded = loadSavedQuest(storage);
  assert.equal(loaded.heroName, "Hazel");
  assert.equal(loaded.stage, 2);
  assert.equal(loaded.level, 3);
  assert.equal(loaded.acorns, 14);
  assert.equal(loaded.potions, 4);
  assert.equal(loaded.musicEnabled, true);

  assert.equal(clearSavedQuest(storage), true);
  assert.equal(hasSavedQuest(storage), false);
});

test("combat damage, bow vs sword balance, potions, end-of-stage level-ups, and perks", () => {
  const state = createInitialQuestState(7);
  assert.ok(getHeroSwordDamage(state) > getHeroBowDamage(state));
  assert.equal(calculateDamage(6, 2), 5);
  assert.equal(calculateDamage(2, 99), 1);

  // Drinking potion when full does not consume potion
  assert.equal(drinkHealingPotion(state).used, false);
  assert.equal(state.potions, 2);

  // Take damage, drink potion, restore HP
  state.hp = 10;
  const sip = drinkHealingPotion(state);
  assert.equal(sip.used, true);
  assert.equal(sip.healed, 16);
  assert.equal(state.hp, 26);
  assert.equal(state.potions, 1);

  // Earn XP during stage, then resolve level-up at end of stage (improves stats + full heal!)
  state.hp = 12;
  awardEnemyRewards(state, 90, 20);
  const lvl = resolveStageLevelUps(state);
  assert.equal(lvl.levelsGained, 1);
  assert.equal(state.level, 2);
  assert.equal(lvl.healedToFull, true);
  assert.equal(state.hp, state.maxHp);
  assert.equal(state.attack, 8);
  assert.equal(state.defense, 3);

  // Pick 1 of 3 unique roguelike perks and apply
  const choices = pickRoguelikePerks(Math.random, 3);
  assert.equal(choices.length, 3);
  assert.equal(new Set(choices.map((p) => p.id)).size, 3);

  const atkBefore = state.attack;
  applyRoguelikePerk(state, "keen_blade");
  assert.equal(state.attack, atkBefore + 3);
  assert.ok(state.perks.includes("keen_blade"));
});

test("sanitizes corrupted save data and handles throwing storage gracefully", () => {
  const storage = createMemoryStorage();
  storage.setItem(SAVE_KEY, "{not valid json");
  assert.equal(loadSavedQuest(storage), null);

  const sanitized = sanitizeQuestState({
    heroName: "   ",
    stage: -3,
    acorns: -99,
    musicEnabled: "nope",
  });
  assert.equal(sanitized.heroName, "Pip");
  assert.equal(sanitized.stage, 1);
  assert.equal(sanitized.acorns, 0);
  assert.equal(sanitized.musicEnabled, false);

  const brokenStorage = {
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {
      throw new Error("SecurityError");
    },
    removeItem() {
      throw new Error("SecurityError");
    },
  };
  assert.equal(hasSavedQuest(brokenStorage), false);
  assert.equal(loadSavedQuest(brokenStorage), null);
  assert.equal(saveQuest(createInitialQuestState(), brokenStorage), false);
  assert.equal(clearSavedQuest(brokenStorage), false);
});

test("QuestMusic supports switching cleanly between title, grassland, and miniboss themes", () => {
  const music = new QuestMusic();
  assert.equal(music.enabled, false);
  assert.equal(music.theme, "title");

  music.setTheme("grassland");
  assert.equal(music.theme, "grassland");

  music.stepIndex = 12;
  music.setTheme("miniboss");
  assert.equal(music.theme, "miniboss");
  assert.equal(music.stepIndex, 0);

  music.setTheme("grassland");
  assert.equal(music.theme, "grassland");

  music.setTheme("unknown_theme");
  assert.equal(music.theme, "title");
});
