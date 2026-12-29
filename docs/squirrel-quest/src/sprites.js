/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * Full-detail HD-2D Pixel Art Sprite Renderer for Squirrel Quest (Stage 1: Grassland).
 * Renders all approved hero, monster, miniboss, 4-form boss, pickup, and prop sprites
 * onto the crisp logical pixel buffer, queuing soft HD bloom halos for the HD pass.
 */

export const PALETTE = {
  ink: "#1f1610",
  // Hero Scarf Squirrel
  fur: "#d98245",
  furLight: "#f4aa6a",
  furDark: "#a85a2b",
  tail: "#b86734",
  tailLight: "#db8a4f",
  tailDark: "#8a4822",
  belly: "#fae4c8",
  earInner: "#f5b0a2",
  eye: "#1c120d",
  white: "#ffffff",
  scarf: "#e04850",
  scarfShade: "#a82934",
  // Weapons & Potions
  blade: "#dff1ff",
  bladeHi: "#ffffff",
  bladeShade: "#8fb1cc",
  gold: "#f7c242",
  goldHi: "#fff3a6",
  hilt: "#7d4526",
  gem: "#4fd4ff",
  bowWood: "#8f5129",
  bowLight: "#c47d43",
  string: "#eef6fa",
  potionGlass: "#cfefff",
  potionRed: "#ff4d6d",
  potionHi: "#ff9eb0",
  cork: "#b57c45",
  // Grassland Monsters
  gfGreen: "#5cc95e",
  gfLight: "#98f084",
  gfDark: "#2e853c",
  bark: "#8a5634",
  barkLight: "#b57a4e",
  barkDark: "#59341d",
  ringLight: "#f0cfa0",
  ringMid: "#cfa069",
  leaf: "#58c460",
  leafHi: "#94f288",
  rock: "#8b97a4",
  rockHi: "#bcc7d1",
  rockDark: "#57626e",
  moss: "#4cb562",
  mossHi: "#84e888",
  petal: "#ffd84d",
  petalHi: "#fff5a8",
  face: "#fff4d6",
  stem: "#3da352",
  stemDark: "#236b36",
  dirt: "#94643f",
  dirtHi: "#b88256",
  dirtDark: "#633f24",
  flowerPink: "#ff7aa2",
  flowerBlue: "#72d4ff",
  beeYellow: "#ffd84a",
  slime: "#5be07c",
  slimeHi: "#b8ffbe",
  capRed: "#e84a5f",
  // Lost Robot Miniboss
  botMetal: "#9aa8b5",
  botLight: "#ccd8e3",
  botDark: "#566370",
  botRust: "#a8643b",
  botMoss: "#49a85d",
  visor: "#52e0ff",
  visorCrk: "#162d3d",
  flameCore: "#fff7a8",
  flameMid: "#ff9b38",
  flameOut: "#e84838",
  // Grassland Boss (4 forms)
  bossStone: "#8d99a8",
  bossLight: "#c4cfd9",
  bossDark: "#4c5666",
  eyeWhite: "#fffaf2",
  eyeIris: "#ff4f64",
  eyeCore: "#290d16",
  vine: "#2f7a44",
  vineLight: "#55b564",
  vineDark: "#194729",
  shard: "#74e8ff",
  shardHi: "#e8fdff",
  spirit: "#e6eff7",
  spiritShade: "#9eb4c9",
  // Props & Pickups
  wood: "#8f562e",
  woodHi: "#c2804a",
  acorn: "#f2a638",
  acornCap: "#7a4420",
  portalCyan: "#5ce6ff",
  portalGold: "#ffe680",
};

const C = PALETTE;

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawFlipped(ctx, cx, facing, fn) {
  ctx.save();
  ctx.translate(Math.round(cx), 0);
  if (facing < 0) {
    ctx.scale(-1, 1);
  }
  fn();
  ctx.restore();
}

/* ==================== HERO SCARF SQUIRREL ==================== */

function drawUprightHeroSword(ctx, hx, hy) {
  // Approved smaller sword with clearly visible wrapped leather hilt & cyan pommel!
  px(ctx, hx - 1, hy - 3, 4, 7, C.ink);
  px(ctx, hx, hy - 2, 2, 5, C.hilt);
  px(ctx, hx, hy - 1, 2, 1, C.bowLight);
  px(ctx, hx - 1, hy + 3, 4, 2, C.ink);
  px(ctx, hx, hy + 3, 2, 1, C.gem);

  px(ctx, hx - 3, hy - 5, 8, 3, C.ink);
  px(ctx, hx - 2, hy - 4, 6, 1, C.goldHi);

  px(ctx, hx - 1, hy - 12, 4, 7, C.ink);
  px(ctx, hx, hy - 14, 2, 2, C.ink);
  px(ctx, hx, hy - 12, 1, 7, C.bladeHi);
  px(ctx, hx + 1, hy - 12, 1, 7, C.bladeShade);
  px(ctx, hx, hy - 13, 2, 1, C.bladeHi);

  // Gripping paw fingers across middle of leather hilt
  px(ctx, hx - 1, hy, 3, 2, C.furLight);
  px(ctx, hx, hy + 1, 2, 1, C.fur);
}

/**
 * Draws the approved Hero Scarf Squirrel anchored at (sx, sy) where sy is ground/feet level.
 * action: "idle" | "walk" | "jump" | "attack" | "bow" | "potion"
 */
