/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import { QuestSfx } from "./audio.js";
import { STAGE_THEMES } from "./constants.js";
import { GrasslandGameScene } from "./gameScene.js";
import { generateStage } from "./levelGen.js";
import { QuestMusic } from "./music.js";
import { drawHeroSprite } from "./sprites.js";
import {
  MAX_PLAYABLE_STAGE,
  TOTAL_QUEST_STAGES,
  advanceToNextStage,
  applyRoguelikePerk,
  createInitialQuestState,
  createKonamiTracker,
  createQuestStateForStage,
  formatSaveSummary,
  isStageImplemented,
  pickRoguelikePerks,
  resolveStageLevelUps,
  xpForLevel,
} from "./state.js";
import { clearSavedQuest, hasSavedQuest, loadSavedQuest, saveQuest } from "./storage.js";
import { TitleScene } from "./titleScene.js";

const STAGE_ICONS = {
  1: "🌿",
  2: "🌲",
  3: "🌊",
  4: "🌋",
  5: "⛏️",
  6: "❄️",
  7: "🐸",
};

class SquirrelQuestApp {
  constructor() {
    this.mode = "title"; // "title" | "playing"
    this.questState = createInitialQuestState();
    this.musicEnabled = false; // Always starts Off on page load
    this.sfxEnabled = true;
    this.touchEnabled = false;
    this.stagePerks = [];
    this.perkChosen = false;
    this.clearAnim = null;
    this.konamiTracker = createKonamiTracker();

    this.music = new QuestMusic();
    this.sfx = new QuestSfx();
    this.lastFrameTime = performance.now();

    this._cacheDom();
    this.titleScene = new TitleScene(this.dom.titleCanvas);
    this.gameScene = new GrasslandGameScene(this.dom.gameCanvas, {
      sfx: this.sfx,
      onHudUpdate: (info) => this._syncHud(info),
      onStageComplete: (stageStats) => this._handleStageComplete(stageStats),
      onHeroDefeated: (stageStats) => this._handleHeroDefeated(stageStats),
    });

    this._bindEvents();
    this._refreshTitleScreen();

    requestAnimationFrame((t) => this._loop(t));
  }

  _cacheDom() {
    this.dom = {
      titleScreen: document.getElementById("title-screen"),
      gameScreen: document.getElementById("game-screen"),
      titleCanvas: document.getElementById("title-canvas"),
      gameCanvas: document.getElementById("game-canvas"),

      btnContinue: document.getElementById("btn-continue"),
      btnNewGame: document.getElementById("btn-new-game"),
      btnTitleMusic: document.getElementById("btn-title-music"),
      saveSummary: document.getElementById("save-summary"),
      confirmModal: document.getElementById("confirm-modal"),
      btnConfirmReset: document.getElementById("btn-confirm-reset"),
      btnCancelReset: document.getElementById("btn-cancel-reset"),
      stageSelectModal: document.getElementById("stage-select-modal"),
      stageSelectGrid: document.getElementById("stage-select-grid"),
      stageSelectNote: document.getElementById("stage-select-note"),
      btnStageSelectCancel: document.getElementById("btn-stage-select-cancel"),

      // Option 1 HUD
      hudHeroTitle: document.getElementById("hud-hero-title"),
      hudHpText: document.getElementById("hud-hp-text"),
      hudHpFill: document.getElementById("hud-hp-fill"),
      hudXpFill: document.getElementById("hud-xp-fill"),
      hudXpText: document.getElementById("hud-xp-text"),
      hudAtkDef: document.getElementById("hud-atk-def"),
      hudAcorns: document.getElementById("hud-acorns"),
      hudPotionsMini: document.getElementById("hud-potions-mini"),

      hudStageName: document.getElementById("hud-stage-name"),
      hudTrailFill: document.getElementById("hud-trail-fill"),
      hudTrailHero: document.getElementById("hud-trail-hero"),
      hudTrailMiniboss: document.getElementById("hud-trail-miniboss"),
      hudTrailBoss: document.getElementById("hud-trail-boss"),

      btnHudMusic: document.getElementById("btn-hud-music"),
      btnHudSfx: document.getElementById("btn-hud-sfx"),
      btnHudTouch: document.getElementById("btn-hud-touch"),
      btnHudPause: document.getElementById("btn-hud-pause"),

      bossBanner: document.getElementById("boss-banner"),
      bossName: document.getElementById("boss-name"),
      bossTag: document.getElementById("boss-tag"),
      bossHpText: document.getElementById("boss-hp-text"),
      bossHpFill: document.getElementById("boss-hp-fill"),

      hudActionBar: document.getElementById("hud-action-bar"),
      btnActSword: document.getElementById("btn-act-sword"),
      btnActBow: document.getElementById("btn-act-bow"),
      bowCdOverlay: document.getElementById("bow-cd-overlay"),
      btnActPotion: document.getElementById("btn-act-potion"),
      btnActPotionLabel: document.getElementById("btn-act-potion-label"),

      touchLeftPad: document.getElementById("touch-left-pad"),
      btnTouchLeft: document.getElementById("btn-touch-left"),
      btnTouchRight: document.getElementById("btn-touch-right"),
      btnTouchJump: document.getElementById("btn-touch-jump"),

      // Modals
      pauseModal: document.getElementById("pause-modal"),
      pauseStatsLine: document.getElementById("pause-stats-line"),
      btnResume: document.getElementById("btn-resume"),
      btnPauseTitle: document.getElementById("btn-pause-title"),

      stageClearModal: document.getElementById("stage-clear-modal"),
      clearTitle: document.getElementById("clear-title"),
      clearXpPanel: document.getElementById("clear-xp-panel"),
      clearHeroCanvas: document.getElementById("clear-hero-canvas"),
      clearHeroLevel: document.getElementById("clear-hero-level"),
      clearLevelupChip: document.getElementById("clear-levelup-chip"),
      clearXpPool: document.getElementById("clear-xp-pool"),
      clearXpFill: document.getElementById("clear-xp-fill"),
      clearXpCaption: document.getElementById("clear-xp-caption"),
      clearXpStatus: document.getElementById("clear-xp-status"),
      levelupBanner: document.getElementById("levelup-banner"),
      clearStatsGrid: document.getElementById("clear-stats-grid"),
      perkChoices: document.getElementById("perk-choices"),
      clearNextNote: document.getElementById("clear-next-note"),
      btnStageContinue: document.getElementById("btn-stage-continue"),
      btnClearTitle: document.getElementById("btn-clear-title"),

      defeatModal: document.getElementById("defeat-modal"),
      defeatStatsGrid: document.getElementById("defeat-stats-grid"),
      btnRetryRun: document.getElementById("btn-retry-run"),
      btnDefeatTitle: document.getElementById("btn-defeat-title"),

      comingSoonModal: document.getElementById("coming-soon-modal"),
      comingSoonSummary: document.getElementById("coming-soon-summary"),
      comingSoonStatsGrid: document.getElementById("coming-soon-stats-grid"),
      btnComingSoonTitle: document.getElementById("btn-coming-soon-title"),
    };
  }

