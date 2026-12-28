/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import { SAVE_KEY } from "./constants.js";
import { sanitizeLoadedState } from "./state.js";

export function hasSavedGame(storage = window.localStorage) {
  try {
    return Boolean(storage.getItem(SAVE_KEY));
  } catch {
    return false;
  }
}

export function loadSavedGame(storage = window.localStorage) {
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return sanitizeLoadedState(parsed);
  } catch {
    return null;
  }
}

export function saveGame(gameState, storage = window.localStorage) {
  try {
    const payload = {
      ...gameState,
      lastSavedAt: new Date().toISOString(),
    };
    storage.setItem(SAVE_KEY, JSON.stringify(payload));
    gameState.lastSavedAt = payload.lastSavedAt;
    return true;
  } catch {
    return false;
  }
}

export function clearSavedGame(storage = window.localStorage) {
  try {
    storage.removeItem(SAVE_KEY);
    return true;
  } catch {
    return false;
  }
}