export function drawHeroSprite(ctx, sx, sy, state, time, blooms) {
  const {
    facing = 1,
    action = "idle",
    actionProgress = 0,
    invulnTimer = 0,
  } = state;

  // Gentle invulnerability blink after taking a hit
  if (invulnTimer > 0 && Math.floor(invulnTimer * 18) % 2 === 0) {
    return;
  }

  let bobY = 0;
  let tailShiftY = 0;
  let legPhase = 0;
  let armMode = "forward";
  let sipTilt = 0;

  if (action === "idle") {
    const f = Math.floor(time * 3.2) % 4;
    bobY = f === 2 ? 1 : 0;
    tailShiftY = f === 1 || f === 2 ? -1 : 0;
  } else if (action === "walk") {
    const f = Math.floor(time * 8.5) % 4;
    bobY = f === 1 || f === 3 ? -1 : 0;
    legPhase = f === 0 ? 1 : f === 2 ? 2 : 0;
    tailShiftY = f === 1 ? -1 : f === 3 ? 1 : 0;
  } else if (action === "jump") {
    bobY = -1;
    legPhase = 2;
    tailShiftY = 1;
  } else if (action === "attack") {
    armMode = actionProgress < 0.22 ? "raise" : actionProgress < 0.78 ? "swing" : "forward";
    if (armMode === "swing") legPhase = 1;
  } else if (action === "bow") {
    armMode = "bow";
    bobY = actionProgress < 0.45 ? 1 : 0;
  } else if (action === "potion") {
    armMode = "potion";
    sipTilt = actionProgress > 0.22 && actionProgress < 0.78 ? 1 : 0;
  }

  drawFlipped(ctx, sx, facing, () => {
    const y = Math.round(sy) - 2 + bobY;
    const ty = y + tailShiftY;

    // 1. Big curled spiral tail on left
    px(ctx, -10, ty - 14, 7, 1, C.ink);
    px(ctx, -12, ty - 13, 10, 1, C.ink);
    px(ctx, -13, ty - 12, 11, 5, C.ink);
    px(ctx, -12, ty - 7, 10, 2, C.ink);
    px(ctx, -10, ty - 5, 8, 4, C.ink);
    px(ctx, -9, ty - 1, 7, 1, C.ink);

    px(ctx, -10, ty - 13, 6, 1, C.tailLight);
    px(ctx, -12, ty - 12, 9, 4, C.tail);
    px(ctx, -11, ty - 12, 5, 2, C.tailLight);
    px(ctx, -11, ty - 8, 8, 2, C.tailDark);
    px(ctx, -9, ty - 6, 6, 5, C.tail);
    px(ctx, -9, ty - 3, 5, 2, C.tailDark);
    px(ctx, -8, ty - 10, 2, 1, C.ink);
    px(ctx, -9, ty - 9, 1, 2, C.ink);
    px(ctx, -8, ty - 8, 2, 1, C.tailDark);

    // 2. Stubby feet
    if (legPhase === 0) {
      px(ctx, -2, y - 1, 5, 4, C.ink);
      px(ctx, -1, y - 1, 3, 3, C.fur);
      px(ctx, 1, y + 1, 1, 1, C.furDark);
    } else if (legPhase === 1) {
      px(ctx, -4, y - 1, 4, 4, C.ink);
      px(ctx, -3, y - 1, 2, 3, C.furDark);
      px(ctx, 1, y - 2, 4, 4, C.ink);
      px(ctx, 2, y - 2, 2, 3, C.fur);
    } else {
      px(ctx, -3, y - 2, 4, 4, C.ink);
      px(ctx, -2, y - 2, 2, 3, C.fur);
      px(ctx, 0, y - 1, 4, 4, C.ink);
      px(ctx, 1, y - 1, 2, 3, C.furDark);
    }

    // 3. Plump upright torso + cream belly
    px(ctx, -4, y - 10, 9, 10, C.ink);
    px(ctx, -3, y - 9, 7, 8, C.fur);
    px(ctx, -3, y - 9, 2, 7, C.furDark);
    px(ctx, 1, y - 8, 3, 6, C.belly);

    // 4. Rounded head, snout, tiny ear, & bright eye
    const hy = y - 16 - sipTilt;
    px(ctx, -3, hy - 2, 4, 3, C.ink);
    px(ctx, -2, hy - 1, 2, 2, C.fur);
    px(ctx, -1, hy, 1, 1, C.earInner);

    px(ctx, -4, hy, 9, 7, C.ink);
    px(ctx, -3, hy - 1, 7, 1, C.ink);
    px(ctx, 4, hy + 1, 2, 5, C.ink);

    px(ctx, -3, hy, 7, 6, C.fur);
    px(ctx, -2, hy, 5, 2, C.furLight);
    px(ctx, 3, hy + 2, 2, 3, C.fur);
    px(ctx, 4, hy + 2, 1, 2, C.furLight);
    px(ctx, 2, hy + 1, 2, 2, C.eye);
    px(ctx, 3, hy + 1, 1, 1, C.white);

    // 5. Locked-in Crimson Hero Scarf!
    px(ctx, -4, y - 10, 9, 2, C.scarf);
    px(ctx, -4, y - 9, 9, 1, C.scarfShade);
    const flutter = Math.sin(time * 10) > 0 ? 0 : 1;
    px(ctx, -7, y - 10 + flutter, 3, 2, C.scarf);
    px(ctx, -8, y - 9 + flutter, 2, 1, C.scarfShade);

    // 6. Arm + Active Equipment / Animation
    if (armMode === "forward") {
      px(ctx, 0, y - 8, 7, 4, C.ink);
      px(ctx, 1, y - 7, 5, 2, C.furLight);
      drawUprightHeroSword(ctx, 6, y - 7);
    } else if (armMode === "raise") {
      px(ctx, 0, y - 11, 5, 4, C.ink);
      px(ctx, 1, y - 10, 3, 2, C.furLight);
      drawUprightHeroSword(ctx, 4, y - 10);
    } else if (armMode === "swing") {
      px(ctx, 1, y - 7, 7, 4, C.ink);
      px(ctx, 2, y - 6, 5, 2, C.furLight);
      const bx = 8;
      const by = y - 6;
      // Visible pommel & leather hilt + compact horizontal slash blade
      px(ctx, bx - 4, by - 1, 5, 4, C.ink);
      px(ctx, bx - 3, by, 1, 2, C.gem);
      px(ctx, bx - 2, by, 3, 2, C.hilt);
      px(ctx, bx + 1, by - 3, 3, 8, C.ink);
      px(ctx, bx + 2, by - 2, 1, 6, C.goldHi);
      px(ctx, bx + 4, by - 1, 8, 4, C.ink);
      px(ctx, bx + 12, by, 2, 2, C.ink);
      px(ctx, bx + 4, by, 8, 1, C.bladeHi);
      px(ctx, bx + 4, by + 1, 7, 1, C.bladeShade);
      px(ctx, bx + 12, by, 1, 2, C.bladeHi);
      px(ctx, bx - 1, by, 2, 2, C.furLight);

      // Crescent slash pixels
      if (actionProgress < 0.55) {
        px(ctx, bx + 5, by - 6, 4, 2, "#fff9b8");
        px(ctx, bx + 9, by - 4, 3, 3, "#ffffff");
        px(ctx, bx + 11, by - 1, 3, 3, "#9ceeff");
        blooms.push({
          x: sx + facing * (bx + 9),
          y: sy - 9,
          r: 22,
          inner: "rgba(255, 252, 210, 0.78)",
          outer: "rgba(130, 232, 255, 0)",
        });
      }
    } else if (armMode === "bow") {
      px(ctx, 1, y - 9, 6, 3, C.ink);
      px(ctx, 2, y - 8, 4, 1, C.furLight);
      const bowX = 6;
      const bowY = y - 12;
      px(ctx, bowX, bowY, 3, 2, C.ink);
      px(ctx, bowX + 2, bowY + 2, 2, 6, C.ink);
      px(ctx, bowX, bowY + 8, 3, 2, C.ink);
      px(ctx, bowX + 1, bowY + 1, 1, 1, C.bowLight);
      px(ctx, bowX + 2, bowY + 2, 1, 6, C.bowWood);
      px(ctx, bowX + 1, bowY + 8, 1, 1, C.bowLight);
      const pull = actionProgress < 0.45 ? 2 : 0;
      px(ctx, bowX - pull, bowY + 2, 1, 6, C.string);
      if (pull > 0) {
        px(ctx, bowX - pull - 1, bowY + 4, 8, 1, C.bowLight);
        px(ctx, bowX + 7 - pull, bowY + 3, 2, 3, C.bladeHi);
      }
    } else if (armMode === "potion") {
      // Approved original clean ruby flask sip + rising emerald/gold heal sparkles!
      px(ctx, 1, y - 11, 6, 4, C.ink);
      px(ctx, 2, y - 10, 4, 2, C.furLight);
      const fx = 6;
      const fy = y - 13 - sipTilt;
      px(ctx, fx, fy - 1, 4, 2, C.cork);
      px(ctx, fx - 1, fy + 1, 6, 6, C.ink);
      px(ctx, fx, fy + 2, 4, 4, C.potionGlass);
      const fillH = actionProgress > 0.5 ? 2 : 3;
      px(ctx, fx, fy + 6 - fillH, 4, fillH, C.potionRed);
      px(ctx, fx + 1, fy + 3, 1, 1, C.potionHi);

      if (actionProgress > 0.4) {
        const lift = Math.round((actionProgress - 0.4) * 9);
        px(ctx, -5, y - 14 - lift, 2, 2, "#7dff9b");
        px(ctx, 7, y - 17 - lift, 2, 2, "#fff59e");
        px(ctx, 1, y - 21 - lift, 1, 3, "#7dff9b");
        px(ctx, 0, y - 20 - lift, 3, 1, "#7dff9b");
        blooms.push({
          x: sx,
          y: sy - 14,
          r: 28,
          inner: "rgba(130, 255, 168, 0.65)",
          outer: "rgba(130, 255, 168, 0)",
        });
      }
    }
  });
}

