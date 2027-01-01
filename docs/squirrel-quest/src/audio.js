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
    id: "water_splash",
    method: "playWaterSplash",
    label: "Forest Water Splash",
    category: "Movement",
    description: "Bubbly splash and rescue chime when Pip tumbles into Forest water.",
  },
  {
    id: "swim_kick",
    method: "playSwimKick",
    label: "Underwater Swim Kick",
    category: "Movement",
    description: "Buoyant flipper stroke and bubble rise when swimming upward in The Ocean.",
  },
  {
    id: "electric_zap",
    method: "playElectricZap",
    label: "Barnacle Electric Zap",
    category: "Combat",
    description: "Crackling electric discharge fired by Zap the Barnacle.",
  },
  {
    id: "lava_splash",
    method: "playLavaSplash",
    label: "Volcano Lava Scorch",
    category: "Movement",
    description: "Sizzling magma plunge and scorch warning when Pip touches lava or Bigback Lava Worm surges.",
  },
  {
    id: "steam_vent",
    method: "playSteamVent",
    label: "Steam Vent Launch",
    category: "Movement",
    description: "Rushing superheated volcanic steam whoosh launching Pip onto high ledges.",
  },
  {
    id: "ladder_step",
    method: "playLadderStep",
    label: "Iron Ladder Rung",
    category: "Movement",
    description: "Crisp iron rung clink as Pip climbs volcanic ladders.",
  },
  {
    id: "fireball",
    method: "playFireball",
    label: "Magma Fireball / Boulder",
    category: "Combat",
    description: "Fiery whoosh when Cinder Imp or Big Rock hurls molten projectiles.",
  },
  {
    id: "rock_shatter",
    method: "playRockShatter",
    label: "Falling Lava Rock Shatter",
    category: "Combat",
    description: "Rocky volcanic crunch and ember pop when a falling lava rock hits stone.",
  },
  {
    id: "boss_slam",
    method: "playBossSlam",
    label: "Big Rock Quake Slam",
    category: "Combat",
    description: "Earth-shaking caldera rumble as Big Rock unleashes magma shockwaves.",
  },
  {
    id: "wall_break",
    method: "playWallBreak",
    label: "Mineable Wall Shatter",
    category: "Movement",
    description: "Crunchy timber-and-ore shatter when Pip slashes through a breakable mine wall.",
  },
  {
    id: "elevator",
    method: "playElevator",
    label: "Mine Elevator Lift",
    category: "Movement",
    description: "Mechanical winch clank and rising iron hum when stepping onto a mine elevator.",
  },
  {
    id: "tnt_tick",
    method: "playTntTick",
    label: "TNT / C4 Fuse Tick",
    category: "Combat",
    description: "Urgent countdown beep and sizzling fuse warning on TNT pads or planted C4.",
  },
  {
    id: "explosion",
    method: "playExplosion",
    label: "TNT / C4 Blast Explosion",
    category: "Combat",
    description: "Heavy underground cavern detonation when TNT or C4 ground blows up.",
  },
  {
    id: "earth_crumble",
    method: "playEarthCrumble",
    label: "Unstable Earth Crumble",
    category: "Movement",
    description: "Cascading pebbles and collapsing stone as unstable mine flooring gives way.",
  },
  {
    id: "worm_punch",
    method: "playWormPunch",
    label: "Wiggle Worm Boxing Punch",
    category: "Combat",
    description: "Heavy boxing-glove swoosh and thump from Wiggle Worm's haymaker.",
  },
  {
    id: "ice_slide",
    method: "playIceSlide",
    label: "Glacier Ice Slide",
    category: "Movement",
    description: "Crisp crystalline skate-glide whoosh when Pip slides across slippery alpine ice.",
  },
  {
    id: "icicle_crack",
    method: "playIcicleCrack",
    label: "Hanging Icicle Crack",
    category: "Combat",
    description: "Sharp glassy creak and snap warning right before a hanging icicle drops.",
  },
  {
    id: "ice_shatter",
    method: "playIceShatter",
    label: "Ice Block / Icicle Shatter",
    category: "Combat",
    description: "Sparkling crystal frost shatter when Pip smashes an ice block or an icicle lands.",
  },
  {
    id: "snow_gust",
    method: "playSnowGust",
    label: "Mountain Wind Gust",
    category: "Movement",
    description: "Swirling frosty alpine wind rush pushing snow across high peaks.",
  },
  {
    id: "yeti_roar",
    method: "playYetiRoar",
    label: "Frosthorn Yeti / Glacier Roar",
    category: "Combat",
    description: "Deep echoing mountain bellow and frost stomp from the Snowy Peaks bosses.",
  },
  {
    id: "fire_arrow",
    method: "playFireArrow",
    label: "Fire Arrow Shot",
    category: "Combat",
    description: "Crackling flame-whoosh bow release when Pip looses a Stage 7 Fire Arrow.",
  },
  {
    id: "wood_burn",
    method: "playWoodBurn",
    label: "Swamp Wood & Tree Ignite",
    category: "Combat",
    description: "Sizzling timber ignition and rising fire crackle as swamp wood or dead trees turn to ash.",
  },
  {
    id: "mud_squelch",
    method: "playMudSquelch",
    label: "Quagmire Mud Squelch",
    category: "Movement",
    description: "Thick wet marsh squelch as Pip sinks into or hops out of the Sinking Quagmire Bog.",
  },
  {
    id: "turtle_snap",
    method: "playTurtleSnap",
    label: "Snapping Turtle Jaw Crunch",
    category: "Combat",
    description: "Heavy beak snap and shell thud from the Swamp Snapping Turtle miniboss.",
  },
  {
    id: "frog_croak",
    method: "playFrogCroak",
    label: "Chad Frog Deep Croak",
    category: "Combat",
    description: "Deep resonant bass ribbit bellow when Chad Frog flexes or leaps across the boss arena.",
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
    id: "hero_defeat",
    method: "playHeroDefeat",
    label: "Pip Fallen / KO Cue",
    category: "Milestones",
    description: "Gentle descending RPG cue played as Pip tumbles over after running out of HP.",
  },
  {
    id: "boss_fall",
    method: "playBossFall",
    label: "Boss Defeated & Fall",
    category: "Milestones",
    description: "Heavy stone tumble rumble as the boss topples over.",
  },
  {
    id: "boss_victory",
    method: "playBossVictory",
    label: "Stage Boss Victory Jingle",
    category: "Milestones",
    description: "Triumphant short brass-and-chime fanfare played when the stage boss falls.",
  },
  {
    id: "portal",
    method: "playPortal",
    label: "Portal / Temple Door",
    category: "Milestones",
    description: "Magical harmonic swell when a door unlocks or stage portal opens.",
  },
  {
    id: "xp_tick",
    method: "playXpTick",
    label: "XP Tally Tick",
    category: "Milestones",
    description: "Crisp soft tally blip as XP counts into Pip's experience bar.",
  },
  {
    id: "level_up",
    method: "playLevelUp",
    label: "Hero Level Up!",
    category: "Milestones",
    description: "Sparkling ascending RPG chime when Pip levels up between stages.",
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

  playWaterSplash() {
    // Bubbly water plunge + soft splash ripples
    this._tone(360, 115, 0.16, "sine", 0.14);
    this._tone(240, 520, 0.08, "sine", 0.09, 0.07);
    this._tone(310, 620, 0.09, "triangle", 0.08, 0.13);
    this._tone(180, 95, 0.14, "triangle", 0.09, 0.03);
  }

  playSwimKick() {
    // Soft buoyant underwater flipper stroke & rising bubble chirp
    this._tone(175, 340, 0.11, "sine", 0.1);
    this._tone(290, 540, 0.07, "sine", 0.06, 0.04);
  }

  playElectricZap() {
    // Crackling high-voltage electric spark for Zap the Barnacle!
    this._tone(920, 260, 0.12, "sawtooth", 0.09);
    this._tone(1420, 540, 0.09, "square", 0.06, 0.04);
    this._tone(740, 1180, 0.08, "sawtooth", 0.07, 0.09);
  }

  playLavaSplash() {
    // Sizzling volcanic magma plunge + low molten rumble
    this._tone(180, 68, 0.24, "sawtooth", 0.14);
    this._tone(540, 190, 0.16, "sawtooth", 0.07, 0.03);
    this._tone(120, 52, 0.22, "triangle", 0.12, 0.05);
  }

  playSteamVent() {
    // Superheated upward geyser whoosh
    this._tone(220, 860, 0.24, "triangle", 0.13);
    this._tone(480, 1240, 0.18, "sine", 0.08, 0.04);
  }

  playLadderStep() {
    // Crisp metallic iron rung clink
    this._tone(520, 640, 0.045, "triangle", 0.06);
  }

  playFireball() {
    // Fiery projectile launch whoosh
    this._tone(360, 130, 0.16, "sawtooth", 0.1);
    this._tone(240, 95, 0.14, "triangle", 0.09, 0.03);
  }

  playRockShatter() {
    // Falling lava rock crunch on volcanic stone
    this._tone(165, 58, 0.16, "square", 0.09);
    this._tone(290, 110, 0.11, "sawtooth", 0.07, 0.04);
  }

  playBossSlam() {
    // Deep earth-shaking rumble when Big Rock slams shockwaves!
    this._tone(135, 38, 0.42, "sawtooth", 0.16);
    this._tone(92, 34, 0.46, "triangle", 0.16, 0.03);
    this._tone(220, 65, 0.24, "square", 0.08, 0.02);
  }

  playWallBreak() {
    // Crunchy timber & ore shatter when breaking a mineable wall
    this._tone(220, 72, 0.15, "square", 0.12);
    this._tone(380, 115, 0.11, "sawtooth", 0.09, 0.03);
    this._tone(150, 52, 0.18, "triangle", 0.11, 0.06);
  }

  playElevator() {
    // Mechanical winch clank + smooth rising iron hum
    this._tone(420, 260, 0.06, "square", 0.08);
    this._tone(145, 290, 0.28, "triangle", 0.11, 0.05);
    this._tone(290, 435, 0.22, "sine", 0.06, 0.08);
  }

  playTntTick() {
    // Crisp warning countdown beep + short fuse sizzle
    this._tone(880, 820, 0.07, "square", 0.09);
    this._tone(1320, 960, 0.05, "triangle", 0.06, 0.05);
  }

  playExplosion() {
    // Heavy subterranean TNT / C4 blast boom!
    this._tone(155, 32, 0.48, "sawtooth", 0.18);
    this._tone(95, 28, 0.54, "triangle", 0.18, 0.02);
    this._tone(320, 58, 0.28, "square", 0.12, 0.03);
    this._tone(210, 44, 0.36, "sawtooth", 0.11, 0.12);
  }

  playEarthCrumble() {
    // Cascading loose pebbles & collapsing mine floor
    this._tone(310, 130, 0.1, "square", 0.08);
    this._tone(240, 95, 0.12, "triangle", 0.09, 0.06);
    this._tone(185, 68, 0.16, "sawtooth", 0.08, 0.12);
    this._tone(135, 52, 0.18, "triangle", 0.09, 0.18);
  }

  playWormPunch() {
    // Punchy boxing-glove swoosh and impact thump for Wiggle Worm!
    this._tone(480, 140, 0.11, "sawtooth", 0.11);
    this._tone(160, 58, 0.16, "square", 0.13, 0.05);
    this._tone(110, 46, 0.18, "triangle", 0.12, 0.07);
  }

  playIceSlide() {
    // Crisp crystalline skate-glide whoosh across glacier ice
    this._tone(1480, 920, 0.14, "sine", 0.07);
    this._tone(2120, 1360, 0.12, "triangle", 0.05, 0.02);
    this._tone(760, 1180, 0.1, "sine", 0.04, 0.05);
  }

  playIcicleCrack() {
    // Sharp glassy creak & fracture snap right before an icicle drops!
    this._tone(1820, 2480, 0.045, "triangle", 0.085);
    this._tone(1340, 980, 0.055, "square", 0.065, 0.04);
    this._tone(2640, 1980, 0.05, "sine", 0.07, 0.08);
  }

  playIceShatter() {
    // Sparkling frozen crystal burst!
    this._tone(1980, 620, 0.09, "triangle", 0.11);
    this._tone(2860, 1120, 0.08, "sine", 0.09, 0.02);
    this._tone(1440, 420, 0.12, "square", 0.08, 0.04);
    this._tone(2420, 1680, 0.09, "sine", 0.07, 0.07);
    this._tone(1760, 1240, 0.1, "triangle", 0.05, 0.11);
  }

  playSnowGust() {
    // Swirling frosty alpine mountain breeze sweep
    this._tone(340, 680, 0.24, "sine", 0.07);
    this._tone(520, 310, 0.28, "triangle", 0.055, 0.14);
    this._tone(960, 1420, 0.18, "sine", 0.04, 0.06);
  }

  playYetiRoar() {
    // Deep echoing alpine bellow + icy ground stomp
    this._tone(195, 72, 0.34, "sawtooth", 0.15);
    this._tone(142, 54, 0.38, "triangle", 0.15, 0.04);
    this._tone(260, 108, 0.26, "square", 0.08, 0.08);
    this._tone(88, 38, 0.32, "sine", 0.14, 0.16);
  }

  playFireArrow() {
    // Tight bow release + crackling flame whoosh
    this._tone(520, 290, 0.08, "triangle", 0.12);
    this._tone(340, 820, 0.16, "sawtooth", 0.075, 0.03);
    this._tone(680, 260, 0.18, "sine", 0.08, 0.06);
  }

  playWoodBurn() {
    // Sizzling timber ignition + crackling flame spread
    this._tone(220, 520, 0.14, "sawtooth", 0.08);
    this._tone(920, 420, 0.07, "square", 0.045, 0.05);
    this._tone(1280, 620, 0.06, "triangle", 0.05, 0.12);
    this._tone(380, 740, 0.18, "sawtooth", 0.065, 0.16);
  }

  playMudSquelch() {
    // Thick wet marsh mud squelch & suction pop
    this._tone(165, 92, 0.12, "triangle", 0.13);
    this._tone(110, 255, 0.11, "sine", 0.11, 0.07);
    this._tone(230, 130, 0.08, "triangle", 0.08, 0.14);
  }

  playTurtleSnap() {
    // Heavy jaw clamp crunch + hollow shell knock
    this._tone(420, 95, 0.09, "square", 0.13);
    this._tone(190, 68, 0.15, "sawtooth", 0.14, 0.03);
    this._tone(280, 120, 0.11, "triangle", 0.1, 0.06);
  }

  playFrogCroak() {
    // Deep resonant gigachad bullfrog bass ribbit bellow!
    this._tone(98, 136, 0.16, "sawtooth", 0.14);
    this._tone(136, 74, 0.24, "sawtooth", 0.14, 0.14);
    this._tone(68, 54, 0.28, "triangle", 0.16, 0.1);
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

  playHeroDefeat() {
    // Gentle poignant descending 4-note RPG KO cue (~1.15s)
    const notes = [
      { f: 392.0, d: 0.22, t: 0.08, type: "triangle", g: 0.13 }, // G4
      { f: 349.23, d: 0.22, t: 0.3, type: "triangle", g: 0.12 }, // F4
      { f: 329.63, d: 0.24, t: 0.52, type: "triangle", g: 0.12 }, // E4
      { f: 261.63, d: 0.55, t: 0.76, type: "triangle", g: 0.13 }, // C4
      { f: 196.0, d: 0.55, t: 0.78, type: "sine", g: 0.08 }, // G3 low warmth
    ];
    for (const n of notes) {
      this._tone(n.f, n.f * 0.992, n.d, n.type, n.g, n.t);
    }
  }

  playBossFall() {
    this._tone(180, 52, 0.52, "sawtooth", 0.13);
    this._tone(110, 42, 0.58, "triangle", 0.14, 0.05);
  }

  playBossVictory() {
    // Classic triumphant RPG victory fanfare (~1.75s): da-da-da DAAA, da-da DAAAAA!
    const notes = [
      // Triplet brass pickup (G4 x3)
      { f: 392.0, d: 0.11, t: 0.0, type: "triangle", g: 0.14 },
      { f: 392.0, d: 0.11, t: 0.12, type: "triangle", g: 0.14 },
      { f: 392.0, d: 0.11, t: 0.24, type: "triangle", g: 0.15 },
      // Heroic C5 + G4 fifth
      { f: 523.25, d: 0.36, t: 0.36, type: "triangle", g: 0.16 },
      { f: 392.0, d: 0.36, t: 0.36, type: "sine", g: 0.09 },
      // Stepping A4 -> B4
      { f: 440.0, d: 0.18, t: 0.74, type: "triangle", g: 0.14 },
      { f: 493.88, d: 0.18, t: 0.94, type: "triangle", g: 0.15 },
      // Triumphant final C5 + E5 + G5 + C6 sparkling chord!
      { f: 523.25, d: 0.68, t: 1.14, type: "triangle", g: 0.16 },
      { f: 659.25, d: 0.66, t: 1.14, type: "sine", g: 0.11 },
      { f: 783.99, d: 0.64, t: 1.16, type: "sine", g: 0.09 },
      { f: 1046.5, d: 0.56, t: 1.18, type: "sine", g: 0.08 },
    ];
    for (const n of notes) {
      this._tone(n.f, n.f, n.d, n.type, n.g, n.t);
    }
  }

  playPortal() {
    this._tone(392, 587, 0.18, "sine", 0.12);
    this._tone(587, 784, 0.2, "sine", 0.12, 0.1);
    this._tone(784, 1174, 0.28, "triangle", 0.12, 0.2);
  }

  playXpTick() {
    this._tone(660, 780, 0.045, "sine", 0.06);
  }

  playLevelUp() {
    // Sparkling ascending RPG Level-Up chime!
    this._tone(523.25, 523.25, 0.13, "triangle", 0.13, 0.0);
    this._tone(659.25, 659.25, 0.13, "triangle", 0.13, 0.09);
    this._tone(783.99, 783.99, 0.14, "triangle", 0.14, 0.18);
    this._tone(987.77, 987.77, 0.16, "sine", 0.13, 0.27);
    this._tone(1046.5, 1046.5, 0.44, "triangle", 0.15, 0.36);
    this._tone(523.25, 523.25, 0.42, "sine", 0.1, 0.36);
    this._tone(783.99, 783.99, 0.42, "sine", 0.09, 0.38);
  }
}
