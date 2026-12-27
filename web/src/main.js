import { DRY_MODES, NUT_TYPES, STYLE_MODES, WASH_STEPS } from "./constants.js";
import { SoundEffects } from "./audio.js";
import {
  advancePendingStep,
  applyToolAt,
  awardWashCompletion,
  createInitialGameState,
  createWashSession,
  formatCents,
  generateSquirrel,
  getCurrentStep,
  getKnickKnackTotalCents,
  getNextStep,
  getStepProgress,
  getTotalNutCount,
  getTotalNutValue,
  refillShampooFree,
  updateSessionStress,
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
    this.lastWarningSoundAt = 0;
    this.lastFrameTime = performance.now();

    this.sound = new SoundEffects();
    this._cacheDom();
    this.titleScene = new TitleScene(this.dom.titleCanvas);
    this.washScene = new WashScene(this.dom.washCanvas, {
      onPointerUp: () => this._handlePointerUp(),
    });

    this._buildStepButtons();
    this._bindEvents();
    this._refreshTitleScreen();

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
      saveSummary: document.getElementById("save-summary"),
      confirmModal: document.getElementById("confirm-modal"),
      btnConfirmReset: document.getElementById("btn-confirm-reset"),
      btnCancelReset: document.getElementById("btn-cancel-reset"),

      hudNutValue: document.getElementById("hud-nut-value"),
      hudNutBreakdown: document.getElementById("hud-nut-breakdown"),
      hudCash: document.getElementById("hud-cash"),
      hudKnickKnacks: document.getElementById("hud-knick-knacks"),
      hudShampoo: document.getElementById("hud-shampoo"),
      hudWashed: document.getElementById("hud-washed"),
      btnRefillShampoo: document.getElementById("btn-refill-shampoo"),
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
      stashPopover: document.getElementById("stash-popover"),
      stashTitle: document.getElementById("stash-title"),
      stashContent: document.getElementById("stash-content"),
      btnCloseStash: document.getElementById("btn-close-stash"),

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

    this.dom.btnSound.addEventListener("click", () => {
      this.gameState.settings.soundEnabled = !this.gameState.settings.soundEnabled;
      this.sound.setEnabled(this.gameState.settings.soundEnabled);
      this.dom.btnSound.textContent = this.gameState.settings.soundEnabled ? "🔊" : "🔇";
      saveGame(this.gameState);
      if (this.gameState.settings.soundEnabled) {
        this.sound.playClick();
      }
    });

    this.dom.btnRefillShampoo.addEventListener("click", () => {
      this.sound.playStepDone();
      refillShampooFree(this.gameState);
      saveGame(this.gameState);
      this._updateHud();
      this._showToast("Refilled the worn pet shampoo bottle! Ready to lather up!", 2.4);
    });

    this.dom.hudNutsBtn.addEventListener("click", () => {
      this.sound.playClick();
      this._openStashPopover("nuts");
    });

    this.dom.hudCashBtn.addEventListener("click", () => {
      this.sound.playClick();
      this._openStashPopover("cash");
    });

    this.dom.btnCloseStash.addEventListener("click", () => {
      this.sound.playClick();
      this.dom.stashPopover.classList.add("hidden");
    });
  }

  _refreshTitleScreen() {
    const saved = loadSavedGame();
    if (saved) {
      this.dom.btnContinue.disabled = false;
      const nutVal = getTotalNutValue(saved.wealth.nuts);
      this.dom.saveSummary.textContent =
        `Saved Wash: ${saved.stats.squirrelsWashed} squirrel${saved.stats.squirrelsWashed === 1 ? "" : "s"} washed · ${nutVal} nut value · ${formatCents(saved.wealth.cashCents)} cash`;
    } else {
      this.dom.btnContinue.disabled = true;
      this.dom.saveSummary.textContent =
        "Start your backyard squirrel wash and earn your first nuts!";
    }
  }

  _showTitleScreen() {
    this.mode = "title";
    this.dom.stashPopover.classList.add("hidden");
    this.dom.paymentCard.classList.add("hidden");
    this.dom.gameScreen.classList.remove("screen--active");
    this.dom.titleScreen.classList.add("screen--active");
    this._refreshTitleScreen();
  }

  _startFreshGame() {
    const fresh = createInitialGameState();
    saveGame(fresh);
    this._startGameplay(fresh);
  }

  _startGameplay(state) {
    this.gameState = state;
    this.sound.setEnabled(this.gameState.settings.soundEnabled);
    this.dom.btnSound.textContent = this.gameState.settings.soundEnabled ? "🔊" : "🔇";

    this.mode = "playing";
    this.dom.titleScreen.classList.remove("screen--active");
    this.dom.gameScreen.classList.add("screen--active");
    this.dom.stashPopover.classList.add("hidden");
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
    if (this.queue.length >= 4) return;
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

    this.dom.paymentItems.innerHTML = chips.join("");
    this.dom.paymentCard.classList.remove("hidden");
    this.paymentTimer = isDiamond ? 7.5 : 5.5;
  }

  _openStashPopover(tab) {
    const nuts = this.gameState.wealth.nuts;
    const finds = this.gameState.wealth.knickKnacks;

    if (tab === "nuts") {
      this.dom.stashTitle.textContent = "🌰 Your Squirrel Nut Stash";
      const items = Object.values(NUT_TYPES)
        .map(
          (nt) => `
          <div class="stash-item">
            <span>${nt.plural} (${nt.nutValue} val)</span>
            <span>${nuts[nt.id] || 0}</span>
          </div>`,
        )
        .join("");
      this.dom.stashContent.innerHTML = `
        <div class="stash-grid">${items}</div>
        <p class="stash-note">
          Total Nut Value: <strong>${getTotalNutValue(nuts)}</strong>.
          Coming soon: convert nuts into dollars to upgrade your wash!
        </p>
      `;
    } else {
      this.dom.stashTitle.textContent = "🪙 Cash & Found Knick-Knacks";
      const knickHtml =
        finds.length === 0
          ? `<p class="stash-note">No trinkets yet! Squirrels sometimes tip shiny human stuff they find.</p>`
          : `<div class="stash-grid">${finds
              .slice(-8)
              .reverse()
              .map(
                (f) => `
                <div class="stash-item">
                  <span>${f.icon} ${f.name}</span>
                  <span>${formatCents(f.cents)}</span>
                </div>`,
              )
              .join("")}</div>`;
      this.dom.stashContent.innerHTML = `
        <p class="stash-summary">
          Pocket Cash: <strong>${formatCents(this.gameState.wealth.cashCents)}</strong> ·
          Knick-Knacks Value: <strong>${formatCents(getKnickKnackTotalCents(finds))}</strong> (${finds.length} items)
        </p>
        ${knickHtml}
      `;
    }

    this.dom.stashPopover.classList.remove("hidden");
  }

  _updateHud() {
    const nuts = this.gameState.wealth.nuts;
    const nutVal = getTotalNutValue(nuts);
    const nutCnt = getTotalNutCount(nuts);
    this.dom.hudNutValue.textContent = `${nutVal} Nut Value`;
    this.dom.hudNutBreakdown.textContent = `${nutCnt} nut${nutCnt === 1 ? "" : "s"} collected`;

    this.dom.hudCash.textContent = formatCents(this.gameState.wealth.cashCents);
    const finds = this.gameState.wealth.knickKnacks;
    const findsVal = formatCents(getKnickKnackTotalCents(finds));
    this.dom.hudKnickKnacks.textContent = `${finds.length} trinket${finds.length === 1 ? "" : "s"} (${findsVal})`;

    const { shampooUses, maxShampooUses } = this.gameState.supplies;
    this.dom.hudShampoo.textContent = `Shampoo ${shampooUses}/${maxShampooUses}`;
    this.dom.hudWashed.textContent = `${this.gameState.stats.squirrelsWashed} washed`;

    if (shampooUses <= 2) {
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
      this.dom.stepLabel.textContent = `Step ${step.order + 1}: ${step.label} (${step.toolName})`;
      this.dom.stepPercent.textContent = `${pct}%`;
      this.dom.stepProgressFill.style.width = `${pct}%`;
      this.dom.stepHint.textContent = step.hint;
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

  _renderSubtoolBar(stepId) {
    if (stepId === "dry") {
      this.dom.subtoolBar.classList.remove("hidden");
      if (this.dom.subtoolBar.dataset.renderedFor !== "dry") {
        this.dom.subtoolBar.dataset.renderedFor = "dry";
        this.dom.subtoolBar.innerHTML = "";
        for (const mode of Object.values(DRY_MODES)) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "subtool-btn" + (mode.id === "dryer_high" ? " subtool-btn--hot" : "");
          btn.dataset.modeId = mode.id;
          btn.innerHTML = `<span>${mode.label}</span><small>${mode.description}</small>`;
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
      this.washScene.render(this.session, this.queue);
    }

    requestAnimationFrame((t) => this._loop(t));
  }

  _updatePlaying(dt) {
    // Continuous real-time squirrel arrivals into the waiting line
    this.arrivalTimer += dt;
    if (this.arrivalTimer >= 11) {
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

    // Update squirrel stress (rises with High dryer, calms smoothly when paused/Low/Towel)
    const stressState = updateSessionStress(this.session, isApplying, dt);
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
        this._showToast(
          "Your old shampoo bottle is empty! Click 'Free Refill' at the top!",
          2.8,
        );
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
