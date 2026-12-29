/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  SAVE_KEY,
  createInitialQuestState,
  formatSaveSummary,
  sanitizeQuestState,
} from "../src/state.js";
import {
  clearSavedQuest,
  hasSavedQuest,
  loadSavedQuest,
  saveQuest,
} from "../src/storage.js";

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

test("creates clean initial quest state and formats fresh summary", () => {
  const initial = createInitialQuestState();
  assert.equal(initial.heroName, "Pip");
  assert.equal(initial.chapter, 1);
  assert.equal(initial.location, "The Sunlit Grotto");
  assert.equal(initial.acorns, 0);
  assert.equal(initial.musicEnabled, true);
  assert.match(formatSaveSummary(null), /Pull the sword from the stone/i);
  assert.match(formatSaveSummary(initial), /Pip.*Chapter 1.*The Sunlit Grotto.*0 Acorns/);
});

test("single-slot quest save/load/clear round-trips safely", () => {
  const storage = createMemoryStorage();
  assert.equal(hasSavedQuest(storage), false);
  assert.equal(loadSavedQuest(storage), null);

  const state = createInitialQuestState();
  state.heroName = "Hazel";
  state.chapter = 2;
  state.acorns = 14;
  state.musicEnabled = false;

  assert.equal(saveQuest(state, storage), true);
  assert.equal(hasSavedQuest(storage), true);
  assert.ok(state.lastSavedAt);

  const loaded = loadSavedQuest(storage);
  assert.equal(loaded.heroName, "Hazel");
  assert.equal(loaded.chapter, 2);
  assert.equal(loaded.acorns, 14);
  assert.equal(loaded.musicEnabled, false);

  assert.equal(clearSavedQuest(storage), true);
  assert.equal(hasSavedQuest(storage), false);
});

test("sanitizes corrupted or partial save data and handles throwing storage gracefully", () => {
  const storage = createMemoryStorage();
  storage.setItem(SAVE_KEY, "{not valid json");
  assert.equal(loadSavedQuest(storage), null);

  const sanitized = sanitizeQuestState({
    heroName: "   ",
    chapter: -3,
    acorns: -99,
    musicEnabled: "nope",
  });
  assert.equal(sanitized.heroName, "Pip");
  assert.equal(sanitized.chapter, 1);
  assert.equal(sanitized.acorns, 0);
  assert.equal(sanitized.musicEnabled, true);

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
