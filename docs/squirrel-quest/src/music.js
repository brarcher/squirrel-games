/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * Ambient woodland adventure title soundscape (Octopath Woodlands / misty forest
 * sanctuary vibe). 100% locally synthesized via Web Audio API:
 * - Soft swaying forest breeze (filtered noise modulated by a slow LFO)
 * - Lush sustained open-fifth woodland pads in E Dorian / E natural minor
 * - Sparse echoing grotto harp/chime droplets
 * - Slow, unhurried wooden forest flute phrases with gentle vibrato
 */

const NOTE_FREQ = {
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  Fs3: 185.0,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
};

// 64 slow ambient pulses (~0.44s each = ~28s evolving woodland cycle)
// Warm, spacious wooden forest flute melody with generous breathing room
const FLUTE_MELODY = [
  // Em9 — stepping into the sunlit trees
  null, null, "B4", null, null, "E5", null, "Fs5",
  "G5", null, null, null, "Fs5", null, "E5", null,

  // Cmaj7 -> Dsus2 — dappled light over mossy stones
  "D5", null, null, null, null, null, "B4", null,
  "A4", null, null, "B4", "D5", null, null, null,

  // Am9 — wonder & quiet mystery in the grotto
  null, null, "E5", null, "G5", null, "A5", null,
  "G5", null, null, "Fs5", "E5", null, null, null,

  // Bm7 -> Dadd9 -> Em9 — gentle return to stillness
  "D5", null, null, "B4", "A4", null, null, null,
  "B4", null, null, null, null, null, null, null,
];

// Sparse, echoing crystal-grotto harp droplets (deliberately spacious)
const HARP_DROPS = [
  "E4", null, null, "B4", null, null, "Fs5", null,
  null, "G4", null, null, "B4", null, null, null,

  "C4", null, null, "G4", null, null, "D5", null,
  null, "A4", null, null, "Fs4", null, null, null,

  "A3", null, null, "E4", null, null, "B4", null,
  null, "C5", null, null, "G4", null, null, null,

  "B3", null, null, "Fs4", null, null, "A4", null,
  null, "E4", null, null, "B4", null, null, null,
];

// Sustained open-fifth ambient woodland pad chords (triggered every 8 steps)
const PAD_CHORDS = {
  0: ["E3", "B3", "Fs4"],
  8: ["E3", "B3", "G4"],
  16: ["C3", "G3", "D4"],
  24: ["D3", "A3", "E4"],
  32: ["A2", "E3", "B3"],
  40: ["C3", "G3", "E4"],
  48: ["B2", "Fs3", "D4"],
  56: ["E3", "B3", "Fs4"],
};

export class QuestMusic {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.windGain = null;
    this.windSource = null;
    this.windLfo = null;

    this.enabled = false;
    this.isRunning = false;
    this.stepIndex = 0;
    this.nextStepTime = 0;
    this.timerId = null;

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this._stopScheduler();
          this._setWindLevel(0.0001);
        } else if (this.enabled && this.ctx) {
          this._startScheduler();
          this._setWindLevel(0.055);
        }
      });
    }
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.enabled ? 0.24 : 0.0001, now, 0.14);
    }
    this._setWindLevel(this.enabled ? 0.055 : 0.0001);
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
    this._setWindLevel(0.055);
    this._startScheduler();
  }

  _ensureContext() {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();

    // Warm lowpass master bus for lush, misty woodland ambience
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = 2100;
    this.filter.Q.value = 0.5;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.enabled ? 0.24 : 0.0001;

    this.filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this._initForestBreeze();
    return this.ctx;
  }

  _initForestBreeze() {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.windSource) return;

    // 4-second soft brown/pink-tinted noise loop for gentle swaying canopy breeze
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.045 * white) / 1.045;
      data[i] = lastOut * 2.2;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 460;
    band.Q.value = 1.1;

    // Slow LFO makes the forest breeze swell gently in and out
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.value = 0.11;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(band.frequency);

    const windGain = ctx.createGain();
    windGain.gain.value = this.enabled ? 0.055 : 0.0001;

    noise.connect(band);
    band.connect(windGain);
    windGain.connect(this.masterGain);

    noise.start();
    lfo.start();
    this.windSource = noise;
    this.windLfo = lfo;
    this.windGain = windGain;
  }

  _setWindLevel(level) {
    if (!this.windGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.windGain.gain.cancelScheduledValues(now);
    this.windGain.gain.setTargetAtTime(level, now, 0.35);
  }

  _startScheduler() {
    if (this.isRunning || !this.ctx || !this.enabled) return;
    this.isRunning = true;
    this.nextStepTime = Math.max(this.ctx.currentTime + 0.08, this.nextStepTime || 0);
    this.timerId = setInterval(() => this._scheduleAhead(), 60);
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

    const stepDuration = 0.44; // Slow, unhurried ambient pulse
    while (this.nextStepTime < this.ctx.currentTime + 0.22) {
      this._scheduleStep(this.stepIndex, this.nextStepTime, stepDuration);
      this.stepIndex = (this.stepIndex + 1) % FLUTE_MELODY.length;
      this.nextStepTime += stepDuration;
    }
  }

  _scheduleStep(idx, time, dur) {
    // 1. Lush ambient woodland pad swells
    const chord = PAD_CHORDS[idx];
    if (chord) {
      for (const note of chord) {
        if (NOTE_FREQ[note]) {
          this._playPadVoice(NOTE_FREQ[note], time, dur * 8.2, 0.085);
        }
      }
    }

    // 2. Delicate grotto harp droplets with soft cave echo repeat
    const harp = HARP_DROPS[idx];
    if (harp && NOTE_FREQ[harp]) {
      const freq = NOTE_FREQ[harp];
      this._playHarpDrop(freq, time, dur * 2.4, 0.11);
      // Soft cave echo
      this._playHarpDrop(freq, time + dur * 0.75, dur * 1.9, 0.042);
    }

    // 3. Breathy wooden forest flute phrase
    const flute = FLUTE_MELODY[idx];
    if (flute && NOTE_FREQ[flute]) {
      this._playForestFlute(NOTE_FREQ[flute], time, dur * 3.1, 0.16);
    }
  }

  _playPadVoice(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    // Two gently detuned sine/triangle voices create warm storybook choir/string air
    for (const detune of [-4.5, 4.5]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = detune < 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime(detune, startTime);

      const attack = Math.min(1.1, duration * 0.35);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain * 0.55, startTime + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.08);
    }
  }

  _playHarpDrop(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  _playForestFlute(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc = ctx.createOscillator();
    const vibrato = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    // Subtle breathy vibrato blooming after the note settles
    vibrato.type = "sine";
    vibrato.frequency.setValueAtTime(4.8, startTime);
    vibGain.gain.setValueAtTime(0.0001, startTime);
    vibGain.gain.linearRampToValueAtTime(3.2, startTime + 0.35);

    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.filter);

    osc.start(startTime);
    vibrato.start(startTime);
    osc.stop(startTime + duration + 0.06);
    vibrato.stop(startTime + duration + 0.06);
  }
}