/* ==================== STAGE 1 ENEMIES ==================== */

function drawBossEye(ctx, cx, cy, lookX = 0) {
  px(ctx, cx - 5, cy - 2, 11, 5, C.ink);
  px(ctx, cx - 3, cy - 3, 7, 7, C.ink);
  px(ctx, cx - 4, cy - 1, 9, 3, C.eyeWhite);
  px(ctx, cx - 2, cy - 2, 5, 5, C.eyeWhite);
  px(ctx, cx - 1 + lookX, cy - 2, 3, 5, C.eyeIris);
  px(ctx, cx + lookX, cy - 1, 2, 3, C.eyeCore);
  px(ctx, cx - 1 + lookX, cy - 1, 1, 1, C.white);
}

export function drawEnemySprite(ctx, enemy, sx, sy, time, blooms) {
  // Brief white flash when hurt
  const flash = enemy.hurtTimer > 0 && Math.floor(enemy.hurtTimer * 24) % 2 === 0;
  const f = Math.floor(time * 5.5 + enemy.homeX) % 4;
  const isAtk = enemy.state === "attack";

  ctx.save();
  if (enemy.dying && !enemy.isBoss) {
    ctx.globalAlpha = Math.max(0.15, 1 - enemy.deathTimer * 2.5);
  }

  switch (enemy.type) {
    case "sprout_slime": {
      const hop = f === 1 ? -2 : 0;
      const squash = f === 2 ? 1 : 0;
      const y = Math.round(sy) - 7 + hop + squash;
      px(ctx, sx - 6, y, 12, 7 - squash, C.ink);
      px(ctx, sx - 5, y + 1, 10, 5 - squash, flash ? C.white : C.slime);
      px(ctx, sx - 4, y + 1, 4, 2, C.slimeHi);
      px(ctx, sx - 3, y + 3, 2, 2, C.ink);
      px(ctx, sx + 2, y + 3, 2, 2, C.ink);
      px(ctx, sx, y - 3, 1, 3, C.stemDark);
      px(ctx, sx + 1, y - 4, 3, 2, C.leafHi);
      break;
    }

    case "grass_fiend": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const hop = f === 1 || f === 3 ? -2 : 0;
        const oy = Math.round(sy) - 2 + hop;
        const fL = f === 0 ? -1 : 0;
        const fR = f === 2 ? -1 : 0;
        px(ctx, -6, oy - 1 + fL, 6, 3, C.ink);
        px(ctx, -5, oy + fL, 4, 1, C.gfDark);
        px(ctx, 1, oy - 1 + fR, 6, 3, C.ink);
        px(ctx, 2, oy + fR, 4, 1, C.gfDark);

        px(ctx, -6, oy - 12, 13, 12, C.ink);
        px(ctx, -7, oy - 10, 15, 8, C.ink);
        px(ctx, -5, oy - 11, 11, 10, flash ? C.white : C.gfGreen);
        px(ctx, -6, oy - 9, 13, 6, flash ? C.white : C.gfGreen);
        px(ctx, -4, oy - 11, 6, 3, C.gfLight);

        px(ctx, 7, oy - 8, 3, 4, C.ink);
        px(ctx, 7, oy - 7, 2, 2, C.gfGreen);
        px(ctx, -9, oy - 8, 3, 4, C.ink);
        px(ctx, -8, oy - 7, 2, 2, C.gfLight);

        if (isAtk) {
          px(ctx, -16, oy - 7, 8, 4, C.ink);
          px(ctx, -15, oy - 6, 6, 1, C.bladeHi);
          px(ctx, -14, oy - 5, 5, 1, C.bladeShade);
        } else {
          px(ctx, -10, oy - 15, 4, 8, C.ink);
          px(ctx, -9, oy - 14, 2, 6, C.bladeHi);
          px(ctx, -9, oy - 5, 2, 2, C.wood);
        }

        px(ctx, -3, oy - 10, 2, 1, C.ink);
        px(ctx, -1, oy - 9, 3, 1, C.ink);
        px(ctx, 2, oy - 10, 2, 1, C.ink);
        px(ctx, -4, oy - 8, 3, 1, C.ink);
        px(ctx, 2, oy - 8, 3, 1, C.ink);
        px(ctx, -3, oy - 6, 7, 4, C.ink);
        px(ctx, -1, oy - 4, 3, 2, "#ff7b89");
      });
      break;
    }

    case "stump": {
      const sway = f === 1 ? -1 : f === 3 ? 1 : 0;
      const oy = Math.round(sy) - 2;
      const roots = [-7, -4, -1, 2, 5];
      roots.forEach((rx, idx) => {
        const lift = (f + idx) % 2 === 0 ? 0 : -1;
        const bend = (f + idx) % 4 < 2 ? -1 : 1;
        px(ctx, sx + rx, oy - 4, 2, 4, C.ink);
        px(ctx, sx + rx + bend, oy - 1 + lift, 2, 3, C.ink);
        px(ctx, sx + rx, oy - 4, 1, 4, C.barkDark);
        px(ctx, sx + rx + bend, oy - 1 + lift, 1, 2, C.bark);
      });
      px(ctx, sx - 8 + sway, oy - 17, 17, 14, C.ink);
      px(ctx, sx - 7 + sway, oy - 16, 15, 12, flash ? C.white : C.bark);
      px(ctx, sx - 7 + sway, oy - 16, 4, 12, C.barkLight);
      px(ctx, sx + 4 + sway, oy - 16, 4, 12, C.barkDark);
      px(ctx, sx - 8 + sway, oy - 19, 17, 4, C.ink);
      px(ctx, sx - 7 + sway, oy - 18, 15, 2, C.ringLight);
      px(ctx, sx - 4 + sway, oy - 18, 9, 1, C.ringMid);
      px(ctx, sx + 8 + sway, oy - 15, 5, 3, C.ink);
      px(ctx, sx + 8 + sway, oy - 14, 4, 1, C.barkLight);
      px(ctx, sx + 10 + sway, oy - 18, 3, 3, C.ink);
      px(ctx, sx + 11 + sway, oy - 17, 1, 2, C.leafHi);
      px(ctx, sx - 5 + sway, oy - 12, 3, 3, C.ink);
      px(ctx, sx + 2 + sway, oy - 12, 3, 3, C.ink);
      px(ctx, sx - 1 + sway, oy - 9, 3, isAtk ? 4 : 3, C.ink);
      break;
    }

    case "rock": {
      const lift = isAtk ? -2 : f === 1 || f === 3 ? -1 : 0;
      const oy = Math.round(sy) - 2 + lift;
      px(ctx, sx - 7, sy - 3, 5, 3, C.ink);
      px(ctx, sx - 6, sy - 2, 3, 1, C.rockDark);
      px(ctx, sx + 3, sy - 3, 5, 3, C.ink);
      px(ctx, sx + 4, sy - 2, 3, 1, C.rockDark);

      px(ctx, sx - 9, oy - 13, 19, 11, C.ink);
      px(ctx, sx - 7, oy - 14, 15, 13, C.ink);
      px(ctx, sx - 8, oy - 12, 17, 9, flash ? C.white : C.rock);
      px(ctx, sx - 6, oy - 13, 13, 4, C.rockHi);
      px(ctx, sx - 8, oy - 5, 17, 2, C.rockDark);
      px(ctx, sx - 4, oy - 13, 6, 2, C.moss);
      px(ctx, sx - 4, oy - 8, 2, 2, C.ink);
      px(ctx, sx + 3, oy - 8, 2, 2, C.ink);
      px(ctx, sx - 4, oy - 8, 1, 1, "#ffe87a");
      px(ctx, sx + 3, oy - 8, 1, 1, "#ffe87a");

      const armLift = isAtk ? -3 : 0;
      px(ctx, sx - 13, oy - 10 + armLift, 5, 5, C.ink);
      px(ctx, sx - 12, oy - 9 + armLift, 3, 3, C.rock);
      px(ctx, sx - 16, oy - 6 + armLift, 6, 5, C.ink);
      px(ctx, sx - 15, oy - 5 + armLift, 4, 3, C.rockHi);
      px(ctx, sx + 9, oy - 10 + armLift, 5, 5, C.ink);
      px(ctx, sx + 10, oy - 9 + armLift, 3, 3, C.rockDark);
      px(ctx, sx + 11, oy - 6 + armLift, 6, 5, C.ink);
      px(ctx, sx + 12, oy - 5 + armLift, 4, 3, C.rock);
      break;
    }

    case "evil_flower": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const oy = Math.round(sy) - 2;
        const rStep = f % 2 === 0 ? 0 : -1;
        px(ctx, -4, oy - 2 + rStep, 2, 4, C.stemDark);
        px(ctx, -1, oy - 2, 2, 4, C.stemDark);
        px(ctx, 2, oy - 2 - rStep, 2, 4, C.stemDark);
        px(ctx, -1, oy - 12, 3, 10, C.ink);
        px(ctx, 0, oy - 12, 1, 10, C.stem);
        px(ctx, 2, oy - 9, 6, 4, C.ink);
        px(ctx, 3, oy - 8, 4, 2, C.leaf);

        const jab = isAtk ? -4 : 0;
        px(ctx, -6 + jab, oy - 9, 6, 3, C.ink);
        px(ctx, -5 + jab, oy - 8, 4, 1, C.leafHi);
        px(ctx, -11 + jab, oy - 9, 6, 3, C.ink);
        px(ctx, -10 + jab, oy - 8, 5, 1, C.bladeHi);

        const hy = oy - 17;
        const petals = [
          [0, -7], [5, -5], [7, 0], [5, 5],
          [0, 7], [-5, 5], [-7, 0], [-5, -5],
        ];
        for (const [dx, dy] of petals) {
          px(ctx, dx - 2, hy + dy - 2, 5, 5, C.ink);
          px(ctx, dx - 1, hy + dy - 1, 3, 3, flash ? C.white : dy < 0 ? C.petalHi : C.petal);
        }
        px(ctx, -4, hy - 4, 9, 9, C.ink);
        px(ctx, -3, hy - 3, 7, 7, C.face);
        px(ctx, -2, hy - 2, 1, 1, C.ink);
        px(ctx, -1, hy - 1, 3, 1, C.ink);
        px(ctx, 2, hy - 2, 1, 1, C.ink);
        px(ctx, -3, hy, 1, 1, C.ink);
        px(ctx, 3, hy, 1, 1, C.ink);
        px(ctx, -2, hy + 1, 5, 3, C.ink);
        px(ctx, -1, hy + 2, 1, 1, C.white);
        px(ctx, 1, hy + 2, 1, 1, C.white);
      });
      break;
    }

    case "grass_brick": {
      const oy = Math.round(sy);
      px(ctx, sx - 7, oy - 16, 15, 16, C.ink);
      px(ctx, sx - 6, oy - 15, 13, 14, flash ? C.white : C.dirt);
      px(ctx, sx - 6, oy - 15, 3, 14, C.dirtHi);
      px(ctx, sx + 4, oy - 15, 3, 14, C.dirtDark);
      px(ctx, sx - 7, oy - 18, 15, 3, C.ink);
      px(ctx, sx - 6, oy - 17, 13, 2, C.moss);
      px(ctx, sx - 6, oy - 21, 2, 4, C.mossHi);
      px(ctx, sx - 3, oy - 20, 2, 3, C.moss);
      px(ctx, sx + 1, oy - 21, 2, 4, C.mossHi);
      px(ctx, sx + 5, oy - 20, 2, 3, C.moss);
      px(ctx, sx - 4, oy - 21, 2, 2, C.flowerPink);
      px(ctx, sx + 3, oy - 21, 2, 2, C.flowerBlue);
      px(ctx, sx - 4, oy - 12, 3, 3, C.ink);
      px(ctx, sx - 3, oy - 11, 1, 1, "#fff8d6");
      px(ctx, sx + 2, oy - 12, 3, 3, C.ink);
      px(ctx, sx + 3, oy - 11, 1, 1, "#fff8d6");
      px(ctx, sx - 4, oy - 6, 9, 3, C.ink);
      break;
    }

    case "acorn_bee": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const wing = Math.floor(time * 22) % 2;
        const by = Math.round(sy) - 5;
        px(ctx, -3, by - 4 + wing, 4, 3, C.white);
        px(ctx, 1, by - 4 + wing, 4, 3, "#e6faff");
        px(ctx, -5, by - 1, 11, 7, C.ink);
        px(ctx, -4, by, 9, 5, flash ? C.white : C.beeYellow);
        px(ctx, -1, by, 2, 5, C.ink);
        px(ctx, 2, by, 2, 5, C.ink);
        px(ctx, -3, by + 1, 1, 2, C.ink);
        px(ctx, 6, by + 2, 2, 1, C.ink);
      });
      break;
    }

    case "lost_robot": {
      const isGlitch = enemy.state === "glitch";
      const isBlast = enemy.state === "blast";
      const jitterX = isGlitch ? (f % 2 === 0 ? -1 : 1) : 0;

      drawFlipped(ctx, sx + jitterX, -enemy.facing, () => {
        const oy = Math.round(sy) - 10;

        // Sputtering rocket-boot flames
        const flL = isGlitch && f % 2 === 0 ? 2 : 5 + (f % 2) * 2;
        const flR = isGlitch && f % 2 === 1 ? 2 : 4 + ((f + 1) % 2) * 3;
        px(ctx, -6, oy + 7, 4, flL, C.flameOut);
        px(ctx, -5, oy + 7, 2, Math.max(1, flL - 2), C.flameMid);
        px(ctx, 1, oy + 7, 4, flR, C.flameOut);
        px(ctx, 2, oy + 7, 2, Math.max(1, flR - 2), C.flameMid);

        // Weathered legs
        px(ctx, -6, oy - 1, 5, 8, C.ink);
        px(ctx, -5, oy, 3, 6, flash ? C.white : C.botMetal);
        px(ctx, -5, oy + 2, 2, 2, C.botRust);
        px(ctx, 1, oy - 1, 5, 8, C.ink);
        px(ctx, 2, oy, 3, 6, C.botDark);
        px(ctx, 2, oy + 3, 2, 2, C.botMoss);

        // Jagged dorsal back spikes
        for (let i = 0; i < 6; i += 1) {
          const sy2 = oy - 16 + i * 3;
          px(ctx, 5, sy2, 5, 2, C.ink);
          px(ctx, 6, sy2, 3, 1, i % 2 === 0 ? C.botLight : C.botRust);
        }

        // Torso
        px(ctx, -6, oy - 14, 12, 13, C.ink);
        px(ctx, -5, oy - 13, 10, 11, flash ? C.white : C.botMetal);
        px(ctx, -5, oy - 13, 4, 4, C.botLight);
        px(ctx, 1, oy - 12, 4, 4, C.botMoss);
        px(ctx, -4, oy - 7, 4, 3, C.botRust);
        px(ctx, 2, oy - 7, 3, 5, C.botDark);

        // Helmet + antenna horns + cracked visor
        const hy = oy - 24;
        px(ctx, -4, hy - 3, 2, 4, C.ink);
        px(ctx, -3, hy - 2, 1, 2, C.botLight);
        px(ctx, 2, hy - 4, 2, 5, C.ink);
        px(ctx, 3, hy - 3, 1, 3, C.botLight);
        px(ctx, -6, hy, 12, 10, C.ink);
        px(ctx, -5, hy + 1, 10, 8, flash ? C.white : C.botMetal);
        px(ctx, -6, hy + 3, 6, 5, C.ink);
        px(ctx, -5, hy + 4, 4, 3, !(isGlitch && f === 1) ? C.visor : "#244759");
        px(ctx, -4, hy + 4, 1, 1, C.visorCrk);
        px(ctx, -3, hy + 5, 1, 2, C.visorCrk);

        // Arm-cannon blaster
        const cx = -18 + (isBlast && f === 2 ? 2 : 0);
        const cy = oy - 12;
        px(ctx, cx, cy, 14, 6, C.ink);
        px(ctx, cx + 1, cy + 1, 12, 4, C.botDark);
        px(ctx, cx + 2, cy + 1, 10, 2, C.botMetal);
        px(ctx, cx, cy + 1, 2, 4, isBlast ? "#fff7a8" : C.visor);

        // Glitch sparks
        if (isGlitch) {
          px(ctx, -2 + (f % 2) * 4, hy + 1, 2, 2, "#fff580");
          px(ctx, 4, oy - 11, 2, 2, "#7cf2ff");
        }
      });

      blooms.push({
        x: sx,
        y: sy - 2,
        r: 22,
        inner: "rgba(255, 165, 60, 0.45)",
        outer: "rgba(255, 165, 60, 0)",
      });
      if (isGlitch) {
        blooms.push({
          x: sx,
          y: sy - 28,
          r: 24,
          inner: "rgba(255, 245, 130, 0.7)",
          outer: "rgba(255, 245, 130, 0)",
        });
      }
      break;
    }

    case "grassland_boss": {
      drawGrasslandBoss(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    default:
      break;
  }

  ctx.restore();
}

