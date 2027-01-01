/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  KONAMI_CODE_SEQUENCE,
  SAVE_KEY,
  advanceToNextStage,
  applyRoguelikePerk,
  awardEnemyRewards,
  calculateDamage,
  createInitialQuestState,
  createKonamiTracker,
  createQuestStateForStage,
  drinkHealingPotion,
  formatSaveSummary,
  getHeroBowDamage,
  getHeroSwordDamage,
  isStageImplemented,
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
import { QuestSfx, SFX_CATALOG } from "../src/audio.js";
import { MUSIC_THEMES, QuestMusic } from "../src/music.js";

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

test("end-of-stage checkpoint advances and persists next stage so mid-stage reload resumes from stage start", () => {
  const storage = createMemoryStorage();
  const state = createInitialQuestState(101);
  saveQuest(state, storage);

  // Mid-Stage 1 combat mutates in-memory state without overwriting saved checkpoint
  state.hp = 12;
  state.potions = 1;
  const midStage1Reload = loadSavedQuest(storage);
  assert.equal(midStage1Reload.stage, 1);
  assert.equal(midStage1Reload.hp, 30);
  assert.equal(midStage1Reload.potions, 2);

  // End of Stage 1: resolve level-up, advance checkpoint to Stage 2, apply perk, save!
  awardEnemyRewards(state, 90, 20);
  resolveStageLevelUps(state);
  advanceToNextStage(state, 2);
  applyRoguelikePerk(state, "keen_blade");
  saveQuest(state, storage);

  // Mid-Stage 2 damage & potion use without saving
  state.hp = 7;
  state.potions = 0;

  // Refreshing mid-Stage 2 restores the clean Stage 2 start checkpoint!
  const midStage2Reload = loadSavedQuest(storage);
  assert.equal(midStage2Reload.stage, 2);
  assert.equal(midStage2Reload.location, "The Forest");
  assert.equal(midStage2Reload.level, 2);
  assert.equal(midStage2Reload.hp, midStage2Reload.maxHp);
  assert.equal(midStage2Reload.potions, 1);
  assert.ok(midStage2Reload.perks.includes("keen_blade"));

  // End of Stage 2: advances to Stage 3 ("The Ocean") implemented checkpoint!
  const stage3Res = advanceToNextStage(state);
  assert.equal(stage3Res.stage, 3);
  assert.equal(stage3Res.location, "The Ocean");
  assert.equal(stage3Res.implemented, true);

  // End of Stage 3: advances to Stage 4 ("The Volcano") implemented checkpoint!
  const stage4Res = advanceToNextStage(state);
  assert.equal(stage4Res.stage, 4);
  assert.equal(stage4Res.location, "The Volcano");
  assert.equal(stage4Res.implemented, true);

  // End of Stage 4: advances to Stage 5 ("The Mine") implemented checkpoint!
  const stage5Res = advanceToNextStage(state);
  assert.equal(stage5Res.stage, 5);
  assert.equal(stage5Res.location, "The Mine");
  assert.equal(stage5Res.implemented, true);

  // End of Stage 5: advances to Stage 6 ("The Snowy Peaks") implemented checkpoint!
  const stage6Res = advanceToNextStage(state);
  assert.equal(stage6Res.stage, 6);
  assert.equal(stage6Res.location, "The Snowy Peaks");
  assert.equal(stage6Res.implemented, true);

  // End of Stage 6: advances to Stage 7 ("The Dreary Swamp") implemented checkpoint!
  const stage7Res = advanceToNextStage(state);
  assert.equal(stage7Res.stage, 7);
  assert.equal(stage7Res.location, "The Dreary Swamp");
  assert.equal(stage7Res.implemented, true);

  // End of Stage 7 (last implemented stage): advances to Stage 8 ("Coming Soon") checkpoint!
  const nextRes = advanceToNextStage(state);
  assert.equal(nextRes.stage, 8);
  assert.equal(nextRes.location, "Coming Soon");
  assert.equal(nextRes.implemented, false);
  assert.equal(isStageImplemented(1), true);
  assert.equal(isStageImplemented(2), true);
  assert.equal(isStageImplemented(3), true);
  assert.equal(isStageImplemented(4), true);
  assert.equal(isStageImplemented(5), true);
  assert.equal(isStageImplemented(6), true);
  assert.equal(isStageImplemented(7), true);
  assert.equal(isStageImplemented(8), false);

  saveQuest(state, storage);
  const stage8Reload = loadSavedQuest(storage);
  assert.equal(stage8Reload.stage, 8);
  assert.equal(stage8Reload.location, "Coming Soon");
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

test("QuestMusic supports every theme in MUSIC_THEMES including title, grassland, forest, ocean, volcano, mine, miniboss, and boss", () => {
  const music = new QuestMusic();
  assert.equal(music.enabled, false);
  assert.equal(music.theme, "title");

  const ids = MUSIC_THEMES.map((t) => t.id);
  assert.ok(ids.includes("title"));
  assert.ok(ids.includes("grassland"));
  assert.ok(ids.includes("forest"));
  assert.ok(ids.includes("ocean"));
  assert.ok(ids.includes("volcano"));
  assert.ok(ids.includes("mine"));
  assert.ok(ids.includes("snowy_peaks"));
  assert.ok(ids.includes("swamp"));
  assert.ok(ids.includes("miniboss"));
  assert.ok(ids.includes("boss"));
  assert.ok(ids.includes("intermission"));

  for (const theme of MUSIC_THEMES) {
    assert.ok(theme.label && theme.mood && theme.description);
    music.stepIndex = 12;
    music.setTheme(theme.id);
    assert.equal(music.theme, theme.id);
    if (theme.id !== "title") {
      assert.equal(music.stepIndex, 0);
    }
  }

  music.setSilent(true);
  assert.equal(music.silent, true);
  music.setSilent(false);
  assert.equal(music.silent, false);

  music.setTheme("unknown_theme");
  assert.equal(music.theme, "title");
});

test("SFX_CATALOG registers and labels every QuestSfx play method for the soundboard", () => {
  const sfx = new QuestSfx();
  const playMethods = Object.getOwnPropertyNames(QuestSfx.prototype).filter(
    (name) => name.startsWith("play") && name !== "playById",
  );
  const catalogMethods = new Set(SFX_CATALOG.map((entry) => entry.method));

  for (const method of playMethods) {
    assert.ok(
      catalogMethods.has(method),
      `QuestSfx.${method} must be registered in SFX_CATALOG so it appears in the soundboard`,
    );
  }

  for (const entry of SFX_CATALOG) {
    assert.ok(entry.id && entry.label && entry.category && entry.description);
    assert.equal(typeof sfx[entry.method], "function");
    assert.equal(sfx.playById(entry.id), true);
  }
  assert.equal(sfx.playById("does_not_exist"), false);
});

test("Konami code tracker matches Up Up Down Down Left Right Left Right B A Enter cleanly", () => {
  assert.deepEqual(KONAMI_CODE_SEQUENCE, [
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

  const tracker = createKonamiTracker();
  const fullSequence = [
    { code: "ArrowUp", key: "ArrowUp" },
    { code: "ArrowUp", key: "ArrowUp" },
    { code: "ArrowDown", key: "ArrowDown" },
    { code: "ArrowDown", key: "ArrowDown" },
    { code: "ArrowLeft", key: "ArrowLeft" },
    { code: "ArrowRight", key: "ArrowRight" },
    { code: "ArrowLeft", key: "ArrowLeft" },
    { code: "ArrowRight", key: "ArrowRight" },
    { code: "KeyB", key: "b" },
    { code: "KeyA", key: "a" },
    { code: "Enter", key: "Enter" },
  ];

  // Trigger only on the final Enter
  for (let i = 0; i < fullSequence.length - 1; i += 1) {
    assert.equal(tracker.push(fullSequence[i]), false);
  }
  assert.equal(tracker.push(fullSequence[fullSequence.length - 1]), true);

  // Immediately pressing Enter again should not re-trigger
  assert.equal(tracker.push({ code: "Enter", key: "Enter" }), false);

  // Extra leading ArrowUp, Shift modifier, uppercase B/A, key repeats, and NumpadEnter all work!
  assert.equal(tracker.push({ code: "ArrowUp", key: "ArrowUp" }), false);
  assert.equal(tracker.push({ code: "ArrowUp", key: "ArrowUp", repeat: true }), false);
  assert.equal(tracker.push({ code: "ShiftLeft", key: "Shift" }), false);
  const altSequence = [
    { key: "ArrowUp" },
    { key: "ArrowUp" },
    { key: "ArrowDown" },
    { key: "ArrowDown" },
    { key: "ArrowLeft" },
    { key: "ArrowRight" },
    { key: "ArrowLeft" },
    { key: "ArrowRight" },
    { key: "B" },
    { key: "A" },
    { code: "NumpadEnter", key: "Enter" },
  ];
  for (let i = 0; i < altSequence.length - 1; i += 1) {
    assert.equal(tracker.push(altSequence[i]), false);
  }
  assert.equal(tracker.push(altSequence[altSequence.length - 1]), true);

  // Wrong key mid-sequence prevents matching
  assert.equal(tracker.push({ code: "ArrowUp" }), false);
  assert.equal(tracker.push({ code: "ArrowUp" }), false);
  assert.equal(tracker.push({ code: "KeyX", key: "x" }), false);
  assert.equal(tracker.push({ code: "ArrowDown" }), false);
  assert.equal(tracker.push({ code: "ArrowDown" }), false);
  assert.equal(tracker.push({ code: "ArrowLeft" }), false);
  assert.equal(tracker.push({ code: "ArrowRight" }), false);
  assert.equal(tracker.push({ code: "ArrowLeft" }), false);
  assert.equal(tracker.push({ code: "ArrowRight" }), false);
  assert.equal(tracker.push({ code: "KeyB" }), false);
  assert.equal(tracker.push({ code: "KeyA" }), false);
  assert.equal(tracker.push({ code: "Enter" }), false);
});

test("createQuestStateForStage scales Pip for later stages and continues naturally to next stage", () => {
  const s1 = createQuestStateForStage(1, 42);
  const init = createInitialQuestState(42);
  assert.equal(s1.stage, 1);
  assert.equal(s1.location, "The Grassland");
  assert.equal(s1.level, init.level);
  assert.equal(s1.maxHp, init.maxHp);
  assert.equal(s1.attack, init.attack);
  assert.equal(s1.defense, init.defense);
  assert.equal(s1.potions, init.potions);

  const s3 = createQuestStateForStage(3, 77);
  assert.equal(s3.stage, 3);
  assert.equal(s3.location, "The Ocean");
  assert.equal(s3.stagesCleared, 2);
  assert.equal(s3.hp, s3.maxHp);
  assert.ok(s3.level > s1.level);
  assert.ok(s3.maxHp > s1.maxHp);
  assert.ok(s3.attack > s1.attack);
  assert.ok(s3.defense > s1.defense);

  const s5 = createQuestStateForStage(5, 99);
  assert.equal(s5.stage, 5);
  assert.equal(s5.location, "The Mine");
  assert.equal(s5.stagesCleared, 4);
  assert.equal(s5.hp, s5.maxHp);
  assert.ok(s5.level > s3.level);
  assert.ok(s5.maxHp > s3.maxHp);

  // Journey continues naturally from the jumped stage!
  const nextFrom3 = advanceToNextStage(s3);
  assert.equal(nextFrom3.stage, 4);
  assert.equal(nextFrom3.location, "The Volcano");
  assert.equal(nextFrom3.implemented, true);
});

