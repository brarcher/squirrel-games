/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {
  BUSINESS_PHASES,
  DRY_MODES,
  EQUIPMENT_UPGRADES,
  HQ_STANDARDS,
  LEGACY_PROJECTS,
  MARKETING_CAMPAIGNS,
  NUT_TYPES,
  REGIONAL_FRANCHISES,
  SALON_DECOR_UPGRADES,
  STAFF_CATALOG,
  STAFF_TRAINING_CONFIG,
  STOREFRONT_CONFIG,
  STYLE_MODES,
  SUPPLY_CHAIN_FACTORIES,
  TOWN_BRANCHES,
  TUNNEL_MODULES,
  WASH_STEPS,
} from "./constants.js";
import { SoundEffects } from "./audio.js";
import {
  buildSupplyFactory,
  buyBranchDecor,
  buyHqStandard,
  buyTunnelModule,
  claimGoldenAcornTrophy,
  fundLegacyProject,
  getActiveBranchConfig,
  getActiveBranchState,
  getBranchAutomationSpeeds,
  getBranchConfig,
  getBranchDemandInfo,
  getBranchQualityStars,
  getBranchState,
  getBrandPassiveCentsPer5s,
  getBusinessCoachHint,
  getChezSpawnMultiplier,
  getFranchiseRoyaltiesPer5s,
  getFranchiseRoyaltyMultiplier,
  getNextPhaseStatus,
  getOpenBranchCount,
  getStaffTrainingCostCents,
  getUnlockedPhase,
  hasFranchise,
  hasHqStandard,
  hasLegacyProject,
  hireBranchManager,
  hireStaff,
  isLegacyComplete,
  launchMarketingCampaign,
  licenseRegionalFranchise,
  openTownBranch,
  setBranchPrice,
  tickBusinessSimulation,
  trainBranchStaff,
  unlockNextBusinessPhase,
  visitBranch,
} from "./business.js";
import { BackgroundMusic } from "./music.js";
import {
  advancePendingStep,
  applyToolAt,
  awardWashCompletion,
  buyEquipmentUpgrade,
  buyStorefront,
  canBuyStorefront,
  createInitialGameState,
  createWashSession,
  formatCents,
  generateSquirrel,
  getAffordableUpgradeCount,
  getAllTreasuresSalePreviewCents,
  getCurrentEquipment,
  getCurrentNutTier,
  getCurrentStep,
  getCurrentTreasureTier,
  getNextEquipment,
  getNextNutTier,
  getNextStep,
  getNextTreasureTier,
  getNutSaleMultiplier,
  getNutSalePreviewCents,
  getShampooRefillInfo,
  getStepProgress,
  getTotalEquipmentUpgradesOwned,
  getTotalNutCount,
  getTotalNutValue,
  getTreasureSellCents,
  hasBrandCampaign,
  hasStorefront,
  hasSupplyFactory,
  refillShampoo,
  sellAllNuts,
  sellAllTreasures,
  sellTreasureAt,
  toggleAutoSellNuts,
  toggleAutoSellTreasures,
  updateSessionStress,
  upgradeNutPipeline,
  upgradeTreasureOutlet,
} from "./state.js";
import { clearSavedGame, hasSavedGame, loadSavedGame, saveGame } from "./storage.js";
import { TitleScene } from "./titleScene.js";
import { WashScene } from "./washScene.js";

class SquirrelWashApp {
  constructor() {
    this.mode = "title"; // "title" | "playing"
    this.gameState = createInitialGameState();
    this.queue = [];
    this.session = null;
    this.enteringSquirrel = null;
    this.arrivalTimer = 0;
    this.toastTimer = 0;
    this.paymentTimer = 0;
    this.convertTab = "nuts";
    this.shopTab = "equipment";
    this.bizTab = "overview";
    this.currentCoachAction = null;
    this.bizRuntime = {
      staffTimer: 0,
      staffProgress: 0,
      tunnelTimer: 0,
      tunnelProgress: 0,
      remoteTimers: {},
      brandTimer: 0,
      franchiseTimer: 0,
    };
    this.lastWarningSoundAt = 0;
    this.lastFrameTime = performance.now();

    this.sound = new SoundEffects();
    this.music = new BackgroundMusic();
    this._cacheDom();
    this.titleScene = new TitleScene(this.dom.titleCanvas);
    this.washScene = new WashScene(this.dom.washCanvas, {
      onPointerUp: () => this._handlePointerUp(),
    });

    this._buildStepButtons();
    this._bindEvents();
    this._refreshTitleScreen();
    this._syncMusicAndAudioUi();

    requestAnimationFrame((t) => this._loop(t));
  }

  _cacheDom() {
    this.dom = {
      titleScreen: document.getElementById("title-screen"),
      gameScreen: document.getElementById("game-screen"),
      titleCanvas: document.getElementById("title-canvas"),
      washCanvas: document.getElementById("wash-canvas"),
      btnContinue: document.getElementById("btn-continue"),
      btnNewGame: document.getElementById("btn-new-game"),
      btnTitleMusic: document.getElementById("btn-title-music"),
      saveSummary: document.getElementById("save-summary"),
      confirmModal: document.getElementById("confirm-modal"),
      btnConfirmReset: document.getElementById("btn-confirm-reset"),
      btnCancelReset: document.getElementById("btn-cancel-reset"),

      hudLocationBadge: document.getElementById("hud-location-badge"),
      hudNutValue: document.getElementById("hud-nut-value"),
      hudNutBreakdown: document.getElementById("hud-nut-breakdown"),
      hudCash: document.getElementById("hud-cash"),
      hudKnickKnacks: document.getElementById("hud-knick-knacks"),
      hudShampoo: document.getElementById("hud-shampoo"),
      hudWashed: document.getElementById("hud-washed"),
      btnRefillShampoo: document.getElementById("btn-refill-shampoo"),
      btnConvert: document.getElementById("btn-convert"),
      convertBadge: document.getElementById("convert-badge"),
      btnShop: document.getElementById("btn-shop"),
      shopBadge: document.getElementById("shop-badge"),
      btnBusiness: document.getElementById("btn-business"),
      bizBadge: document.getElementById("biz-badge"),
      btnMap: document.getElementById("btn-map"),
      btnMusic: document.getElementById("btn-music"),
      btnSound: document.getElementById("btn-sound"),
      btnHome: document.getElementById("btn-home"),
      hudNutsBtn: document.getElementById("hud-nuts-btn"),
      hudCashBtn: document.getElementById("hud-cash-btn"),

      coachBar: document.getElementById("coach-bar"),
      coachText: document.getElementById("coach-text"),
      coachAction: document.getElementById("coach-action"),

      squirrelCard: document.getElementById("squirrel-card"),
      sqName: document.getElementById("sq-name"),
      sqPersonality: document.getElementById("sq-personality"),
      sqDirt: document.getElementById("sq-dirt"),
      sqSpeech: document.getElementById("sq-speech"),
      sqWishes: document.getElementById("sq-wishes"),

      stepBanner: document.getElementById("step-banner"),
      stepLabel: document.getElementById("step-label"),
      stepPercent: document.getElementById("step-percent"),
      stepProgressFill: document.getElementById("step-progress-fill"),
      stepHint: document.getElementById("step-hint"),

      stressCard: document.getElementById("stress-card"),
      stressFace: document.getElementById("stress-face"),
      stressFill: document.getElementById("stress-fill"),
      stressText: document.getElementById("stress-text"),
      stressWarning: document.getElementById("stress-warning"),

      paymentCard: document.getElementById("payment-card"),
      paymentTitle: document.getElementById("payment-title"),
      paymentTotal: document.getElementById("payment-total"),
      paymentQuote: document.getElementById("payment-quote"),
      paymentItems: document.getElementById("payment-items"),

      toast: document.getElementById("toast"),
      convertModal: document.getElementById("convert-modal"),
      convertCashPill: document.getElementById("convert-cash-pill"),
      btnCloseConvert: document.getElementById("btn-close-convert"),
      tabNuts: document.getElementById("tab-nuts"),
      tabTreasures: document.getElementById("tab-treasures"),
      tabNutsBadge: document.getElementById("tab-nuts-badge"),
      tabTreasuresBadge: document.getElementById("tab-treasures-badge"),
      convertFeedback: document.getElementById("convert-feedback"),
      convertBody: document.getElementById("convert-body"),

      shopModal: document.getElementById("shop-modal"),
      shopCashPill: document.getElementById("shop-cash-pill"),
      btnCloseShop: document.getElementById("btn-close-shop"),
      tabEquipment: document.getElementById("tab-equipment"),
      tabLocation: document.getElementById("tab-location"),
      shopFeedback: document.getElementById("shop-feedback"),
      shopBody: document.getElementById("shop-body"),

      businessModal: document.getElementById("business-modal"),
      bizBranchPill: document.getElementById("biz-branch-pill"),
      bizCashPill: document.getElementById("biz-cash-pill"),
      btnCloseBusiness: document.getElementById("btn-close-business"),
      tabBizOverview: document.getElementById("tab-biz-overview"),
      tabBizPricing: document.getElementById("tab-biz-pricing"),
      tabBizStaff: document.getElementById("tab-biz-staff"),
      tabBizAutomation: document.getElementById("tab-biz-automation"),
      tabBizBrand: document.getElementById("tab-biz-brand"),
      tabBizFranchises: document.getElementById("tab-biz-franchises"),
      tabBizLegacy: document.getElementById("tab-biz-legacy"),
      bizFeedback: document.getElementById("biz-feedback"),
      bizBody: document.getElementById("biz-body"),

      mapModal: document.getElementById("map-modal"),
      mapCashPill: document.getElementById("map-cash-pill"),
      btnCloseMap: document.getElementById("btn-close-map"),
      mapFeedback: document.getElementById("map-feedback"),
      mapBody: document.getElementById("map-body"),

      victoryModal: document.getElementById("victory-modal"),
      victoryStats: document.getElementById("victory-stats"),
      btnKeepPlaying: document.getElementById("btn-keep-playing"),
      btnVictoryHome: document.getElementById("btn-victory-home"),

      subtoolBar: document.getElementById("subtool-bar"),
      stepButtons: document.getElementById("step-buttons"),
    };
  }

  _buildStepButtons() {
    this.dom.stepButtons.innerHTML = "";
    this.stepButtonEls = new Map();

    for (const step of WASH_STEPS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "step-btn";
      btn.dataset.stepId = step.id;
      btn.innerHTML = `
        <span class="step-btn__num">${step.order + 1}</span>
        <span class="step-btn__icon">${step.icon}</span>
        <span class="step-btn__label">${step.label}</span>
      `;
      btn.addEventListener("click", () => this._handleStepButtonClick(step));
      this.dom.stepButtons.appendChild(btn);
      this.stepButtonEls.set(step.id, btn);
    }
  }

