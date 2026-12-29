/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * Multi-theme Web Audio API soundtrack engine for Squirrel Quest (100% locally synthesized):
 * - "title": Serene ambient woodland grotto soundscape (swaying canopy breeze,
 *            sustained open-fifth pads, echoing harp drops, breathy forest flute)
 * - "grassland": Wide-open sunlit daytime adventure theme (Octopath Flatlands /
 *                Zelda Overworld spirit — soaring heroic melody, warm acoustic
 *                lute/harp accompaniment, walking bass, and gentle travel pulse)
 */

const NOTE_FREQ = {
  G2: 98.0,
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
  C6: 1046.5,
  D6: 1174.66,
};

/* ==================== THEME 1: AMBIENT FOREST TITLE ==================== */

const TITLE_FLUTE = [
  null, null, "B4", null, null, "E5", null, "Fs5",
  "G5", null, null, null, "Fs5", null, "E5", null,

  "D5", null, null, null, null, null, "B4", null,
  "A4", null, null, "B4", "D5", null, null, null,

  null, null, "E5", null, "G5", null, "A5", null,
  "G5", null, null, "Fs5", "E5", null, null, null,

  "D5", null, null, "B4", "A4", null, null, null,
  "B4", null, null, null, null, null, null, null,
];

const TITLE_HARP = [
  "E4", null, null, "B4", null, null, "Fs5", null,
  null, "G4", null, null, "B4", null, null, null,

  "C4", null, null, "G4", null, null, "D5", null,
  null, "A4", null, null, "Fs4", null, null, null,

  "A3", null, null, "E4", null, null, "B4", null,
  null, "C5", null, null, "G4", null, null, null,

  "B3", null, null, "Fs4", null, null, "A4", null,
  null, "E4", null, null, "B4", null, null, null,
];

const TITLE_PADS = {
  0: ["E3", "B3", "Fs4"],
  8: ["E3", "B3", "G4"],
  16: ["C3", "G3", "D4"],
  24: ["D3", "A3", "E4"],
  32: ["A2", "E3", "B3"],
  40: ["C3", "G3", "E4"],
  48: ["B2", "Fs3", "D4"],
  56: ["E3", "B3", "Fs4"],
};

/* ==================== THEME 2: SUNLIT GRASSLAND ADVENTURE ==================== */

// 64 crisp eighth-notes (~0.21s each = ~142 BPM breezy sunlit marching adventure in G Major!)
const GRASS_LEAD = [
  // Phrase A: Wide-open sunlit horizon (G -> D/F# -> Em -> C)
  "D5", null, "G5", null, "A5", "B5", "D6", null,
  "B5", null, "A5", "G5", "A5", null, null, null,
  "G5", null, "E5", "G5", "B5", null, "A5", "G5",
  "E5", null, "G5", null, "D5", null, null, null,

  // Phrase A2: Brave step over the meadow hills (C -> G -> Am -> D -> G)
  "E5", "Fs5", "G5", null, "C6", null, "B5", "A5",
  "B5", null, "G5", null, "D5", null, "G5", null,
  "A5", null, "B5", "A5", "G5", null, "Fs5", "E5",
  "Fs5", null, "A5", null, "D5", null, null, null,

  // Phrase B: Soaring open-sky chorus (C -> D -> G -> Em -> C -> D -> G)
  "C6", null, "B5", "A5", "G5", null, "E5", null,
  "A5", null, "G5", "Fs5", "D5", null, "A5", null,
  "B5", null, "D6", null, "B5", "A5", "G5", "E5",
  "G5", null, "A5", null, "B5", null, null, null,

  // Phrase B2: Sunny cadence home to the trail
  "C6", null, "G5", "E5", "A5", null, "G5", "Fs5",
  "G5", null, "D5", "B4", "E5", null, "G5", null,
  "A5", null, "B5", "C6", "D6", null, "A5", "B5",
  "G5", null, null, null, null, null, null, null,
];

