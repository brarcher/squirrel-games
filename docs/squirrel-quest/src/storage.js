/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import { SAVE_KEY, sanitizeQuestState } from "./state.js";

function resolveStorage(explicitStorage) {
  if (explicitStorage) {
    return explicitStorage;
  }
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function hasSavedQuest(storage) {
  try {
    const store = resolveStorage(storage);
    return Boolean(store && store.getItem(SAVE_KEY));
  } catch {
    return false;
  }
}

export function loadSavedQuest(storage) {
  try {
    const store = resolveStorage(storage);
    if (!store) return null;
    const raw = store.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return sanitizeQuestState(parsed);
  } catch {
    return null;
  }
}

export function saveQuest(questState, storage) {
  try {
    const store = resolveStorage(storage);
    if (!store) return false;
    const payload = {
      ...sanitizeQuestState(questState),
      lastSavedAt: new Date().toISOString(),
    };
    store.setItem(SAVE_KEY, JSON.stringify(payload));
    questState.lastSavedAt = payload.lastSavedAt;
    return true;
  } catch {
    return false;
  }
}

export function clearSavedQuest(storage) {
  try {
    const store = resolveStorage(storage);
    if (!store) return false;
    store.removeItem(SAVE_KEY);
    return true;
  } catch {
    return false;
  }
}
