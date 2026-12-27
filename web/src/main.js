import { DRY_MODES, NUT_TYPES, STYLE_MODES, WASH_STEPS } from "./constants.js";
import { SoundEffects } from "./audio.js";
import {
  applyToolAt,
  awardWashCompletion,
  createInitialGameState,
  createWashSession,
  formatCents,
  generateSquirrel,
  getCurrentStep,
  getKnickKnackTotalCents,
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
    this.arrivalTimer = 0;
    this.nextSquirrelDelay = 0;
    this.toastTimer = 0;
    this.lastWarningSoundAt = 0;
    this.lastFrameTime = performance.now();

    this.sound = new SoundEffects();
    this._cacheDom();
    this.titleScene = new TitleScene(this.dom.titleCanvas);
    this.washScene = new WashScene(this.dom.washCanvas);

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
      sqStyleWish: document.getElementById("sq-style-wish"),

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

    // Seed initial queue so a friendly customer is ready right away
    this.queue = [];
    this.session = null;
    this.arrivalTimer = 0;
    this.nextSquirrelDelay = 0;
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
    return used;
  }

  _enqueueNewSquirrel() {
    if (this.queue.length >= 4) return;
    this.queue.push(generateSquirrel(Math.random, this._usedNames()));
  }

  _welcomeNextSquirrel() {
    if (this.queue.length === 0) {
      this._enqueueNewSquirrel();
    }
    const next = this.queue.shift();
    this.session = createWashSession(next);
    this._updateSquirrelCard();
    this._updateStepUi();
    this._updateStressUi("calm");
  }

  _handleStepButtonClick(step) {
    if (!this.session || this.session.completed || this.session.spooked) return;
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
    this.dom.toast.textContent = message;
    this.dom.toast.classList.remove("hidden");
    this.toastTimer = durationSeconds;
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

  _updateSquirrelCard() {
    if (!this.session) {
      this.dom.squirrelCard.classList.add("hidden");
      return;
    }
    const sq = this.session.squirrel;
    this.dom.squirrelCard.classList.remove("hidden");
    this.dom.sqName.textContent = sq.name;
    this.dom.sqPersonality.textContent = sq.personality.label;
    this.dom.sqDirt.textContent = sq.dirtLevel.label;
    this.dom.sqSpeech.textContent = `"${sq.personality.greet}"`;
    const wishText =
      sq.preferredStyle === "comb"
        ? "Style wish: Fluffy Comb (+1 bonus nut!)"
        : "Style wish: Spiky Hair Gel (+1 bonus nut!)";
    this.dom.sqStyleWish.textContent = wishText;
  }

  _updateStepUi() {
    const step = getCurrentStep(this.session);
    if (!this.session || !step) {
      this.dom.stepLabel.textContent = "All Clean!";
      this.dom.stepPercent.textContent = "100%";
      this.dom.stepProgressFill.style.width = "100%";
      this.dom.stepHint.textContent = "Next squirrel coming right up!";
      this.dom.subtoolBar.classList.add("hidden");
      return;
    }

    const pct = Math.round(getStepProgress(this.session, step.id) * 100);
    this.dom.stepLabel.textContent = `Step ${step.order + 1}: ${step.label} (${step.toolName})`;
    this.dom.stepPercent.textContent = `${pct}%`;
    this.dom.stepProgressFill.style.width = `${pct}%`;
    this.dom.stepHint.textContent = step.hint;

    for (const s of WASH_STEPS) {
      const btn = this.stepButtonEls.get(s.id);
      if (!btn) continue;
      btn.classList.toggle("step-btn--active", s.id === step.id);
      btn.classList.toggle("step-btn--done", s.order < step.order);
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

    // Wait briefly after celebration/spook animation before welcoming the next squirrel
    if (!this.session) {
      this.nextSquirrelDelay -= dt;
      if (this.nextSquirrelDelay <= 0) {
        this._welcomeNextSquirrel();
      }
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
      this.washScene.triggerSpookExit(spookedSquirrel);
      this._showToast(
        `${spookedSquirrel.name} got spooked by the loud dryer and scurried off! Try Low speed or the Old Towel next time.`,
        4.2,
      );
      this.session = null;
      this.nextSquirrelDelay = 1.3;
      this._updateSquirrelCard();
      this._updateStepUi();
      return;
    }

    // Apply tool while holding/dragging over the squirrel
    if (isApplying && step) {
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
          const nextStep = getCurrentStep(this.session);
          this.washScene.triggerStepCelebration(
            `${step.label} done! Next: ${nextStep.label}!`,
          );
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

    const reward = awardWashCompletion(this.gameState, completedSession);
    saveGame(this.gameState);
    this._updateHud();
    this.sound.playWashComplete();

    const nutSummary = Object.entries(reward.nutsEarned)
      .filter(([, count]) => count > 0)
      .map(([id, count]) => `${count} ${count === 1 ? NUT_TYPES[id].name : NUT_TYPES[id].plural}`)
      .join(", ");

    let toastMsg = `${sq.name}: "${sq.personality.thanks}" Earned ${nutSummary}!`;
    if (reward.matchedStyle) {
      toastMsg += " (+1 style bonus!)";
    }
    if (reward.foundKnickKnack) {
      const k = reward.foundKnickKnack;
      toastMsg += ` Bonus find: ${k.icon} ${k.name} (${formatCents(k.cents)})!`;
    }

    this.washScene.triggerWashComplete(
      sq,
      `+${reward.nutValueEarned} Nut Value!`,
    );
    this._showToast(toastMsg, 4.4);

    this.session = null;
    this.nextSquirrelDelay = 1.65;
    this._updateSquirrelCard();
    this._updateStepUi();
    this._updateStressUi("calm");
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new SquirrelWashApp();
});