// Breezy acoustic lute/harp chord strums on off-beats & arpeggios
const GRASS_LUTE = [
  "G4", null, "B4", "D5", "G4", null, "B4", "D5",
  "Fs4", null, "A4", "D5", "Fs4", null, "A4", "D5",
  "E4", null, "G4", "B4", "E4", null, "G4", "B4",
  "C4", null, "E4", "G4", "D4", null, "G4", "B4",

  "C4", null, "E4", "G4", "C4", null, "E4", "G4",
  "G4", null, "B4", "D5", "G4", null, "B4", "D5",
  "A4", null, "C5", "E5", "A4", null, "C5", "E5",
  "D4", null, "Fs4", "A4", "D4", "Fs4", "A4", null,

  "C4", null, "E4", "G4", "C4", null, "E4", "G4",
  "D4", null, "Fs4", "A4", "D4", null, "Fs4", "A4",
  "G4", null, "B4", "D5", "E4", null, "G4", "B4",
  "E4", null, "G4", "B4", "D4", null, "G4", "B4",

  "C4", null, "E4", "G4", "D4", null, "Fs4", "A4",
  "G4", null, "B4", "D5", "E4", null, "G4", "B4",
  "A4", null, "C5", "E5", "D4", null, "Fs4", "A4",
  "G4", "B4", "D5", "G5", null, null, null, null,
];

// Grounded traveling bass line
const GRASS_BASS = [
  "G2", null, null, "D3", "G2", null, "B2", null,
  "D3", null, null, "A2", "D3", null, "Fs3", null,
  "E3", null, null, "B2", "E3", null, "G3", null,
  "C3", null, "G2", null, "D3", null, "A2", null,

  "C3", null, null, "G2", "C3", null, "E3", null,
  "G2", null, null, "D3", "G2", null, "B2", null,
  "A2", null, null, "E3", "A2", null, "C3", null,
  "D3", null, "A2", null, "D3", null, "Fs3", null,

  "C3", null, null, "G2", "C3", null, "E3", null,
  "D3", null, null, "A2", "D3", null, "Fs3", null,
  "G2", null, "D3", null, "E3", null, "B2", null,
  "E3", null, "B2", null, "G2", null, "D3", null,

  "C3", null, "G2", null, "D3", null, "A2", null,
  "G2", null, "D3", null, "E3", null, "B2", null,
  "A2", null, "E3", null, "D3", null, "A2", null,
  "G2", null, "D3", null, "G2", null, null, null,
];

export class QuestMusic {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.windGain = null;
    this.windSource = null;
    this.windLfo = null;
    this.shakerBuffer = null;

