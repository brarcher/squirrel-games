/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * 100% local synthesized Web Audio API sound effects (zero external audio files).
 * Soft, playful cartoon sounds with gentle volume levels for younger players.
 */

export class SoundEffects {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.lastWorkToneAt = 0;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.12, type = "sine", volume = 0.08, slideTo = null) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playWorkTick(stepId, dryMode = "towel") {
    const now = performance.now();
    const minGap = stepId === "dry" && dryMode === "dryer_high" ? 95 : 150;
    if (now - this.lastWorkToneAt < minGap) return;
    this.lastWorkToneAt = now;

    if (stepId === "wet" || stepId === "rinse") {
      this.playTone(460 + Math.random() * 220, 0.07, "sine", 0.045, 320);
    } else if (stepId === "shampoo") {
      this.playTone(300 + Math.random() * 80, 0.08, "triangle", 0.055, 520);
    } else if (stepId === "scrub") {
      this.playTone(540 + Math.random() * 260, 0.06, "sine", 0.05, 760);
    } else if (stepId === "dry") {
      if (dryMode === "dryer_high") {
        this.playTone(170 + Math.random() * 40, 0.09, "sawtooth", 0.045, 195);
      } else if (dryMode === "dryer_low") {
        this.playTone(210 + Math.random() * 25, 0.08, "triangle", 0.03, 225);
      } else {
        this.playTone(280 + Math.random() * 50, 0.06, "sine", 0.03, 240);
      }
    } else if (stepId === "style") {
      this.playTone(680 + Math.random() * 240, 0.09, "triangle", 0.05, 960);
    }
  }

  playStepDone() {
    this.playTone(523.25, 0.11, "triangle", 0.08, 659.25);
    setTimeout(() => this.playTone(783.99, 0.16, "triangle", 0.08), 85);
  }

  playWashComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.18, "triangle", 0.085), idx * 80);
    });
  }

  playWarningSqueak() {
    this.playTone(620, 0.09, "sine", 0.065, 840);
  }

  playSpookedBoing() {
    this.playTone(440, 0.22, "triangle", 0.08, 190);
    setTimeout(() => this.playTone(520, 0.14, "sine", 0.06, 760), 110);
  }

  playClick() {
    this.playTone(480, 0.05, "sine", 0.05, 560);
  }

  playCashRegister() {
    this.playTone(987.77, 0.09, "triangle", 0.08, 1318.5);
    setTimeout(() => this.playTone(1567.98, 0.22, "sine", 0.085), 75);
  }

  playUpgradeFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.16, "triangle", 0.08), idx * 65);
    });
  }
}
