/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import { QuestMusic } from "./music.js";
import { createInitialQuestState, formatSaveSummary } from "./state.js";
import { clearSavedQuest, hasSavedQuest, loadSavedQuest, saveQuest } from "./storage.js";
import { TitleScene } from "./titleScene.js";

class SquirrelQuestApp {
  constructor() {
    this.mode = "title"; // "title" | "quest"
    this.questState = createInitialQuestState();
    this.music = new QuestMusic();
    this.lastFrameTime = performance.now();

    this._cacheDom();
    this.titleScene = new TitleScene(this.dom.titleCanvas);

    this._bindEvents();
    this._refreshTitleScreen();

    requestAnimationFrame((t) => this._loop(t));
  }

  _cacheDom() {
    this.dom = {
      titleScreen: document.getElementById("title-screen"),
      questScreen: document.getElementById("quest-screen"),
      titleCanvas: document.getElementById("title-canvas"),
      btnContinue: document.getElementById("btn-continue"),
      btnNewGame: document.getElementById("btn-new-game"),
      btnTitleMusic: document.getElementById("btn-title-music"),
      saveSummary: document.getElementById("save-summary"),
      confirmModal: document.getElementById("confirm-modal"),
      btnConfirmReset: document.getElementById("btn-confirm-reset"),
      btnCancelReset: document.getElementById("btn-cancel-reset"),
      questPlaceholderStatus: document.getElementById("quest-placeholder-status"),
      btnBackTitle: document.getElementById("btn-back-title"),
    };
  }

  _bindEvents() {
    const unlockMusic = () => {
      if (this.questState.musicEnabled) {
        this.music.unlockAndStart();
      }
    };
    window.addEventListener("pointerdown", unlockMusic, { once: true });
    window.addEventListener("keydown", unlockMusic, { once: true });

    this.dom.btnTitleMusic.addEventListener("click", () => {
      this._toggleMusic();
    });

    this.dom.btnContinue.addEventListener("click", () => {
      const saved = loadSavedQuest();
      this.questState = saved || createInitialQuestState();
      this.music.setEnabled(this.questState.musicEnabled);
      this.music.unlockAndStart();
      this._enterQuestScreen(true);
    });

    this.dom.btnNewGame.addEventListener("click", () => {
      if (hasSavedQuest()) {
        this.dom.confirmModal.classList.remove("hidden");
      } else {
        this._startFreshQuest();
      }
    });

    this.dom.btnConfirmReset.addEventListener("click", () => {
      this.dom.confirmModal.classList.add("hidden");
      this._startFreshQuest();
    });

    this.dom.btnCancelReset.addEventListener("click", () => {
      this.dom.confirmModal.classList.add("hidden");
    });

    this.dom.btnBackTitle.addEventListener("click", () => {
      this._returnToTitleScreen();
    });
  }

  _toggleMusic() {
    const next = !this.questState.musicEnabled;
    this.questState.musicEnabled = next;
    this.music.setEnabled(next);
    if (next) {
      this.music.unlockAndStart();
    }
    if (hasSavedQuest()) {
      const saved = loadSavedQuest();
      if (saved) {
        saved.musicEnabled = next;
        saveQuest(saved);
      }
    }
    this._syncMusicUi();
  }

  _syncMusicUi() {
    const on = Boolean(this.questState.musicEnabled);
    this.dom.btnTitleMusic.textContent = on ? "🎵 Music: On" : "🔇 Music: Off";
    this.dom.btnTitleMusic.classList.toggle("icon-btn--muted", !on);
  }

  _refreshTitleScreen() {
    const saved = loadSavedQuest();
    if (saved) {
      this.questState = saved;
      this.dom.btnContinue.classList.remove("hidden");
      this.dom.saveSummary.textContent = formatSaveSummary(saved);
      this.dom.saveSummary.classList.remove("hidden");
    } else {
      this.dom.btnContinue.classList.add("hidden");
      this.dom.saveSummary.textContent = "";
      this.dom.saveSummary.classList.add("hidden");
    }
    this.music.setEnabled(this.questState.musicEnabled);
    this._syncMusicUi();
  }

  _startFreshQuest() {
    const keepMusic = this.questState.musicEnabled;
    clearSavedQuest();
    this.questState = createInitialQuestState();
    this.questState.musicEnabled = keepMusic;
    saveQuest(this.questState);
    this.music.setEnabled(keepMusic);
    this.music.unlockAndStart();
    this._enterQuestScreen(false);
  }

  _enterQuestScreen(resumed) {
    this.mode = "quest";
    this.dom.titleScreen.classList.remove("screen--active");
    this.dom.questScreen.classList.add("screen--active");
    this.dom.questPlaceholderStatus.textContent = resumed
      ? `Welcome back, ${this.questState.heroName}! Loaded your saved quest in Chapter ${this.questState.chapter}: ${this.questState.location}.`
      : `Started a brand new quest for ${this.questState.heroName} in Chapter ${this.questState.chapter}: ${this.questState.location}! Your single save slot is ready.`;
  }

  _returnToTitleScreen() {
    this.mode = "title";
    this.dom.questScreen.classList.remove("screen--active");
    this.dom.titleScreen.classList.add("screen--active");
    this._refreshTitleScreen();
  }

  _loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    if (this.mode === "title") {
      this.titleScene.update(dt);
      this.titleScene.render();
    }

    requestAnimationFrame((t) => this._loop(t));
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new SquirrelQuestApp();
});