function drawGrasslandBoss(ctx, boss, sx, sy, time, flash, blooms) {
  const f = Math.floor(time * 4) % 4;
  const ox = Math.round(sx);
  const oy = Math.round(sy);

  if (boss.state === "normal") {
    const bob = f === 1 || f === 3 ? -1 : 0;
    const by = oy - 10 + bob;

    // Stacked stone left arm
    px(ctx, ox - 20, by - 7, 8, 8, C.ink);
    px(ctx, ox - 19, by - 6, 6, 6, flash ? C.white : C.bossStone);
    px(ctx, ox - 22, by + 1, 9, 9, C.ink);
    px(ctx, ox - 21, by + 2, 7, 7, C.bossDark);

    // Two round stone feet
    const step = f % 2 === 0 ? 0 : -1;
    px(ctx, ox - 11, oy - 5 + step, 8, 6, C.ink);
    px(ctx, ox - 10, oy - 4 + step, 6, 4, C.bossDark);
    px(ctx, ox + 3, oy - 5 - step, 8, 6, C.ink);
    px(ctx, ox + 4, oy - 4 - step, 6, 4, C.bossDark);

    // Stone monolith body
    px(ctx, ox - 14, by - 13, 28, 17, C.ink);
    px(ctx, ox - 11, by - 15, 22, 21, C.ink);
    px(ctx, ox - 13, by - 12, 26, 15, flash ? C.white : C.bossStone);
    px(ctx, ox - 10, by - 14, 20, 5, C.bossLight);
    px(ctx, ox - 12, by + 1, 24, 3, C.bossDark);

    // Writhing right vines
    for (let i = 0; i < 4; i += 1) {
      const vx = ox + 12 + i * 2;
      const wig = Math.round(Math.sin(time * 5 + i * 1.4));
      px(ctx, vx, by - 8, 3, 10, C.vineDark);
      px(ctx, vx + wig, by + 1, 3, 8, C.vine);
      px(ctx, vx + 1, by - 6 + (i % 2) * 4, 1, 5, C.vineLight);
    }

    drawBossEye(ctx, ox - 1, by - 5, boss.facing < 0 ? -1 : 1);
    blooms.push({
      x: ox - 1,
      y: by - 5,
      r: 26,
      inner: "rgba(255, 90, 110, 0.45)",
      outer: "rgba(255, 90, 110, 0)",
    });
  } else if (boss.state === "attack") {
    const cy = oy - 22 + Math.round(Math.sin(time * 3.5) * 1.5);
    const angleBase = time * 2.1;
    for (let i = 0; i < 8; i += 1) {
      const ang = angleBase + (i * Math.PI) / 4;
      const dist = 16 + Math.sin(time * 5 + i) * 1.5;
      const dx = Math.round(ox + Math.cos(ang) * dist);
      const dy = Math.round(cy + Math.sin(ang) * dist);
      px(ctx, dx - 2, dy - 2, 5, 5, C.ink);
      px(ctx, dx - 1, dy - 3, 3, 7, C.ink);
      px(ctx, dx - 1, dy - 2, 3, 5, C.shard);
      px(ctx, dx, dy - 1, 1, 2, C.shardHi);
    }
    px(ctx, ox - 8, cy - 8, 17, 17, C.ink);
    px(ctx, ox - 7, cy - 7, 15, 15, flash ? C.white : C.bossStone);
    px(ctx, ox - 6, cy - 6, 10, 5, C.bossLight);
    drawBossEye(ctx, ox, cy, 0);
    blooms.push({
      x: ox,
      y: cy,
      r: 42,
      inner: "rgba(115, 235, 255, 0.55)",
      outer: "rgba(115, 235, 255, 0)",
    });
  } else if (boss.state === "defense") {
    const cy = oy - 20 + Math.round(Math.sin(time * 2.5));
    const widths = [12, 18, 24, 28, 30, 30, 28, 24, 18, 12];
    widths.forEach((rw, idx) => {
      const ry = cy - 15 + idx * 3;
      const shift = Math.round(Math.sin(time * 6 + idx * 0.9) * 1.4);
      const x0 = ox - Math.floor(rw / 2) + shift;
      px(ctx, x0 - 1, ry, rw + 2, 3, C.ink);
      px(ctx, x0, ry + 1, rw, 1, flash ? C.white : idx % 2 === 0 ? C.bossLight : C.bossStone);
    });
    drawBossEye(ctx, ox, cy, 0);
    blooms.push({
      x: ox,
      y: cy,
      r: 36,
      inner: "rgba(190, 235, 255, 0.42)",
      outer: "rgba(190, 235, 255, 0)",
    });
  } else {
    // Final Form: tall winged crystal spirit — tilts and falls over when defeated!
    const fallP = Math.min(1, boss.fallProgress || 0);
    const angle = fallP * fallP * (Math.PI / 2);

    ctx.save();
    ctx.translate(ox, oy - 1);
    ctx.rotate(angle);

    // Tall slender spirit silhouette + vine fingers + tilted eye head
    px(ctx, -5, -29, 11, 29, C.ink);
    px(ctx, -4, -28, 9, 27, flash ? C.white : C.spirit);
    px(ctx, 1, -28, 4, 27, C.spiritShade);
    px(ctx, 0, -14, 1, 13, C.ink);

    px(ctx, -8, -26, 3, 12, C.ink);
    px(ctx, -7, -25, 2, 10, C.spirit);
    px(ctx, 6, -26, 3, 12, C.ink);
    px(ctx, 6, -25, 2, 10, C.spiritShade);
    const wig = Math.round(Math.sin(time * 5));
    px(ctx, -9 + wig, -14, 2, 5, C.vine);
    px(ctx, -7, -14, 2, 6, C.vineLight);
    px(ctx, 6, -14, 2, 6, C.vineLight);
    px(ctx, 8 - wig, -14, 2, 5, C.vine);

    px(ctx, -7, -41, 13, 12, C.ink);
    px(ctx, -6, -40, 11, 10, flash ? C.white : C.spirit);
    drawBossEye(ctx, -1, -35, 0);
    ctx.restore();

    // 6 flanking diamond crystal wings (drift away as it falls over)
    if (fallP < 0.92) {
      for (let row = 0; row < 3; row += 1) {
        const floatY = Math.round(Math.sin(time * 3.5 + row * 1.1) * 1.5);
        const sy2 = oy - 34 + row * 9 + floatY + Math.round(fallP * 14);
        const spread = Math.round(fallP * 10);
        px(ctx, ox - 22 - spread, sy2, 8, 4, C.ink);
        px(ctx, ox - 21 - spread, sy2 + 1, 6, 2, C.shard);
        px(ctx, ox + 15 + spread, sy2, 8, 4, C.ink);
        px(ctx, ox + 16 + spread, sy2 + 1, 6, 2, C.shard);
      }
    }

    blooms.push({
      x: ox + Math.round(fallP * 16),
      y: oy - (fallP > 0.6 ? 6 : 24),
      r: fallP > 0.6 ? 48 : 40,
      inner: fallP > 0.6 ? "rgba(255, 245, 170, 0.85)" : "rgba(140, 235, 255, 0.48)",
      outer: "rgba(140, 235, 255, 0)",
    });
  }
}