    this.enabled = false;
    this.theme = "title"; // "title" | "grassland"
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
          this._syncThemeAmbience();
        }
      });
    }
  }

  setTheme(theme) {
    const next = theme === "grassland" ? "grassland" : "title";
    if (this.theme === next) return;
    this.theme = next;
    this.stepIndex = 0;
    if (this.ctx) {
      this.nextStepTime = this.ctx.currentTime + 0.08;
      this._syncThemeAmbience();
    }
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.enabled ? 0.24 : 0.0001, now, 0.14);
    }
    this._syncThemeAmbience();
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
    this._syncThemeAmbience();
    this._startScheduler();
  }

  _syncThemeAmbience() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Title uses misty forest breeze + warm lowpass; Grassland opens the sky brighter!
    if (this.filter) {
      this.filter.frequency.setTargetAtTime(
        this.theme === "grassland" ? 3600 : 2100,
        now,
        0.2,
      );
    }
    const windLevel = !this.enabled
      ? 0.0001
      : this.theme === "grassland"
        ? 0.018
        : 0.055;
    this._setWindLevel(windLevel);
  }

  _ensureContext() {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = this.theme === "grassland" ? 3600 : 2100;
    this.filter.Q.value = 0.5;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.enabled ? 0.24 : 0.0001;

    this.filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this._initForestBreeze();
    this._initShakerBuffer();
    return this.ctx;
  }

  _initShakerBuffer() {
    const ctx = this.ctx;
    if (!ctx || this.shakerBuffer) return;
    const len = Math.floor(ctx.sampleRate * 0.05);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    this.shakerBuffer = buf;
  }

  _initForestBreeze() {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.windSource) return;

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

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.value = 0.11;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(band.frequency);

    const windGain = ctx.createGain();
    windGain.gain.value = 0.0001;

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
    this.windGain.gain.setTargetAtTime(level, now, 0.3);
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

    const stepDuration = this.theme === "grassland" ? 0.21 : 0.44;
    const loopLen = this.theme === "grassland" ? GRASS_LEAD.length : TITLE_FLUTE.length;

    while (this.nextStepTime < this.ctx.currentTime + 0.18) {
      if (this.theme === "grassland") {
        this._scheduleGrasslandStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      } else {
        this._scheduleTitleStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      }
      this.stepIndex = (this.stepIndex + 1) % loopLen;
      this.nextStepTime += stepDuration;
    }
  }

  _scheduleTitleStep(idx, time, dur) {
    const chord = TITLE_PADS[idx];
    if (chord) {
      for (const note of chord) {
        if (NOTE_FREQ[note]) {
          this._playPadVoice(NOTE_FREQ[note], time, dur * 8.2, 0.085);
        }
      }
    }

    const harp = TITLE_HARP[idx];
    if (harp && NOTE_FREQ[harp]) {
      const freq = NOTE_FREQ[harp];
      this._playPluck(freq, time, dur * 2.4, "sine", 0.11);
      this._playPluck(freq, time + dur * 0.75, dur * 1.9, "sine", 0.042);
    }

    const flute = TITLE_FLUTE[idx];
    if (flute && NOTE_FREQ[flute]) {
      this._playForestFlute(NOTE_FREQ[flute], time, dur * 3.1, 0.16);
    }
  }

  _scheduleGrasslandStep(idx, time, dur) {
    // 1. Soaring sunlit adventure lead (warm bright triangle + soft octave shimmer)
    const lead = GRASS_LEAD[idx];
    if (lead && NOTE_FREQ[lead]) {
      this._playSunlitLead(NOTE_FREQ[lead], time, dur * 1.95, 0.2);
    }

    // 2. Breezy acoustic lute/harp chord strums
    const lute = GRASS_LUTE[idx];
    if (lute && NOTE_FREQ[lute]) {
      this._playPluck(NOTE_FREQ[lute], time, dur * 1.15, "triangle", 0.11);
    }

    // 3. Steady warm traveling bass
    const bass = GRASS_BASS[idx];
    if (bass && NOTE_FREQ[bass]) {
      this._playPluck(NOTE_FREQ[bass], time, dur * 2.2, "triangle", 0.2);
    }

    // 4. Light open-road shaker / tambourine walking pulse on off-beats
    if (idx % 2 === 1) {
      this._playShaker(time, idx % 4 === 3 ? 0.045 : 0.025);
    }
  }

  _playSunlitLead(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    // Warm heroic woodwind/string-like triangle + gentle upper harmonic air
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const gain2 = ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    gain2.gain.setValueAtTime(0.0001, startTime);
    gain2.gain.linearRampToValueAtTime(peakGain * 0.22, startTime + 0.02);
    gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.8);

    osc1.connect(gain);
    osc2.connect(gain2);
    gain.connect(this.filter);
    gain2.connect(this.filter);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
  }

  _playShaker(startTime, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter || !this.shakerBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.shakerBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(4200, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peakGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.045);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.filter);
    src.start(startTime);
  }

  _playPadVoice(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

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

  _playPluck(freq, startTime, duration, type, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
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
