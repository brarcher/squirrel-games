/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * 100% locally synthesized Web Audio API sound effects for Squirrel Quest.
 * Every SFX is registered in SFX_CATALOG so the soundboard stays automatically in sync
 * as new sounds are added in future stages.
 */

export const SFX_CATALOG = [
  {
    id: "jump",
    method: "playJump",
    label: "Hero Jump",
    category: "Movement",
    description: "Quick upward hop chirp when Pip leaps.",
  },
  {
    id: "spring",
    method: "playSpring",
    label: "Spring Shroom Bounce",
    category: "Movement",
    description: "Elastic boing launch from bouncy grassland mushrooms.",
  },
  {
    id: "sword",
    method: "playSword",
    label: "Sword Slash",
    category: "Combat",
    description: "Crisp melee blade swipe.",
  },
  {
    id: "bow",
    method: "playBow",
    label: "Bow Shot",
    category: "Combat",
    description: "Tight bowstring release for ranged arrows.",
  },
  {
    id: "hit",
    method: "playHit",
    label: "Enemy Hit",
    category: "Combat",
    description: "Punchy impact thud when an attack lands.",
  },
  {
    id: "shield_clang",
    method: "playShieldClang",
    label: "Boss Shield Clang",
    category: "Combat",
    description: "Metallic deflect ring when hitting the boss's Defense Form.",
  },
  {
    id: "hero_hurt",
    method: "playHeroHurt",
    label: "Hero Hurt / Spikes",
    category: "Combat",
    description: "Warning buzz when Pip takes enemy or spike damage.",
  },
  {
    id: "pickup",
    method: "playPickup",
    label: "Acorn / Chest Pickup",
    category: "Items & Pickups",
    description: "Bright two-tone chime for acorns, chests, and perks.",
  },
  {
    id: "potion",
    method: "playPotion",
    label: "Drink Healing Potion",
    category: "Items & Pickups",
    description: "Sparkling ascending triad when sipping a ruby healing flask.",
  },
  {
    id: "enemy_defeat",
    method: "playEnemyDefeat",
    label: "Enemy Defeated",
    category: "Milestones",
    description: "Upbeat pop fanfare when a foe is vanquished.",
  },
  {
    id: "boss_fall",
    method: "playBossFall",
    label: "Boss Defeated & Fall",
    category: "Milestones",
    description: "Heavy tumble rumble followed by a triumphant victory flourish.",
  },
  {
    id: "portal",
    method: "playPortal",
    label: "Portal / Temple Door",
    category: "Milestones",
    description: "Magical harmonic swell when a door unlocks or stage portal opens.",
  },
];

export class QuestSfx {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  playById(id) {
    const entry = SFX_CATALOG.find((item) => item.id === id);
    if (!entry || typeof this[entry.method] !== "function") return false;
    this[entry.method]();
    return true;
  }

  _ctx() {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, endFreq, dur, type = "triangle", gainPeak = 0.14, delay = 0) {
    const ctx = this._ctx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  playJump() {
    this._tone(240, 480, 0.11, "triangle", 0.11);
  }

  playSpring() {
    this._tone(210, 760, 0.22, "sine", 0.16);
    this._tone(360, 920, 0.16, "triangle", 0.08, 0.04);
  }

  playSword() {
    this._tone(560, 190, 0.1, "sawtooth", 0.09);
    this._tone(320, 140, 0.08, "triangle", 0.08);
  }

  playBow() {
    this._tone(420, 680, 0.08, "triangle", 0.1);
  }

  playHit() {
    this._tone(190, 85, 0.1, "square", 0.1);
  }

  playShieldClang() {
    this._tone(880, 620, 0.12, "triangle", 0.12);
    this._tone(1320, 980, 0.09, "sine", 0.07);
  }

  playHeroHurt() {
    this._tone(240, 110, 0.18, "sawtooth", 0.12);
  }

  playPickup() {
    this._tone(587, 880, 0.09, "sine", 0.11);
    this._tone(880, 1174, 0.11, "sine", 0.09, 0.06);
  }

  playPotion() {
    this._tone(440, 587, 0.12, "sine", 0.12);
    this._tone(587, 880, 0.16, "sine", 0.11, 0.08);
    this._tone(880, 1174, 0.18, "triangle", 0.09, 0.16);
  }

  playEnemyDefeat() {
    this._tone(330, 520, 0.09, "triangle", 0.11);
    this._tone(520, 780, 0.14, "sine", 0.1, 0.06);
  }

  playBossFall() {
    this._tone(220, 70, 0.45, "sawtooth", 0.12);
    this._tone(440, 660, 0.16, "triangle", 0.11, 0.25);
    this._tone(660, 880, 0.26, "sine", 0.12, 0.42);
  }

  playPortal() {
    this._tone(392, 587, 0.18, "sine", 0.12);
    this._tone(587, 784, 0.2, "sine", 0.12, 0.1);
    this._tone(784, 1174, 0.28, "triangle", 0.12, 0.2);
  }
}