/* ==================== PROPS, PICKUPS & PROJECTILES ==================== */

export function drawSpringShroom(ctx, sx, sy, bounceTimer) {
  const squash = bounceTimer > 0 ? 2 : 0;
  px(ctx, sx - 3, sy - 7 + squash, 6, 7 - squash, C.ink);
  px(ctx, sx - 2, sy - 6 + squash, 4, 6 - squash, "#fff1d6");
  px(ctx, sx - 8, sy - 12 + squash, 16, 6, C.ink);
  px(ctx, sx - 7, sy - 11 + squash, 14, 4, C.capRed);
  px(ctx, sx - 5, sy - 10 + squash, 3, 2, C.white);
  px(ctx, sx + 2, sy - 10 + squash, 3, 2, C.white);
}

export function drawChest(ctx, sx, sy, opened, blooms) {
  const y = Math.round(sy);
  if (opened) {
    // Open domed lid tilted back (17w x 16h total)
    px(ctx, sx - 7, y - 16, 15, 7, C.ink);
    px(ctx, sx - 6, y - 15, 13, 5, C.barkDark);
    px(ctx, sx - 6, y - 15, 13, 2, C.woodHi);
    px(ctx, sx - 5, y - 15, 2, 4, C.gold);
    px(ctx, sx + 4, y - 15, 2, 4, C.gold);
    px(ctx, sx - 5, y - 15, 1, 2, C.goldHi);
    px(ctx, sx + 4, y - 15, 1, 2, C.goldHi);

    // Sturdy open chest base
    px(ctx, sx - 8, y - 10, 17, 10, C.ink);
    px(ctx, sx - 7, y - 9, 15, 2, "#24160e");
    px(ctx, sx - 3, y - 8, 2, 1, C.gold);
    px(ctx, sx + 2, y - 8, 2, 1, C.goldHi);
    px(ctx, sx - 7, y - 7, 15, 6, C.wood);
    px(ctx, sx - 7, y - 5, 15, 1, C.barkDark);
    px(ctx, sx - 7, y - 2, 15, 1, C.barkDark);
    px(ctx, sx - 7, y - 7, 15, 1, C.gold);
    px(ctx, sx - 5, y - 7, 2, 6, C.gold);
    px(ctx, sx + 4, y - 7, 2, 6, C.gold);
    px(ctx, sx - 1, y - 7, 3, 3, C.gold);
    px(ctx, sx, y - 6, 1, 1, C.ink);
  } else {
    // Larger domed RPG treasure chest (17w x 14h, distinct from 7x8 acorn)
    px(ctx, sx - 6, y - 14, 13, 1, C.ink);
    px(ctx, sx - 7, y - 13, 15, 2, C.ink);
    px(ctx, sx - 8, y - 11, 17, 11, C.ink);

    // Wooden domed lid & lower planked box
    px(ctx, sx - 6, y - 13, 13, 2, C.woodHi);
    px(ctx, sx - 7, y - 11, 15, 3, C.wood);
    px(ctx, sx - 7, y - 8, 15, 1, C.ink);
    px(ctx, sx - 7, y - 7, 15, 6, C.wood);
    px(ctx, sx - 7, y - 5, 15, 1, C.barkDark);
    px(ctx, sx - 7, y - 2, 15, 1, C.barkDark);

    // Gold vertical straps, lid rim trim, & corner studs
    px(ctx, sx - 5, y - 13, 2, 12, C.gold);
    px(ctx, sx + 4, y - 13, 2, 12, C.gold);
    px(ctx, sx - 5, y - 13, 1, 3, C.goldHi);
    px(ctx, sx + 4, y - 13, 1, 3, C.goldHi);
    px(ctx, sx - 7, y - 9, 15, 1, C.gold);
    px(ctx, sx - 7, y - 2, 1, 1, C.gold);
    px(ctx, sx + 7, y - 2, 1, 1, C.gold);

    // Center golden lock clasp & keyhole
    px(ctx, sx - 2, y - 10, 5, 6, C.ink);
    px(ctx, sx - 1, y - 9, 3, 4, C.gold);
    px(ctx, sx - 1, y - 9, 3, 1, C.goldHi);
    px(ctx, sx, y - 7, 1, 2, C.ink);

    blooms.push({
      x: sx,
      y: y - 7,
      r: 18,
      inner: "rgba(255, 235, 130, 0.38)",
      outer: "rgba(255, 235, 130, 0)",
    });
  }
}

