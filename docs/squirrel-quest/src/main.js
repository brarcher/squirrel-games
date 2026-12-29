/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import { QuestSfx } from "./audio.js";
import { GrasslandGameScene } from "./gameScene.js";
import { generateGrasslandStage } from "./levelGen.js";
import { QuestMusic } from "./music.js";
import {
  applyRoguelikePerk,
  createInitialQuestState,
  formatSaveSummary,
  pickRoguelikePerks,
  resolveStageLevelUps,
} from "./state.js";
import { clearSavedQuest, hasSavedQuest, loadSavedQuest, saveQuest } from "./storage.js";
import { TitleScene } from "./titleScene.js";

class SquirrelQuestApp {
  constructor() {
    this.mode = "title"; // "title" | "playing"
    this.questState = createInitialQuestState();
    this.musicEnabled = false; // Always starts Off on page load
    this.sfxEnabled = true;
    this.touchEnabled = false;
    this.stagePerks = [];
    this.perkChosen = false;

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

    // Stage Clear & Defeat buttons
    this.dom.btnStageContinue.addEventListener("click", () => {
      this.dom.stageClearModal.classList.add("hidden");
      // Generate a fresh procedural Grassland seed for continued playtesting until Stage 2 is built
      this.questState.runSeed = ((this.questState.runSeed * 1664525 + 1013904223) >>> 0) || 1;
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
      this.gameScene.triggerJump();
    });

    // Keyboard controls
    window.addEventListener("keydown", (ev) => {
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
      } else if (code === "Space" || code === "ArrowUp" || code === "KeyW") {
        ev.preventDefault();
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
    if (this.mode !== "playing" || this.gameScene.finished) return;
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
    this.mode = "playing";
    this.dom.titleScreen.classList.remove("screen--active");
    this.dom.gameScreen.classList.add("screen--active");
    this.dom.pauseModal.classList.add("hidden");
    this.dom.stageClearModal.classList.add("hidden");
    this.dom.defeatModal.classList.add("hidden");

    this.music.setTheme("grassland");
    const stageData = generateGrasslandStage(this.questState.runSeed);
    this.gameScene.loadStage(this.questState, stageData);
    this._syncAudioUi();
    this._syncTouchUi();
  }

  _returnToTitleScreen() {
    this.mode = "title";
    this.music.setTheme("title");
    this.gameScene.setPaused(true);
    this.gameScene.clearInputs();
    this.dom.pauseModal.classList.add("hidden");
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

    // Bow cooldown indicator
    this.dom.bowCdOverlay.style.width = `${Math.round(info.bowCooldownPct * 100)}%`;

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

    if (this.mode === "playing") {
      const targetTheme =
        info.activeBoss && info.activeBoss.kind === "boss"
          ? "boss"
          : info.activeBoss && info.activeBoss.kind === "miniboss"
            ? "miniboss"
            : "grassland";
      this.music.setTheme(targetTheme);
    }
  }

  _renderStatTiles(container, tiles) {
    container.innerHTML = "";
    for (const [label, val] of tiles) {
      const div = document.createElement("div");
      div.className = "stat-tile";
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

    // Apply automatic end-of-stage level-ups & full heal!
    const lvlRes = resolveStageLevelUps(this.questState);
    saveQuest(this.questState);

    this.dom.clearTitle.textContent = `Stage ${this.questState.stage} Complete: ${this.questState.location}`;

    if (lvlRes.levelsGained > 0) {
      this.dom.levelupBanner.textContent =
        `⭐ LEVEL UP! Reached Lv.${this.questState.level} (+${lvlRes.hpGained} Max HP, +${lvlRes.atkGained} ATK, +${lvlRes.defGained} DEF · Restored to Full Health!)`;
      this.dom.levelupBanner.classList.remove("hidden");
    } else {
      this.dom.levelupBanner.classList.add("hidden");
    }

    this._renderClearStats(stageStats);

    // Roll 1-of-3 Roguelike Perks
    this.stagePerks = pickRoguelikePerks(Math.random, 3);
    this.perkChosen = false;
    this.dom.btnStageContinue.disabled = true;
    this.dom.clearNextNote.classList.add("hidden");
    this._renderPerkChoices(stageStats);

    this.dom.stageClearModal.classList.remove("hidden");
  }

  _renderClearStats(stageStats) {
    const s = this.questState;
    this._renderStatTiles(this.dom.clearStatsGrid, [
      ["Level", `Lv.${s.level}`],
      ["Health", `${s.hp} / ${s.maxHp}`],
      ["Attack", `${s.attack}`],
      ["Defense", `${s.defense}`],
      ["Potions", `×${s.potions}`],
      ["Acorns", `${s.acorns}`],
      ["Foes Beaten", `${stageStats.enemiesDefeated}`],
      ["Next Level", `${s.xp}/${s.xpToNext} XP`],
    ]);
  }

  _renderPerkChoices(stageStats) {
    this.dom.perkChoices.innerHTML = "";
    for (const perk of this.stagePerks) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "perk-card";
      const title = document.createElement("span");
      title.className = "perk-card__title";
      title.textContent = `${perk.icon} ${perk.name}`;
      const desc = document.createElement("span");
      desc.className = "perk-card__desc";
      desc.textContent = perk.desc;
      btn.append(title, desc);

      btn.addEventListener("click", () => {
        if (this.perkChosen) return;
        this.perkChosen = true;
        applyRoguelikePerk(this.questState, perk.id);
        saveQuest(this.questState);
        this.sfx.playPickup();

        btn.classList.add("perk-card--chosen");
        for (const el of this.dom.perkChoices.querySelectorAll("button")) {
          el.disabled = true;
        }

        this._renderClearStats(stageStats);
        this.dom.btnStageContinue.disabled = false;
        this.dom.clearNextNote.textContent =
          `Blessed with ${perk.name}! Click Continue to enter a fresh procedural Grassland run (Stage 2 coming next!).`;
        this.dom.clearNextNote.classList.remove("hidden");
      });

      this.dom.perkChoices.appendChild(btn);
    }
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
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    if (this.mode === "title") {
      this.titleScene.update(dt);
      this.titleScene.render();
    } else if (this.mode === "playing") {
      this.gameScene.update(dt);
      this.gameScene.render();
    }

    requestAnimationFrame((t) => this._loop(t));
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new SquirrelQuestApp();
});
