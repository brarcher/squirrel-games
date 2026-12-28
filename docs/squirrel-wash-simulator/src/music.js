/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * Playful 16-bit cartoon chiptune background music engine (Kirby / Mario Paint vibe).
 * 100% locally synthesized with the Web Audio API (zero external audio files).
 *
 * Supports 3 dynamic themes that match the player's current screen & progression:
 * - "title": Gentle bubbly music-box chiptune variation
 * - "backyard": Sunny bouncy 16-bit cartoon tune (bell lead + triangle bass + soft brush)
 * - "salon": Upbeat Storefront Salon arrangement adding a sparkly harmony arpeggio layer
 */

const NOTE_FREQ = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
};

// 32 eighth-note gentle bubbly bath-time melody for Title Screen
const TITLE_MELODY = [
  "E5", null, "G5", null, "C6", null, "G5", "E5",
  "F5", null, "A5", null, "G5", null, null, null,
  "D5", null, "F5", null, "B5", null, "G5", "F5",
  "E5", null, "G5", null, "C5", null, null, null,
];

const TITLE_BASS = [
  "C3", null, null, null, "G3", null, null, null,
  "F3", null, null, null, "C3", null, "G3", null,
  "G3", null, null, null, "D3", null, null, null,
  "C3", null, "E3", null, "G3", null, null, null,
];

// 64 eighth-note (8-bar A + 8-bar B) playful Kirby / Mario Paint style cartoon melody
const GAME_MELODY = [
  // Section A: Sunny bouncy hook (C -> Am -> F -> G)
  "G4", "C5", "E5", null, "G5", null, "E5", "C5",
  "A4", "C5", "E5", null, "A5", null, "G5", null,
  "F5", null, "E5", "D5", "C5", null, "A4", "C5",
  "D5", null, "E5", "F5", "G5", null, null, null,

  // Section A2: Playful hop answer (C -> F -> Dm -> G7)
  "E5", "G5", "C6", null, "G5", null, "E5", "G5",
  "A5", null, "G5", "F5", "E5", null, "C5", null,
  "D5", "F5", "A5", null, "G5", "F5", "E5", "D5",
  "C5", null, "E5", null, "G5", null, null, null,

  // Section B: Cheerful bridge (F -> G -> Em -> Am)
  "A5", null, "F5", "A5", "C6", null, "A5", null,
  "G5", null, "D5", "G5", "B5", null, "G5", null,
  "E5", "G5", "B5", null, "A5", "G5", "E5", null,
  "C5", "E5", "A5", null, "G5", null, "E5", null,

  // Section B2: Joyful turnaround back home (F -> G -> C)
  "F5", null, "A5", "G5", "F5", null, "D5", null,
  "G5", null, "B5", "A5", "G5", null, "F5", "D5",
  "E5", "G5", "C6", null, "G5", "E5", "D5", "E5",
  "C5", null, null, null, "G4", null, null, null,
];

const GAME_BASS = [
  // Section A
  "C3", null, "G3", null, "C3", null, "G3", null,
  "A3", null, "E3", null, "A3", null, "E3", null,
  "F3", null, "C3", null, "F3", null, "C3", null,
  "G3", null, "D3", null, "G3", "A3", "B3", null,

  // Section A2
  "C3", null, "G3", null, "E3", null, "C3", null,
  "F3", null, "C3", null, "F3", null, "A3", null,
  "D3", null, "A3", null, "G3", null, "D3", null,
  "C3", null, "G3", null, "C3", null, "G3", null,

  // Section B
  "F3", null, "C3", null, "F3", null, "A3", null,
  "G3", null, "D3", null, "G3", null, "B3", null,
  "E3", null, "B3", null, "E3", null, "G3", null,
  "A3", null, "E3", null, "A3", null, "G3", null,

  // Section B2
  "F3", null, "C3", null, "D3", null, "F3", null,
  "G3", null, "D3", null, "G3", null, "B3", null,
  "C3", null, "G3", null, "E3", null, "G3", null,
  "C3", null, "G3", null, "C3", null, null, null,
];

// Sparkly 16-bit harmony arpeggio layer unlocked when playing in the Storefront Salon!
const SALON_SPARKLE = [
  "C5", "E5", "G5", "E5", "C5", "E5", "G5", "E5",
  "C5", "E5", "A5", "E5", "C5", "E5", "A5", "E5",
  "C5", "F5", "A5", "F5", "C5", "F5", "A5", "F5",
  "D5", "G5", "B5", "G5", "D5", "G5", "B5", "G5",

  "C5", "E5", "G5", "E5", "C5", "E5", "G5", "E5",
  "C5", "F5", "A5", "F5", "C5", "F5", "A5", "F5",
  "D5", "F5", "A5", "F5", "D5", "G5", "B5", "G5",
  "C5", "E5", "G5", "E5", "C5", "E5", "G5", "E5",

  "C5", "F5", "A5", "F5", "C5", "F5", "A5", "F5",
  "D5", "G5", "B5", "G5", "D5", "G5", "B5", "G5",
  "E5", "G5", "B5", "G5", "E5", "G5", "B5", "G5",
  "C5", "E5", "A5", "E5", "C5", "E5", "A5", "E5",

  "C5", "F5", "A5", "F5", "D5", "F5", "A5", "F5",
  "D5", "G5", "B5", "G5", "D5", "G5", "B5", "G5",
  "C5", "E5", "G5", "E5", "C5", "E5", "G5", "E5",
  "C5", "E5", "G5", "C6", null, null, null, null,
];