export function drawPickup(ctx, p, sx, sy, time, blooms) {
  const bob = Math.round(Math.sin(time * 4.5 + p.x) * 1.5);
  const y = Math.round(sy) + bob;
  if (p.type === "potion") {
    px(ctx, sx - 3, y - 6, 6, 7, C.ink);
    px(ctx, sx - 1, y - 8, 2, 2, C.cork);
    px(ctx, sx - 2, y - 5, 4, 5, C.potionGlass);
    px(ctx, sx - 2, y - 3, 4, 3, C.potionRed);
    px(ctx, sx - 1, y - 3, 1, 1, C.potionHi);
    blooms.push({
      x: sx,
      y: y - 3,
      r: 14,
      inner: "rgba(255, 100, 130, 0.45)",
      outer: "rgba(255, 100, 130, 0)",
    });
  } else {
    px(ctx, sx - 3, y - 7, 7, 8, C.ink);
    px(ctx, sx - 2, y - 6, 5, 3, C.acornCap);
    px(ctx, sx - 2, y - 3, 5, 3, C.acorn);
    px(ctx, sx - 1, y - 3, 2, 2, "#fff5a8");
    blooms.push({
      x: sx,
      y: y - 3,
      r: 14,
      inner: "rgba(255, 230, 110, 0.48)",
      outer: "rgba(255, 230, 110, 0)",
    });
  }
}