  _bindEvents() {
    this.dom.btnTitleMusic.addEventListener("click", () => this._toggleMusic());
    this.dom.btnHudMusic.addEventListener("click", () => this._toggleMusic());

    this.dom.btnHudSfx.addEventListener("click", () => {
      this.sfxEnabled = !this.sfxEnabled;
      this.questState.sfxEnabled = this.sfxEnabled;
      this.sfx.setEnabled(this.sfxEnabled);
      this._syncAudioUi();
    });

    this.dom.btnHudTouch.addEventListener("click", () => {
      this.touchEnabled = !this.touchEnabled;
      this._syncTouchUi();
    });

    this.dom.btnHudPause.addEventListener("click", () => this._togglePause());
    this.dom.btnResume.addEventListener("click", () => this._setPaused(false));
    this.dom.btnPauseTitle.addEventListener("click", () => this._returnToTitleScreen());

    this.dom.btnContinue.addEventListener("click", () => {
      const saved = loadSavedQuest();
      this.questState = saved || createInitialQuestState();
      this._startStagePlay();
    });

    this.dom.btnNewGame.addEventListener("click", () => {
      if (hasSavedQuest()) {
        this.dom.confirmModal.classList.remove("hidden");
      } else {
        this._startFreshRun();
      }
    });

    this.dom.btnConfirmReset.addEventListener("click", () => {
      this.dom.confirmModal.classList.add("hidden");
      this._startFreshRun();
    });

    this.dom.btnCancelReset.addEventListener("click", () => {
      this.dom.confirmModal.classList.add("hidden");
    });

    this.dom.btnStageSelectCancel.addEventListener("click", () => {
      this._closeStageSelectModal();
    });
    this.dom.stageSelectModal.addEventListener("click", (ev) => {
      if (ev.target === this.dom.stageSelectModal) {
        this._closeStageSelectModal();
      }
    });

    // Stage Clear & Defeat buttons
    this.dom.btnStageContinue.addEventListener("click", () => {
      this.dom.stageClearModal.classList.add("hidden");
      saveQuest(this.questState);
      this._startStagePlay();
    });
    this.dom.btnClearTitle.addEventListener("click", () => {
      this.dom.stageClearModal.classList.add("hidden");
      this._returnToTitleScreen();
    });

    this.dom.btnRetryRun.addEventListener("click", () => {
      this.dom.defeatModal.classList.add("hidden");
      this._startFreshRun();
    });
    this.dom.btnDefeatTitle.addEventListener("click", () => {
      this.dom.defeatModal.classList.add("hidden");
      this._returnToTitleScreen();
    });

    this.dom.btnComingSoonTitle.addEventListener("click", () => {
      this.dom.comingSoonModal.classList.add("hidden");
      this._returnToTitleScreen();
    });

    // Clickable HUD action buttons (also work on touchscreens!)
    this.dom.btnActSword.addEventListener("click", () => this.gameScene.triggerSword());
    this.dom.btnActBow.addEventListener("click", () => this.gameScene.triggerBow());
    this.dom.btnActPotion.addEventListener("click", () => this.gameScene.triggerPotion());

    // Touch movement pad hold events
    const bindHold = (el, dir) => {
      const down = (ev) => {
        ev.preventDefault();
        this.gameScene.setMoveInput(dir, true);
      };
      const up = (ev) => {
        ev.preventDefault();
        this.gameScene.setMoveInput(dir, false);
      };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointerleave", up);
      el.addEventListener("pointercancel", up);
    };
    bindHold(this.dom.btnTouchLeft, "left");
    bindHold(this.dom.btnTouchRight, "right");
    this.dom.btnTouchJump.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      this.gameScene.setMoveInput("up", true);
      this.gameScene.triggerJump();
    });
    const releaseTouchJump = (ev) => {
      ev.preventDefault();
      this.gameScene.setMoveInput("up", false);
    };
    this.dom.btnTouchJump.addEventListener("pointerup", releaseTouchJump);
    this.dom.btnTouchJump.addEventListener("pointerleave", releaseTouchJump);
    this.dom.btnTouchJump.addEventListener("pointercancel", releaseTouchJump);

    // Keyboard controls
    window.addEventListener("keydown", (ev) => {
      if (this.mode === "title") {
        const stageSelectOpen = !this.dom.stageSelectModal.classList.contains("hidden");
        if (stageSelectOpen) {
          if (ev.code === "Escape") {
            ev.preventDefault();
            this._closeStageSelectModal();
          }
          return;
        }
        const confirmOpen = !this.dom.confirmModal.classList.contains("hidden");
        if (confirmOpen) {
          if (ev.code === "Escape") {
            ev.preventDefault();
            this.dom.confirmModal.classList.add("hidden");
          }
          return;
        }
        if (this.konamiTracker.push(ev)) {
          ev.preventDefault();
          this._openStageSelectModal();
        }
        return;
      }
      if (this.mode !== "playing") return;
      const code = ev.code;
      if (code === "Escape") {
        ev.preventDefault();
        this._togglePause();
        return;
      }
      if (this.gameScene.paused || this.gameScene.finished) return;

      if (code === "ArrowLeft" || code === "KeyA") {
        ev.preventDefault();
        this.gameScene.setMoveInput("left", true);
      } else if (code === "ArrowRight" || code === "KeyD") {
        ev.preventDefault();
        this.gameScene.setMoveInput("right", true);
      } else if (code === "ArrowDown" || code === "KeyS") {
        ev.preventDefault();
        this.gameScene.setMoveInput("down", true);
      } else if (code === "Space" || code === "ArrowUp" || code === "KeyW") {
        ev.preventDefault();
        this.gameScene.setMoveInput("up", true);
        if (!ev.repeat) this.gameScene.triggerJump();
      } else if (code === "KeyJ" || code === "KeyZ") {
        ev.preventDefault();
        if (!ev.repeat) this.gameScene.triggerSword();
      } else if (code === "KeyK" || code === "KeyX") {
        ev.preventDefault();
        if (!ev.repeat) this.gameScene.triggerBow();
      } else if (code === "KeyH") {
        ev.preventDefault();
        if (!ev.repeat) this.gameScene.triggerPotion();
      }
    });

    window.addEventListener("keyup", (ev) => {
      const code = ev.code;
      if (code === "ArrowLeft" || code === "KeyA") {
        this.gameScene.setMoveInput("left", false);
      } else if (code === "ArrowRight" || code === "KeyD") {
        this.gameScene.setMoveInput("right", false);
      } else if (code === "ArrowDown" || code === "KeyS") {
        this.gameScene.setMoveInput("down", false);
      } else if (code === "Space" || code === "ArrowUp" || code === "KeyW") {
        this.gameScene.setMoveInput("up", false);
      }
    });

    window.addEventListener("blur", () => {
      this.gameScene.clearInputs();
    });

    // Auto-enable touch controls on touch-primary devices
    if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
      this.touchEnabled = true;
      this._syncTouchUi();
    }
  }

  _toggleMusic() {
    const next = !this.musicEnabled;
    this.musicEnabled = next;
    this.questState.musicEnabled = next;
    this.music.setEnabled(next);
    if (next) {
      this.music.unlockAndStart();
    }
    this._syncAudioUi();
  }

  _syncAudioUi() {
    const mOn = Boolean(this.musicEnabled);
    this.dom.btnTitleMusic.textContent = mOn ? "🎵 Music: On" : "🔇 Music: Off";
    this.dom.btnTitleMusic.classList.toggle("icon-btn--muted", !mOn);
    this.dom.btnHudMusic.textContent = mOn ? "🎵" : "🔇";
    this.dom.btnHudMusic.classList.toggle("icon-btn--muted", !mOn);

    const sOn = Boolean(this.sfxEnabled);
    this.dom.btnHudSfx.textContent = sOn ? "🔊" : "🔈";
    this.dom.btnHudSfx.classList.toggle("icon-btn--muted", !sOn);
  }

  _syncTouchUi() {
    this.dom.touchLeftPad.classList.toggle("hidden", !this.touchEnabled);
    this.dom.hudActionBar.classList.toggle("hud-action-bar--right", this.touchEnabled);
    this.dom.btnHudTouch.classList.toggle("hud-icon-btn--active", this.touchEnabled);
  }

  _togglePause() {
    if (this.mode !== "playing" || this.gameScene.finished || this.gameScene.hero?.dying) return;
    this._setPaused(!this.gameScene.paused);
  }

  _setPaused(paused) {
    this.gameScene.setPaused(paused);
    this.gameScene.clearInputs();
    this.dom.pauseModal.classList.toggle("hidden", !paused);
    if (paused) {
      const s = this.questState;
      this.dom.pauseStatsLine.textContent = `Stage ${s.stage}: ${s.location} · Lv.${s.level} · HP ${s.hp}/${s.maxHp} · ATK ${s.attack} · DEF ${s.defense} · Potions ×${s.potions}`;
    }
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
    this.music.setEnabled(this.musicEnabled);
    this._syncAudioUi();
  }

  _openStageSelectModal() {
    this.sfx.playLevelUp();
    this.dom.stageSelectGrid.textContent = "";

    for (const theme of STAGE_THEMES) {
      const preset = createQuestStateForStage(theme.stage, 1);
      const icon = STAGE_ICONS[theme.stage] || "🗺️";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stage-select-card";

      const top = document.createElement("div");
      top.className = "stage-select-card__top";

      const num = document.createElement("span");
      num.className = "stage-select-card__num";
      num.textContent = `${icon} Stage ${theme.stage}`;

      const lv = document.createElement("span");
      lv.className = "stage-select-card__lv";
      lv.textContent = `Lv.${preset.level}`;
      top.append(num, lv);

      const name = document.createElement("span");
      name.className = "stage-select-card__name";
      name.textContent = theme.name;

      const sub = document.createElement("span");
      sub.className = "stage-select-card__sub";
      sub.textContent = theme.subtitle;

      const stats = document.createElement("span");
      stats.className = "stage-select-card__stats";
      stats.textContent = `❤️${preset.maxHp} · ⚔️${preset.attack} · 🛡️${preset.defense} · 🧪×${preset.potions}`;

      btn.append(top, name, sub, stats);
      btn.addEventListener("click", () => this._jumpToStage(theme.stage));
      this.dom.stageSelectGrid.appendChild(btn);
    }

    if (MAX_PLAYABLE_STAGE < TOTAL_QUEST_STAGES) {
      this.dom.stageSelectNote.textContent =
        `Stages ${MAX_PLAYABLE_STAGE + 1}–${TOTAL_QUEST_STAGES}: Coming Soon`;
      this.dom.stageSelectNote.classList.remove("hidden");
    } else {
      this.dom.stageSelectNote.classList.add("hidden");
    }

    this.dom.stageSelectModal.classList.remove("hidden");
    const firstBtn = this.dom.stageSelectGrid.querySelector("button");
    if (firstBtn) firstBtn.focus();
  }

  _closeStageSelectModal() {
    this.dom.stageSelectModal.classList.add("hidden");
    this.konamiTracker.reset();
  }

  _jumpToStage(stageNum) {
    this._closeStageSelectModal();
    const freshSeed = ((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) || 1;
    this.questState = createQuestStateForStage(stageNum, freshSeed);
    this.questState.musicEnabled = this.musicEnabled;
    this.questState.sfxEnabled = this.sfxEnabled;
    saveQuest(this.questState);
    this._startStagePlay();
  }

  _startFreshRun() {
    clearSavedQuest();
    const freshSeed = ((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) || 1;
    this.questState = createInitialQuestState(freshSeed);
    this.questState.musicEnabled = this.musicEnabled;
    this.questState.sfxEnabled = this.sfxEnabled;
    saveQuest(this.questState);
    this._startStagePlay();
  }

  _startStagePlay() {
    this._stopClearAnimation();
    this.konamiTracker.reset();
    this.dom.stageSelectModal.classList.add("hidden");
    if (!isStageImplemented(this.questState.stage)) {
      this._showComingSoonScreen();
      return;
    }

    this.mode = "playing";
    this.dom.titleScreen.classList.remove("screen--active");
    this.dom.gameScreen.classList.add("screen--active");
    this.dom.pauseModal.classList.add("hidden");
    this.dom.stageClearModal.classList.add("hidden");
    this.dom.defeatModal.classList.add("hidden");
    this.dom.comingSoonModal.classList.add("hidden");

    const stageData = generateStage(this.questState.stage, this.questState.runSeed);
    this.questState.location = stageData.name;
    this.music.setSilent(false);
    const exploreTheme =
      stageData.theme === "swamp"
        ? "swamp"
        : stageData.theme === "snowy_peaks"
          ? "snowy_peaks"
          : stageData.theme === "mine"
            ? "mine"
            : stageData.theme === "volcano"
              ? "volcano"
              : stageData.theme === "ocean"
                ? "ocean"
                : stageData.theme === "forest"
                  ? "forest"
                  : "grassland";
    this.music.setTheme(exploreTheme);
    this.gameScene.loadStage(this.questState, stageData);
    this._syncAudioUi();
    this._syncTouchUi();
  }

  _showComingSoonScreen() {
    this._stopClearAnimation();
    this.mode = "playing";
    this.dom.titleScreen.classList.remove("screen--active");
    this.dom.gameScreen.classList.add("screen--active");
    this.dom.pauseModal.classList.add("hidden");
    this.dom.stageClearModal.classList.add("hidden");
    this.dom.defeatModal.classList.add("hidden");

    this.gameScene.clearInputs();
    this.gameScene.finished = true;
    this.gameScene.setPaused(true);

    this.music.setTheme("intermission");
    this.music.setSilent(false);

    const s = this.questState;
    const cleared = Math.min(MAX_PLAYABLE_STAGE, Math.max(s.stagesCleared || 0, MAX_PLAYABLE_STAGE));
    this.dom.comingSoonSummary.textContent =
      `Bravo! ${s.heroName} has cleared all ${cleared} currently built stages on the quest to Stage ${TOTAL_QUEST_STAGES}. Stage ${s.stage} and beyond are coming soon — your hero's progress is safely saved!`;
    this._renderStatTiles(this.dom.comingSoonStatsGrid, [
      ["Progress", `${cleared} / ${TOTAL_QUEST_STAGES} Stages`],
      ["Level", `Lv.${s.level}`],
      ["Health", `${s.hp} / ${s.maxHp}`],
      ["Attack", `${s.attack}`],
      ["Defense", `${s.defense}`],
      ["Potions", `×${s.potions}`],
      ["Acorns", `${s.acorns}`],
      ["Next Up", `Stage ${s.stage}`],
    ]);
    this.dom.comingSoonModal.classList.remove("hidden");
    this._syncAudioUi();
  }

  _returnToTitleScreen() {
    this._stopClearAnimation();
    this.konamiTracker.reset();
    this.mode = "title";
    this.music.setSilent(false);
    this.music.setTheme("title");
    this.gameScene.setPaused(true);
    this.gameScene.clearInputs();
    this.dom.pauseModal.classList.add("hidden");
    this.dom.stageClearModal.classList.add("hidden");
    this.dom.defeatModal.classList.add("hidden");
    this.dom.comingSoonModal.classList.add("hidden");
    this.dom.stageSelectModal.classList.add("hidden");
    this.dom.gameScreen.classList.remove("screen--active");
    this.dom.titleScreen.classList.add("screen--active");
    this._refreshTitleScreen();
  }

  _syncHud(info) {
    const s = this.questState;
    this.dom.hudHeroTitle.textContent = `🐿️ ${s.heroName} · Lv.${s.level}`;
    this.dom.hudHpText.textContent = `❤️ ${s.hp}/${s.maxHp}`;
    this.dom.hudHpFill.style.width = `${Math.max(0, Math.min(100, (s.hp / Math.max(1, s.maxHp)) * 100))}%`;

    const xpPct = Math.max(0, Math.min(100, (s.xp / Math.max(1, s.xpToNext)) * 100));
    this.dom.hudXpFill.style.width = `${xpPct}%`;
    this.dom.hudXpText.textContent = `${s.xp}/${s.xpToNext} XP`;

    this.dom.hudAtkDef.textContent = `⚔️${s.attack} 🛡️${s.defense}`;
    this.dom.hudAcorns.textContent = `🌰${s.acorns}`;
    this.dom.hudPotionsMini.textContent = `🧪×${s.potions} [H]`;
    this.dom.btnActPotionLabel.textContent = `🧪 ×${s.potions}`;

    // Progress trail
    this.dom.hudStageName.textContent = `Stage ${s.stage} · ${s.location}`;
    const pct = Math.round(info.progress * 100);
    this.dom.hudTrailFill.style.width = `${pct}%`;
    this.dom.hudTrailHero.style.left = `${pct}%`;
    this.dom.hudTrailMiniboss.style.left = `${Math.round(info.minibossPos * 100)}%`;
    this.dom.hudTrailMiniboss.classList.toggle("hud-trail-marker--done", info.minibossDefeated);
    this.dom.hudTrailBoss.style.left = `${Math.round(info.bossPos * 100)}%`;
    this.dom.hudTrailBoss.classList.toggle("hud-trail-marker--done", info.bossDefeated);

    // Bow cooldown indicator, underwater sword-only lock & Stage 7 Fire Arrows indicator!
    const underwater = Boolean(info.underwater);
    const hasFireArrows = Boolean(info.hasFireArrows);
    this.dom.btnActBow.classList.toggle("action-slot--disabled", underwater);
    const bowLabelSpan = this.dom.btnActBow.querySelector("span");
    if (bowLabelSpan) {
      bowLabelSpan.textContent = hasFireArrows ? "🔥 Fire Bow" : "🏹 Bow";
    }
    this.dom.btnActBow.title = underwater
      ? "Bow cannot be fired underwater — use your Sword!"
      : hasFireArrows
        ? "Shoot Fire Arrows (K or X) — ignites swamp wood, trees & Chad Frog!"
        : "Shoot Bow & Arrow (K or X)";
    this.dom.bowCdOverlay.style.width = underwater ? "100%" : `${Math.round(info.bowCooldownPct * 100)}%`;

    // Boss / Miniboss banner & dynamic music theme switch
    if (info.activeBoss) {
      this.dom.bossBanner.classList.remove("hidden");
      this.dom.bossName.textContent = info.activeBoss.name;
      this.dom.bossTag.textContent = info.activeBoss.tag;
      this.dom.bossHpText.textContent = `${info.activeBoss.hp}/${info.activeBoss.maxHp}`;
      this.dom.bossHpFill.style.width = `${Math.max(0, Math.min(100, (info.activeBoss.hp / Math.max(1, info.activeBoss.maxHp)) * 100))}%`;
    } else {
      this.dom.bossBanner.classList.add("hidden");
    }

    if (this.mode === "playing" && !this.gameScene.finished) {
      if (info.bossCleared || info.heroDying) {
        // After the Stage Boss falls or Pip is KO'd, cut stage music cleanly to silence!
        this.music.setSilent(true);
      } else {
        this.music.setSilent(false);
        const curTheme = this.gameScene.stage?.theme;
        const exploreTheme =
          curTheme === "swamp"
            ? "swamp"
            : curTheme === "snowy_peaks"
              ? "snowy_peaks"
              : curTheme === "mine"
                ? "mine"
                : curTheme === "volcano"
                  ? "volcano"
                  : curTheme === "ocean"
                    ? "ocean"
                    : curTheme === "forest"
                      ? "forest"
                      : "grassland";
        const targetTheme =
          info.activeBoss && info.activeBoss.kind === "boss"
            ? "boss"
            : info.activeBoss && info.activeBoss.kind === "miniboss"
              ? "miniboss"
              : exploreTheme;
        this.music.setTheme(targetTheme);
      }
    }
  }

  _renderStatTiles(container, tiles, boostedLabels = null) {
    container.innerHTML = "";
    for (const [label, val] of tiles) {
      const div = document.createElement("div");
      div.className =
        boostedLabels && boostedLabels.has(label) ? "stat-tile stat-tile--boost" : "stat-tile";
      const lbl = document.createElement("span");
      lbl.className = "stat-tile__label";
      lbl.textContent = label;
      const v = document.createElement("span");
      v.className = "stat-tile__val";
      v.textContent = val;
      div.append(lbl, v);
      container.appendChild(div);
    }
  }

  _handleStageComplete(stageStats) {
    this.gameScene.clearInputs();
    this.questState.stagesCleared += 1;

    const completedStage = this.questState.stage;
    const completedLocation = this.questState.location;

    // Snapshot pre-level-up numbers BEFORE resolving so we can animate XP pouring in & Level-Ups!
    const earnedXp = Math.max(0, Math.min(this.questState.xp, stageStats.xpEarned || 0));
    const preSnapshot = {
      level: this.questState.level,
      xp: Math.max(0, this.questState.xp - earnedXp),
      xpToNext: this.questState.xpToNext,
      hp: this.questState.hp,
      maxHp: this.questState.maxHp,
      attack: this.questState.attack,
      defense: this.questState.defense,
      potions: this.questState.potions,
      acorns: this.questState.acorns,
    };

    // Resolve end-of-stage level-ups & advance checkpoint to the start of the next stage immediately,
    // so reloading or returning to Title at any point resumes cleanly at the next stage start!
    const lvlRes = resolveStageLevelUps(this.questState);
    advanceToNextStage(this.questState);
    saveQuest(this.questState);

    // Switch to simple, stage-independent between-stages music!
    this.music.setTheme("intermission");
    this.music.setSilent(false);

    this.dom.clearTitle.textContent = `Stage ${completedStage} Complete: ${completedLocation}`;
    this.dom.levelupBanner.classList.add("hidden");
    this.dom.clearLevelupChip.classList.add("hidden");

    // Roll 1-of-3 Roguelike Perks
    this.stagePerks = pickRoguelikePerks(Math.random, 3);
    this.perkChosen = false;
    this.dom.btnStageContinue.disabled = true;
    this.dom.clearNextNote.classList.add("hidden");
    this._renderPerkChoices(stageStats, completedStage);

    this._startClearAnimation(preSnapshot, earnedXp, lvlRes, stageStats);
    this.dom.stageClearModal.classList.remove("hidden");
  }

  _startClearAnimation(pre, earnedXp, lvlRes, stageStats) {
    this._stopClearAnimation();
    const rate = Math.max(46, earnedXp / 1.45);
    this.clearAnim = {
      time: 0,
      done: false,
      stageStats,
      lvlRes,
      remainingXp: earnedXp,
      rate,
      tickCooldown: 0,
      celebrateTimer: 0,
      levelsAnimated: 0,
      display: { ...pre },
      particles: [],
      boostLabels: new Set(),
      boostClearTimer: 0,
      lastStatsKey: "",
    };

    this.dom.clearXpPanel.onclick = () => {
      if (this.clearAnim && !this.clearAnim.done) {
        this._finishClearAnimation();
      }
    };

    this._syncClearUiFromAnim();
    this._renderClearHero();
  }

  _stopClearAnimation() {
    this.clearAnim = null;
  }

  _spawnLevelUpSparkles(anim) {
    const canvas = this.dom.clearHeroCanvas;
    const cx = canvas ? Math.floor(canvas.width / 8) : 18;
    const cy = canvas ? Math.floor(canvas.height / 4) - 13 : 21;
    for (let i = 0; i < 16; i += 1) {
      const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
      const spd = 16 + Math.random() * 22;
      anim.particles.push({
        x: cx + (Math.random() - 0.5) * 6,
        y: cy + (Math.random() - 0.5) * 6,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        life: 0.65 + Math.random() * 0.35,
        maxLife: 1.0,
        color: i % 2 === 0 ? "#ffe680" : "#7be6b4",
      });
    }
  }

  _finishClearAnimation() {
    const anim = this.clearAnim;
    if (!anim || anim.done) return;
    anim.done = true;
    anim.remainingXp = 0;
    anim.celebrateTimer = 0;
    anim.display = {
      level: this.questState.level,
      xp: this.questState.xp,
      xpToNext: this.questState.xpToNext,
      hp: this.questState.hp,
      maxHp: this.questState.maxHp,
      attack: this.questState.attack,
      defense: this.questState.defense,
      potions: this.questState.potions,
      acorns: this.questState.acorns,
    };

    if (anim.lvlRes.levelsGained > 0) {
      if (anim.levelsAnimated < anim.lvlRes.levelsGained) {
        this.sfx.playLevelUp();
        this._spawnLevelUpSparkles(anim);
        anim.celebrateTimer = 0.7;
        anim.boostLabels = new Set(["Level", "Health", "Attack", "Defense"]);
        anim.boostClearTimer = 0.9;
      }
      anim.levelsAnimated = anim.lvlRes.levelsGained;
      this.dom.clearLevelupChip.textContent = `⭐ LEVEL UP! Lv.${this.questState.level}`;
      this.dom.clearLevelupChip.classList.remove("hidden");
      this.dom.levelupBanner.textContent =
        `⭐ LEVEL UP! Reached Lv.${this.questState.level} (+${anim.lvlRes.hpGained} Max HP, +${anim.lvlRes.atkGained} ATK, +${anim.lvlRes.defGained} DEF · Restored to Full Health!)`;
      this.dom.levelupBanner.classList.remove("hidden");
    }

    this._syncClearUiFromAnim();
  }

  _updateClearAnimation(dt) {
    const anim = this.clearAnim;
    if (!anim) return;
    anim.time += dt;

    // Update celebration sparkle particles
    const nextParticles = [];
    for (const p of anim.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 28 * dt;
      if (p.life > 0) nextParticles.push(p);
    }
    anim.particles = nextParticles;

    if (anim.boostClearTimer > 0) {
      anim.boostClearTimer = Math.max(0, anim.boostClearTimer - dt);
      if (anim.boostClearTimer === 0 && anim.boostLabels.size > 0) {
        anim.boostLabels = new Set();
        anim.lastStatsKey = "";
        this._renderClearStats(anim.stageStats, anim.display);
      }
    }

    if (anim.celebrateTimer > 0) {
      anim.celebrateTimer = Math.max(0, anim.celebrateTimer - dt);
      this.dom.clearXpFill.classList.toggle("clear-xp-fill--flash", anim.celebrateTimer > 0.2);
      if (anim.celebrateTimer === 0) {
        this.dom.clearXpFill.classList.remove("clear-xp-fill--flash");
        if (anim.done) this._syncClearUiFromAnim();
      }
      return;
    }

    if (anim.done) return;

    if (anim.remainingXp <= 0) {
      this._finishClearAnimation();
      return;
    }

    const d = anim.display;
    const step = Math.min(anim.remainingXp, anim.rate * dt);
    const needed = d.xpToNext - d.xp;

    if (step >= needed) {
      // Bar hits 100% -> Trigger animated Level-Up!
      anim.remainingXp = Math.max(0, anim.remainingXp - needed);
      d.xp = 0;
      d.level += 1;
      d.xpToNext = xpForLevel(d.level);
      d.maxHp += 6;
      d.hp = d.maxHp;
      d.attack += 2;
      d.defense += 1;
      anim.levelsAnimated += 1;
      anim.celebrateTimer = 0.72;
      anim.boostLabels = new Set(["Level", "Health", "Attack", "Defense"]);
      anim.boostClearTimer = 0.85;

      this.sfx.playLevelUp();
      this._spawnLevelUpSparkles(anim);
      this.dom.clearXpFill.classList.add("clear-xp-fill--flash");
      this.dom.clearLevelupChip.textContent = `⭐ LEVEL UP! Lv.${d.level}`;
      this.dom.clearLevelupChip.classList.remove("hidden");
      this.dom.levelupBanner.textContent =
        `⭐ LEVEL UP! Reached Lv.${d.level} (+${anim.levelsAnimated * 6} Max HP, +${anim.levelsAnimated * 2} ATK, +${anim.levelsAnimated} DEF · Restored to Full Health!)`;
      this.dom.levelupBanner.classList.remove("hidden");
      this._syncClearUiFromAnim(true);
    } else {
      anim.remainingXp -= step;
      d.xp += step;
      anim.tickCooldown -= dt;
      if (anim.tickCooldown <= 0) {
        anim.tickCooldown = 0.085;
        this.sfx.playXpTick();
      }
      this._syncClearUiFromAnim(false);
    }
  }

  _syncClearUiFromAnim(flashFull = false) {
    const anim = this.clearAnim;
    if (!anim) return;
    const d = anim.display;
    const xpRounded = Math.floor(d.xp);
    const poolRounded = Math.ceil(anim.remainingXp);
    const pct = flashFull
      ? 100
      : Math.max(0, Math.min(100, (d.xp / Math.max(1, d.xpToNext)) * 100));

    this.dom.clearHeroLevel.textContent = `🐿️ ${this.questState.heroName} · Lv.${d.level}`;
    this.dom.clearXpPool.textContent =
      poolRounded > 0 ? `+${poolRounded} Stage XP` : `+${anim.stageStats.xpEarned} XP Banked`;
    this.dom.clearXpFill.style.width = `${pct.toFixed(1)}%`;
    this.dom.clearXpCaption.textContent = `${xpRounded} / ${d.xpToNext} XP`;
    this.dom.clearXpStatus.textContent = anim.celebrateTimer > 0
      ? "Level Up! Full HP Restored!"
      : anim.done
        ? "Choose your blessing below!"
        : "Tallying XP… (click to skip)";

    const statsKey = `${d.level}|${d.hp}/${d.maxHp}|${d.attack}|${d.defense}|${d.potions}|${d.acorns}|${xpRounded}/${d.xpToNext}|${[...anim.boostLabels].join(",")}`;
    if (statsKey !== anim.lastStatsKey) {
      anim.lastStatsKey = statsKey;
      this._renderClearStats(anim.stageStats, d, anim.boostLabels);
    }
  }

  _renderClearHero() {
    const anim = this.clearAnim;
    const canvas = this.dom.clearHeroCanvas;
    if (!anim || !canvas) return;
    const ctx = canvas.getContext("2d");
    const scale = 4;
    const pw = Math.floor(canvas.width / scale);
    const ph = Math.floor(canvas.height / scale);

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    // Subtle sunlit golden pedestal aura behind Pip
    const celebrating = anim.celebrateTimer > 0;
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.56;
    const aura = ctx.createRadialGradient(
      cx,
      cy,
      6,
      cx,
      cy,
      celebrating ? 52 : 36,
    );
    aura.addColorStop(
      0,
      celebrating ? "rgba(255, 238, 130, 0.55)" : "rgba(123, 230, 180, 0.24)",
    );
    aura.addColorStop(1, "rgba(255, 238, 130, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.scale(scale, scale);

    // Mossy stone pedestal
    ctx.fillStyle = "#1f1610";
    ctx.fillRect(6, ph - 5, pw - 12, 4);
    ctx.fillStyle = "#52c25e";
    ctx.fillRect(7, ph - 4, pw - 14, 2);
    ctx.fillStyle = "#90f088";
    ctx.fillRect(7, ph - 4, pw - 14, 1);

    // Hero pose: joyful leap on Level-Up, lively cheerful bounce during XP tally!
    let hopY = 0;
    let action = "idle";
    if (celebrating) {
      hopY = Math.round(Math.sin((anim.celebrateTimer / 0.72) * Math.PI) * 6);
      action = "jump";
    } else if (!anim.done) {
      hopY = Math.abs(Math.sin(anim.time * 10)) > 0.65 ? 1 : 0;
      action = "walk";
    }

    const blooms = [];
    drawHeroSprite(
      ctx,
      Math.floor(pw / 2),
      ph - 4 - hopY,
      {
        facing: 1,
        action,
        actionProgress: 0,
        invulnTimer: 0,
      },
      anim.time,
      blooms,
    );

    // Pixel sparkles bursting around Pip on Level-Up!
    for (const p of anim.particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }

    ctx.restore();
  }

  _renderClearStats(stageStats, snapshot = this.questState, boostedLabels = null) {
    const s = snapshot;
    this._renderStatTiles(
      this.dom.clearStatsGrid,
      [
        ["Level", `Lv.${s.level}`],
        ["Health", `${s.hp} / ${s.maxHp}`],
        ["Attack", `${s.attack}`],
        ["Defense", `${s.defense}`],
        ["Potions", `×${s.potions}`],
        ["Acorns", `${s.acorns}`],
        ["Foes Beaten", `${stageStats.enemiesDefeated}`],
        ["Next Level", `${Math.floor(s.xp)}/${s.xpToNext} XP`],
      ],
      boostedLabels,
    );
  }

  _renderPerkChoices(stageStats, completedStage = 1) {
    this.dom.perkChoices.innerHTML = "";
    this.stagePerks.forEach((perk, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "perk-card perk-card--enter";
      btn.style.animationDelay = `${index * 90}ms`;
      const title = document.createElement("span");
      title.className = "perk-card__title";
      title.textContent = `${perk.icon} ${perk.name}`;
      const desc = document.createElement("span");
      desc.className = "perk-card__desc";
      desc.textContent = perk.desc;
      btn.append(title, desc);

      btn.addEventListener("click", () => {
        if (this.perkChosen) return;
        // If XP tally is still animating, snap cleanly to final post-level-up stats first
        if (this.clearAnim && !this.clearAnim.done) {
          this._finishClearAnimation();
        }
        this.perkChosen = true;
        applyRoguelikePerk(this.questState, perk.id);
        saveQuest(this.questState);
        this.sfx.playPickup();

        btn.classList.add("perk-card--chosen");
        for (const el of this.dom.perkChoices.querySelectorAll("button")) {
          el.disabled = true;
        }

        if (this.clearAnim) {
          this.clearAnim.display = {
            ...this.clearAnim.display,
            hp: this.questState.hp,
            maxHp: this.questState.maxHp,
            attack: this.questState.attack,
            defense: this.questState.defense,
            potions: this.questState.potions,
          };
          this.clearAnim.boostLabels = new Set(["Health", "Attack", "Defense", "Potions"]);
          this.clearAnim.boostClearTimer = 0.75;
        }
        this._renderClearStats(
          stageStats,
          this.questState,
          new Set(["Health", "Attack", "Defense", "Potions"]),
        );
        this.dom.btnStageContinue.disabled = false;
        this.dom.clearNextNote.textContent = isStageImplemented(this.questState.stage)
          ? `Blessed with ${perk.name}! Click Continue to venture into Stage ${this.questState.stage}: ${this.questState.location}!`
          : `Blessed with ${perk.name}! Click Continue to see what awaits beyond Stage ${completedStage}.`;
        this.dom.clearNextNote.classList.remove("hidden");
      });

      this.dom.perkChoices.appendChild(btn);
    });
  }

  _handleHeroDefeated(stageStats) {
    this.gameScene.clearInputs();
    // Classic Roguelike: clear active run save so next quest starts fresh from Stage 1
    clearSavedQuest();

    const s = this.questState;
    this._renderStatTiles(this.dom.defeatStatsGrid, [
      ["Reached", `Stage ${s.stage}`],
      ["Level", `Lv.${s.level}`],
      ["Foes Beaten", `${s.enemiesDefeated}`],
      ["Acorns", `${s.acorns}`],
      ["Stage XP", `+${stageStats.xpEarned}`],
    ]);
    this.dom.defeatModal.classList.remove("hidden");
  }

  _loop(now) {
    requestAnimationFrame((t) => this._loop(t));
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    if (this.mode === "title") {
      this.titleScene.update(dt);
      this.titleScene.render();
    } else if (this.mode === "playing") {
      this.gameScene.update(dt);
      this.gameScene.render();
      if (this.clearAnim) {
        this._updateClearAnimation(dt);
        this._renderClearHero();
      }
    }
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new SquirrelQuestApp();
});
