/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * Cozy 16-bit fantasy adventure title music synthesizer (Zelda Fairy Fountain /
 * storybook woodland harp & ocarina vibe). 100% locally synthesized via Web Audio API.
 */

const NOTE_FREQ = {
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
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
  D6: 1174.66,
};

// 64 eighth-note heroic-yet-cozy storybook melody in G major / E minor wonder
const TITLE_MELODY = [
  // Phrase 1: Gentle sunlit wonder (G -> D -> Em -> C)
  "D5", null, "G5", null, "A5", null, "B5", null,
  "A5", null, "G5", "E5", "D5", null, null, null,
  "E5", null, "G5", null, "B5", null, "A5", "G5",
  "E5", null, "D5", null, "E5", null, null, null,

  // Phrase 2: Adventurous lift (C -> G -> Am -> D -> G)
  "G5", null, "A5", "B5", "C6", null, "B5", null,
  "A5", null, "G5", null, "D5", null, null, null,
  "E5", null, "G5", "A5", "B5", null, "A5", "G5",
  "A5", null, "B5", null, "G5", null, null, null,
];

// Flowing storybook harp arpeggios
const TITLE_HARP = [
  "G3", "B3", "D4", "G4", "D4", "B3", "D4", "G4",
  "D3", "A3", "D4", "F4", "D4", "A3", "D4", "A3",
  "E3", "G3", "B3", "E4", "B3", "G3", "B3", "E4",
  "C3", "E3", "G3", "C4", "G3", "E3", "G3", "C4",

  "C3", "E3", "G3", "C4", "G3", "E3", "G3", "C4",
  "G3", "B3", "D4", "G4", "D4", "B3", "D4", "G4",
  "A3", "C4", "E4", "A4", "D3", "A3", "D4", "F4",
  "G3", "B3", "D4", "G4", "B4", "G4", "D4", "B3",
];

// Soft grounded triangle bass
const TITLE_BASS = [
  "G2", null, null, null, "D3", null, null, null,
  "D3", null, null, null, "A2", null, null, null,
  "E3", null, null, null, "B2", null, null, null,
  "C3", null, null, null, "G2", null, null, null,

  "C3", null, null, null, "G2", null, null, null,
  "G2", null, null, null, "D3", null, null, null,
  "A2", null, null, null, "D3", null, null, null,
  "G2", null, null, null, "G2", null, null, null,
];

export class QuestMusic {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.enabled = true;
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
      this.masterGain.gain.setTargetAtTime(this.enabled ? 0.2 : 0.0001, now, 0.05);
    }
    if (this.enabled && this.ctx) {
      this._startScheduler();
    } else if (!this.enabled) {
      this._stopScheduler();
    }
  }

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
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = 3000;
    this.filter.Q.value = 0.6;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.enabled ? 0.2 : 0.0001;

    this.filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    return this.ctx;
  }

  _startScheduler() {
    if (this.isRunning || !this.ctx || !this.enabled) return;
    this.isRunning = true;
    this.nextStepTime = Math.max(this.ctx.currentTime + 0.06, this.nextStepTime || 0);
    this.timerId = setInterval(() => this._scheduleAhead(), 45);
  }

  _stopScheduler() {
    this.isRunning = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  _scheduleAhead() {
    if (!this.ctx || !this.enabled) return;
    if (this.ctx.state === "suspended") return;

    const stepDuration = 0.24; // ~125 BPM gentle eighth notes
    while (this.nextStepTime < this.ctx.currentTime + 0.16) {
      this._scheduleStep(this.stepIndex, this.nextStepTime, stepDuration);
      this.stepIndex = (this.stepIndex + 1) % TITLE_MELODY.length;
      this.nextStepTime += stepDuration;
    }
  }

  _scheduleStep(idx, time, dur) {
    const lead = TITLE_MELODY[idx];
    const harp = TITLE_HARP[idx];
    const bass = TITLE_BASS[idx];

    if (lead && NOTE_FREQ[lead]) {
      this._playTone(NOTE_FREQ[lead], time, dur * 1.85, "triangle", 0.26, 0.02);
      this._playTone(NOTE_FREQ[lead] * 2, time, dur * 1.1, "sine", 0.06, 0.01);
    }

    if (harp && NOTE_FREQ[harp]) {
      this._playTone(NOTE_FREQ[harp], time, dur * 0.95, "sine", 0.13, 0.008);
    }

    if (bass && NOTE_FREQ[bass]) {
      this._playTone(NOTE_FREQ[bass], time, dur * 2.8, "triangle", 0.18, 0.025);
    }
  }

  _playTone(freq, startTime, duration, type, peakGain, attack) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }
}