export class BackgroundMusic {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.noiseBuffer = null;

    this.enabled = true;
    this.theme = "title"; // "title" | "backyard" | "salon"
    this.isRunning = false;
    this.stepIndex = 0;
    this.nextStepTime = 0;
    this.timerId = null;

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this._stopScheduler();
        } else if (this.enabled && this.ctx) {
          this._startScheduler();
        }
      });
    }
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.enabled ? 0.14 : 0.0, now, 0.04);
    }
    if (this.enabled) {
      if (this.ctx) {
        this._startScheduler();
      }
    } else {
      this._stopScheduler();
    }
  }

  setTheme(theme) {
    if (this.theme === theme) return;
    this.theme = theme;
    // Reset phrase neatly when moving between Title and Gameplay
    this.stepIndex = 0;
  }

  /**
   * Call from any user gesture (click/tap/keydown) to unlock browser Web Audio
   * and fade in the background chiptune gently if enabled.
   */
  unlockAndStart() {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    this._startScheduler();
  }

  _ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Gentle low-pass filter keeps 16-bit square/bell waves warm and cozy for kids
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = "lowpass";
      this.filter.frequency.value = 2400;
      this.filter.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.14 : 0.0;

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Tiny local white-noise buffer for soft brush hi-hat percussion
      const length = Math.floor(this.ctx.sampleRate * 0.04);
      this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return this.ctx;
  }

  _startScheduler() {
    if (!this.enabled || this.isRunning || !this.ctx) return;
    if (typeof document !== "undefined" && document.hidden) return;
    this.isRunning = true;
    this.nextStepTime = Math.max(this.ctx.currentTime + 0.05, this.nextStepTime);
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.14, now, 0.06);

    this.timerId = setInterval(() => this._tickScheduler(), 45);
  }

  _stopScheduler() {
    this.isRunning = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  _getStepDurationSeconds() {
    // Duration of one 8th note
    const bpm = this.theme === "title" ? 114 : this.theme === "salon" ? 134 : 128;
    return 60 / bpm / 2;
  }

  _tickScheduler() {
    if (!this.enabled || !this.ctx || !this.isRunning) return;
    if (this.ctx.state !== "running") return;

    const lookAhead = 0.14;
    while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
      this._scheduleStep(this.stepIndex, this.nextStepTime);
      const stepDur = this._getStepDurationSeconds();
      this.nextStepTime += stepDur;
      const patternLen = this.theme === "title" ? TITLE_MELODY.length : GAME_MELODY.length;
      this.stepIndex = (this.stepIndex + 1) % patternLen;
    }
  }

  _scheduleStep(idx, time) {
    const stepDur = this._getStepDurationSeconds();

    if (this.theme === "title") {
      const leadNote = TITLE_MELODY[idx % TITLE_MELODY.length];
      const bassNote = TITLE_BASS[idx % TITLE_BASS.length];
      if (leadNote) {
        this._playBellLead(NOTE_FREQ[leadNote], time, stepDur * 1.45, 0.34, true);
      }
      if (bassNote) {
        this._playTriangleBass(NOTE_FREQ[bassNote], time, stepDur * 1.6, 0.38);
      }
      return;
    }

    const leadNote = GAME_MELODY[idx % GAME_MELODY.length];
    const bassNote = GAME_BASS[idx % GAME_BASS.length];

    if (leadNote) {
      this._playBellLead(NOTE_FREQ[leadNote], time, stepDur * 0.92, 0.32, false);
    }
    if (bassNote) {
      this._playTriangleBass(NOTE_FREQ[bassNote], time, stepDur * 1.2, 0.44);
    }

    // Soft bouncy off-beat brush tick
    if (idx % 2 === 1) {
      this._playSoftHat(time, this.theme === "salon" ? 0.14 : 0.09);
    }

    // Extra sparkly 16-bit arpeggio layer in the Storefront Salon!
    if (this.theme === "salon") {
      const arpNote = SALON_SPARKLE[idx % SALON_SPARKLE.length];
      if (arpNote) {
        this._playSparkleArp(NOTE_FREQ[arpNote], time, stepDur * 0.65, 0.13);
      }
    }
  }

  _playBellLead(freq, time, duration, volume, isMusicBox) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const gain = ctx.createGain();
    const shimmerGain = ctx.createGain();

    // Soft 16-bit square/triangle hybrid bell lead
    osc.type = isMusicBox ? "triangle" : "square";
    osc.frequency.setValueAtTime(freq, time);

    shimmer.type = "sine";
    shimmer.frequency.setValueAtTime(freq * 2, time);

    gain.gain.setValueAtTime(0.0008, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(volume * 0.45, time + duration * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + duration);

    shimmerGain.gain.setValueAtTime(0.0008, time);
    shimmerGain.gain.linearRampToValueAtTime(volume * 0.25, time + 0.008);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0008, time + duration * 0.65);

    osc.connect(gain);
    shimmer.connect(shimmerGain);
    gain.connect(this.filter);
    shimmerGain.connect(this.filter);

    osc.start(time);
    shimmer.start(time);
    osc.stop(time + duration + 0.02);
    shimmer.stop(time + duration + 0.02);
  }

  _playTriangleBass(freq, time, duration, volume) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  _playSparkleArp(freq, time, duration, volume) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0008, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + duration);

    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  _playSoftHat(time, volume) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 6200;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.028);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);
    src.start(time);
    src.stop(time + 0.032);
  }
}