export function drawStagePortal(ctx, sx, sy, unlocked, time, blooms) {
  const y = Math.round(sy);
  px(ctx, sx - 10, y - 24, 20, 24, C.ink);
  px(ctx, sx - 9, y - 23, 18, 23, C.rock);
  px(ctx, sx - 8, y - 23, 16, 3, C.moss);
  px(ctx, sx - 6, y - 20, 12, 20, unlocked ? "#163b5c" : "#252f3d");

  if (unlocked) {
    const swirl = Math.floor(time * 8) % 4;
    px(ctx, sx - 4, y - 18, 8, 17, C.portalCyan);
    px(ctx, sx - 2 + (swirl % 2), y - 16, 4, 13, "#d9fdff");
    px(ctx, sx - 1, y - 13 + (swirl % 3), 2, 5, C.portalGold);
    blooms.push({
      x: sx,
      y: y - 11,
      r: 36,
      inner: "rgba(95, 235, 255, 0.78)",
      outer: "rgba(95, 235, 255, 0)",
    });
  } else {
    // Locked rune shimmer until Grassland Boss is defeated
    px(ctx, sx - 4, y - 15, 8, 2, "#63768c");
    px(ctx, sx - 4, y - 10, 8, 2, "#63768c");
    px(ctx, sx - 1, y - 13, 2, 4, "#ff7aa2");
  }
}

export function drawProjectile(ctx, proj, sx, sy, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  if (proj.kind === "arrow") {
    const dir = proj.vx >= 0 ? 1 : -1;
    px(ctx, x - 3, y, 7, 1, C.bowLight);
    px(ctx, x + (dir > 0 ? 3 : -4), y - 1, 2, 3, C.bladeHi);
    px(ctx, x + (dir > 0 ? -4 : 3), y - 1, 2, 3, "#7ceeff");
    blooms.push({
      x,
      y,
      r: 12,
      inner: "rgba(255, 248, 180, 0.55)",
      outer: "rgba(255, 248, 180, 0)",
    });
  } else if (proj.kind === "spore") {
    px(ctx, x - 2, y - 2, 4, 4, C.ink);
    px(ctx, x - 1, y - 1, 2, 2, "#b5ff80");
    blooms.push({
      x,
      y,
      r: 12,
      inner: "rgba(180, 255, 120, 0.55)",
      outer: "rgba(180, 255, 120, 0)",
    });
  } else if (proj.kind === "plasma") {
    px(ctx, x - 3, y - 2, 6, 4, C.ink);
    px(ctx, x - 2, y - 1, 4, 2, "#8cf2ff");
    px(ctx, x - 1, y - 1, 2, 1, C.white);
    blooms.push({
      x,
      y,
      r: 18,
      inner: "rgba(110, 240, 255, 0.78)",
      outer: "rgba(110, 240, 255, 0)",
    });
  } else if (proj.kind === "crystal") {
    px(ctx, x - 2, y - 2, 5, 5, C.ink);
    px(ctx, x - 1, y - 1, 3, 3, C.shard);
    px(ctx, x, y - 1, 1, 1, C.shardHi);
    blooms.push({
      x,
      y,
      r: 16,
      inner: "rgba(115, 235, 255, 0.72)",
      outer: "rgba(115, 235, 255, 0)",
    });
  }
}

export function drawSceneryProp(ctx, prop, sx, sy) {
  const y = Math.round(sy);
  if (prop.kind === "tree") {
    px(ctx, sx - 3, y - 16, 6, 16, C.barkDark);
    px(ctx, sx - 2, y - 16, 3, 16, C.bark);
    px(ctx, sx - 11, y - 30, 22, 14, "#2f7a44");
    px(ctx, sx - 9, y - 34, 18, 12, "#46a85c");
    px(ctx, sx - 6, y - 34, 10, 5, "#7be07e");
  } else if (prop.kind === "bush") {
    px(ctx, sx - 8, y - 6, 16, 6, "#2c7340");
    px(ctx, sx - 6, y - 9, 12, 6, "#49ad5e");
    px(ctx, sx - 4, y - 8, 5, 2, "#84e888");
  } else if (prop.kind === "flowers") {
    px(ctx, sx - 4, y - 3, 1, 3, C.stemDark);
    px(ctx, sx - 5, y - 4, 2, 2, C.flowerPink);
    px(ctx, sx + 2, y - 4, 1, 4, C.stemDark);
    px(ctx, sx + 1, y - 5, 2, 2, C.petal);
  } else if (prop.kind === "pebbles") {
    px(ctx, sx - 3, y - 2, 4, 2, C.rockDark);
    px(ctx, sx - 2, y - 2, 2, 1, C.rockHi);
    px(ctx, sx + 2, y - 1, 3, 1, C.rock);
  } else if (prop.kind === "sign") {
    px(ctx, sx - 1, y - 10, 2, 10, C.barkDark);
    px(ctx, sx - 5, y - 12, 11, 5, C.wood);
    px(ctx, sx - 4, y - 11, 9, 3, C.woodHi);
    px(ctx, sx + 3, y - 10, 2, 1, C.ink);
  }
}

/* ==================== TEMPLE, SECRET ROOM, GHOST BLOCKS & SPIKES ==================== */

export function drawTempleBackdrop(ctx, zone, camX, camY, time, blooms) {
  const sx = Math.round(zone.x - camX);
  const sy = Math.round(zone.y - camY);
  const w = zone.w;
  const h = zone.h;

  // Deep atmospheric ancient stone interior
  px(ctx, sx + 6, sy + 14, w - 12, h - 14, "#242a38");
  px(ctx, sx + 12, sy + 18, w - 24, h - 18, "#2c3445");

  // Subtle carved background temple brick mortar grid
  ctx.fillStyle = "#1c222e";
  for (let row = 0; row < h - 18; row += 10) {
    ctx.fillRect(sx + 12, sy + 18 + row, w - 24, 1);
    const offset = (row / 10) % 2 === 0 ? 0 : 8;
    for (let col = offset; col < w - 24; col += 16) {
      ctx.fillRect(sx + 12 + col, sy + 18 + row, 1, 10);
    }
  }

  // Two cozy flickering ancient wall torches inside the temple!
  const flicker = Math.floor(time * 9) % 2;
  for (const txOff of [68, w - 58]) {
    const tx = sx + txOff;
    const ty = sy + 44;
    px(ctx, tx - 1, ty, 3, 7, C.wood);
    px(ctx, tx - 2, ty - 3 - flicker, 5, 4 + flicker, "#ff8c38");
    px(ctx, tx - 1, ty - 2 - flicker, 3, 3, "#fff49e");
    blooms.push({
      x: tx,
      y: ty - 2,
      r: 30,
      inner: "rgba(255, 200, 105, 0.52)",
      outer: "rgba(255, 160, 60, 0)",
    });
  }
}

