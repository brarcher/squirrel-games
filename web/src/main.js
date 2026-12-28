import {
  DRY_MODES,
  EQUIPMENT_UPGRADES,
  NUT_TYPES,
  STOREFRONT_CONFIG,
  STYLE_MODES,
  WASH_STEPS,
} from "./constants.js";
import { SoundEffects } from "./audio.js";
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
  getNutSalePreviewCents,
  getShampooRefillInfo,
  getStepProgress,
  getTotalEquipmentUpgradesOwned,
  getTotalNutCount,
  getTotalNutValue,
  getTreasureSellCents,
  hasStorefront,
  refillShampoo,
  sellAllNuts,
  sellAllTreasures,
  sellTreasureAt,
  toggleAutoSellNuts,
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
      btnMusic: document.getElementById("btn-music"),
      btnSound: document.getElementById("btn-sound"),
      btnHome: document.getElementById("btn-home"),
      hudNutsBtn: document.getElementById("hud-nuts-btn"),
      hudCashBtn: document.getElementById("hud-cash-btn"),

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
        if (!this.dom.convertModal.classList.contains("hidden")) {
          this._closeConvertModal();
        }
        if (!this.dom.shopModal.classList.contains("hidden")) {
          this._closeShopModal();
        }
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
    this._closeConvertModal();
    this._closeShopModal();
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
    this._closeConvertModal();
    this._closeShopModal();
    this.dom.paymentCard.classList.add("hidden");

    // Seed initial waiting line and let the first squirrel walk right into the tub!
    this.queue = [];
    this.session = null;
    this.enteringSquirrel = null;
    this.arrivalTimer = 0;
    this.paymentTimer = 0;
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

  _enqueueNewSquirrel() {
    const maxQueue = hasStorefront(this.gameState) ? STOREFRONT_CONFIG.maxQueueSize : 4;
    if (this.queue.length >= maxQueue) return;
    const spawnedBefore = this.gameState.stats.totalSquirrelsSpawned;
    const squirrel = generateSquirrel(Math.random, this._usedNames(), spawnedBefore);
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

    if (reward.foundKnickKnack) {
      const k = reward.foundKnickKnack;
      if (k.isRareJewelry) {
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

  _openConvertModal(tab = "nuts") {
    this._closeShopModal();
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
    this._closeConvertModal();
    this.shopTab = tab;
    this.washScene.pointer.down = false;
    this.dom.shopFeedback.classList.add("hidden");
    this.dom.shopModal.classList.remove("hidden");
    this._renderShopModal();
  }

  _closeShopModal() {
    this.dom.shopModal.classList.add("hidden");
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
            You moved out of the backyard into your very own Squirrel Wash Salon! Coming soon: hire wash staff, set wash prices, and buy automated squirrel wash machines!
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

    this.dom.convertBody.innerHTML = `
      <div class="outlet-box">
        <div class="outlet-header">
          <span class="outlet-title">${currentTier.icon} ${currentTier.name}</span>
          <span class="outlet-rate">${formatCents(currentTier.centsPerNutValue)} / nut val</span>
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
          <p class="outlet-desc">The neighborhood jeweler pays top dollar for every shiny find!</p>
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
  }

  _updateHud() {
    const isSalon = hasStorefront(this.gameState);
    const upgradesOwned = getTotalEquipmentUpgradesOwned(this.gameState);
    this.dom.hudLocationBadge.classList.toggle("hud-badge--salon", isSalon);
    this.dom.hudLocationBadge.textContent = isSalon
      ? "🏠 Squirrel Wash Salon"
      : upgradesOwned > 0
        ? `Backyard Tub · ${upgradesOwned} Upgrade${upgradesOwned === 1 ? "" : "s"}`
        : "Backyard Tub · Worn Gear";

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
    const soapLabel = usingCheapSoap ? "Cheap Soap" : "Shampoo";
    this.dom.hudShampoo.textContent = `${soapLabel} ${shampooUses}/${maxShampooUses}`;
    this.dom.hudWashed.textContent = `${this.gameState.stats.squirrelsWashed} washed`;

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
      this.washScene.render(this.session, this.queue, this.gameState.equipment);
    }

    requestAnimationFrame((t) => this._loop(t));
  }

  _updatePlaying(dt) {
    // Continuous real-time squirrel arrivals (faster once Storefront Salon is open!)
    const arrivalInterval = hasStorefront(this.gameState)
      ? STOREFRONT_CONFIG.arrivalIntervalSeconds
      : 11;
    this.arrivalTimer += dt;
    if (this.arrivalTimer >= arrivalInterval) {
      this.arrivalTimer = 0;
      this._enqueueNewSquirrel();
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
