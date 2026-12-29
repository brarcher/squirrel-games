/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

export const SAVE_KEY = "squirrel_quest_save_v1";
export const SAVE_VERSION = 1;

export function createInitialQuestState() {
  return {
    version: SAVE_VERSION,
    heroName: "Pip",
    chapter: 1,
    location: "The Sunlit Grotto",
    acorns: 0,
    musicEnabled: true,
    startedAt: new Date().toISOString(),
    lastSavedAt: null,
  };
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

  const chapter =
    Number.isInteger(raw.chapter) && raw.chapter >= 1 ? raw.chapter : base.chapter;

  const location =
    typeof raw.location === "string" && raw.location.trim().length > 0
      ? raw.location.trim().slice(0, 48)
      : base.location;

  const acorns =
    Number.isFinite(raw.acorns) && raw.acorns >= 0 ? Math.floor(raw.acorns) : base.acorns;

  const musicEnabled =
    typeof raw.musicEnabled === "boolean" ? raw.musicEnabled : base.musicEnabled;

  return {
    version: SAVE_VERSION,
    heroName,
    chapter,
    location,
    acorns,
    musicEnabled,
    startedAt: typeof raw.startedAt === "string" ? raw.startedAt : base.startedAt,
    lastSavedAt: typeof raw.lastSavedAt === "string" ? raw.lastSavedAt : null,
  };
}

export function formatSaveSummary(state) {
  if (!state) {
    return "Pull the sword from the stone to begin your quest!";
  }
  const safe = sanitizeQuestState(state);
  const acornLabel = safe.acorns === 1 ? "1 Acorn" : `${safe.acorns} Acorns`;
  return `Saved Quest: ${safe.heroName} · Chapter ${safe.chapter}: ${safe.location} · ${acornLabel}`;
}
