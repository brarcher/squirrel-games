/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

export const SAVE_KEY = "squirrel_quest_save_v1";
export const SAVE_VERSION = 2;

export const WORLD_CONFIG = {
  pixelWidth: 225,
  pixelHeight: 125,
  scale: 4, // 225x125 -> 900x500 crisp HD-2D display
  groundY: 106,
  worldMinY: -36,
  worldMaxY: 184, // room underneath surface for the underground secret chamber!
  stageLength: 2680, // ~3x-4x expanded stage with modular chunks + Temple + Secret Room + Boss Arena
  gravity: 340,
  heroSpeed: 68,
  jumpVelocity: -148,
  springVelocity: -218,
  swordCooldown: 0.34,
  bowCooldown: 0.52,
  potionHealBase: 16,
  invulnDuration: 0.9,
  spikeDamage: 5,
};

export const STAGE_THEMES = [
  {
    stage: 1,
    name: "The Grassland",
    subtitle: "Sunlit Meadows & Ancient Ruins",
    minibossName: "Lost Robot",
    bossName: "Ancient Meadow Guardian",
  },
];

export const ENEMY_SPECS = {
  sprout_slime: {
    id: "sprout_slime",
    name: "Sprout Slime",
    maxHp: 10,
    attack: 3,
    defense: 0,
    xp: 14,
    acorns: 2,
    speed: 18,
    w: 12,
    h: 9,
    kind: "ground",
  },
  grass_fiend: {
    id: "grass_fiend",
    name: "Grass Fiend",
    maxHp: 15,
    attack: 5,
    defense: 1,
    xp: 20,
    acorns: 3,
    speed: 28,
    w: 14,
    h: 13,
    kind: "ground",
  },
  stump: {
    id: "stump",
    name: "Stump",
    maxHp: 22,
    attack: 5,
    defense: 2,
    xp: 24,
    acorns: 4,
    speed: 14,
    w: 16,
    h: 18,
    kind: "ranged_ground",
  },
  rock: {
    id: "rock",
    name: "Rock",
    maxHp: 28,
    attack: 7,
    defense: 3,
    xp: 28,
    acorns: 5,
    speed: 13,
    w: 22,
    h: 15,
    kind: "heavy",
  },
  evil_flower: {
    id: "evil_flower",
    name: "Evil Flower",
    maxHp: 16,
    attack: 6,
    defense: 1,
    xp: 22,
    acorns: 3,
    speed: 24,
    w: 15,
    h: 20,
    kind: "ground",
  },
  grass_brick: {
    id: "grass_brick",
    name: "Grass Brick",
    maxHp: 26,
    attack: 7,
    defense: 3,
    xp: 26,
    acorns: 4,
    speed: 12,
    w: 15,
    h: 20,
    kind: "hopper",
  },
  acorn_bee: {
    id: "acorn_bee",
    name: "Acorn Bee",
    maxHp: 11,
    attack: 4,
    defense: 0,
    xp: 18,
    acorns: 3,
    speed: 30,
    w: 12,
    h: 9,
    kind: "flying",
  },
  lost_robot: {
    id: "lost_robot",
    name: "Lost Robot",
    isMiniboss: true,
    maxHp: 58,
    attack: 8,
    defense: 2,
    xp: 65,
    acorns: 15,
    speed: 24,
    w: 20,
    h: 32,
    kind: "miniboss",
  },
  grassland_boss: {
    id: "grassland_boss",
    name: "Meadow Guardian",
    isBoss: true,
    maxHp: 115,
    attack: 9,
    defense: 2,
    xp: 120,
    acorns: 35,
    speed: 20,
    w: 32,
    h: 30,
    kind: "boss",
  },
};

export const ROGUELIKE_PERKS = [
  {
    id: "keen_blade",
    name: "Sunlit Edge",
    icon: "⚔️",
    desc: "+3 Attack Power for stronger sword & bow strikes.",
  },
  {
    id: "iron_bark",
    name: "Oak Bark Guard",
    icon: "🛡️",
    desc: "+2 Defense and +6 Max HP to shrug off big hits.",
  },
  {
    id: "hearty_acorn",
    name: "Hearty Vitality",
    icon: "❤️",
    desc: "+14 Max HP and restore to full health.",
  },
  {
    id: "swift_quiver",
    name: "Swift Quiver",
    icon: "🏹",
    desc: "+25% faster bow firing speed and +2 Bow Damage.",
  },
  {
    id: "alchemist_pouch",
    name: "Forest Alchemist",
    icon: "🧪",
    desc: "Gain +2 Healing Potions and +6 extra HP per sip.",
  },
  {
    id: "nimble_paws",
    name: "Nimble Paws",
    icon: "🍃",
    desc: "+15% movement speed and +2 Attack Power.",
  },
];