export function drawSecretRoomBackdrop(ctx, room, camX, camY, time, blooms) {
  const sx = Math.round(room.x - camX);
  const sy = Math.round(room.y - camY);
  // Warm carved underground hideout cavity
  px(ctx, sx, sy, room.w, room.h, "#2b1d15");
  px(ctx, sx + 3, sy + 3, room.w - 6, room.h - 4, "#3b281d");
  // Subtle hanging roots along ceiling
  for (let rx = 8; rx < room.w - 8; rx += 14) {
    px(ctx, sx + rx, sy + 2, 1, 5 + (rx % 4), "#6e472c");
  }
  // Twinkling subterranean lantern glow near the potion chest
  const pulse = 0.8 + Math.sin(time * 3) * 0.2;
  blooms.push({
    x: sx + 28,
    y: sy + room.h - 14,
    r: 32,
    inner: `rgba(255, 232, 140, ${0.42 * pulse})`,
    outer: "rgba(255, 232, 140, 0)",
  });
}

export function drawSolidBlock(ctx, block, sx, sy) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(block.w);
  const h = Math.round(block.h);

  if (block.style === "temple_brick") {
    px(ctx, x, y, w, h, "#6b7380");
    // Sunlit top rim + mossy highlights
    px(ctx, x, y, w, 2, "#9ca6b5");
    px(ctx, x, y + h - 2, w, 2, "#454c57");
    // Ancient stone brick mortar pattern
    ctx.fillStyle = "#363c47";
    for (let row = 0; row < h; row += 8) {
      ctx.fillRect(x, y + row, w, 1);
      const off = (row / 8) % 2 === 0 ? 0 : 7;
      for (let col = off; col < w; col += 14) {
        ctx.fillRect(x + col, y + row, 1, Math.min(8, h - row));
      }
    }
    // Weathered moss tufts along top edge
    for (let mx = 4; mx < w - 8; mx += 22) {
      px(ctx, x + mx, y, 7, 2, C.moss);
      px(ctx, x + mx + 1, y, 4, 1, C.mossHi);
    }
    // Crisp dark outline
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  } else if (block.style === "underground_earth") {
    px(ctx, x, y, w, h, "#4d3322");
    px(ctx, x, y, w, 2, "#6b4831");
    for (let py = 4; py < h - 3; py += 9) {
      for (let px2 = (py % 18 === 4 ? 3 : 8); px2 < w - 4; px2 += 12) {
        px(ctx, x + px2, y + py, 3, 2, "#382417");
      }
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  } else if (block.style === "boss_stone") {
    px(ctx, x, y, w, h, "#5b6573");
    px(ctx, x, y, w, 3, "#8f9dad");
    px(ctx, x, y, w, 1, "#b8c7d6");
    ctx.fillStyle = "#3a424d";
    for (let col = 0; col < w; col += 18) {
      ctx.fillRect(x + col, y, 1, h);
    }
    px(ctx, x, y + 8, w, 1, "#3a424d");
    px(ctx, x, y, w, 1, C.ink);
  } else {
    // "grass_hill": stepped sunlit grassland earth with mossy grass cap
    px(ctx, x, y, w, h, "#69452d");
    px(ctx, x, y, w, 4, "#52c25e");
    px(ctx, x, y, w, 1, "#90f088");
    px(ctx, x, y + 4, w, 1, "#2f6b3a");
    for (let px2 = 4; px2 < w - 4; px2 += 10) {
      if (h > 8) px(ctx, x + px2, y + 7, 3, 2, "#4a2f1d");
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
}

export function drawGhostBlock(ctx, gb, sx, sy, time, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(gb.w);
  const h = Math.round(gb.h);
  const pulse = 0.42 + Math.sin(time * 3.8) * 0.14;

  // Distinct partly see-through shimmering grass/spirit block!
  ctx.save();
  ctx.globalAlpha = pulse;
  px(ctx, x, y, w, 3, "#7cf5cb");
  px(ctx, x, y + 3, w, h - 3, "#4e8a7d");
  // Subtle translucent checker gaps so players notice it's see-through!
  ctx.fillStyle = "#d9fff4";
  for (let i = 2; i < w - 2; i += 4) {
    ctx.fillRect(x + i, y + 1, 2, 1);
    ctx.fillRect(x + i + 1, y + 4, 1, 2);
  }
  ctx.restore();

  blooms.push({
    x: x + w / 2,
    y: y + 3,
    r: 16,
    inner: "rgba(124, 245, 203, 0.34)",
    outer: "rgba(124, 245, 203, 0)",
  });
}

export function drawOneWayWall(ctx, wall, sx, sy, time, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const pulse = 0.65 + Math.sin(time * 4.5) * 0.2;

  // Ancient glowing one-way seal gate (lets hero enter left->right, seals behind!)
  px(ctx, x, y, wall.w, wall.h, "#2c465c");
  ctx.save();
  ctx.globalAlpha = pulse;
  px(ctx, x + 2, y + 1, wall.w - 4, wall.h - 2, "#6ee8ff");
  ctx.restore();
  // Little right-pointing chevron pixels showing one-way direction
  for (let cy = y + 5; cy < y + wall.h - 5; cy += 8) {
    px(ctx, x + 2, cy, 2, 1, "#fff6b0");
    px(ctx, x + 4, cy + 1, 2, 1, "#fff6b0");
    px(ctx, x + 2, cy + 2, 2, 1, "#fff6b0");
  }
  blooms.push({
    x: x + wall.w / 2,
    y: y + wall.h / 2,
    r: 18,
    inner: "rgba(110, 232, 255, 0.42)",
    outer: "rgba(110, 232, 255, 0)",
  });
}

export function drawTempleDoor(ctx, door, sx, sy, time, blooms) {
  const slideOffset = Math.round((door.openProgress || 0) * door.h);
  const drawH = Math.max(0, door.h - slideOffset);
  if (drawH <= 0) return;

  const x = Math.round(sx);
  const y = Math.round(sy);
  px(ctx, x, y, door.w, drawH, "#4f4a45");
  px(ctx, x + 1, y + 1, door.w - 2, Math.max(0, drawH - 2), "#7a6f64");
  px(ctx, x + 3, y + 2, door.w - 6, Math.max(0, drawH - 4), "#595048");
  // Glowing golden lock seal in center while closed
  if (!door.open && drawH > 12) {
    const cy = y + Math.floor(drawH / 2) - 2;
    px(ctx, x + 5, cy, 6, 5, C.ink);
    px(ctx, x + 6, cy + 1, 4, 3, C.gold);
    blooms.push({
      x: x + door.w / 2,
      y: cy + 2,
      r: 14,
      inner: "rgba(255, 215, 100, 0.42)",
      outer: "rgba(255, 215, 100, 0)",
    });
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, door.w - 1, drawH - 1);
}

export function drawSpikes(ctx, sp, sx, sy) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const toothW = 6;
  const count = Math.max(1, Math.floor(sp.w / toothW));
  for (let i = 0; i < count; i += 1) {
    const tx = x + i * toothW;
    // Crisp metallic-stone pixel spike tooth
    px(ctx, tx, y - 2, 6, 2, C.ink);
    px(ctx, tx + 1, y - 4, 4, 2, C.ink);
    px(ctx, tx + 2, y - 6, 2, 2, C.ink);
    px(ctx, tx + 1, y - 2, 4, 2, "#8f9dad");
    px(ctx, tx + 2, y - 4, 2, 2, "#dcebf5");
    px(ctx, tx + 2, y - 5, 1, 1, C.white);
  }
}