  _bindEvents() {
    this.dom.btnContinue.addEventListener("click", () => {
      this.sound.playClick();
      const loaded = loadSavedGame();
      if (loaded) {
        this._startGameplay(loaded);
      }
    });

    this.dom.btnNewGame.addEventListener("click", () => {
      this.sound.playClick();
      if (hasSavedGame()) {
        this.dom.confirmModal.classList.remove("hidden");
      } else {
        this._startFreshGame();
      }
    });

    this.dom.btnConfirmReset.addEventListener("click", () => {
      this.sound.playClick();
      this.dom.confirmModal.classList.add("hidden");
      clearSavedGame();
      this._startFreshGame();
    });

    this.dom.btnCancelReset.addEventListener("click", () => {
      this.sound.playClick();
      this.dom.confirmModal.classList.add("hidden");
    });

    this.dom.btnHome.addEventListener("click", () => {
      this.sound.playClick();
      saveGame(this.gameState);
      this._showTitleScreen();
    });

    // Browsers require a user gesture before starting Web Audio — unlock gently on first tap/click/key
    const unlockMusic = () => {
      this.music.unlockAndStart();
    };
    window.addEventListener("pointerdown", unlockMusic);
    window.addEventListener("keydown", unlockMusic);

    this.dom.btnTitleMusic.addEventListener("click", () => {
      this._toggleMusic();
    });

    this.dom.btnMusic.addEventListener("click", () => {
      this._toggleMusic();
    });

    this.dom.btnSound.addEventListener("click", () => {
      this.gameState.settings.soundEnabled = !this.gameState.settings.soundEnabled;
      this._syncMusicAndAudioUi();
      saveGame(this.gameState);
      if (this.gameState.settings.soundEnabled) {
        this.sound.playClick();
      }
    });

    this.dom.btnRefillShampoo.addEventListener("click", () => {
      const res = refillShampoo(this.gameState);
      if (res.kind === "paid") {
        this.sound.playCashRegister();
        this._showToast(
          `Refilled deluxe shampoo bottle (${res.uses} uses) for ${formatCents(res.costCents)}!`,
          2.6,
        );
      } else if (res.kind === "cheap_free") {
        this.sound.playStepDone();
        this._showToast(
          `Grabbed free cheap soap (+${res.uses} uses) so you can keep washing!`,
          2.8,
        );
      } else {
        this.sound.playStepDone();
        this._showToast("Refilled the worn pet shampoo bottle! Ready to lather up!", 2.4);
      }
      saveGame(this.gameState);
      this._updateHud();
    });

    this.dom.btnShop.addEventListener("click", () => {
      this.sound.playClick();
      const defaultTab = canBuyStorefront(this.gameState).ok ? "location" : "equipment";
      this._openShopModal(defaultTab);
    });

    this.dom.btnCloseShop.addEventListener("click", () => {
      this.sound.playClick();
      this._closeShopModal();
    });

    this.dom.shopModal.addEventListener("click", (e) => {
      if (e.target === this.dom.shopModal) {
        this._closeShopModal();
      }
    });

    this.dom.tabEquipment.addEventListener("click", () => {
      this.sound.playClick();
      this.shopTab = "equipment";
      this._renderShopModal();
    });

    this.dom.tabLocation.addEventListener("click", () => {
      this.sound.playClick();
      this.shopTab = "location";
      this._renderShopModal();
    });

    this.dom.btnBusiness.addEventListener("click", () => {
      this.sound.playClick();
      const next = getNextPhaseStatus(this.gameState);
      const tab = next.ready
        ? "overview"
        : getUnlockedPhase(this.gameState) >= 1
          ? this.bizTab
          : "overview";
      this._openBusinessModal(tab);
    });

    this.dom.btnCloseBusiness.addEventListener("click", () => {
      this.sound.playClick();
      this._closeBusinessModal();
    });

    this.dom.businessModal.addEventListener("click", (e) => {
      if (e.target === this.dom.businessModal) {
        this._closeBusinessModal();
      }
    });

    this.dom.tabBizOverview.addEventListener("click", () => {
      this.sound.playClick();
      this.bizTab = "overview";
      this._renderBusinessModal();
    });
    this.dom.tabBizPricing.addEventListener("click", () => {
      this.sound.playClick();
      this.bizTab = "pricing";
      this._renderBusinessModal();
    });
    this.dom.tabBizStaff.addEventListener("click", () => {
      this.sound.playClick();
      this.bizTab = "staff";
      this._renderBusinessModal();
    });
    this.dom.tabBizAutomation.addEventListener("click", () => {
      this.sound.playClick();
      this.bizTab = "automation";
      this._renderBusinessModal();
    });
    this.dom.tabBizBrand.addEventListener("click", () => {
      this.sound.playClick();
      this.bizTab = "brand";
      this._renderBusinessModal();
    });
    this.dom.tabBizFranchises.addEventListener("click", () => {
      this.sound.playClick();
      this.bizTab = "franchises";
      this._renderBusinessModal();
    });
    this.dom.tabBizLegacy.addEventListener("click", () => {
      this.sound.playClick();
      this.bizTab = "legacy";
      this._renderBusinessModal();
    });

    this.dom.btnKeepPlaying.addEventListener("click", () => {
      this.sound.playClick();
      this._closeAllModals();
    });
    this.dom.btnVictoryHome.addEventListener("click", () => {
      this.sound.playClick();
      saveGame(this.gameState);
      this._showTitleScreen();
    });
    this.dom.victoryModal.addEventListener("click", (e) => {
      if (e.target === this.dom.victoryModal) {
        this._closeAllModals();
      }
    });

    this.dom.btnMap.addEventListener("click", () => {
      this.sound.playClick();
      this._openMapModal();
    });
    this.dom.btnCloseMap.addEventListener("click", () => {
      this.sound.playClick();
      this._closeMapModal();
    });
    this.dom.mapModal.addEventListener("click", (e) => {
      if (e.target === this.dom.mapModal) {
        this._closeMapModal();
      }
    });

    this.dom.coachAction.addEventListener("click", () => {
      this.sound.playClick();
      this._handleCoachAction(this.currentCoachAction);
    });

    this.dom.btnConvert.addEventListener("click", () => {
      this.sound.playClick();
      const defaultTab =
        getTotalNutValue(this.gameState.wealth.nuts) === 0 &&
        this.gameState.wealth.knickKnacks.length > 0
          ? "treasures"
          : "nuts";
      this._openConvertModal(defaultTab);
    });

    this.dom.hudNutsBtn.addEventListener("click", () => {
      this.sound.playClick();
      this._openConvertModal("nuts");
    });

    this.dom.hudCashBtn.addEventListener("click", () => {
      this.sound.playClick();
      this._openConvertModal("treasures");
    });

    this.dom.btnCloseConvert.addEventListener("click", () => {
      this.sound.playClick();
      this._closeConvertModal();
    });

    this.dom.convertModal.addEventListener("click", (e) => {
      if (e.target === this.dom.convertModal) {
        this._closeConvertModal();
      }
    });

    this.dom.tabNuts.addEventListener("click", () => {
      this.sound.playClick();
      this.convertTab = "nuts";
      this._renderConvertModal();
    });

    this.dom.tabTreasures.addEventListener("click", () => {
      this.sound.playClick();
      this.convertTab = "treasures";
      this._renderConvertModal();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this._closeAllModals();
      }
    });
  }

  _toggleMusic() {
    this.gameState.settings.musicEnabled = !this.gameState.settings.musicEnabled;
    this._syncMusicAndAudioUi();
    if (this.gameState.settings.musicEnabled) {
      this.music.unlockAndStart();
    }
    if (this.mode === "playing") {
      saveGame(this.gameState);
    } else if (hasSavedGame()) {
      const saved = loadSavedGame();
      if (saved) {
        saved.settings.musicEnabled = this.gameState.settings.musicEnabled;
        saveGame(saved);
      }
    }
    this.sound.playClick();
  }

  _syncMusicAndAudioUi() {
    const sfxOn = this.gameState.settings.soundEnabled !== false;
    const musicOn = this.gameState.settings.musicEnabled !== false;

    this.sound.setEnabled(sfxOn);
    this.music.setEnabled(musicOn);

    this.dom.btnSound.textContent = sfxOn ? "🔊" : "🔇";
    this.dom.btnSound.classList.toggle("icon-btn--muted", !sfxOn);

    this.dom.btnMusic.textContent = musicOn ? "🎵" : "🎵";
    this.dom.btnMusic.classList.toggle("icon-btn--muted", !musicOn);
    this.dom.btnTitleMusic.textContent = musicOn ? "🎵 Music: On" : "🔇 Music: Off";
  }

  _syncMusicTheme() {
    if (this.mode === "title") {
      this.music.setTheme("title");
    } else if (hasStorefront(this.gameState)) {
      this.music.setTheme("salon");
    } else {
      this.music.setTheme("backyard");
    }
  }

  _refreshTitleScreen() {
    const saved = loadSavedGame();
    if (saved) {
      this.gameState.settings.musicEnabled = saved.settings.musicEnabled;
      this.gameState.settings.soundEnabled = saved.settings.soundEnabled;
      this._syncMusicAndAudioUi();
      this.dom.btnContinue.disabled = false;
      const nutVal = getTotalNutValue(saved.wealth.nuts);
      this.dom.saveSummary.textContent =
        `Saved Wash: ${saved.stats.squirrelsWashed} squirrel${saved.stats.squirrelsWashed === 1 ? "" : "s"} washed · ${nutVal} nut value · ${formatCents(saved.wealth.cashCents)} cash`;
    } else {
      this.dom.btnContinue.disabled = true;
      this.dom.saveSummary.textContent =
        "Start your backyard squirrel wash and earn your first nuts!";
    }
    this._syncMusicTheme();
  }

  _showTitleScreen() {
    this.mode = "title";
    this._closeAllModals();
    this.dom.paymentCard.classList.add("hidden");
    this.dom.gameScreen.classList.remove("screen--active");
    this.dom.titleScreen.classList.add("screen--active");
    this._refreshTitleScreen();
  }

  _startFreshGame() {
    const musicPref = this.gameState.settings.musicEnabled;
    const soundPref = this.gameState.settings.soundEnabled;
    const fresh = createInitialGameState();
    fresh.settings.musicEnabled = musicPref;
    fresh.settings.soundEnabled = soundPref;
    saveGame(fresh);
    this._startGameplay(fresh);
  }

  _startGameplay(state) {
    this.gameState = state;
    this.mode = "playing";
    this._syncMusicAndAudioUi();
    this._syncMusicTheme();
    this.music.unlockAndStart();

    this.dom.titleScreen.classList.remove("screen--active");
    this.dom.gameScreen.classList.add("screen--active");
    this._closeAllModals();
    this.dom.paymentCard.classList.add("hidden");

    // Seed initial waiting line and let the first squirrel walk right into the tub!
    this.queue = [];
    this.session = null;
    this.enteringSquirrel = null;
    this.arrivalTimer = 0;
    this.paymentTimer = 0;
    this.bizRuntime = {
      staffTimer: 0,
      staffProgress: 0,
      tunnelTimer: 0,
      tunnelProgress: 0,
      remoteTimers: {},
      brandTimer: 0,
      franchiseTimer: 0,
    };
    this.washScene.enterAnim = null;
    this.washScene.exitAnim = null;
    this.washScene.spookAnim = null;

    this._enqueueNewSquirrel();
    this._enqueueNewSquirrel();
    this._welcomeNextSquirrel();
    this._updateHud();
  }

  _usedNames() {
    const used = new Set(this.queue.map((s) => s.name));
    if (this.session?.squirrel) {
      used.add(this.session.squirrel.name);
    }
    if (this.enteringSquirrel) {
      used.add(this.enteringSquirrel.name);
    }
    return used;
  }

  _enqueueNewSquirrel({ checkDemand = false } = {}) {
    const maxQueue = hasStorefront(this.gameState) ? STOREFRONT_CONFIG.maxQueueSize : 4;
    if (this.queue.length >= maxQueue) return;

    // Phase 1 Supply & Demand: if Wash Price is too high for Shop Stars, some squirrels walk past!
    if (checkDemand && hasStorefront(this.gameState) && getUnlockedPhase(this.gameState) >= 1) {
      const demand = getBranchDemandInfo(this.gameState);
      if (Math.random() > demand.acceptRate) {
        this.washScene.triggerFloatingNote(
          `"${demand.price} Nuts? Too pricey!" 🌰`,
          705,
          155,
          "#c1121f",
        );
        return;
      }
    }

    const spawnedBefore = this.gameState.stats.totalSquirrelsSpawned;
    const squirrel = generateSquirrel(
      Math.random,
      this._usedNames(),
      spawnedBefore,
      getChezSpawnMultiplier(this.gameState),
    );
    this.gameState.stats.totalSquirrelsSpawned = spawnedBefore + 1;
    this.queue.push(squirrel);
  }

  _welcomeNextSquirrel() {
    if (this.enteringSquirrel || this.session) return;
    if (this.queue.length === 0) {
      this._enqueueNewSquirrel();
    }
    const next = this.queue.shift();
    this.enteringSquirrel = next;
    this._updateSquirrelCard(next);
    this._updateStepUi();
    this._updateStressUi("calm");

    this.washScene.startSquirrelEnter(next, (arrived) => {
      if (this.mode !== "playing") return;
      this.enteringSquirrel = null;
      this.session = createWashSession(arrived);
      this._updateSquirrelCard(arrived);
      this._updateStepUi();
      this._updateStressUi("calm");
    });
  }

  _handlePointerUp() {
    if (!this.session || !this.session.pendingNextStep) return;
    if (advancePendingStep(this.session)) {
      this.sound.playClick();
      this._updateStepUi();
    }
  }

  _handleStepButtonClick(step) {
    if (!this.session || this.session.completed || this.session.spooked) return;
    if (this.session.pendingNextStep) {
      advancePendingStep(this.session);
      this.sound.playClick();
      this._updateStepUi();
      return;
    }

    const current = getCurrentStep(this.session);
    if (!current) return;

    this.sound.playClick();
    if (step.order < current.order) {
      this._showToast(`Already finished ${step.label}! Now let's do ${current.label}.`, 2.0);
    } else if (step.order > current.order) {
      this._showToast(
        `First let's ${current.label.toLowerCase()} ${this.session.squirrel.name}!`,
        2.1,
      );
    }
  }

  _showToast(message, durationSeconds = 2.6) {
    this.dom.paymentCard.classList.add("hidden");
    this.paymentTimer = 0;
    this.dom.toast.textContent = message;
    this.dom.toast.classList.remove("hidden");
    this.toastTimer = durationSeconds;
  }

  _showPaymentCard(squirrel, reward) {
    this.dom.toast.classList.add("hidden");
    this.toastTimer = 0;

    const isDiamond = Boolean(reward.foundKnickKnack?.isRareJewelry);
    this.dom.paymentCard.classList.toggle("payment-card--vip", isDiamond);
    this.dom.paymentTitle.textContent = isDiamond
      ? `💎 VIP Payment from ${squirrel.name}!`
      : `💰 ${squirrel.name} Paid!`;
    this.dom.paymentTotal.textContent = `+${reward.nutValueEarned} Nut Value`;
    this.dom.paymentQuote.textContent = `"${squirrel.personality.thanks}"`;

    const chips = [];
    for (const [id, count] of Object.entries(reward.nutsEarned)) {
      if (count <= 0) continue;
      const nt = NUT_TYPES[id];
      const label = count === 1 ? nt.name : nt.plural;
      chips.push(`<span class="payment-chip">🌰 ${count} ${label}</span>`);
    }

    for (const wish of reward.matchedWishes || []) {
      chips.push(
        `<span class="payment-chip payment-chip--bonus">✅ ${wish.icon} ${wish.label} (+1 Nut!)</span>`,
      );
    }

    if (reward.stylerBonus > 0) {
      chips.push(
        `<span class="payment-chip payment-chip--bonus">✨ Salon Styling (+${reward.stylerBonus} Nut!)</span>`,
      );
    }

    if (reward.storefrontBonus > 0) {
      chips.push(
        `<span class="payment-chip payment-chip--bonus">🏠 Storefront Salon (+${reward.storefrontBonus} Nut!)</span>`,
      );
    }

    if (reward.brandBonus > 0) {
      chips.push(
        `<span class="payment-chip payment-chip--bonus">⭐ Brand TV Ad (+${reward.brandBonus} Nut!)</span>`,
      );
    }

    if (reward.foundKnickKnack) {
      const k = reward.foundKnickKnack;
      if (reward.autoSoldTreasureCents > 0 && !k.directCash) {
        chips.push(
          `<span class="payment-chip ${k.isRareJewelry ? "payment-chip--diamond" : "payment-chip--bonus"}">🤖 Auto-Sold ${k.icon} ${k.name} → +${formatCents(reward.autoSoldTreasureCents)} Cash!</span>`,
        );
      } else if (k.isRareJewelry) {
        chips.push(
          `<span class="payment-chip payment-chip--diamond">${k.icon} ${k.name} (${formatCents(k.cents)} Valuable Treasure!)</span>`,
        );
      } else if (k.directCash) {
        chips.push(
          `<span class="payment-chip payment-chip--treasure">${k.icon} ${k.name} (+${formatCents(k.cents)} Cash!)</span>`,
        );
      } else {
        chips.push(
          `<span class="payment-chip payment-chip--treasure">${k.icon} ${k.name} (${formatCents(k.cents)} Trinket!)</span>`,
        );
      }
    }

    if (reward.autoSoldCents > 0) {
      chips.push(
        `<span class="payment-chip payment-chip--bonus">🤖 Auto-Sold Nuts → +${formatCents(reward.autoSoldCents)} Cash!</span>`,
      );
    }

    this.dom.paymentItems.innerHTML = chips.join("");
    this.dom.paymentCard.classList.remove("hidden");
    this.paymentTimer = isDiamond ? 7.5 : 5.5;
  }

  _closeAllModals() {
    this.dom.convertModal.classList.add("hidden");
    this.dom.shopModal.classList.add("hidden");
    this.dom.businessModal.classList.add("hidden");
    this.dom.mapModal.classList.add("hidden");
    this.dom.victoryModal.classList.add("hidden");
  }

  _handleCoachAction(target) {
    if (!target) return;
    if (target === "map") {
      this._openMapModal();
      return;
    }
    if (target === "victory") {
      this._openVictoryModal();
      return;
    }
    const [modal, tab] = target.split(":");
    if (modal === "convert") {
      this._openConvertModal(tab || "nuts");
    } else if (modal === "shop") {
      this._openShopModal(tab || "equipment");
    } else if (modal === "business") {
      this._openBusinessModal(tab || "overview");
    }
  }

  _openConvertModal(tab = "nuts") {
    this._closeAllModals();
    this.convertTab = tab;
    this.washScene.pointer.down = false;
    this.dom.convertFeedback.classList.add("hidden");
    this.dom.convertModal.classList.remove("hidden");
    this._renderConvertModal();
  }

  _closeConvertModal() {
    this.dom.convertModal.classList.add("hidden");
  }

  _openShopModal(tab = "equipment") {
    this._closeAllModals();
    this.shopTab = tab;
    this.washScene.pointer.down = false;
    this.dom.shopFeedback.classList.add("hidden");
    this.dom.shopModal.classList.remove("hidden");
    this._renderShopModal();
  }

  _closeShopModal() {
    this.dom.shopModal.classList.add("hidden");
  }

  _openBusinessModal(tab = "overview") {
    this._closeAllModals();
    const phase = getUnlockedPhase(this.gameState);
    if (
      (tab === "pricing" && phase < 1) ||
      (tab === "staff" && phase < 2) ||
      (tab === "automation" && phase < 3) ||
      (tab === "brand" && phase < 5) ||
      (tab === "franchises" && phase < 6) ||
      (tab === "legacy" && phase < 7)
    ) {
      this.bizTab = "overview";
    } else {
      this.bizTab = tab;
    }
    this.washScene.pointer.down = false;
    this.dom.bizFeedback.classList.add("hidden");
    this.dom.businessModal.classList.remove("hidden");
    this._renderBusinessModal();
  }

  _closeBusinessModal() {
    this.dom.businessModal.classList.add("hidden");
  }

  _showBizFeedback(message) {
    this.dom.bizFeedback.textContent = message;
    this.dom.bizFeedback.classList.remove("hidden");
  }

  _openMapModal() {
    this._closeAllModals();
    this.washScene.pointer.down = false;
    this.dom.mapFeedback.classList.add("hidden");
    this.dom.mapModal.classList.remove("hidden");
    this._renderMapModal();
  }

  _closeMapModal() {
    this.dom.mapModal.classList.add("hidden");
  }

  _showMapFeedback(message) {
    this.dom.mapFeedback.textContent = message;
    this.dom.mapFeedback.classList.remove("hidden");
  }

  _renderBusinessModal() {
    const phase = getUnlockedPhase(this.gameState);
    const branchCfg = getActiveBranchConfig(this.gameState);
    this.dom.bizBranchPill.textContent = `${branchCfg.icon} ${branchCfg.name}`;
    this.dom.bizCashPill.textContent = `Cash: ${formatCents(this.gameState.wealth.cashCents)}`;

    // Progressively reveal tabs only after the user chooses to unlock each phase!
    this.dom.tabBizPricing.classList.toggle("hidden", phase < 1);
    this.dom.tabBizStaff.classList.toggle("hidden", phase < 2);
    this.dom.tabBizAutomation.classList.toggle("hidden", phase < 3);
    this.dom.tabBizBrand.classList.toggle("hidden", phase < 5);
    this.dom.tabBizFranchises.classList.toggle("hidden", phase < 6);
    this.dom.tabBizLegacy.classList.toggle("hidden", phase < 7);

    this.dom.tabBizOverview.classList.toggle("convert-tab--active", this.bizTab === "overview");
    this.dom.tabBizPricing.classList.toggle("convert-tab--active", this.bizTab === "pricing");
    this.dom.tabBizStaff.classList.toggle("convert-tab--active", this.bizTab === "staff");
    this.dom.tabBizAutomation.classList.toggle(
      "convert-tab--active",
      this.bizTab === "automation",
    );
    this.dom.tabBizBrand.classList.toggle("convert-tab--active", this.bizTab === "brand");
    this.dom.tabBizFranchises.classList.toggle(
      "convert-tab--active",
      this.bizTab === "franchises",
    );
    this.dom.tabBizLegacy.classList.toggle("convert-tab--active", this.bizTab === "legacy");

    if (this.bizTab === "pricing" && phase >= 1) {
      this._renderBizPricingTab();
    } else if (this.bizTab === "staff" && phase >= 2) {
      this._renderBizStaffTab();
    } else if (this.bizTab === "automation" && phase >= 3) {
      this._renderBizAutomationTab();
    } else if (this.bizTab === "brand" && phase >= 5) {
      this._renderBizBrandTab();
    } else if (this.bizTab === "franchises" && phase >= 6) {
      this._renderBizFranchisesTab();
    } else if (this.bizTab === "legacy" && phase >= 7) {
      this._renderBizLegacyTab();
    } else {
      this._renderBizOverviewTab();
    }
  }

  _renderBizOverviewTab() {
    const phase = getUnlockedPhase(this.gameState);
    const nextStatus = getNextPhaseStatus(this.gameState);

    let nextHtml = "";
    if (nextStatus.available && nextStatus.nextPhase) {
      const np = nextStatus.nextPhase;
      const reqRows = nextStatus.requirements
        .map(
          (r) => `
          <div class="check-row ${r.done ? "check-row--done" : ""}">
            <span>${r.done ? "✅" : "⬜"} ${r.label}</span>
            <span>${r.progress}</span>
          </div>`,
        )
        .join("");

      const costText =
        np.unlockCostCents > 0 ? ` (${formatCents(np.unlockCostCents)})` : " (Free!)";
      nextHtml = `
        <div class="outlet-box outlet-box--upgrade">
          <div class="outlet-header">
            <span class="outlet-title">🚀 Next Step: ${np.icon} ${np.title}</span>
            <span class="outlet-rate">${nextStatus.ready ? "READY!" : "In Progress"}</span>
          </div>
          <p class="outlet-desc">${np.unlockSummary}</p>
          ${reqRows ? `<div class="upgrade-checklist">${reqRows}</div>` : ""}
          <button
            id="btn-unlock-next-phase"
            type="button"
            class="convert-action-btn convert-action-btn--sell"
            ${nextStatus.ready ? "" : "disabled"}
          >
            ${nextStatus.ready ? `🎉 Unlock ${np.title}${costText}` : "Complete goals above to unlock!"}
          </button>
        </div>
      `;
    } else if (phase >= 7) {
      nextHtml = `
        <div class="outlet-box outlet-box--max">
          <div class="outlet-header">
            <span class="outlet-title">🏆 All 7 Business Phases Unlocked!</span>
            <span class="outlet-rate">Squirrel Wash Legend</span>
          </div>
          <p class="outlet-desc">
            You grew from a backyard tub all the way to a worldwide Squirrel Wash Empire! Visit the Legacy tab to fund community landmarks &amp; view your Golden Acorn Trophy.
          </p>
        </div>
      `;
    }

    const lessonsHtml = BUSINESS_PHASES.map((p) => {
      const unlocked = phase >= p.phase;
      return `
        <div class="outlet-box ${unlocked ? "outlet-box--max" : ""}">
          <div class="outlet-header">
            <span class="outlet-title">${unlocked ? "✅" : "🔒"} ${p.icon} ${p.title}</span>
            <span class="outlet-rate">${unlocked ? "Unlocked" : "Upcoming"}</span>
          </div>
          ${unlocked ? `<div class="lesson-box">📘 ${p.lesson}</div>` : `<p class="outlet-desc">${p.unlockSummary}</p>`}
        </div>
      `;
    }).join("");

    this.dom.bizBody.innerHTML = `${nextHtml}${lessonsHtml}`;

    const unlockBtn = document.getElementById("btn-unlock-next-phase");
    if (unlockBtn) {
      unlockBtn.addEventListener("click", () => {
        const res = unlockNextBusinessPhase(this.gameState);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          this._showBizFeedback(
            `🎉 Unlocked ${res.phase.icon} ${res.phase.title}! ${res.phase.lesson}`,
          );
          if (res.phase.phase === 1) this.bizTab = "pricing";
          else if (res.phase.phase === 2) this.bizTab = "staff";
          else if (res.phase.phase === 3) this.bizTab = "automation";
          else if (res.phase.phase === 4) {
            this._openMapModal();
            this._showMapFeedback(
              `🎉 Welcome to the Squirrelville Town Map! ${res.phase.lesson}`,
            );
            return;
          } else if (res.phase.phase === 5) {
            this.bizTab = "brand";
          } else if (res.phase.phase === 6) {
            this.bizTab = "franchises";
          } else if (res.phase.phase === 7) {
            this.bizTab = "legacy";
          }
          this._renderBusinessModal();
        }
      });
    }
  }

  _renderBizPricingTab() {
    const branchCfg = getActiveBranchConfig(this.gameState);
    const branch = getActiveBranchState(this.gameState);
    const demand = getBranchDemandInfo(this.gameState);
    const phaseInfo = BUSINESS_PHASES[0];

    const decorCards = SALON_DECOR_UPGRADES.map((d) => {
      const owned = branch.decor.includes(d.id);
      if (owned) {
        return `
          <div class="outlet-box outlet-box--max">
            <div class="outlet-header">
              <span class="outlet-title">✅ ${d.icon} ${d.name}</span>
              <span class="outlet-rate">+${d.starBonus}★ Owned</span>
            </div>
            <p class="outlet-desc">${d.description}</p>
          </div>
        `;
      }
      const canAfford = this.gameState.wealth.cashCents >= d.costCents;
      return `
        <div class="outlet-box outlet-box--upgrade">
          <div class="outlet-header">
            <span class="outlet-title">${d.icon} ${d.name}</span>
            <span class="outlet-rate">+${d.starBonus}★ Quality</span>
          </div>
          <p class="outlet-desc">${d.description}</p>
          <div class="convert-action-row">
            <span class="stash-note">${canAfford ? "Ready to decorate!" : `Need ${formatCents(d.costCents - this.gameState.wealth.cashCents)} more`}</span>
            <button
              type="button"
              class="convert-action-btn convert-action-btn--upgrade"
              data-decor-id="${d.id}"
              ${canAfford ? "" : "disabled"}
            >
              Buy (${formatCents(d.costCents)})
            </button>
          </div>
        </div>
      `;
    }).join("");

    this.dom.bizBody.innerHTML = `
      <div class="lesson-box">📘 ${phaseInfo.lesson}</div>
      <div class="outlet-box">
        <div class="outlet-header">
          <span class="outlet-title">🏷️ ${branchCfg.name} Menu Price</span>
          <span class="outlet-rate">⭐ ${demand.stars} / 5.0 Stars · Fair: ~${demand.fairPrice} Nuts</span>
        </div>
        <div class="price-controls">
          <div class="price-stepper">
            <button id="btn-price-down" class="icon-btn" type="button" ${demand.price <= 2 ? "disabled" : ""}>➖</button>
            <span class="price-value">${demand.price} 🌰</span>
            <button id="btn-price-up" class="icon-btn" type="button" ${demand.price >= 12 ? "disabled" : ""}>➕</button>
          </div>
          <span class="buzz-pill buzz-pill--${demand.buzzMood}">${demand.buzzLabel}</span>
        </div>
        <p class="outlet-desc">
          Market type: <strong>${branchCfg.marketType}</strong>. Raise Stars with salon decor so squirrels gladly pay higher nut prices!
        </p>
      </div>
      ${decorCards}
    `;

    document.getElementById("btn-price-down")?.addEventListener("click", () => {
      if (setBranchPrice(this.gameState, demand.price - 1)) {
        this.sound.playClick();
        saveGame(this.gameState);
        this._updateHud();
        this._renderBusinessModal();
      }
    });
    document.getElementById("btn-price-up")?.addEventListener("click", () => {
      if (setBranchPrice(this.gameState, demand.price + 1)) {
        this.sound.playClick();
        saveGame(this.gameState);
        this._updateHud();
        this._renderBusinessModal();
      }
    });

    for (const btn of this.dom.bizBody.querySelectorAll("[data-decor-id]")) {
      btn.addEventListener("click", () => {
        const res = buyBranchDecor(this.gameState, btn.dataset.decorId);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          this._showBizFeedback(
            `Decorated ${branchCfg.name} with ${res.decor.icon} ${res.decor.name}! Shop quality is now ${getBranchQualityStars(this.gameState)}★!`,
          );
          this._renderBusinessModal();
        }
      });
    }
  }

  _renderBizStaffTab() {
    const branchCfg = getActiveBranchConfig(this.gameState);
    const branch = getActiveBranchState(this.gameState);
    const speeds = getBranchAutomationSpeeds(this.gameState);
    const phaseInfo = BUSINESS_PHASES[1];

    const staffCards = STAFF_CATALOG.map((st) => {
      const hired = branch.staffIds.includes(st.id);
      if (hired) {
        return `
          <div class="outlet-box outlet-box--max">
            <div class="outlet-header">
              <span class="outlet-title">✅ ${st.icon} ${st.name}</span>
              <span class="outlet-rate">Working at ${branchCfg.name}!</span>
            </div>
            <p class="outlet-desc">${st.description}</p>
          </div>
        `;
      }
      const canAfford = this.gameState.wealth.cashCents >= st.costCents;
      return `
        <div class="outlet-box outlet-box--upgrade">
          <div class="outlet-header">
            <span class="outlet-title">${st.icon} ${st.name}</span>
            <span class="outlet-rate">${st.role === "washer" ? "Works Tub #2" : "Front Desk"}</span>
          </div>
          <p class="outlet-desc">${st.description}</p>
          <div class="convert-action-row">
            <span class="stash-note">${canAfford ? "Ready to hire!" : `Need ${formatCents(st.costCents - this.gameState.wealth.cashCents)} more`}</span>
            <button
              type="button"
              class="convert-action-btn convert-action-btn--upgrade"
              data-staff-id="${st.id}"
              ${canAfford ? "" : "disabled"}
            >
              Hire (${formatCents(st.costCents)})
            </button>
          </div>
        </div>
      `;
    }).join("");

    const trainCost = getStaffTrainingCostCents(branch);
    let trainingHtml = "";
    if (trainCost !== null) {
      const canTrain = this.gameState.wealth.cashCents >= trainCost;
      trainingHtml = `
        <div class="outlet-box outlet-box--upgrade">
          <div class="outlet-header">
            <span class="outlet-title">🎓 Staff Training (Lv.${branch.trainingLevel} → Lv.${branch.trainingLevel + 1})</span>
            <span class="outlet-rate">+20% Speed &amp; Better Wishes</span>
          </div>
          <p class="outlet-desc">Teach your helpers faster scrubbing &amp; wish-matching tricks!</p>
          <div class="convert-action-row">
            <span class="stash-note">
              ${speeds.staffCycleSeconds ? `Current Tub #2 pace: ~${speeds.staffCycleSeconds.toFixed(1)}s/wash` : "Hire a Wash Helper to activate Tub #2!"}
            </span>
            <button
              id="btn-train-staff"
              type="button"
              class="convert-action-btn convert-action-btn--upgrade"
              ${canTrain ? "" : "disabled"}
            >
              Train (${formatCents(trainCost)})
            </button>
          </div>
        </div>
      `;
    } else {
      trainingHtml = `
        <div class="outlet-box outlet-box--max">
          <div class="outlet-header">
            <span class="outlet-title">🎓 Master-Trained Team (Max Lv.${STAFF_TRAINING_CONFIG.maxLevel})</span>
            <span class="outlet-rate">~${(speeds.staffCycleSeconds || 0).toFixed(1)}s/wash</span>
          </div>
          <p class="outlet-desc">Your staff are top-notch squirrel groomers!</p>
        </div>
      `;
    }

    this.dom.bizBody.innerHTML = `
      <div class="lesson-box">📘 ${phaseInfo.lesson}</div>
      ${staffCards}
      ${trainingHtml}
    `;

    for (const btn of this.dom.bizBody.querySelectorAll("[data-staff-id]")) {
      btn.addEventListener("click", () => {
        const res = hireStaff(this.gameState, btn.dataset.staffId);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          this._showBizFeedback(
            `Hired ${res.staff.icon} ${res.staff.name}! Watch Tub #2 come to life!`,
          );
          this._renderBusinessModal();
        }
      });
    }

    document.getElementById("btn-train-staff")?.addEventListener("click", () => {
      const res = trainBranchStaff(this.gameState);
      if (res.ok) {
        this.sound.playUpgradeFanfare();
        saveGame(this.gameState);
        this._updateHud();
        this._showBizFeedback(`🎓 Staff trained to Level ${res.level}! Faster washes & more wish bonuses!`);
        this._renderBusinessModal();
      }
    });
  }

  _renderBizAutomationTab() {
    const branchCfg = getActiveBranchConfig(this.gameState);
    const branch = getActiveBranchState(this.gameState);
    const speeds = getBranchAutomationSpeeds(this.gameState);
    const phaseInfo = BUSINESS_PHASES[2];

    const modulesHtml = TUNNEL_MODULES.map((mod, idx) => {
      const owned = branch.tunnelModules > idx;
      const isNext = branch.tunnelModules === idx;
      if (owned) {
        return `
          <div class="outlet-box outlet-box--max">
            <div class="outlet-header">
              <span class="outlet-title">✅ Module ${idx + 1}: ${mod.icon} ${mod.name}</span>
              <span class="outlet-rate">Installed!</span>
            </div>
            <p class="outlet-desc">${mod.description}</p>
          </div>
        `;
      }
      if (isNext) {
        const canAfford = this.gameState.wealth.cashCents >= mod.costCents;
        return `
          <div class="outlet-box outlet-box--upgrade">
            <div class="outlet-header">
              <span class="outlet-title">Module ${idx + 1}: ${mod.icon} ${mod.name}</span>
              <span class="outlet-rate">${mod.cycleSeconds}s cycle</span>
            </div>
            <p class="outlet-desc">${mod.description}</p>
            <div class="convert-action-row">
              <span class="stash-note">${canAfford ? "Ready to build!" : `Need ${formatCents(mod.costCents - this.gameState.wealth.cashCents)} more`}</span>
              <button
                id="btn-buy-tunnel"
                type="button"
                class="convert-action-btn convert-action-btn--sell"
                ${canAfford ? "" : "disabled"}
              >
                ⚙️ Build Module (${formatCents(mod.costCents)})
              </button>
            </div>
          </div>
        `;
      }
      return `
        <div class="outlet-box">
          <div class="outlet-header">
            <span class="outlet-title">🔒 Module ${idx + 1}: ${mod.icon} ${mod.name}</span>
            <span class="outlet-rate">${formatCents(mod.costCents)}</span>
          </div>
          <p class="outlet-desc">${mod.description}</p>
        </div>
      `;
    }).join("");

    const statusLine = speeds.hasTunnel
      ? `⚙️ Active Tunnel at ${branchCfg.name}: Lv.${branch.tunnelModules}/4 (~${speeds.tunnelCycleSeconds.toFixed(1)}s per squirrel). You can still hand-wash VIPs like Chez in Tub #1 anytime!`
      : `Build Module 1 to install your drive-through Automated Squirrel-Wash Tunnel at ${branchCfg.name}!`;

    this.dom.bizBody.innerHTML = `
      <div class="lesson-box">📘 ${phaseInfo.lesson}</div>
      <p class="stash-note">${statusLine}</p>
      ${modulesHtml}
    `;

    document.getElementById("btn-buy-tunnel")?.addEventListener("click", () => {
      const res = buyTunnelModule(this.gameState);
      if (res.ok) {
        this.sound.playUpgradeFanfare();
        saveGame(this.gameState);
        this._updateHud();
        this._showBizFeedback(
          `⚙️ Built ${res.module.icon} ${res.module.name}! Squirrels are zooming through your Automated Wash Tunnel!`,
        );
        this._renderBusinessModal();
      }
    });
  }

  _renderBizBrandTab() {
    const phaseInfo = BUSINESS_PHASES[4];
    const passiveCents = getBrandPassiveCentsPer5s(this.gameState);

    const factoryCards = SUPPLY_CHAIN_FACTORIES.map((f) => {
      const built = hasSupplyFactory(this.gameState, f.id);
      if (built) {
        return `
          <div class="outlet-box outlet-box--max">
            <div class="outlet-header">
              <span class="outlet-title">✅ ${f.icon} ${f.name}</span>
              <span class="outlet-rate">+${formatCents(f.passiveCentsPer5s)} / 5s</span>
            </div>
            <p class="outlet-desc">${f.description}</p>
          </div>
        `;
      }
      const canAfford = this.gameState.wealth.cashCents >= f.costCents;
      return `
        <div class="outlet-box outlet-box--upgrade">
          <div class="outlet-header">
            <span class="outlet-title">${f.icon} ${f.name}</span>
            <span class="outlet-rate">Supply Chain Factory</span>
          </div>
          <p class="outlet-desc">${f.description}</p>
          <div class="convert-action-row">
            <span class="stash-note">${canAfford ? "Ready to build!" : `Need ${formatCents(f.costCents - this.gameState.wealth.cashCents)} more`}</span>
            <button
              type="button"
              class="convert-action-btn convert-action-btn--sell"
              data-factory-id="${f.id}"
              ${canAfford ? "" : "disabled"}
            >
              🏭 Build Factory (${formatCents(f.costCents)})
            </button>
          </div>
        </div>
      `;
    }).join("");

    const campaignCards = MARKETING_CAMPAIGNS.map((c) => {
      const active = hasBrandCampaign(this.gameState, c.id);
      if (active) {
        return `
          <div class="outlet-box outlet-box--max">
            <div class="outlet-header">
              <span class="outlet-title">✅ ${c.icon} ${c.name}</span>
              <span class="outlet-rate">Active Everywhere!</span>
            </div>
            <p class="outlet-desc">${c.description}</p>
          </div>
        `;
      }
      const canAfford = this.gameState.wealth.cashCents >= c.costCents;
      return `
        <div class="outlet-box outlet-box--upgrade">
          <div class="outlet-header">
            <span class="outlet-title">${c.icon} ${c.name}</span>
            <span class="outlet-rate">Brand Marketing</span>
          </div>
          <p class="outlet-desc">${c.description}</p>
          <div class="convert-action-row">
            <span class="stash-note">${canAfford ? "Ready to launch!" : `Need ${formatCents(c.costCents - this.gameState.wealth.cashCents)} more`}</span>
            <button
              type="button"
              class="convert-action-btn convert-action-btn--upgrade"
              data-campaign-id="${c.id}"
              ${canAfford ? "" : "disabled"}
            >
              📣 Launch (${formatCents(c.costCents)})
            </button>
          </div>
        </div>
      `;
    }).join("");

    const passiveSummary =
      passiveCents > 0
        ? `🏭 Active Supply Chain Retail Income: <strong>+${formatCents(passiveCents)} every 5 seconds</strong>!`
        : "Build your own Soap Factory & Snack Co. to cut supply costs and earn steady retail cash!";

    this.dom.bizBody.innerHTML = `
      <div class="lesson-box">📘 ${phaseInfo.lesson}</div>
      <p class="stash-note">${passiveSummary}</p>
      ${factoryCards}
      ${campaignCards}
    `;

    for (const btn of this.dom.bizBody.querySelectorAll("[data-factory-id]")) {
      btn.addEventListener("click", () => {
        const res = buildSupplyFactory(this.gameState, btn.dataset.factoryId);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          this._showBizFeedback(
            `🏭 Opened ${res.factory.icon} ${res.factory.name}! Retail profits are rolling in!`,
          );
          this._renderBusinessModal();
        }
      });
    }

    for (const btn of this.dom.bizBody.querySelectorAll("[data-campaign-id]")) {
      btn.addEventListener("click", () => {
        const res = launchMarketingCampaign(this.gameState, btn.dataset.campaignId);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          this._showBizFeedback(
            `📣 Launched ${res.campaign.icon} ${res.campaign.name}! Every Squirrelville shop just got a boost!`,
          );
          this._renderBusinessModal();
        }
      });
    }
  }

  _renderBizFranchisesTab() {
    const phaseInfo = BUSINESS_PHASES[5];
    const royaltyCents = getFranchiseRoyaltiesPer5s(this.gameState);
    const mult = getFranchiseRoyaltyMultiplier(this.gameState);

    const franchiseCards = REGIONAL_FRANCHISES.map((f) => {
      const owned = hasFranchise(this.gameState, f.id);
      const effectiveCents = Math.round(f.royaltyCentsPer5s * mult);
      if (owned) {
        return `
          <div class="outlet-box outlet-box--max">
            <div class="outlet-header">
              <span class="outlet-title">✅ ${f.icon} ${f.name}</span>
              <span class="outlet-rate">+${formatCents(effectiveCents)} / 5s</span>
            </div>
            <p class="outlet-desc">${f.description}</p>
          </div>
        `;
      }
      const canAfford = this.gameState.wealth.cashCents >= f.costCents;
      return `
        <div class="outlet-box outlet-box--upgrade">
          <div class="outlet-header">
            <span class="outlet-title">${f.icon} ${f.name}</span>
            <span class="outlet-rate">+${formatCents(effectiveCents)} / 5s royalties</span>
          </div>
          <p class="outlet-desc">${f.description}</p>
          <div class="convert-action-row">
            <span class="stash-note">${canAfford ? "Ready to license!" : `Need ${formatCents(f.costCents - this.gameState.wealth.cashCents)} more`}</span>
            <button
              type="button"
              class="convert-action-btn convert-action-btn--sell"
              data-franchise-id="${f.id}"
              ${canAfford ? "" : "disabled"}
            >
              🌎 License (${formatCents(f.costCents)})
            </button>
          </div>
        </div>
      `;
    }).join("");

    const hqCards = HQ_STANDARDS.map((h) => {
      const owned = hasHqStandard(this.gameState, h.id);
      if (owned) {
        return `
          <div class="outlet-box outlet-box--max">
            <div class="outlet-header">
              <span class="outlet-title">✅ ${h.icon} ${h.name}</span>
              <span class="outlet-rate">+${Math.round(h.royaltyBonus * 100)}% Active!</span>
            </div>
            <p class="outlet-desc">${h.description}</p>
          </div>
        `;
      }
      const canAfford = this.gameState.wealth.cashCents >= h.costCents;
      return `
        <div class="outlet-box outlet-box--upgrade">
          <div class="outlet-header">
            <span class="outlet-title">${h.icon} ${h.name}</span>
            <span class="outlet-rate">HQ Standard</span>
          </div>
          <p class="outlet-desc">${h.description}</p>
          <div class="convert-action-row">
            <span class="stash-note">${canAfford ? "Ready to upgrade HQ!" : `Need ${formatCents(h.costCents - this.gameState.wealth.cashCents)} more`}</span>
            <button
              type="button"
              class="convert-action-btn convert-action-btn--upgrade"
              data-hq-id="${h.id}"
              ${canAfford ? "" : "disabled"}
            >
              ⬆️ Adopt (${formatCents(h.costCents)})
            </button>
          </div>
        </div>
      `;
    }).join("");

    const summary =
      royaltyCents > 0
        ? `🌎 Active Worldwide Royalties: <strong>+${formatCents(royaltyCents)} every 5 seconds</strong> (${mult.toFixed(2)}× HQ multiplier)!`
        : "License regional franchises to earn automatic royalties from around the world!";

    this.dom.bizBody.innerHTML = `
      <div class="lesson-box">📘 ${phaseInfo.lesson}</div>
      <p class="stash-note">${summary}</p>
      ${franchiseCards}
      ${hqCards}
    `;

    for (const btn of this.dom.bizBody.querySelectorAll("[data-franchise-id]")) {
      btn.addEventListener("click", () => {
        const res = licenseRegionalFranchise(this.gameState, btn.dataset.franchiseId);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          this._showBizFeedback(
            `🌎 Licensed ${res.franchise.icon} ${res.franchise.name}! Royalties are flowing back to HQ!`,
          );
          this._renderBusinessModal();
        }
      });
    }

    for (const btn of this.dom.bizBody.querySelectorAll("[data-hq-id]")) {
      btn.addEventListener("click", () => {
        const res = buyHqStandard(this.gameState, btn.dataset.hqId);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          this._showBizFeedback(
            `📘 Adopted ${res.standard.icon} ${res.standard.name}! ALL franchise royalties just jumped!`,
          );
          this._renderBusinessModal();
        }
      });
    }
  }

  _renderBizLegacyTab() {
    const phaseInfo = BUSINESS_PHASES[6];
    const allDone = isLegacyComplete(this.gameState);

    const projectCards = LEGACY_PROJECTS.map((p) => {
      const done = hasLegacyProject(this.gameState, p.id);
      if (done) {
        return `
          <div class="outlet-box outlet-box--max">
            <div class="outlet-header">
              <span class="outlet-title">✅ ${p.icon} ${p.name}</span>
              <span class="outlet-rate">Built for Squirrelville!</span>
            </div>
            <p class="outlet-desc">${p.description}</p>
          </div>
        `;
      }
      const canAfford = this.gameState.wealth.cashCents >= p.costCents;
      return `
        <div class="outlet-box outlet-box--upgrade">
          <div class="outlet-header">
            <span class="outlet-title">${p.icon} ${p.name}</span>
            <span class="outlet-rate">Community Landmark</span>
          </div>
          <p class="outlet-desc">${p.description}</p>
          <div class="convert-action-row">
            <span class="stash-note">${canAfford ? "Ready to fund!" : `Need ${formatCents(p.costCents - this.gameState.wealth.cashCents)} more`}</span>
            <button
              type="button"
              class="convert-action-btn convert-action-btn--sell"
              data-legacy-id="${p.id}"
              ${canAfford ? "" : "disabled"}
            >
              🎉 Fund Project (${formatCents(p.costCents)})
            </button>
          </div>
        </div>
      `;
    }).join("");

    const trophyCard = allDone
      ? `
        <div class="outlet-box outlet-box--max">
          <div class="outlet-header">
            <span class="outlet-title">🏆 Golden Acorn Empire Trophy Unlocked!</span>
            <span class="outlet-rate">Optional Endgame</span>
          </div>
          <p class="outlet-desc">
            You built every community landmark in Squirrelville! Celebrate your Golden Acorn Trophy anytime (and keep playing forever!).
          </p>
          <button id="btn-open-victory" type="button" class="convert-action-btn convert-action-btn--upgrade">
            🏆 ${this.gameState.empire.legacy.trophyClaimed ? "View Golden Acorn Trophy" : "Claim Golden Acorn Trophy!"}
          </button>
        </div>
      `
      : "";

    this.dom.bizBody.innerHTML = `
      <div class="lesson-box">📘 ${phaseInfo.lesson}</div>
      ${trophyCard}
      ${projectCards}
    `;

    for (const btn of this.dom.bizBody.querySelectorAll("[data-legacy-id]")) {
      btn.addEventListener("click", () => {
        const res = fundLegacyProject(this.gameState, btn.dataset.legacyId);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          if (res.completedAll) {
            this._openVictoryModal();
            return;
          }
          this._showBizFeedback(
            `🎉 Built ${res.project.icon} ${res.project.name} for Squirrelville!`,
          );
          this._renderBusinessModal();
        }
      });
    }

    document.getElementById("btn-open-victory")?.addEventListener("click", () => {
      this._openVictoryModal();
    });
  }

  _openVictoryModal() {
    claimGoldenAcornTrophy(this.gameState);
    saveGame(this.gameState);
    this._updateHud();
    this._closeAllModals();
    this.sound.playUpgradeFanfare();

    const branchesOpen = getOpenBranchCount(this.gameState);
    const franchisesCount = this.gameState.empire.world.franchises.length;
    this.dom.victoryStats.innerHTML = `
      <div class="stash-item"><span>🐿️ Squirrels Washed</span><span>${this.gameState.stats.squirrelsWashed}</span></div>
      <div class="stash-item"><span>💵 Total Cash Earned</span><span>${formatCents(this.gameState.stats.totalCashEarnedCents)}</span></div>
      <div class="stash-item"><span>🏪 Town Branches</span><span>${branchesOpen} / ${TOWN_BRANCHES.length}</span></div>
      <div class="stash-item"><span>🌎 World Franchises</span><span>${franchisesCount} / ${REGIONAL_FRANCHISES.length}</span></div>
    `;
    this.dom.victoryModal.classList.remove("hidden");
  }

  _renderMapModal() {
    this.dom.mapCashPill.textContent = `Cash: ${formatCents(this.gameState.wealth.cashCents)}`;
    const activeId = this.gameState.empire.activeBranchId;
    const phaseInfo = BUSINESS_PHASES[3];

    const cards = TOWN_BRANCHES.map((cfg) => {
      const st = getBranchState(this.gameState, cfg.id);
      const isActive = cfg.id === activeId;

      if (!st.unlocked) {
        const canAfford = this.gameState.wealth.cashCents >= cfg.openCostCents;
        return `
          <div class="branch-card branch-card--locked">
            <div class="outlet-header">
              <span class="outlet-title">${cfg.icon} ${cfg.name}</span>
              <span class="outlet-rate">${cfg.marketType}</span>
            </div>
            <p class="outlet-desc">${cfg.description}</p>
            <div class="branch-card__actions">
              <button
                type="button"
                class="convert-action-btn convert-action-btn--upgrade"
                data-open-branch="${cfg.id}"
                ${canAfford ? "" : "disabled"}
              >
                🏪 Open Branch (${formatCents(cfg.openCostCents)})
              </button>
            </div>
          </div>
        `;
      }

      const demand = getBranchDemandInfo(this.gameState, cfg.id);
      const canHireMgr = !st.hasManager && this.gameState.wealth.cashCents >= cfg.managerCostCents;
      return `
        <div class="branch-card ${isActive ? "branch-card--active" : ""}">
          <div class="outlet-header">
            <span class="outlet-title">${cfg.icon} ${cfg.name}</span>
            <span class="outlet-rate">${isActive ? "📍 Visiting" : st.hasManager ? "👔 Managed" : "Open"}</span>
          </div>
          <p class="outlet-desc">
            ${cfg.marketType} · ⭐ ${demand.stars}★ · Price: <strong>${demand.price} 🌰</strong> (${demand.buzzLabel})
          </p>
          <p class="stash-note">
            Staff: ${st.staffIds.length} · Tunnel: Lv.${st.tunnelModules}/4 · Washes: ${st.washesCompleted}
          </p>
          <div class="branch-card__actions">
            ${
              isActive
                ? `<button type="button" class="mini-btn" data-manage-branch="${cfg.id}">⚙️ Manage Shop</button>`
                : `<button type="button" class="mini-btn" data-visit-branch="${cfg.id}">🚶 Visit Shop</button>`
            }
            ${
              st.hasManager
                ? `<span class="outlet-rate">✅ Auto-Running</span>`
                : `<button type="button" class="mini-btn" data-hire-mgr="${cfg.id}" ${canHireMgr ? "" : "disabled"}>👔 Hire Manager (${formatCents(cfg.managerCostCents)})</button>`
            }
          </div>
        </div>
      `;
    }).join("");

    this.dom.mapBody.innerHTML = `
      <div class="lesson-box">📘 ${phaseInfo.lesson}</div>
      <div class="branch-grid">${cards}</div>
    `;

    for (const btn of this.dom.mapBody.querySelectorAll("[data-open-branch]")) {
      btn.addEventListener("click", () => {
        const res = openTownBranch(this.gameState, btn.dataset.openBranch);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          visitBranch(this.gameState, res.branchConfig.id);
          saveGame(this.gameState);
          this._updateHud();
          this._showMapFeedback(
            `🎉 Grand Opening! ${res.branchConfig.icon} ${res.branchConfig.name} is open and you're visiting it now!`,
          );
          this._renderMapModal();
        }
      });
    }

    for (const btn of this.dom.mapBody.querySelectorAll("[data-visit-branch]")) {
      btn.addEventListener("click", () => {
        const id = btn.dataset.visitBranch;
        if (visitBranch(this.gameState, id)) {
          this.sound.playClick();
          this.bizRuntime.staffTimer = 0;
          this.bizRuntime.tunnelTimer = 0;
          saveGame(this.gameState);
          this._updateHud();
          const cfg = getBranchConfig(id);
          this._closeMapModal();
          this._showToast(`Now visiting ${cfg.icon} ${cfg.name}!`, 2.5);
        }
      });
    }

    for (const btn of this.dom.mapBody.querySelectorAll("[data-manage-branch]")) {
      btn.addEventListener("click", () => {
        this.sound.playClick();
        this._openBusinessModal("pricing");
      });
    }

    for (const btn of this.dom.mapBody.querySelectorAll("[data-hire-mgr]")) {
      btn.addEventListener("click", () => {
        const res = hireBranchManager(this.gameState, btn.dataset.hireMgr);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          this._showMapFeedback(
            `👔 Hired a Branch Manager for ${res.branchConfig.name}! It will earn nuts automatically even when you visit other shops!`,
          );
          this._renderMapModal();
        }
      });
    }
  }

  _showShopFeedback(message) {
    this.dom.shopFeedback.textContent = message;
    this.dom.shopFeedback.classList.remove("hidden");
  }

  _renderShopModal() {
    this.dom.shopCashPill.textContent = `Cash: ${formatCents(this.gameState.wealth.cashCents)}`;
    const isEquip = this.shopTab === "equipment";
    this.dom.tabEquipment.classList.toggle("convert-tab--active", isEquip);
    this.dom.tabEquipment.setAttribute("aria-selected", String(isEquip));
    this.dom.tabLocation.classList.toggle("convert-tab--active", !isEquip);
    this.dom.tabLocation.setAttribute("aria-selected", String(!isEquip));

    if (isEquip) {
      this._renderEquipmentTab();
    } else {
      this._renderLocationTab();
    }
  }

  _renderEquipmentTab() {
    const slotOrder = [
      { slot: "hose", title: "Water Sprayer" },
      { slot: "scrubSoap", title: "Soap & Sponge" },
      { slot: "towel", title: "Drying Towel" },
      { slot: "dryer", title: "Hair Dryer" },
      { slot: "styler", title: "Styling Kit" },
    ];

    const cardsHtml = slotOrder
      .map(({ slot, title }) => {
        const cur = getCurrentEquipment(this.gameState, slot);
        const next = getNextEquipment(this.gameState, slot);
        if (!next) {
          return `
            <div class="outlet-box outlet-box--max">
              <div class="outlet-header">
                <span class="outlet-title">${cur.icon} ${title}: ${cur.name}</span>
                <span class="outlet-rate">MAXED!</span>
              </div>
              <p class="outlet-desc">${cur.description}</p>
            </div>
          `;
        }
        const canAfford = this.gameState.wealth.cashCents >= next.costCents;
        const shortfall = next.costCents - this.gameState.wealth.cashCents;
        return `
          <div class="outlet-box outlet-box--upgrade">
            <div class="outlet-header">
              <span class="outlet-title">${next.icon} ${title} → ${next.name}</span>
              <span class="outlet-rate">Now: ${cur.name}</span>
            </div>
            <p class="outlet-desc">${next.description}</p>
            <div class="convert-action-row">
              <span class="stash-note">
                ${canAfford ? "Ready to buy!" : `Need ${formatCents(shortfall)} more cash`}
              </span>
              <button
                type="button"
                class="convert-action-btn convert-action-btn--upgrade"
                data-equip-slot="${slot}"
                ${canAfford ? "" : "disabled"}
              >
                ⬆️ Buy (${formatCents(next.costCents)})
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    this.dom.shopBody.innerHTML = cardsHtml;

    for (const btn of this.dom.shopBody.querySelectorAll("[data-equip-slot]")) {
      btn.addEventListener("click", () => {
        const slot = btn.dataset.equipSlot;
        const res = buyEquipmentUpgrade(this.gameState, slot);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          // Force subtool labels (e.g. Quiet Dryer, Plush Towel) to refresh immediately
          this.dom.subtoolBar.dataset.renderedFor = "";
          this._updateStepUi();
          this._showShopFeedback(
            `Unlocked ${res.tier.icon} ${res.tier.name}! Try it out on the next squirrel!`,
          );
          this._renderShopModal();
        }
      });
    }
  }

  _renderLocationTab() {
    if (hasStorefront(this.gameState)) {
      this.dom.shopBody.innerHTML = `
        <div class="outlet-box outlet-box--max">
          <div class="outlet-header">
            <span class="outlet-title">${STOREFRONT_CONFIG.icon} ${STOREFRONT_CONFIG.name}</span>
            <span class="outlet-rate">OPEN FOR BUSINESS!</span>
          </div>
          <p class="outlet-desc">${STOREFRONT_CONFIG.description}</p>
          <p class="stash-note">
            You moved out of the backyard into your very own Squirrel Wash Salon! Open the <strong>📈 Business</strong> menu anytime you're ready to unlock Pricing, Staff, Automated Wash Tunnels, and the Town Map!
          </p>
        </div>
      `;
      return;
    }

    const ownedUpgrades = getTotalEquipmentUpgradesOwned(this.gameState);
    const reqUpgrades = STOREFRONT_CONFIG.requiredEquipmentUpgrades;
    const upgradesReady = ownedUpgrades >= reqUpgrades;

    const cash = this.gameState.wealth.cashCents;
    const cashReady = cash >= STOREFRONT_CONFIG.costCents;
    const check = canBuyStorefront(this.gameState);
    const cashPct = Math.min(100, Math.round((cash / STOREFRONT_CONFIG.costCents) * 100));

    this.dom.shopBody.innerHTML = `
      <div class="outlet-box">
        <div class="outlet-header">
          <span class="outlet-title">🌳 Current Location: Backyard Tub</span>
          <span class="outlet-rate">Starter Spot</span>
        </div>
        <p class="outlet-desc">
          Washing squirrels outdoors in a patched backyard tub. Upgrade your gear and save up cash to open a real storefront!
        </p>
      </div>

      <div class="outlet-box outlet-box--upgrade">
        <div class="outlet-header">
          <span class="outlet-title">${STOREFRONT_CONFIG.icon} ${STOREFRONT_CONFIG.name}</span>
          <span class="outlet-rate">One-Time: ${formatCents(STOREFRONT_CONFIG.costCents)} (No Rent!)</span>
        </div>
        <p class="outlet-desc">${STOREFRONT_CONFIG.description}</p>

        <div class="upgrade-checklist">
          <div class="check-row ${upgradesReady ? "check-row--done" : ""}">
            <span>${upgradesReady ? "✅" : "⬜"} Buy at least ${reqUpgrades} equipment upgrades</span>
            <span>${ownedUpgrades} / ${reqUpgrades}</span>
          </div>
          <div class="check-row ${cashReady ? "check-row--done" : ""}">
            <span>${cashReady ? "✅" : "⬜"} Save ${formatCents(STOREFRONT_CONFIG.costCents)} cash</span>
            <span>${formatCents(cash)} / ${formatCents(STOREFRONT_CONFIG.costCents)}</span>
          </div>
        </div>

        <div class="storefront-bar">
          <div id="storefront-bar-fill" class="storefront-bar__fill"></div>
        </div>

        <button
          id="btn-buy-storefront"
          type="button"
          class="convert-action-btn convert-action-btn--sell"
          ${check.ok ? "" : "disabled"}
        >
          ${check.ok ? `🎉 Open Storefront Salon (${formatCents(STOREFRONT_CONFIG.costCents)})!` : "Complete both goals above to unlock Storefront!"}
        </button>
      </div>
    `;

    const barFill = document.getElementById("storefront-bar-fill");
    if (barFill) {
      barFill.style.width = `${cashPct}%`;
    }

    const buyBtn = document.getElementById("btn-buy-storefront");
    if (buyBtn) {
      buyBtn.addEventListener("click", () => {
        const res = buyStorefront(this.gameState);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._syncMusicTheme();
          this._updateHud();
          this._showShopFeedback(
            "🎉 Welcome to your brand-new Squirrel Wash Storefront Salon! Customers arrive faster and tip +1 bonus nut!",
          );
          this._renderShopModal();
        }
      });
    }
  }

  _showConvertFeedback(message) {
    this.dom.convertFeedback.textContent = message;
    this.dom.convertFeedback.classList.remove("hidden");
  }

  _renderConvertModal() {
    const nuts = this.gameState.wealth.nuts;
    const nutVal = getTotalNutValue(nuts);
    const treasures = this.gameState.wealth.knickKnacks;

    this.dom.convertCashPill.textContent = `Cash: ${formatCents(this.gameState.wealth.cashCents)}`;

    const isNutsTab = this.convertTab === "nuts";
    this.dom.tabNuts.classList.toggle("convert-tab--active", isNutsTab);
    this.dom.tabNuts.setAttribute("aria-selected", String(isNutsTab));
    this.dom.tabTreasures.classList.toggle("convert-tab--active", !isNutsTab);
    this.dom.tabTreasures.setAttribute("aria-selected", String(!isNutsTab));

    if (nutVal > 0) {
      this.dom.tabNutsBadge.textContent = `${nutVal} val`;
      this.dom.tabNutsBadge.classList.remove("hidden");
    } else {
      this.dom.tabNutsBadge.classList.add("hidden");
    }

    if (treasures.length > 0) {
      this.dom.tabTreasuresBadge.textContent = String(treasures.length);
      this.dom.tabTreasuresBadge.classList.remove("hidden");
    } else {
      this.dom.tabTreasuresBadge.classList.add("hidden");
    }

    if (isNutsTab) {
      this._renderNutsConvertTab();
    } else {
      this._renderTreasuresConvertTab();
    }
  }

  _renderNutsConvertTab() {
    const nuts = this.gameState.wealth.nuts;
    const nutVal = getTotalNutValue(nuts);
    const currentTier = getCurrentNutTier(this.gameState);
    const nextTier = getNextNutTier(this.gameState);
    const payoutCents = getNutSalePreviewCents(this.gameState);

    const stashRows = Object.values(NUT_TYPES)
      .map(
        (nt) => `
        <div class="stash-item">
          <span>${nt.plural} (${nt.nutValue} val)</span>
          <span>${nuts[nt.id] || 0}</span>
        </div>`,
      )
      .join("");

    const autoSellHtml = currentTier.unlocksAutoSell
      ? `<div class="convert-action-row">
          <span class="outlet-desc">Automatically convert nuts to cash after every wash:</span>
          <button
            id="btn-toggle-autosell"
            type="button"
            class="convert-action-btn convert-action-btn--toggle ${this.gameState.business.autoSellNuts ? "convert-action-btn--toggle-on" : ""}"
          >
            🤖 Auto-Sell: ${this.gameState.business.autoSellNuts ? "ON" : "OFF"}
          </button>
        </div>`
      : "";

    let upgradeHtml = "";
    if (nextTier) {
      const canAfford = this.gameState.wealth.cashCents >= nextTier.upgradeCostCents;
      const shortfall = nextTier.upgradeCostCents - this.gameState.wealth.cashCents;
      upgradeHtml = `
        <div class="outlet-box outlet-box--upgrade">
          <div class="outlet-header">
            <span class="outlet-title">Next Upgrade: ${nextTier.icon} ${nextTier.name}</span>
            <span class="outlet-rate">${formatCents(nextTier.centsPerNutValue)} / nut val</span>
          </div>
          <p class="outlet-desc">${nextTier.description}</p>
          <div class="convert-action-row">
            <span class="stash-note">
              ${canAfford ? "You have enough cash!" : `Need ${formatCents(shortfall)} more cash`}
            </span>
            <button
              id="btn-upgrade-nuts"
              type="button"
              class="convert-action-btn convert-action-btn--upgrade"
              ${canAfford ? "" : "disabled"}
            >
              ⬆️ Upgrade (${formatCents(nextTier.upgradeCostCents)})
            </button>
          </div>
        </div>
      `;
    } else {
      upgradeHtml = `
        <div class="outlet-box outlet-box--max">
          <div class="outlet-header">
            <span class="outlet-title">🏆 Max Nut Pipeline Reached!</span>
            <span class="outlet-rate">${formatCents(currentTier.centsPerNutValue)} / nut val</span>
          </div>
          <p class="outlet-desc">Your squirrel nuts are earning top dollar at the town bakery!</p>
        </div>
      `;
    }

    const effectiveRateCents = Math.round(
      currentTier.centsPerNutValue * getNutSaleMultiplier(this.gameState),
    );
    const snackTag = hasSupplyFactory(this.gameState, "snack_company")
      ? " (1.5× Snack Co.!)"
      : "";

    this.dom.convertBody.innerHTML = `
      <div class="outlet-box">
        <div class="outlet-header">
          <span class="outlet-title">${currentTier.icon} ${currentTier.name}</span>
          <span class="outlet-rate">${formatCents(effectiveRateCents)} / nut val${snackTag}</span>
        </div>
        <p class="outlet-desc">${currentTier.description}</p>
        <div class="stash-grid">${stashRows}</div>
        <button
          id="btn-sell-all-nuts"
          type="button"
          class="convert-action-btn convert-action-btn--sell"
          ${nutVal > 0 ? "" : "disabled"}
        >
          ${nutVal > 0 ? `💰 Sell All Nuts (${nutVal} val) for ${formatCents(payoutCents)}` : "Wash squirrels to collect nuts!"}
        </button>
        ${autoSellHtml}
      </div>
      ${upgradeHtml}
    `;

    const sellBtn = document.getElementById("btn-sell-all-nuts");
    if (sellBtn) {
      sellBtn.addEventListener("click", () => {
        const res = sellAllNuts(this.gameState);
        if (res.centsEarned > 0) {
          this.sound.playCashRegister();
          saveGame(this.gameState);
          this._updateHud();
          this._showConvertFeedback(
            `Ka-ching! Converted ${res.soldNutValue} nut value via ${res.tier.name} for +${formatCents(res.centsEarned)}!`,
          );
          this._renderConvertModal();
        }
      });
    }

    const upgradeBtn = document.getElementById("btn-upgrade-nuts");
    if (upgradeBtn) {
      upgradeBtn.addEventListener("click", () => {
        const res = upgradeNutPipeline(this.gameState);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          this._showConvertFeedback(
            `Upgraded to ${res.tier.icon} ${res.tier.name}! Nuts now pay ${formatCents(res.tier.centsPerNutValue)} per nut value!`,
          );
          this._renderConvertModal();
        }
      });
    }

    const autoBtn = document.getElementById("btn-toggle-autosell");
    if (autoBtn) {
      autoBtn.addEventListener("click", () => {
        this.sound.playClick();
        const enabled = toggleAutoSellNuts(this.gameState);
        saveGame(this.gameState);
        this._showConvertFeedback(
          enabled
            ? "🤖 Auto-Sell ON! Nuts will automatically turn into cash after each wash!"
            : "Auto-Sell turned OFF. You can sell nuts manually anytime.",
        );
        this._renderConvertModal();
      });
    }
  }

  _renderTreasuresConvertTab() {
    const treasures = this.gameState.wealth.knickKnacks;
    const currentTier = getCurrentTreasureTier(this.gameState);
    const nextTier = getNextTreasureTier(this.gameState);
    const totalPreviewCents = getAllTreasuresSalePreviewCents(this.gameState);

    const listHtml =
      treasures.length === 0
        ? `<p class="stash-note">No trinkets or jewelry right now. Squirrels sometimes tip shiny human treasures they find!</p>`
        : `<div class="treasure-list">${treasures
            .map((item, idx) => {
              const sellCents = getTreasureSellCents(item, this.gameState);
              const bonusNote =
                currentTier.multiplier > 1
                  ? `Base ${formatCents(item.cents)} × ${currentTier.multiplier}×`
                  : item.isRareJewelry
                    ? "Rare VIP Diamond Jewelry!"
                    : "Found human trinket";
              return `
                <div class="treasure-row ${item.isRareJewelry ? "treasure-row--diamond" : ""}">
                  <div class="treasure-row__info">
                    <span class="treasure-row__name">${item.icon} ${item.name}</span>
                    <span class="treasure-row__sub">${bonusNote}</span>
                  </div>
                  <button class="treasure-sell-btn" type="button" data-treasure-index="${idx}">
                    Sell ${formatCents(sellCents)}
                  </button>
                </div>
              `;
            })
            .join("")}</div>`;

    const autoSellHtml = currentTier.unlocksAutoSell
      ? `<div class="convert-action-row">
          <span class="outlet-desc">Automatically convert found trinkets &amp; jewelry into cash after every wash:</span>
          <button
            id="btn-toggle-autosell-treasures"
            type="button"
            class="convert-action-btn convert-action-btn--toggle ${this.gameState.business.autoSellTreasures ? "convert-action-btn--toggle-on" : ""}"
          >
            🤖 Auto-Sell Treasures: ${this.gameState.business.autoSellTreasures ? "ON" : "OFF"}
          </button>
        </div>`
      : "";

    let upgradeHtml = "";
    if (nextTier) {
      const canAfford = this.gameState.wealth.cashCents >= nextTier.upgradeCostCents;
      const shortfall = nextTier.upgradeCostCents - this.gameState.wealth.cashCents;
      upgradeHtml = `
        <div class="outlet-box outlet-box--upgrade">
          <div class="outlet-header">
            <span class="outlet-title">Next Upgrade: ${nextTier.icon} ${nextTier.name}</span>
            <span class="outlet-rate">${nextTier.multiplier}× value</span>
          </div>
          <p class="outlet-desc">${nextTier.description}</p>
          <div class="convert-action-row">
            <span class="stash-note">
              ${canAfford ? "You have enough cash!" : `Need ${formatCents(shortfall)} more cash`}
            </span>
            <button
              id="btn-upgrade-treasures"
              type="button"
              class="convert-action-btn convert-action-btn--upgrade"
              ${canAfford ? "" : "disabled"}
            >
              ⬆️ Upgrade (${formatCents(nextTier.upgradeCostCents)})
            </button>
          </div>
        </div>
      `;
    } else {
      upgradeHtml = `
        <div class="outlet-box outlet-box--max">
          <div class="outlet-header">
            <span class="outlet-title">🏆 Max Treasure Outlet Reached!</span>
            <span class="outlet-rate">${currentTier.multiplier}× value</span>
          </div>
          <p class="outlet-desc">The Squirrelville Auction House pays 2× top dollar for every shiny find!</p>
        </div>
      `;
    }

    this.dom.convertBody.innerHTML = `
      <div class="outlet-box">
        <div class="outlet-header">
          <span class="outlet-title">${currentTier.icon} ${currentTier.name}</span>
          <span class="outlet-rate">${currentTier.multiplier}× value</span>
        </div>
        <p class="outlet-desc">${currentTier.description}</p>
        <button
          id="btn-sell-all-treasures"
          type="button"
          class="convert-action-btn convert-action-btn--sell"
          ${treasures.length > 0 ? "" : "disabled"}
        >
          ${treasures.length > 0 ? `💰 Sell All Treasures (${treasures.length}) for ${formatCents(totalPreviewCents)}` : "No treasures to sell yet!"}
        </button>
        ${autoSellHtml}
        ${listHtml}
      </div>
      ${upgradeHtml}
    `;

    const sellAllBtn = document.getElementById("btn-sell-all-treasures");
    if (sellAllBtn) {
      sellAllBtn.addEventListener("click", () => {
        const res = sellAllTreasures(this.gameState);
        if (res.count > 0) {
          this.sound.playCashRegister();
          saveGame(this.gameState);
          this._updateHud();
          this._showConvertFeedback(
            `Ka-ching! Sold ${res.count} treasure${res.count === 1 ? "" : "s"} for +${formatCents(res.centsEarned)}!`,
          );
          this._renderConvertModal();
        }
      });
    }

    for (const btn of this.dom.convertBody.querySelectorAll(".treasure-sell-btn")) {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.treasureIndex);
        const res = sellTreasureAt(this.gameState, idx);
        if (res.ok) {
          this.sound.playCashRegister();
          saveGame(this.gameState);
          this._updateHud();
          this._showConvertFeedback(
            `Ka-ching! Sold ${res.item.icon} ${res.item.name} for +${formatCents(res.centsEarned)}!`,
          );
          this._renderConvertModal();
        }
      });
    }

    const upgradeBtn = document.getElementById("btn-upgrade-treasures");
    if (upgradeBtn) {
      upgradeBtn.addEventListener("click", () => {
        const res = upgradeTreasureOutlet(this.gameState);
        if (res.ok) {
          this.sound.playUpgradeFanfare();
          saveGame(this.gameState);
          this._updateHud();
          this._showConvertFeedback(
            `Upgraded to ${res.tier.icon} ${res.tier.name}! Treasures now pay ${res.tier.multiplier}× value!`,
          );
          this._renderConvertModal();
        }
      });
    }

    const autoTreasuresBtn = document.getElementById("btn-toggle-autosell-treasures");
    if (autoTreasuresBtn) {
      autoTreasuresBtn.addEventListener("click", () => {
        this.sound.playClick();
        const enabled = toggleAutoSellTreasures(this.gameState);
        saveGame(this.gameState);
        this._showConvertFeedback(
          enabled
            ? "🤖 Auto-Sell Treasures ON! Found trinkets & jewelry will automatically turn into cash at 2× value!"
            : "Auto-Sell Treasures turned OFF. You can sell treasures manually anytime.",
        );
        this._renderConvertModal();
      });
    }
  }

  _updateHud() {
    const isSalon = hasStorefront(this.gameState);
    const upgradesOwned = getTotalEquipmentUpgradesOwned(this.gameState);
    const phase = getUnlockedPhase(this.gameState);
    const activeBranchCfg = getActiveBranchConfig(this.gameState);
    this.dom.hudLocationBadge.classList.toggle("hud-badge--salon", isSalon);
    if (isSalon) {
      const starText = phase >= 1 ? ` · ${getBranchQualityStars(this.gameState)}★` : "";
      this.dom.hudLocationBadge.textContent = `${activeBranchCfg.icon} ${activeBranchCfg.name}${starText}`;
    } else {
      this.dom.hudLocationBadge.textContent =
        upgradesOwned > 0
          ? `Backyard Tub · ${upgradesOwned} Upgrade${upgradesOwned === 1 ? "" : "s"}`
          : "Backyard Tub · Worn Gear";
    }

    // Progressively reveal Business Hub once Storefront is owned, and Town Map once Phase 4 is unlocked!
    this.dom.btnBusiness.classList.toggle("hidden", !isSalon);
    this.dom.btnMap.classList.toggle("hidden", phase < 4);
    const nextPhaseStatus = getNextPhaseStatus(this.gameState);
    if (nextPhaseStatus.available && nextPhaseStatus.ready) {
      this.dom.bizBadge.textContent = `Phase ${nextPhaseStatus.nextPhase.phase}!`;
      this.dom.bizBadge.classList.remove("hidden");
    } else {
      this.dom.bizBadge.classList.add("hidden");
    }

    // Update Business Coach Hint Bar
    const hint = getBusinessCoachHint(this.gameState);
    this.dom.coachText.textContent = hint.text;
    this.dom.coachBar.classList.toggle("coach-bar--milestone", hint.kind === "milestone");
    this.currentCoachAction = hint.actionTarget;
    if (hint.actionLabel && hint.actionTarget) {
      this.dom.coachAction.textContent = hint.actionLabel;
      this.dom.coachAction.classList.remove("hidden");
    } else {
      this.dom.coachAction.classList.add("hidden");
    }

    const nuts = this.gameState.wealth.nuts;
    const nutVal = getTotalNutValue(nuts);
    const nutCnt = getTotalNutCount(nuts);
    this.dom.hudNutValue.textContent = `${nutVal} Nut Value`;
    this.dom.hudNutBreakdown.textContent = `${nutCnt} nut${nutCnt === 1 ? "" : "s"} collected`;

    this.dom.hudCash.textContent = formatCents(this.gameState.wealth.cashCents);
    const finds = this.gameState.wealth.knickKnacks;
    const findsVal = formatCents(getAllTreasuresSalePreviewCents(this.gameState));
    this.dom.hudKnickKnacks.textContent = `${finds.length} treasure${finds.length === 1 ? "" : "s"} (${findsVal})`;

    const totalSellableCents =
      getNutSalePreviewCents(this.gameState) +
      getAllTreasuresSalePreviewCents(this.gameState);
    if (totalSellableCents > 0) {
      this.dom.convertBadge.textContent = formatCents(totalSellableCents);
      this.dom.convertBadge.classList.remove("hidden");
    } else {
      this.dom.convertBadge.classList.add("hidden");
    }

    const affordableUpgrades = getAffordableUpgradeCount(this.gameState);
    if (affordableUpgrades > 0) {
      this.dom.shopBadge.textContent = String(affordableUpgrades);
      this.dom.shopBadge.classList.remove("hidden");
    } else {
      this.dom.shopBadge.classList.add("hidden");
    }

    const { shampooUses, maxShampooUses, usingCheapSoap } = this.gameState.supplies;
    const refillInfo = getShampooRefillInfo(this.gameState);
    if (refillInfo.freeFromFactory) {
      this.dom.hudShampoo.textContent = "Shampoo ∞ (Factory!)";
      this.dom.btnRefillShampoo.classList.add("hidden");
    } else {
      const soapLabel = usingCheapSoap ? "Cheap Soap" : "Shampoo";
      this.dom.hudShampoo.textContent = `${soapLabel} ${shampooUses}/${maxShampooUses}`;
      const needsRefillPrompt =
        shampooUses <= 2 || (refillInfo.isUpgraded && usingCheapSoap && refillInfo.canAffordPaid);
      if (needsRefillPrompt) {
        if (!refillInfo.isUpgraded) {
          this.dom.btnRefillShampoo.textContent = "Free Refill";
        } else if (refillInfo.canAffordPaid) {
          this.dom.btnRefillShampoo.textContent = `Refill (${formatCents(refillInfo.costCents)})`;
        } else {
          this.dom.btnRefillShampoo.textContent = "Free Cheap Soap";
        }
        this.dom.btnRefillShampoo.classList.remove("hidden");
      } else {
        this.dom.btnRefillShampoo.classList.add("hidden");
      }
    }
    this.dom.hudWashed.textContent = `${this.gameState.stats.squirrelsWashed} washed`;
  }

  _updateSquirrelCard(squirrelOverride = null) {
    const sq = squirrelOverride || this.session?.squirrel || this.enteringSquirrel;
    if (!sq) {
      this.dom.squirrelCard.classList.add("hidden");
      return;
    }
    this.dom.squirrelCard.classList.remove("hidden");
    this.dom.squirrelCard.classList.toggle("squirrel-card--vip", Boolean(sq.isRare));
    this.dom.sqName.textContent = sq.isRare ? `⭐ ${sq.name}` : sq.name;
    this.dom.sqPersonality.textContent = sq.personality.label;
    this.dom.sqPersonality.className = sq.isRare ? "tag tag--vip" : "tag";
    this.dom.sqDirt.textContent = sq.dirtLevel.label;
    this.dom.sqSpeech.textContent = `"${sq.personality.greet}"`;
    this._renderWishBadges(sq);
  }

  _renderWishBadges(sq) {
    const wishes = sq.wishes || [];
    if (wishes.length === 0) {
      this.dom.sqWishes.innerHTML = "";
      return;
    }

    const dryDone = Boolean(this.session && this.session.chosenDry !== null);
    const styleDone = Boolean(this.session && this.session.chosenStyle !== null);

    const badgesHtml = wishes
      .map((w) => {
        let cls = "wish-badge";
        let prefix = "";
        if (w.type === "dry" && dryDone) {
          if (this.session.matchedDry) {
            cls += " wish-badge--matched";
            prefix = "✅ ";
          } else {
            cls += " wish-badge--missed";
          }
        } else if (w.type === "style" && styleDone) {
          if (this.session.matchedStyle) {
            cls += " wish-badge--matched";
            prefix = "✅ ";
          } else {
            cls += " wish-badge--missed";
          }
        }
        return `<span class="${cls}">${prefix}${w.icon} ${w.label}</span>`;
      })
      .join("");

    this.dom.sqWishes.innerHTML = `<span class="wish-label">Wishes (+1🌰):</span>${badgesHtml}`;
  }

  _updateStepUi() {
    this.dom.stepBanner.classList.remove("step-banner--ready");

    if (this.enteringSquirrel) {
      this.dom.stepLabel.textContent = "Customer Arriving!";
      this.dom.stepPercent.textContent = "";
      this.dom.stepProgressFill.style.width = "0%";
      this.dom.stepHint.textContent = `${this.enteringSquirrel.name} is hopping into the tub...`;
      this.dom.subtoolBar.classList.add("hidden");
      for (const s of WASH_STEPS) {
        const btn = this.stepButtonEls.get(s.id);
        if (btn) {
          btn.classList.remove("step-btn--active", "step-btn--done");
        }
      }
      return;
    }

    const step = getCurrentStep(this.session);
    if (!this.session || !step) {
      this.dom.stepLabel.textContent = "All Clean!";
      this.dom.stepPercent.textContent = "100%";
      this.dom.stepProgressFill.style.width = "100%";
      this.dom.stepHint.textContent = "Hopping out clean & happy!";
      this.dom.subtoolBar.classList.add("hidden");
      return;
    }

    if (this.session.pendingNextStep) {
      const next = getNextStep(this.session);
      this.dom.stepBanner.classList.add("step-banner--ready");
      this.dom.stepLabel.textContent = `${step.label} Done!`;
      this.dom.stepPercent.textContent = "100%";
      this.dom.stepProgressFill.style.width = "100%";
      this.dom.stepHint.textContent = next
        ? `Let go to switch to Step ${next.order + 1}: ${next.label}!`
        : "Let go to finish!";
    } else {
      const pct = Math.round(getStepProgress(this.session, step.id) * 100);
      const activeToolName = this._getStepToolDisplayName(step.id);
      this.dom.stepLabel.textContent = `Step ${step.order + 1}: ${step.label} (${activeToolName})`;
      this.dom.stepPercent.textContent = `${pct}%`;
      this.dom.stepProgressFill.style.width = `${pct}%`;
      this.dom.stepHint.textContent =
        step.id === "dry" && getCurrentEquipment(this.gameState, "dryer").zeroStressHigh
          ? "Whisper-Quiet Squirrel Dryer unlocked — even High speed is calm and cozy!"
          : step.hint;
    }

    for (const s of WASH_STEPS) {
      const btn = this.stepButtonEls.get(s.id);
      if (!btn) continue;
      const isDone =
        s.order < step.order || (s.id === step.id && this.session.pendingNextStep);
      btn.classList.toggle("step-btn--active", s.id === step.id && !this.session.pendingNextStep);
      btn.classList.toggle("step-btn--done", isDone);
    }

    this._renderSubtoolBar(step.id);
  }

  _getStepToolDisplayName(stepId) {
    if (stepId === "wet" || stepId === "rinse") {
      return getCurrentEquipment(this.gameState, "hose").name;
    }
    if (stepId === "shampoo" || stepId === "scrub") {
      return getCurrentEquipment(this.gameState, "scrubSoap").name;
    }
    if (stepId === "dry") {
      return `${getCurrentEquipment(this.gameState, "towel").name} / ${getCurrentEquipment(this.gameState, "dryer").name}`;
    }
    if (stepId === "style") {
      return getCurrentEquipment(this.gameState, "styler").name;
    }
    return "";
  }

  _renderSubtoolBar(stepId) {
    if (stepId === "dry") {
      this.dom.subtoolBar.classList.remove("hidden");
      const isQuietDryer = Boolean(getCurrentEquipment(this.gameState, "dryer").zeroStressHigh);
      const towelName = getCurrentEquipment(this.gameState, "towel").name;
      const renderKey = `dry_${isQuietDryer ? "quiet" : "loud"}_${towelName}`;
      if (this.dom.subtoolBar.dataset.renderedFor !== renderKey) {
        this.dom.subtoolBar.dataset.renderedFor = renderKey;
        this.dom.subtoolBar.innerHTML = "";
        for (const mode of Object.values(DRY_MODES)) {
          const btn = document.createElement("button");
          btn.type = "button";
          const isHot = mode.id === "dryer_high" && !isQuietDryer;
          btn.className = "subtool-btn" + (isHot ? " subtool-btn--hot" : "");
          btn.dataset.modeId = mode.id;
          const label =
            mode.id === "towel"
              ? towelName
              : isQuietDryer && mode.id === "dryer_high"
                ? "Quiet Dryer: High"
                : isQuietDryer && mode.id === "dryer_low"
                  ? "Quiet Dryer: Low"
                  : mode.label;
          const desc =
            mode.id === "dryer_high" && isQuietDryer
              ? "Super fast & whisper-quiet! (0 stress)"
              : mode.description;
          btn.innerHTML = `<span>${label}</span><small>${desc}</small>`;
          btn.addEventListener("click", () => {
            if (!this.session) return;
            this.sound.playClick();
            this.session.dryMode = mode.id;
            this._syncSubtoolActiveState();
          });
          this.dom.subtoolBar.appendChild(btn);
        }
      }
      this._syncSubtoolActiveState();
    } else if (stepId === "style") {
      this.dom.subtoolBar.classList.remove("hidden");
      if (this.dom.subtoolBar.dataset.renderedFor !== "style") {
        this.dom.subtoolBar.dataset.renderedFor = "style";
        this.dom.subtoolBar.innerHTML = "";
        for (const mode of Object.values(STYLE_MODES)) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "subtool-btn";
          btn.dataset.modeId = mode.id;
          btn.innerHTML = `<span>${mode.icon} ${mode.label}</span><small>${mode.description}</small>`;
          btn.addEventListener("click", () => {
            if (!this.session) return;
            this.sound.playClick();
            this.session.styleMode = mode.id;
            this._syncSubtoolActiveState();
          });
          this.dom.subtoolBar.appendChild(btn);
        }
      }
      this._syncSubtoolActiveState();
    } else {
      this.dom.subtoolBar.classList.add("hidden");
      this.dom.subtoolBar.dataset.renderedFor = "";
    }
  }

  _syncSubtoolActiveState() {
    if (!this.session) return;
    const step = getCurrentStep(this.session);
    const activeId = step?.id === "dry" ? this.session.dryMode : this.session.styleMode;
    for (const btn of this.dom.subtoolBar.querySelectorAll(".subtool-btn")) {
      btn.classList.toggle("subtool-btn--active", btn.dataset.modeId === activeId);
    }
  }

  _updateStressUi(status) {
    const stress = this.session ? Math.round(this.session.stress) : 0;
    this.dom.stressFill.style.width = `${stress}%`;

    this.dom.stressCard.classList.remove("stress-card--nervous", "stress-card--warning");
    if (status === "warning" || status === "spooked") {
      this.dom.stressCard.classList.add("stress-card--warning");
      this.dom.stressFill.style.backgroundColor = "#e63946";
      this.dom.stressFace.textContent = "😰";
      this.dom.stressText.textContent = "Scared! Slow down!";
      this.dom.stressText.style.color = "#c1121f";
      this.dom.stressWarning.classList.remove("hidden");
    } else if (status === "nervous") {
      this.dom.stressCard.classList.add("stress-card--nervous");
      this.dom.stressFill.style.backgroundColor = "#f4a236";
      this.dom.stressFace.textContent = "😟";
      this.dom.stressText.textContent = "Getting Nervous...";
      this.dom.stressText.style.color = "#b45309";
      this.dom.stressWarning.classList.add("hidden");
    } else {
      this.dom.stressFill.style.backgroundColor = "#52c4a8";
      this.dom.stressFace.textContent = "😊";
      this.dom.stressText.textContent = stress > 0 ? "Calming Down!" : "Happy & Calm";
      this.dom.stressText.style.color = "#2b7a5b";
      this.dom.stressWarning.classList.add("hidden");
    }
  }

  _loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    if (this.mode === "title") {
      this.titleScene.update(dt);
      this.titleScene.render();
    } else {
      this._updatePlaying(dt);
      this.washScene.update(dt);
      const isSalon = hasStorefront(this.gameState);
      const activeBranch = getActiveBranchState(this.gameState);
      const activeCfg = getActiveBranchConfig(this.gameState);
      const phase = getUnlockedPhase(this.gameState);
      const speeds = isSalon ? getBranchAutomationSpeeds(this.gameState) : {};
      this.washScene.render(this.session, this.queue, this.gameState.equipment, {
        branchTheme: activeCfg.themeId,
        branchName: activeCfg.name,
        decor: activeBranch?.decor || [],
        campaigns: this.gameState.empire?.brand?.campaigns || [],
        legacyProjects: this.gameState.empire?.legacy?.projects || [],
        hasWasherHelper: Boolean(speeds.hasStaffWasher),
        staffProgress: this.bizRuntime.staffProgress,
        tunnelModules: activeBranch?.tunnelModules || 0,
        tunnelProgress: this.bizRuntime.tunnelProgress,
        priceTag: phase >= 1 ? activeBranch?.washPrice : null,
        stars: getBranchQualityStars(this.gameState),
      });
    }

    requestAnimationFrame((t) => this._loop(t));
  }

  _updatePlaying(dt) {
    // Continuous real-time squirrel arrivals (scales with Storefront & Phase 1 Demand!)
    let arrivalInterval = 11;
    if (hasStorefront(this.gameState)) {
      const demand = getBranchDemandInfo(this.gameState);
      const pace = getUnlockedPhase(this.gameState) >= 1 ? demand.arrivalRateMultiplier : 1.0;
      arrivalInterval = Math.max(3.5, STOREFRONT_CONFIG.arrivalIntervalSeconds / pace);
    }
    this.arrivalTimer += dt;
    if (this.arrivalTimer >= arrivalInterval) {
      this.arrivalTimer = 0;
      this._enqueueNewSquirrel({ checkDemand: true });
    }

    // Real-time Business Simulation: Staff Tub #2, Automated Wash Tunnel, Clerk refills, & Remote Branches!
    const bizEvents = tickBusinessSimulation(this.gameState, this.bizRuntime, dt);
    if (bizEvents.length > 0) {
      for (const ev of bizEvents) {
        if (ev.type === "staff_wash") {
          const msg =
            ev.payout.autoSoldCents > 0
              ? `Tub #2: +${formatCents(ev.payout.autoSoldCents)}!`
              : `Tub #2: +${ev.payout.nutValueEarned} 🌰`;
          this.washScene.triggerFloatingNote(msg, 775, 360, "#2e9b80");
        } else if (ev.type === "tunnel_wash") {
          const msg =
            ev.payout.autoSoldCents > 0
              ? `Tunnel: +${formatCents(ev.payout.autoSoldCents)}!`
              : `Tunnel: +${ev.payout.nutValueEarned} 🌰`;
          this.washScene.triggerFloatingNote(msg, 730, 245, "#1c7ed6");
        } else if (ev.type === "clerk_refill") {
          this._showToast("🧾 Hazel refilled the shampoo bottle automatically!", 2.2);
        } else if (ev.type === "brand_sales") {
          this.washScene.triggerFloatingNote(
            `🏭 Brand Sales: +${formatCents(ev.centsEarned)}!`,
            445,
            155,
            "#7f4f24",
          );
        } else if (ev.type === "franchise_royalties") {
          this.washScene.triggerFloatingNote(
            `🌎 Royalties: +${formatCents(ev.centsEarned)}!`,
            445,
            182,
            "#1c7ed6",
          );
        }
      }
      saveGame(this.gameState);
      this._updateHud();
    }

    // Toast timer
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.dom.toast.classList.add("hidden");
      }
    }

    // Payment card timer
    if (this.paymentTimer > 0) {
      this.paymentTimer -= dt;
      if (this.paymentTimer <= 0) {
        this.dom.paymentCard.classList.add("hidden");
      }
    }

    if (!this.session) {
      return;
    }

    const step = getCurrentStep(this.session);
    const isApplying =
      this.washScene.pointer.down && this.washScene.isPointerNearSquirrel();

    // Update squirrel stress (Whisper-Quiet Squirrel Dryer causes 0 stress even on High!)
    const stressState = updateSessionStress(this.session, isApplying, dt, this.gameState);
    this._updateStressUi(stressState.status);

    if (stressState.status === "warning") {
      const now = performance.now();
      if (now - this.lastWarningSoundAt > 900) {
        this.lastWarningSoundAt = now;
        this.sound.playWarningSqueak();
      }
    }

    if (stressState.spookedNow) {
      const spookedSquirrel = this.session.squirrel;
      this.gameState.stats.squirrelsSpooked += 1;
      saveGame(this.gameState);
      this.sound.playSpookedBoing();
      this.washScene.pointer.down = false;
      this.session = null;
      this._showToast(
        `${spookedSquirrel.name} got spooked by the loud dryer and scurried off without paying! Try Low speed or the Old Towel next time.`,
        4.4,
      );
      this._updateSquirrelCard(null);
      this._updateStepUi();
      this.washScene.triggerSpookExit(spookedSquirrel, () => {
        if (this.mode === "playing") {
          this._welcomeNextSquirrel();
        }
      });
      return;
    }

    // Apply tool while holding/dragging over the squirrel (pauses if waiting for release!)
    if (isApplying && step && !this.session.pendingNextStep) {
      const { nx, ny } = this.washScene.getNormalizedPointer();
      const res = applyToolAt(this.session, this.gameState, nx, ny, dt);

      if (res.needsShampooRefill) {
        const refillInfo = getShampooRefillInfo(this.gameState);
        const prompt = !refillInfo.isUpgraded
          ? "Your shampoo bottle is empty! Click 'Free Refill' at the top!"
          : refillInfo.canAffordPaid
            ? `Your shampoo bottle is empty! Click 'Refill (${formatCents(refillInfo.costCents)})' at the top!`
            : "Out of shampoo & cash! Click 'Free Cheap Soap' at the top to keep washing!";
        this._showToast(prompt, 3.0);
        this.washScene.pointer.down = false;
        this._updateHud();
        return;
      }

      if (res.shampooUsed) {
        this._updateHud();
      }

      if (res.worked) {
        this.washScene.spawnToolParticles(
          step.id,
          this.session.dryMode,
          this.session.styleMode,
          this.gameState.equipment,
        );
        this.sound.playWorkTick(step.id, this.session.dryMode);
      }

      if (res.stepCompleted) {
        if (res.finished) {
          this._finishCurrentWash();
        } else {
          this.sound.playStepDone();
          const nextStep = getNextStep(this.session);
          const wishToast = res.matchedWish
            ? `Loved ${res.matchedWish.icon} ${res.matchedWish.label}! (+1🌰)`
            : nextStep
              ? `${step.label} done! Let go for ${nextStep.label}!`
              : `${step.label} done!`;
          this.washScene.triggerStepCelebration(wishToast);
          // Only switch phase once mouse/touch tap is released
          if (!this.washScene.pointer.down) {
            advancePendingStep(this.session);
          }
          this._updateSquirrelCard();
          this._updateStepUi();
        }
      } else if (res.worked) {
        // Lightweight progress bar refresh while dragging
        const pct = Math.round(getStepProgress(this.session, step.id) * 100);
        this.dom.stepPercent.textContent = `${pct}%`;
        this.dom.stepProgressFill.style.width = `${pct}%`;
      }
    }
  }

  _finishCurrentWash() {
    const completedSession = this.session;
    const sq = completedSession.squirrel;
    sq._lastStyle = completedSession.chosenStyle;
    this.washScene.pointer.down = false;

    const reward = awardWashCompletion(this.gameState, completedSession);
    saveGame(this.gameState);
    this._updateHud();
    this.sound.playWashComplete();

    this.session = null;
    this._updateSquirrelCard(null);
    this._updateStepUi();
    this._updateStressUi("calm");

    // Show unmistakable Payment Card detailing all nuts, bonuses, and trinkets/diamond jewelry
    this._showPaymentCard(sq, reward);

    const floatLabel = reward.foundKnickKnack?.isRareJewelry
      ? `💎 ${reward.foundKnickKnack.name}!`
      : `+${reward.nutValueEarned} Nut Value!`;

    this.washScene.triggerWashComplete(sq, floatLabel, () => {
      if (this.mode === "playing") {
        this._welcomeNextSquirrel();
      }
    });
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new SquirrelWashApp();
});
