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
  // Stage 2: The Forest
  acidCore: "#64e858",
  acidHi: "#b8ff7a",
  acidMid: "#36b848",
  acidDark: "#1c6b34",
  acidGlow: "#d9ff99",
  crownShade: "#b87a1c",
  wingDark: "#382852",
  wingMid: "#5b4182",
  wingHi: "#8968b8",
  eyeAmber: "#ff9e2c",
  eyeRim: "#d9483b",
  bone: "#f2ece1",
  boneShade: "#b8b0a4",
  oozeDark: "#2d1d42",
  oozeMid: "#55367d",
  oozeHi: "#865bc2",
  oozeTeal: "#46d9a8",
  hungerShadow: "#28101c",
  hungerDark: "#45192f",
  hungerMid: "#782b47",
  hungerHi: "#b34d6d",
  hungerRim: "#e0829c",
  hungerTongue: "#c93b5a",
  hungerTongueHi: "#ff7894",
  mawInner: "#330a1a",
  mawDeep: "#14040a",
  fang: "#fff8eb",
  fangShade: "#c7bca9",
  sausage: "#c95b3e",
  sausageHi: "#e88461",
  sausageDark: "#873322",
  grillMark: "#592016",
  casing: "#a8442c",
  drool: "#9ef2ff",
  wispCyan: "#6ef0ff",
  wispCore: "#e8ffff",
  beetleShell: "#5e468f",
  beetleHi: "#977ad4",
  owlMid: "#735746",
  owlDark: "#45342b",
  owlLight: "#b8967d",
  shroomTeal: "#3de0c8",
  shroomHi: "#a6fff0",
  shroomStem: "#e6dff5",
  shroomViolet: "#6c4db8",
  // Stage 3: The Ocean
  tankDark: "#243447",
  tankMid: "#3e556e",
  tankHi: "#7190ad",
  tankYellow: "#f5c242",
  goggleFrame: "#2b3b4e",
  goggleGlass: "#72ebff",
  goggleHi: "#e6feff",
  hoseDark: "#384859",
  hoseLight: "#8ca0b5",
  flipperDark: "#1c4a6b",
  flipperMid: "#2e82a8",
  flipperHi: "#64c6e8",
  bubble: "#b8f6ff",
  fatBody: "#f2a444",
  fatHi: "#ffd685",
  fatDark: "#b8681f",
  fatFin: "#e07a38",
  fatLip: "#ff7e8b",
  sharkBody: "#627f9c",
  sharkHi: "#94b4d1",
  sharkDark: "#3b526b",
  sharkBelly: "#d9e8f2",
  anemDark: "#7a2350",
  anemMid: "#c7447d",
  anemHi: "#ff85b3",
  anemBase: "#4f2142",
  crabDark: "#8f221d",
  crabMid: "#d94130",
  crabHi: "#ff785c",
  crabClaw: "#ff9f70",
  barnacleBase: "#3c4b5c",
  barnacleMid: "#5d738a",
  barnacleHi: "#9ab3cc",
  spireDark: "#2b3c54",
  spireTip: "#c8e3f5",
  zapCyan: "#66f2ff",
  zapGold: "#fff280",
  gulperDark: "#1b2847",
  gulperMid: "#2f4778",
  gulperHi: "#5476b5",
  gulperRim: "#7d9ed6",
  gulperThroat: "#1a0918",
  gulperGum: "#691d3b",
  jellyCore: "#64f0ff",
  jellyMid: "#5e85ff",
  jellyHi: "#d4fdff",
  pufferMid: "#e8a838",
  pufferHi: "#ffe07d",
  pufferDark: "#a6621c",
  coralDark: "#2d2a4a",
  coralMid: "#4d4c7a",
  coralHi: "#7a7ab5",
  clamDark: "#4d2c6b",
  clamMid: "#824cb0",
  clamHi: "#c494eb",
  pearl: "#fff8eb",
  // Stage 4: The Volcano
  volcStoneDark: "#2b2529",
  volcStoneMid: "#4d4349",
  volcStoneHi: "#7a6d75",
  volcStoneRim: "#a6959e",
  slateDark: "#36333d",
  slateMid: "#5c5766",
  slateHi: "#8b8496",
  slateRim: "#bab2c4",
  lavaDeep: "#9e1c14",
  lavaRed: "#e3391e",
  lavaOrange: "#ff7a1f",
  lavaGold: "#ffca3a",
  lavaCore: "#fff7b8",
  wormDark: "#5e1c18",
  wormMid: "#a83320",
  wormHi: "#e85d2a",
  batDark: "#24161e",
  batMid: "#422733",
  batHi: "#6e3c48",
  impDark: "#3d1822",
  impMid: "#7d2630",
  impHi: "#bf433d",
  impHorn: "#f5ddb8",
  shellDark: "#30242c",
  shellMid: "#543d48",
  shellHi: "#80606e",
  turtleSkin: "#9c4b32",
  turtleHi: "#d4764c",
  ladderDark: "#4f3b32",
  ladderMid: "#8c6954",
  ladderHi: "#c99f7d",
  steamCore: "#f5fcff",
  steamMid: "#c7e6f2",
  ashMid: "#615b63",
  ashHi: "#948d96",
  // Stage 6: The Snowy Peaks
  beanieMid: "#3da6e8",
  beanieHi: "#8ce0ff",
  beanieDark: "#246da8",
  beanieTrim: "#f5f8fc",
  snowBright: "#f7fcff",
  snowMid: "#d9effa",
  snowShade: "#9ec4de",
  snowDeep: "#5a82a6",
  iceCore: "#e0fbff",
  iceBright: "#8beeff",
  iceMid: "#47c4eb",
  iceDark: "#1f78ab",
  iceDeep: "#134770",
  auroraMint: "#6cf7c8",
  auroraViolet: "#b58cff",
  pengDark: "#1e2738",
  pengMid: "#33425c",
  pengBeak: "#ff9b2e",
  pengBeakHi: "#ffd166",
  gobBlue: "#4d749e",
  gobHi: "#7da8d4",
  carrot: "#ff7b24",
  carrotHi: "#ffb85c",
  pineDark: "#1b5244",
  pineMid: "#29755f",
  pineHi: "#46a686",
  ramWool: "#dcebf5",
  ramShade: "#99b3cc",
  ramFace: "#4a5a70",
  yetiFur: "#e6f5ff",
  yetiShade: "#9fc5e0",
  yetiFace: "#668bb5",
  drakeScale: "#2d86ba",
  drakeHi: "#6ed8f7",
  drakeDeep: "#184c78",
  drakeBelly: "#ccfaff",
  drakeWing: "#43a8d4",
  drakeWingHi: "#8ceeff",
  springWarm: "#56e6d8",
  springDeep: "#1da3a8",
  // Stage 7: The Dreary Swamp
  ashLight: "#9a9e9c",
  ashMid: "#626866",
  ashDark: "#383d3b",
  swBarkDark: "#332922",
  swBarkMid: "#4f4034",
  swBarkHi: "#6e5a49",
  swMossDark: "#24472c",
  swMossMid: "#3e6e40",
  swMossHi: "#699c58",
  swMudDark: "#222921",
  swMudMid: "#384232",
  swBogWater: "#2d4d3e",
  swBogHi: "#4f7a62",
  axoBody: "#6d7b63",
  axoHi: "#9ab089",
  axoDark: "#45523d",
  axoBelly: "#c9d4b4",
  axoGill: "#c93b6b",
  axoGillHi: "#ff7aa8",
  axoEye: "#ffe047",
  fungiStem: "#cfc9b8",
  fungiStemShade: "#948f7e",
  fungiCap: "#7e5e8a",
  fungiCapHi: "#b08cc2",
  fungiCapDark: "#4c3557",
  sporeGlow: "#a9ff68",
  skullEye: "#7dff8a",
  snShellDark: "#263829",
  snShellMid: "#3e593e",
  snShellHi: "#648559",
  snShellRim: "#8a9c65",
  snSkin: "#596b47",
  snSkinHi: "#829968",
  snBeak: "#d9c896",
  snBeakShade: "#9e8e62",
  frogDark: "#234f2c",
  frogMid: "#3c7d42",
  frogHi: "#69b065",
  frogBelly: "#c7db9e",
  tonguePink: "#ff6b94",
  tongueHi: "#ffa8c2",
  skeeterDark: "#2b2a33",
  skeeterMid: "#4d4c5c",
  skeeterWing: "#b5d1cf",
  skeeterRed: "#e84a5f",
  gatorDark: "#203d2a",
  gatorMid: "#346141",
  gatorHi: "#588c5e",
  gatorBelly: "#b4bd88",
  marshWispOut: "#49d68b",
  marshWispCore: "#d9ffe6",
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

function drawDroppedHeroSword(ctx, x, y, tilt = 0) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (tilt !== 0) ctx.rotate(tilt);
  px(ctx, -8, -2, 5, 4, C.ink);
  px(ctx, -7, -1, 1, 2, C.gem);
  px(ctx, -6, -1, 3, 2, C.hilt);
  px(ctx, -3, -4, 3, 8, C.ink);
  px(ctx, -2, -3, 1, 6, C.goldHi);
  px(ctx, 0, -2, 8, 4, C.ink);
  px(ctx, 8, -1, 2, 2, C.ink);
  px(ctx, 0, -1, 8, 1, C.bladeHi);
  px(ctx, 0, 0, 7, 1, C.bladeShade);
  px(ctx, 8, -1, 1, 2, C.bladeHi);
  ctx.restore();
}

/**
 * Draws the approved Hero Scarf Squirrel anchored at (sx, sy) where sy is ground/feet level.
 * action: "idle" | "walk" | "jump" | "attack" | "bow" | "potion" | "ko"
 */
export function drawHeroSprite(ctx, sx, sy, state, time, blooms) {
  const {
    facing = 1,
    action = "idle",
    actionProgress = 0,
    invulnTimer = 0,
    underwater = false,
    winter = false,
    fireArrows = false,
    koTimer = 0,
  } = state;

  // Dedicated KO / Fallen animation: recoil + sword drop -> tip-over + puff -> lying flat with × eyes & orbiting stars!
  if (action === "ko") {
    const recoilT = Math.min(1, koTimer / 0.32);
    const fallT = koTimer < 0.32 ? 0 : Math.min(1, (koTimer - 0.32) / 0.48);
    const easeFall =
      fallT < 0.8
        ? (fallT / 0.8) * (fallT / 0.8)
        : 1 - Math.sin(((fallT - 0.8) / 0.2) * Math.PI) * 0.08;
    const hitFlash = koTimer < 0.16 && Math.floor(koTimer * 32) % 2 === 0;

    drawFlipped(ctx, sx, facing, () => {
      const yBase = Math.round(sy);

      // 1. Pip's compact hero sword slips out and tumbles onto the ground in front
      const swT = Math.min(1, koTimer / 0.58);
      const swArc = Math.sin(swT * Math.PI) * 11;
      const swX = 7 + swT * 10;
      const swY = yBase - 5 + swT * 3 - swArc;
      drawDroppedHeroSword(ctx, swX, swY, (1 - swT) * -1.4);

      // 2. Biome-matched impact puff right as Pip lands flat (~0.68s - 1.2s)
      if (koTimer >= 0.68 && koTimer <= 1.2) {
        const pt = (koTimer - 0.68) / 0.52;
        const puffColor = underwater ? C.bubble : winter ? C.snowBright : "#e6dac6";
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - pt);
        px(ctx, -12 - pt * 6, yBase - 3 - pt * 5, 3, 2, puffColor);
        px(ctx, 5 + pt * 5, yBase - 4 - pt * 6, 3, 2, puffColor);
        px(ctx, -4, yBase - 6 - pt * 8, 2, 2, puffColor);
        ctx.restore();
      }

      if (fallT < 0.96) {
        // Recoil hop + smooth backward tip-over
        const hopY = koTimer < 0.32 ? Math.sin(recoilT * Math.PI) * 5 : 0;
        const angle = -0.18 * recoilT - Math.PI * 0.48 * easeFall;
        ctx.save();
        ctx.translate(0, Math.round(yBase - 2 - hopY));
        ctx.rotate(angle);

        const furC = hitFlash ? C.white : C.fur;
        const furL = hitFlash ? C.white : C.furLight;
        const furD = hitFlash ? "#ffd6d6" : C.furDark;

        // Curled tail
        px(ctx, -10, -15, 7, 1, C.ink);
        px(ctx, -12, -14, 10, 1, C.ink);
        px(ctx, -13, -13, 11, 5, C.ink);
        px(ctx, -12, -8, 10, 2, C.ink);
        px(ctx, -10, -6, 8, 4, C.ink);
        px(ctx, -9, -2, 7, 1, C.ink);
        px(ctx, -10, -14, 6, 1, hitFlash ? C.white : C.tailLight);
        px(ctx, -12, -13, 9, 4, hitFlash ? C.white : C.tail);
        px(ctx, -11, -13, 5, 2, hitFlash ? C.white : C.tailLight);
        px(ctx, -11, -9, 8, 2, hitFlash ? "#ffd6d6" : C.tailDark);
        px(ctx, -9, -7, 6, 5, hitFlash ? C.white : C.tail);
        px(ctx, -8, -11, 2, 1, C.ink);
        px(ctx, -9, -10, 1, 2, C.ink);

        if (underwater) {
          px(ctx, -8, -12, 6, 11, C.ink);
          px(ctx, -7, -11, 4, 9, C.tankDark);
          px(ctx, -6, -11, 2, 8, C.tankMid);
          px(ctx, -7, -6, 4, 1, C.tankYellow);
        }

        // Feet / flippers
        if (underwater) {
          px(ctx, -2, 1, 7, 3, C.ink);
          px(ctx, -1, 2, 5, 1, C.flipperMid);
        } else {
          px(ctx, -2, -1, 5, 4, C.ink);
          px(ctx, -1, -1, 3, 3, furC);
        }

        // Torso
        px(ctx, -4, -10, 9, 10, C.ink);
        px(ctx, -3, -9, 7, 8, furC);
        px(ctx, -3, -9, 2, 7, furD);
        px(ctx, 1, -8, 3, 6, hitFlash ? C.white : C.belly);

        // Head with startled wide O eye
        const hy = -16;
        if (!winter) {
          px(ctx, -3, hy - 2, 4, 3, C.ink);
          px(ctx, -2, hy - 1, 2, 2, furC);
          px(ctx, -1, hy, 1, 1, C.earInner);
        }
        px(ctx, -4, hy, 9, 7, C.ink);
        px(ctx, -3, hy - 1, 7, 1, C.ink);
        px(ctx, 4, hy + 1, 2, 5, C.ink);
        px(ctx, -3, hy, 7, 6, furC);
        px(ctx, -2, hy, 5, 2, furL);
        px(ctx, 3, hy + 2, 2, 3, furC);

        if (underwater) {
          px(ctx, -3, hy + 1, 8, 1, C.goggleFrame);
          px(ctx, 1, hy, 5, 4, C.ink);
          px(ctx, 2, hy + 1, 3, 2, C.white);
          px(ctx, 3, hy + 1, 1, 1, C.ink);
        } else {
          px(ctx, 1, hy + 1, 3, 3, C.white);
          px(ctx, 2, hy + 2, 1, 1, C.eye);
        }

        if (winter) {
          px(ctx, -5, hy - 2, 10, 3, C.ink);
          px(ctx, -4, hy - 1, 8, 2, C.beanieTrim);
          px(ctx, -4, hy - 5, 8, 4, C.ink);
          px(ctx, -3, hy - 4, 6, 3, C.beanieMid);
          px(ctx, -2, hy - 4, 3, 2, C.beanieHi);
          px(ctx, -2, hy - 7, 4, 3, C.ink);
          px(ctx, -1, hy - 6, 2, 2, C.beanieTrim);
        }

        // Scarf & flailing paw
        px(ctx, -4, -10, 9, 2, C.scarf);
        px(ctx, -4, -9, 9, 1, C.scarfShade);
        px(ctx, -7, -10, 3, 2, C.scarf);
        px(ctx, 1, -11, 5, 3, C.ink);
        px(ctx, 2, -10, 3, 1, furL);

        ctx.restore();
      } else {
        // Hand-crafted crisp horizontal KO pose lying on Pip's back/side
        const settleBob = koTimer < 0.92 ? -1 : 0;
        const floatY = underwater ? Math.round(Math.sin(time * 2.5) * 1.2) : 0;
        const by = yBase + settleBob + floatY;

        // 1. Flopped puffy tail curled on left
        px(ctx, -15, by - 9, 9, 7, C.ink);
        px(ctx, -14, by - 8, 7, 5, C.tail);
        px(ctx, -13, by - 8, 4, 2, C.tailLight);
        px(ctx, -12, by - 5, 5, 2, C.tailDark);
        px(ctx, -11, by - 7, 2, 1, C.ink);

        if (underwater) {
          px(ctx, -6, by - 4, 9, 4, C.ink);
          px(ctx, -5, by - 3, 7, 2, C.tankMid);
          px(ctx, -1, by - 3, 1, 2, C.tankYellow);
        }

        // 2. Torso resting horizontally, cream belly up
        px(ctx, -6, by - 7, 11, 7, C.ink);
        px(ctx, -5, by - 6, 9, 5, C.fur);
        px(ctx, -5, by - 3, 8, 2, C.furDark);
        px(ctx, -3, by - 6, 6, 2, C.belly);

        // 3. Little stubby feet (or flippers underwater)
        if (underwater) {
          px(ctx, 4, by - 7, 5, 6, C.ink);
          px(ctx, 5, by - 6, 3, 2, C.flipperHi);
          px(ctx, 5, by - 4, 3, 2, C.flipperMid);
        } else {
          px(ctx, 4, by - 6, 4, 3, C.ink);
          px(ctx, 5, by - 5, 2, 1, C.fur);
          px(ctx, 4, by - 3, 4, 3, C.ink);
          px(ctx, 5, by - 2, 2, 1, C.furDark);
        }

        // 4. Crimson Hero Scarf draped across chest & ground
        px(ctx, -7, by - 7, 3, 7, C.scarf);
        px(ctx, -6, by - 7, 1, 7, C.scarfShade);
        px(ctx, -7, by - 2, 5, 2, C.scarf);

        // 5. Head resting on left with classic RPG dizzy × eye
        const hx = -12;
        const hy = by - 9;
        if (!winter) {
          px(ctx, hx + 1, hy - 2, 3, 3, C.ink);
          px(ctx, hx + 2, hy - 1, 1, 1, C.earInner);
        }
        px(ctx, hx - 1, hy, 8, 8, C.ink);
        px(ctx, hx, hy + 1, 6, 6, C.fur);
        px(ctx, hx + 1, hy + 1, 4, 2, C.furLight);

        if (underwater) {
          px(ctx, hx + 1, hy + 1, 5, 4, C.ink);
          px(ctx, hx + 2, hy + 2, 3, 2, C.goggleGlass);
          px(ctx, hx + 2, hy + 2, 1, 1, C.ink);
          px(ctx, hx + 4, hy + 2, 1, 1, C.ink);
          px(ctx, hx + 3, hy + 3, 1, 1, C.ink);
        } else {
          px(ctx, hx + 2, hy + 2, 1, 1, C.eye);
          px(ctx, hx + 4, hy + 2, 1, 1, C.eye);
          px(ctx, hx + 3, hy + 3, 1, 1, C.eye);
          px(ctx, hx + 2, hy + 4, 1, 1, C.eye);
          px(ctx, hx + 4, hy + 4, 1, 1, C.eye);
        }

        if (winter) {
          px(ctx, hx - 3, hy, 3, 7, C.ink);
          px(ctx, hx - 2, hy + 1, 2, 5, C.beanieTrim);
          px(ctx, hx - 5, hy + 1, 3, 5, C.ink);
          px(ctx, hx - 4, hy + 2, 2, 3, C.beanieMid);
          px(ctx, hx - 7, hy + 2, 2, 3, C.ink);
          px(ctx, hx - 6, hy + 3, 1, 1, C.beanieTrim);
        }

        // Relaxed paw on belly
        px(ctx, -2, by - 5, 4, 3, C.ink);
        px(ctx, -1, by - 4, 2, 1, C.furLight);

        // 6. 3 golden orbiting dizzy stars above Pip's head
        for (let i = 0; i < 3; i += 1) {
          const ang = time * 4.2 + (i * Math.PI * 2) / 3;
          const stX = Math.round(hx + 3 + Math.cos(ang) * 6);
          const stY = Math.round(hy - 5 + Math.sin(ang) * 2);
          const bright = Math.sin(ang) > 0;
          px(ctx, stX, stY, 2, 2, bright ? C.goldHi : C.gold);
          if (bright) {
            px(ctx, stX - 1, stY, 1, 1, C.white);
            px(ctx, stX + 2, stY + 1, 1, 1, C.gold);
          }
        }
        if (blooms) {
          blooms.push({
            x: sx + facing * (hx + 3),
            y: by - 13,
            r: 14,
            inner: "rgba(255, 243, 166, 0.36)",
            outer: "rgba(247, 194, 66, 0)",
          });
        }

        if (underwater) {
          const bp = (time * 0.7) % 1;
          px(ctx, hx + 5, hy - 2 - Math.round(bp * 12), 2, 2, C.bubble);
        }
      }
    });
    return;
  }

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
    armMode = underwater ? "forward" : "bow";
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

    // Scuba Air Tank on back (underwater only!)
    if (underwater) {
      px(ctx, -8, y - 12, 6, 11, C.ink);
      px(ctx, -7, y - 11, 4, 9, C.tankDark);
      px(ctx, -6, y - 11, 2, 8, C.tankMid);
      px(ctx, -6, y - 10, 1, 6, C.tankHi);
      px(ctx, -7, y - 13, 4, 2, C.ink);
      px(ctx, -6, y - 13, 2, 1, C.gold);
      px(ctx, -7, y - 6, 4, 1, C.tankYellow);
    }

    // 2. Stubby feet (or kicking Swimming Flippers underwater!)
    if (underwater) {
      const kf = Math.floor(time * 9) % 2;
      const kickA = action === "jump" ? (kf === 0 ? -2 : 2) : legPhase === 1 ? -1 : 0;
      const kickB = -kickA;
      px(ctx, -3, y - 1 + kickB, 3, 4, C.ink);
      px(ctx, -2, y + kickB, 1, 3, C.furDark);
      px(ctx, -3, y + 1 + kickB, 7, 3, C.ink);
      px(ctx, -2, y + 2 + kickB, 5, 1, C.flipperDark);

      px(ctx, 0, y - 1 + kickA, 3, 4, C.ink);
      px(ctx, 1, y + kickA, 1, 3, C.fur);
      px(ctx, 0, y + 1 + kickA, 7, 3, C.ink);
      px(ctx, 1, y + 2 + kickA, 5, 1, C.flipperMid);
      px(ctx, 4, y + 2 + kickA, 2, 1, C.flipperHi);
    } else if (legPhase === 0) {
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
    if (underwater) {
      px(ctx, -3, y - 7, 7, 1, C.tankDark);
    }

    // 4. Rounded head, snout, tiny ear, & bright eye (plus Diving Goggles underwater / Winter Beanie in Snowy Peaks!)
    const hy = y - 16 - sipTilt;
    if (!winter) {
      px(ctx, -3, hy - 2, 4, 3, C.ink);
      px(ctx, -2, hy - 1, 2, 2, C.fur);
      px(ctx, -1, hy, 1, 1, C.earInner);
    }

    px(ctx, -4, hy, 9, 7, C.ink);
    px(ctx, -3, hy - 1, 7, 1, C.ink);
    px(ctx, 4, hy + 1, 2, 5, C.ink);

    px(ctx, -3, hy, 7, 6, C.fur);
    px(ctx, -2, hy, 5, 2, C.furLight);
    px(ctx, 3, hy + 2, 2, 3, C.fur);
    px(ctx, 4, hy + 2, 1, 2, C.furLight);
    if (underwater) {
      // Scuba goggles & strap
      px(ctx, -3, hy + 1, 8, 1, C.goggleFrame);
      px(ctx, 1, hy, 5, 4, C.ink);
      px(ctx, 2, hy + 1, 3, 2, C.goggleGlass);
      px(ctx, 2, hy + 1, 1, 1, C.goggleHi);
      px(ctx, 3, hy + 2, 1, 1, C.ink);
    } else {
      px(ctx, 2, hy + 1, 2, 2, C.eye);
      px(ctx, 3, hy + 1, 1, 1, C.white);
    }

    if (winter) {
      // Cozy sky-blue knit alpine beanie & bobbing cream pom-pom!
      px(ctx, -5, hy - 2, 10, 3, C.ink);
      px(ctx, -4, hy - 1, 8, 2, C.beanieTrim);
      px(ctx, -4, hy - 5, 8, 4, C.ink);
      px(ctx, -3, hy - 4, 6, 3, C.beanieMid);
      px(ctx, -2, hy - 4, 3, 2, C.beanieHi);
      px(ctx, 1, hy - 3, 2, 2, C.beanieDark);
      const pomShift = Math.sin(time * 7) > 0 ? 0 : 1;
      px(ctx, -2 + pomShift, hy - 7, 4, 3, C.ink);
      px(ctx, -1 + pomShift, hy - 6, 2, 2, C.beanieTrim);

      // Gentle chilly breath puff in the crisp alpine air!
      const puffPhase = (time * 0.65) % 1;
      if (puffPhase < 0.42 && action !== "attack") {
        px(ctx, 7 + Math.round(puffPhase * 8), hy + 3 - Math.round(puffPhase * 4), 2, 2, C.snowBright);
      }
    }

    // 5. Locked-in Crimson Hero Scarf!
    px(ctx, -4, y - 10, 9, 2, C.scarf);
    px(ctx, -4, y - 9, 9, 1, C.scarfShade);
    const flutter = Math.sin(time * 10) > 0 ? 0 : 1;
    px(ctx, -7, y - 10 + flutter, 3, 2, C.scarf);
    px(ctx, -8, y - 9 + flutter, 2, 1, C.scarfShade);

    // Ribbed breathing hose & mouthpiece regulator + exhaled air bubbles (underwater only!)
    if (underwater) {
      px(ctx, -5, y - 10, 11, 3, C.ink);
      for (let hx = -4; hx <= 4; hx += 2) {
        px(ctx, hx, y - 9, 1, 1, C.hoseLight);
        px(ctx, hx + 1, y - 9, 1, 1, C.hoseDark);
      }
      px(ctx, 4, hy + 3, 4, 4, C.ink);
      px(ctx, 5, hy + 4, 2, 2, C.tankHi);
      px(ctx, 5, hy + 4, 1, 1, C.goggleHi);

      // Periodic rising scuba bubbles
      for (let bi = 0; bi < 2; bi += 1) {
        const bp = (time * 0.9 + bi * 0.5) % 1;
        const bx = 7 + Math.round(Math.sin(time * 5 + bi * 2) * 1.2);
        const by = hy + 2 - Math.round(bp * 16);
        px(ctx, bx, by, bi === 0 ? 2 : 1, bi === 0 ? 2 : 1, C.bubble);
      }
    }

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
        if (fireArrows) {
          const flick = Math.floor(time * 14) % 2;
          px(ctx, bowX + 6 - pull, bowY + 2 - flick, 4, 4 + flick, C.flameOut);
          px(ctx, bowX + 7 - pull, bowY + 3 - flick, 3, 3, C.flameMid);
          px(ctx, bowX + 7 - pull, bowY + 4, 2, 1, C.flameCore);
          if (blooms) {
            blooms.push({
              x: sx + facing * (bowX + 7),
              y: sy - 9,
              r: 16,
              inner: "rgba(255, 196, 80, 0.72)",
              outer: "rgba(255, 90, 20, 0)",
            });
          }
        } else {
          px(ctx, bowX + 7 - pull, bowY + 3, 2, 3, C.bladeHi);
        }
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
  if (
    enemy.dying &&
    !enemy.isBoss &&
    enemy.type !== "king_acid_spitter" &&
    enemy.type !== "zap_barnacle"
  ) {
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

    /* ==================== STAGE 2: FOREST MONSTERS, MINIBOSS & BOSS ==================== */

    case "acidic_spitter": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const y = Math.round(sy);
        const squash = isAtk ? (f === 1 ? 2 : f === 2 ? -1 : 0) : (f === 1 || f === 3 ? 1 : 0);
        const wOff = f % 2 === 0 ? 0 : 1;
        px(ctx, -8, y - 4, 16, 4, C.ink);
        px(ctx, -7, y - 5, 14, 4, flash ? C.white : C.acidDark);
        px(ctx, -6 + wOff, y - 2, 3, 2, flash ? C.white : C.acidMid);
        px(ctx, -1, y - 2, 3, 2, flash ? C.white : C.acidCore);
        px(ctx, 4 - wOff, y - 2, 3, 2, flash ? C.white : C.acidMid);

        const topY = y - 16 + squash;
        px(ctx, -6, topY, 12, 13 - squash, C.ink);
        px(ctx, -7, topY + 2, 14, 11 - squash, C.ink);
        px(ctx, -5, topY + 1, 10, 11 - squash, flash ? C.white : C.acidCore);
        px(ctx, -6, topY + 3, 12, 9 - squash, flash ? C.white : C.acidCore);
        px(ctx, -4, topY + 1, 7, 3, flash ? C.white : C.acidHi);
        px(ctx, 2, topY + 4, 4, 7 - squash, flash ? C.white : C.acidMid);

        px(ctx, -4, topY + 4, 3, 3, C.ink);
        px(ctx, -3, topY + 5, 1, 1, C.white);
        px(ctx, 1, topY + 3, 3, 3, C.ink);
        px(ctx, 2, topY + 4, 1, 1, C.white);

        const ext = isAtk ? 2 : 0;
        px(ctx, -10 - ext, topY + 6, 6 + ext, 4, C.ink);
        px(ctx, -9 - ext, topY + 7, 5 + ext, 2, flash ? C.white : C.acidHi);
        px(ctx, -10 - ext, topY + 7, 2, 2, C.ink);
      });
      blooms.push({
        x: sx,
        y: sy - 9,
        r: 16,
        inner: "rgba(110, 240, 90, 0.34)",
        outer: "rgba(110, 240, 90, 0)",
      });
      break;
    }

    case "eye_bat": {
      const hoverY = Math.round(sy) - 6;
      const lift = Math.round(Math.sin(time * 11) * 4);
      for (const dir of [-1, 1]) {
        const wx1 = sx + dir * 4;
        const wy1 = hoverY - 2 - Math.round(lift * 0.4);
        px(ctx, dir < 0 ? wx1 - 6 : wx1, wy1 - 2, 6, 7, C.ink);
        px(ctx, dir < 0 ? wx1 - 5 : wx1 + 1, wy1 - 1, 4, 5, flash ? C.white : C.wingMid);
        const wx2 = sx + dir * 10;
        const wy2 = hoverY - 5 - lift;
        px(ctx, dir < 0 ? wx2 - 7 : wx2, wy2, 7, 8, C.ink);
        px(ctx, dir < 0 ? wx2 - 6 : wx2 + 1, wy2 + 1, 5, 6, flash ? C.white : C.wingDark);
        px(ctx, dir < 0 ? wx2 - 5 : wx2 + 1, wy2 + 1, 4, 2, flash ? C.white : C.wingHi);
        px(ctx, dir < 0 ? wx2 - 7 : wx2 + 5, wy2 - 2, 2, 3, C.ink);
        px(ctx, dir < 0 ? wx2 - 5 : wx2 + 3, wy2 + 7, 2, 2, C.ink);
      }
      px(ctx, sx - 5, hoverY - 5, 10, 10, C.ink);
      px(ctx, sx - 4, hoverY - 4, 8, 8, flash ? C.white : C.eyeWhite);
      const gaze = enemy.facing < 0 ? -1 : 1;
      px(ctx, sx - 3 + gaze, hoverY - 3, 5, 6, C.eyeRim);
      px(ctx, sx - 2 + gaze, hoverY - 2, 3, 4, C.eyeAmber);
      px(ctx, sx - 1 + gaze, hoverY - 2, 1, 4, C.ink);
      px(ctx, sx - 2 + gaze, hoverY - 2, 1, 1, C.white);
      blooms.push({
        x: sx,
        y: hoverY,
        r: 15,
        inner: "rgba(255, 165, 60, 0.38)",
        outer: "rgba(255, 165, 60, 0)",
      });
      break;
    }

    case "flame_skull": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const oy = Math.round(sy) - 7;
        for (let i = 0; i < 4; i += 1) {
          const wave = Math.round(Math.sin(time * 14 + i * 1.4) * 2);
          const fh = Math.max(3, 11 - i * 2 + (f % 2));
          px(ctx, 5 + i * 3, oy - Math.floor(fh / 2) + wave - 1, 5, fh + 2, C.flameOut);
          px(ctx, 5 + i * 3, oy - Math.floor(fh / 2) + wave, 3, fh, C.flameMid);
          if (i < 2) px(ctx, 5 + i * 3, oy - Math.floor(fh / 2) + wave + 2, 2, Math.max(2, fh - 4), C.flameCore);
        }
        px(ctx, -6, oy - 7, 12, 10, C.ink);
        px(ctx, -7, oy - 5, 14, 7, C.ink);
        px(ctx, -5, oy - 6, 10, 8, flash ? C.white : C.bone);
        px(ctx, -6, oy - 4, 12, 5, flash ? C.white : C.bone);
        px(ctx, 3, oy - 4, 3, 5, C.boneShade);
        px(ctx, -5, oy - 3, 3, 3, C.ink);
        px(ctx, 0, oy - 3, 3, 3, C.ink);
        px(ctx, -2, oy, 2, 2, C.ink);
        px(ctx, -5, oy + 2, 9, 4, C.ink);
        px(ctx, -4, oy + 2, 7, 3, flash ? C.white : C.bone);
        px(ctx, -4, oy + 3, 7, 1, C.ink);
        px(ctx, -2, oy + 2, 1, 3, C.ink);
        px(ctx, 1, oy + 2, 1, 3, C.ink);
      });
      blooms.push({
        x: sx - enemy.facing * 4,
        y: sy - 7,
        r: 20,
        inner: "rgba(255, 145, 50, 0.48)",
        outer: "rgba(255, 100, 30, 0)",
      });
      break;
    }

    case "blob": {
      const y = Math.round(sy);
      const tentBases = [-8, 0, 8];
      tentBases.forEach((offX, idx) => {
        const height = idx === 1 ? 12 : 14;
        for (let seg = 0; seg < height; seg += 2) {
          const t = seg / height;
          const sway = Math.round(Math.sin(time * (isAtk ? 10 : 4.5) + idx * 1.8 + seg * 0.45) * 2.2 * t);
          const tw = seg > height - 4 ? 2 : 3;
          const tx = sx + offX + sway - Math.floor(tw / 2);
          const ty = y - 6 - seg;
          px(ctx, tx - 1, ty, tw + 2, 3, C.ink);
          px(ctx, tx, ty, tw, 2, flash ? C.white : seg > height - 5 ? C.oozeTeal : C.oozeHi);
        }
      });
      px(ctx, sx - 13, y - 6, 26, 6, C.ink);
      px(ctx, sx - 11, y - 8, 22, 8, C.ink);
      px(ctx, sx - 12, y - 5, 24, 4, flash ? C.white : C.oozeDark);
      px(ctx, sx - 10, y - 7, 20, 5, flash ? C.white : C.oozeMid);
      for (const [ex, ey, ph] of [[-8, -4, 0], [-3, -6, 1.3], [1, -3, 2.5], [6, -6, 0.7], [9, -4, 3.1]]) {
        if (Math.sin(time * 2.2 + ph) > 0.88) {
          px(ctx, sx + ex - 1, y + ey, 3, 1, C.ink);
        } else {
          px(ctx, sx + ex - 1, y + ey - 1, 3, 2, C.eyeWhite);
          px(ctx, sx + ex, y + ey - 1, 1, 2, C.ink);
        }
      }
      blooms.push({
        x: sx,
        y: y - 7,
        r: 18,
        inner: "rgba(70, 225, 175, 0.25)",
        outer: "rgba(70, 225, 175, 0)",
      });
      break;
    }

    case "hunger": {
      const y = Math.round(sy);
      const lift = isAtk ? (f === 1 ? -3 : -1) : f % 2 === 0 ? 0 : -1;
      const by = y - 11 + lift;
      const stepL = f % 2 === 0 ? -1 : 1;
      const stepR = -stepL;
      const chomp = isAtk ? (f === 2 ? 2 : 0) : f === 1 ? 1 : 0;

      // Ground contact shadow for 2.5D depth
      ctx.save();
      ctx.globalAlpha = 0.28;
      px(ctx, sx - 11, y - 1, 22, 2, C.ink);
      ctx.restore();

      // --- ARTICULATED LEFT LEG (lit side: brighter upper highlights & kneecap sheen) ---
      // Hip & upper thigh
      px(ctx, sx - 13, by - 2, 7, 4, C.ink);
      px(ctx, sx - 12, by - 1, 6, 2, flash ? C.white : C.hungerMid);
      px(ctx, sx - 12, by - 1, 5, 1, flash ? C.white : C.hungerHi);
      // Bulbous knee joint with specular dot
      px(ctx, sx - 14, by - 1, 4, 4, C.ink);
      px(ctx, sx - 13, by, 2, 2, flash ? C.white : C.hungerHi);
      px(ctx, sx - 13, by, 1, 1, flash ? C.white : C.hungerRim);
      // Tapered lower shin
      const shinH = Math.max(4, y - 2 - (by + 2));
      px(ctx, sx - 14 + stepL, by + 2, 4, shinH, C.ink);
      px(ctx, sx - 13 + stepL, by + 2, 2, shinH, flash ? C.white : C.hungerMid);
      px(ctx, sx - 13 + stepL, by + 2, 1, Math.max(1, shinH - 1), flash ? C.white : C.hungerHi);
      // Clawed 2-toed foot
      px(ctx, sx - 16 + stepL, y - 3, 6, 3, C.ink);
      px(ctx, sx - 15 + stepL, y - 2, 4, 1, flash ? C.white : C.hungerDark);
      px(ctx, sx - 16 + stepL, y - 1, 2, 1, C.fangShade);
      px(ctx, sx - 13 + stepL, y - 1, 1, 1, C.fangShade);

      // --- ARTICULATED RIGHT LEG (shadow side: deeper plum shading for 3D turn) ---
      px(ctx, sx + 6, by - 2, 7, 4, C.ink);
      px(ctx, sx + 6, by - 1, 6, 2, flash ? C.white : C.hungerDark);
      px(ctx, sx + 7, by - 1, 4, 1, flash ? C.white : C.hungerMid);
      // Knee joint
      px(ctx, sx + 10, by - 1, 4, 4, C.ink);
      px(ctx, sx + 11, by, 2, 2, flash ? C.white : C.hungerMid);
      px(ctx, sx + 11, by, 1, 1, flash ? C.white : C.hungerHi);
      // Lower shin
      px(ctx, sx + 10 + stepR, by + 2, 4, shinH, C.ink);
      px(ctx, sx + 11 + stepR, by + 2, 2, shinH, flash ? C.white : C.hungerDark);
      px(ctx, sx + 11 + stepR, by + 2, 1, Math.max(1, shinH - 2), flash ? C.white : C.hungerMid);
      // Clawed 2-toed foot
      px(ctx, sx + 10 + stepR, y - 3, 6, 3, C.ink);
      px(ctx, sx + 11 + stepR, y - 2, 4, 1, flash ? C.white : C.hungerShadow);
      px(ctx, sx + 14 + stepR, y - 1, 2, 1, C.fangShade);
      px(ctx, sx + 11 + stepR, y - 1, 1, 1, C.fangShade);

      // --- SCULPTED ROUNDED ORGANIC BODY WITH MULTI-TONE SHADING ---
      // Rounded outer ink silhouette (wider mid-cheeks, domed crown, rounded jaw)
      px(ctx, sx - 6, by - 8, 12, 16, C.ink);
      px(ctx, sx - 8, by - 6, 16, 12, C.ink);
      px(ctx, sx - 7, by - 7, 14, 14, C.ink);

      // Core fleshy fill
      px(ctx, sx - 5, by - 7, 10, 14, flash ? C.white : C.hungerMid);
      px(ctx, sx - 7, by - 5, 14, 10, flash ? C.white : C.hungerMid);
      px(ctx, sx - 6, by - 6, 12, 12, flash ? C.white : C.hungerMid);

      if (!flash) {
        // Top-left dome highlight & specular brow ridge
        px(ctx, sx - 5, by - 7, 9, 2, C.hungerHi);
        px(ctx, sx - 6, by - 6, 5, 2, C.hungerHi);
        px(ctx, sx - 4, by - 7, 5, 1, C.hungerRim);
        px(ctx, sx - 6, by - 5, 2, 2, C.hungerHi);

        // Lower-right ambient shadow & chin contour
        px(ctx, sx + 4, by - 4, 3, 8, C.hungerDark);
        px(ctx, sx - 5, by + 5, 11, 2, C.hungerDark);
        px(ctx, sx - 3, by + 6, 8, 1, C.hungerShadow);
        px(ctx, sx + 5, by + 1, 2, 4, C.hungerShadow);

        // Subtle organic skin warts / cheek dimples for texture
        px(ctx, sx - 6, by - 2, 1, 1, C.hungerDark);
        px(ctx, sx + 5, by - 3, 1, 1, C.hungerShadow);
      }

      // --- SCULPTED FLESHY LIPS & DEEP LAYERED MAW ---
      const mawTop = by - 4 + chomp;
      const mawH = Math.max(3, 9 - chomp * 2);

      // Upper & lower sculpted lip rims
      if (!flash) {
        px(ctx, sx - 6, mawTop - 1, 12, 1, C.hungerRim);
        px(ctx, sx - 5, mawTop + mawH, 10, 1, C.hungerHi);
        px(ctx, sx - 6, mawTop + mawH - 1, 1, 2, C.hungerShadow);
        px(ctx, sx + 5, mawTop + mawH - 1, 1, 2, C.hungerShadow);
      }

      // Outer palate (crimson-black) -> inner abyssal gullet (pitch dark depth!)
      px(ctx, sx - 6, mawTop, 12, mawH, C.mawInner);
      if (mawH >= 5) {
        px(ctx, sx - 4, mawTop + 1, 8, mawH - 2, C.mawDeep);
      }

      // Glossy animated curling tongue inside the open throat
      if (mawH >= 5) {
        const tWave = f % 2 === 0 ? 0 : 1;
        px(ctx, sx - 3, mawTop + mawH - 3, 6, 2, C.hungerTongue);
        px(ctx, sx - 2 + tWave, mawTop + mawH - 3, 3, 1, C.hungerTongueHi);
      }

      // Saliva glistening strand when mouth stretches wide open!
      if (chomp === 0 && mawH >= 7) {
        px(ctx, sx + 2, mawTop + 2, 1, mawH - 4, C.drool);
      }

      // --- DIMENSIONAL SHADED FANGS (longer outer canines + inner teeth!) ---
      // Upper fangs
      px(ctx, sx - 5, mawTop, 2, 2, C.fangShade);
      px(ctx, sx - 5, mawTop + 1, 1, 2, C.fang);
      px(ctx, sx - 2, mawTop, 2, 1, C.fangShade);
      px(ctx, sx - 2, mawTop + 1, 1, 1, C.fang);
      px(ctx, sx + 1, mawTop, 2, 1, C.fangShade);
      px(ctx, sx + 1, mawTop + 1, 1, 1, C.fang);
      px(ctx, sx + 3, mawTop, 2, 2, C.fangShade);
      px(ctx, sx + 4, mawTop + 1, 1, 2, C.fang);

      // Lower fangs (staggered between upper fangs)
      const botY = mawTop + mawH;
      px(ctx, sx - 4, botY - 2, 2, 2, C.fangShade);
      px(ctx, sx - 4, botY - 3, 1, 2, C.fang);
      px(ctx, sx - 1, botY - 1, 2, 1, C.fangShade);
      px(ctx, sx, botY - 2, 1, 1, C.fang);
      px(ctx, sx + 2, botY - 2, 2, 2, C.fangShade);
      px(ctx, sx + 3, botY - 3, 1, 2, C.fang);

      if (isAtk || chomp === 0) {
        blooms.push({
          x: sx,
          y: by,
          r: isAtk ? 16 : 12,
          inner: "rgba(225, 70, 120, 0.26)",
          outer: "rgba(225, 70, 120, 0)",
        });
      }
      break;
    }

    case "lantern_wisp": {
      const dy = Math.round(sy) - 7;
      px(ctx, sx - 4, dy - 7, 8, 3, C.ink);
      px(ctx, sx - 3, dy - 6, 6, 1, C.bark);
      px(ctx, sx - 1, dy - 9, 2, 2, C.gold);
      px(ctx, sx - 4, dy - 4, 8, 9, C.ink);
      px(ctx, sx - 3, dy - 3, 6, 7, flash ? C.white : C.wispCyan);
      px(ctx, sx - 2, dy - 2, 4, 4, C.wispCore);
      px(ctx, sx - 2, dy, 1, 2, C.ink);
      px(ctx, sx + 1, dy, 1, 2, C.ink);
      px(ctx, sx - 1 + Math.round(Math.sin(time * 9)), dy + 5, 2, 3, C.wispCyan);
      blooms.push({
        x: sx,
        y: dy,
        r: 20,
        inner: "rgba(110, 240, 255, 0.52)",
        outer: "rgba(110, 240, 255, 0)",
      });
      break;
    }

    case "thorn_beetle": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const y = Math.round(sy);
        const step = f % 2;
        px(ctx, -7 + step, y - 3, 2, 3, C.ink);
        px(ctx, -2 - step, y - 3, 2, 3, C.ink);
        px(ctx, 4 + step, y - 3, 2, 3, C.ink);
        px(ctx, -9, y - 12, 18, 10, C.ink);
        px(ctx, -8, y - 11, 16, 8, flash ? C.white : C.beetleShell);
        px(ctx, -6, y - 11, 12, 3, C.beetleHi);
        px(ctx, -4, y - 11, 6, 2, C.moss);
        px(ctx, -2, y - 14, 2, 3, C.ink);
        px(ctx, 3, y - 13, 2, 2, C.ink);
        px(ctx, -13, y - 10, 5, 3, C.ink);
        px(ctx, -12, y - 9, 3, 1, C.gold);
        px(ctx, -7, y - 7, 2, 2, C.eyeAmber);
      });
      break;
    }

    case "hollow_owl": {
      const oy = Math.round(sy);
      const swoop = enemy.state === "swoop" || enemy.state === "attack";
      if (swoop) {
        // Hinged 2-segment owl wings anchored directly into the torso (never detach!)
        const lift = Math.round(Math.sin(time * 10) * 4);
        const shoulderLift = Math.round(lift * 0.35);
        for (const dir of [-1, 1]) {
          const ix = dir < 0 ? sx - 10 : sx + 4;
          const iy = oy - 8 - shoulderLift;
          px(ctx, ix, iy, 6, 6, C.ink);
          px(ctx, ix + (dir < 0 ? 1 : 0), iy + 1, 5, 4, flash ? C.white : C.owlMid);
          px(ctx, ix + (dir < 0 ? 1 : 0), iy + 1, 4, 1, C.owlLight);

          const ox = dir < 0 ? sx - 16 : sx + 9;
          const oy2 = oy - 8 - lift;
          px(ctx, ox, oy2, 7, 6, C.ink);
          px(ctx, ox + 1, oy2 + 1, 5, 4, flash ? C.white : C.owlDark);
          px(ctx, ox + 1, oy2 + 1, 5, 2, flash ? C.white : C.owlMid);
          px(ctx, ox + (dir < 0 ? 1 : 2), oy2 + 1, 4, 1, C.owlLight);
        }
      }
      px(ctx, sx - 6, oy - 12, 12, 13, C.ink);
      px(ctx, sx - 5, oy - 11, 10, 11, flash ? C.white : C.owlMid);
      px(ctx, sx - 3, oy - 6, 6, 6, C.owlLight);
      px(ctx, sx - 6, oy - 14, 3, 3, C.ink);
      px(ctx, sx + 3, oy - 14, 3, 3, C.ink);
      px(ctx, sx - 4, oy - 9, 3, 3, C.ink);
      px(ctx, sx - 3, oy - 8, 2, 2, C.gold);
      px(ctx, sx + 1, oy - 9, 3, 3, C.ink);
      px(ctx, sx + 1, oy - 8, 2, 2, C.gold);
      px(ctx, sx - 1, oy - 6, 2, 2, C.eyeAmber);
      blooms.push({
        x: sx,
        y: oy - 8,
        r: 13,
        inner: "rgba(255, 215, 90, 0.3)",
        outer: "rgba(255, 215, 90, 0)",
      });
      break;
    }

    case "moss_mimic": {
      const y = Math.round(sy);
      const awake = enemy.state !== "disguised";
      if (!awake) {
        px(ctx, sx - 8, y - 12, 16, 12, C.ink);
        px(ctx, sx - 7, y - 11, 14, 10, flash ? C.white : C.wood);
        px(ctx, sx - 7, y - 11, 14, 3, C.moss);
        px(ctx, sx - 5, y - 11, 2, 10, C.gold);
        px(ctx, sx + 3, y - 11, 2, 10, C.gold);
        if (Math.sin(time * 2.5) > 0.35) {
          px(ctx, sx - 3, y - 7, 2, 1, C.gold);
          px(ctx, sx + 1, y - 7, 2, 1, C.gold);
        }
      } else {
        px(ctx, sx - 5, y - 2, 3, 3, C.ink);
        px(ctx, sx + 2, y - 2, 3, 3, C.ink);
        px(ctx, sx - 8, y - 16, 16, 14, C.ink);
        px(ctx, sx - 7, y - 15, 14, 4, C.woodHi);
        px(ctx, sx - 7, y - 15, 14, 2, C.moss);
        px(ctx, sx - 7, y - 11, 14, 5, C.mawInner);
        px(ctx, sx - 5, y - 11, 2, 2, C.fang);
        px(ctx, sx - 1, y - 11, 2, 2, C.fang);
        px(ctx, sx + 3, y - 11, 2, 2, C.fang);
        px(ctx, sx - 7, y - 6, 14, 4, flash ? C.white : C.wood);
        px(ctx, sx - 4, y - 10, 2, 2, C.gold);
        px(ctx, sx + 2, y - 10, 2, 2, C.gold);
      }
      break;
    }

    case "king_acid_spitter": {
      drawKingAcidSpitter(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "sausage_assassin": {
      drawSausageAssassin(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    // ==================== STAGE 3: THE OCEAN ====================
    case "skeleton_piranha": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const oy = Math.round(sy) - 7;
        const jawOpen = isAtk ? (f === 2 ? 0 : 4) : f === 1 || f === 2 ? 2 : 1;
        const wag = f % 2 === 0 ? -1 : 1;
        px(ctx, 11, oy - 5 + wag, 6, 10, C.ink);
        px(ctx, 12, oy - 4 + wag, 4, 8, flash ? C.white : C.boneShade);
        px(ctx, 12, oy - 3 + wag, 4, 1, C.ink);
        px(ctx, 12, oy + wag, 4, 1, C.ink);
        px(ctx, 12, oy + 3 + wag, 4, 1, C.ink);
        px(ctx, -2, oy - 2, 14, 4, C.ink);
        px(ctx, -1, oy - 1, 12, 2, flash ? C.white : C.bone);
        for (const rx of [0, 3, 6, 9]) {
          px(ctx, rx, oy - 5, 2, 4, C.ink);
          px(ctx, rx, oy - 4, 1, 3, C.bone);
        }
        for (const rx of [1, 4, 7]) {
          px(ctx, rx, oy + 1, 2, 5, C.ink);
          px(ctx, rx, oy + 1, 1, 4, C.boneShade);
        }
        px(ctx, -12, oy - 6, 11, 6, C.ink);
        px(ctx, -11, oy - 5, 9, 4, flash ? C.white : C.bone);
        px(ctx, -7, oy - 4, 3, 3, C.ink);
        px(ctx, -6, oy - 3, 1, 1, "#7ceeff");
        for (let tx = -11; tx <= -5; tx += 2) px(ctx, tx, oy - 1, 1, 2, C.white);
        px(ctx, -12, oy + 1 + jawOpen, 11, 4, C.ink);
        px(ctx, -11, oy + 2 + jawOpen, 9, 2, flash ? C.white : C.boneShade);
        for (let tx = -10; tx <= -4; tx += 2) px(ctx, tx, oy + jawOpen, 1, 2, C.white);
      });
      blooms.push({
        x: sx + enemy.facing * 5,
        y: sy - 10,
        r: 10,
        inner: "rgba(124, 238, 255, 0.3)",
        outer: "rgba(124, 238, 255, 0)",
      });
      break;
    }

    case "fatso_fish": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const oy = Math.round(sy) - 10;
        const bloat = isAtk && (f === 1 || f === 2) ? 2 : 0;
        const wag = f % 2 === 0 ? -1 : 1;
        const r = 9 + bloat;
        px(ctx, 8 + bloat, oy - 6 + wag, 7, 12, C.ink);
        px(ctx, 9 + bloat, oy - 5 + wag, 5, 10, flash ? C.white : C.fatFin);
        px(ctx, -r - 1, oy - r + 1, (r + 1) * 2, (r - 1) * 2, C.ink);
        px(ctx, -r + 1, oy - r - 1, (r - 1) * 2, (r + 1) * 2, C.ink);
        px(ctx, -r, oy - r + 1, r * 2, (r - 1) * 2, flash ? C.white : C.fatBody);
        px(ctx, -r + 1, oy - r, (r - 1) * 2, r * 2, flash ? C.white : C.fatBody);
        if (!flash) {
          px(ctx, -r + 3, oy - r + 1, r + 2, 3, C.fatHi);
          px(ctx, -r + 2, oy + r - 4, r * 2 - 4, 3, C.fatDark);
          px(ctx, 1, oy - 2, 1, 5, C.ink);
          px(ctx, 3, oy - 2, 1, 5, C.ink);
          px(ctx, 5, oy - 2, 1, 4, C.ink);
        }
        px(ctx, -7, oy - 5, 4, 4, C.ink);
        px(ctx, -6, oy - 4, 2, 2, C.white);
        px(ctx, -6, oy - 3, 1, 1, C.ink);
        px(ctx, -2, oy - 5, 4, 4, C.ink);
        px(ctx, -1, oy - 4, 2, 2, C.white);
        px(ctx, -1, oy - 3, 1, 1, C.ink);
        px(ctx, -7, oy - 6, 3, 1, C.ink);
        px(ctx, -1, oy - 6, 3, 1, C.ink);
        px(ctx, -r - 1, oy, 4, 4, C.ink);
        px(ctx, -r, oy + 1, 2, 2, C.fatLip);
      });
      break;
    }

    case "shark": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const oy = Math.round(sy) - 8;
        const tailWag = f % 2 === 0 ? -1 : 1;
        px(ctx, 11, oy - 7 + tailWag, 7, 14, C.ink);
        px(ctx, 12, oy - 6 + tailWag, 5, 5, flash ? C.white : C.sharkBody);
        px(ctx, 12, oy + 1 + tailWag, 5, 5, flash ? C.white : C.sharkDark);
        px(ctx, -2, oy - 10, 6, 5, C.ink);
        px(ctx, -1, oy - 9, 4, 4, flash ? C.white : C.sharkBody);
        px(ctx, -15, oy - 5, 28, 10, C.ink);
        px(ctx, -17, oy - 3, 6, 6, C.ink);
        px(ctx, -14, oy - 4, 26, 8, flash ? C.white : C.sharkBody);
        px(ctx, -16, oy - 2, 6, 4, flash ? C.white : C.sharkBody);
        if (!flash) {
          px(ctx, -12, oy - 4, 20, 2, C.sharkHi);
          px(ctx, -12, oy + 1, 22, 3, C.sharkBelly);
          px(ctx, -2, oy - 2, 1, 4, C.ink);
          px(ctx, 0, oy - 2, 1, 4, C.ink);
          px(ctx, 2, oy - 2, 1, 4, C.ink);
        }
        px(ctx, -6, oy + 3, 7, 5, C.ink);
        px(ctx, -5, oy + 4, 5, 3, C.sharkDark);
        px(ctx, -10, oy - 3, 3, 3, C.ink);
        px(ctx, -9, oy - 2, 2, 2, C.white);
        px(ctx, -9, oy - 2, 1, 1, C.ink);
        const jawDrop = isAtk && f === 2 ? 2 : 0;
        px(ctx, -16, oy, 9, 3 + jawDrop, C.ink);
        for (let tx = -15; tx <= -9; tx += 2) {
          px(ctx, tx, oy, 1, 2, C.white);
          px(ctx, tx + 1, oy + 1 + jawDrop, 1, 1, C.white);
        }
      });
      break;
    }

    case "carnivorous_anemone": {
      const y = Math.round(sy);
      px(ctx, sx - 11, y - 5, 22, 5, C.ink);
      px(ctx, sx - 10, y - 4, 20, 3, flash ? C.white : C.anemBase);
      const stalks = [
        { ox: -8, h: 15, phase: 0.0 },
        { ox: -3, h: 21, phase: 1.3 },
        { ox: 3, h: 16, phase: 2.5 },
        { ox: 8, h: 18, phase: 0.8 },
      ];
      stalks.forEach((st, idx) => {
        const stretch = isAtk ? Math.round(Math.sin(time * 10 + idx) * 3 + 2) : 0;
        const totalH = st.h + stretch;
        let tipX = sx + st.ox;
        let tipY = y - 4 - totalH;
        for (let seg = 0; seg < totalH; seg += 2) {
          const t = seg / totalH;
          const sway = Math.round(Math.sin(time * (isAtk ? 7 : 3.2) + st.phase + seg * 0.25) * 2.2 * t);
          const tx = sx + st.ox + sway;
          const ty = y - 5 - seg;
          px(ctx, tx - 2, ty, 5, 3, C.ink);
          px(ctx, tx - 1, ty, 3, 2, flash ? C.white : C.anemMid);
          px(ctx, tx - 1, ty, 1, 2, C.anemHi);
          if (seg >= totalH - 2) {
            tipX = tx;
            tipY = ty - 2;
          }
        }
        const chomp = isAtk && Math.floor(time * 10 + idx) % 2 === 0 ? 1 : 0;
        px(ctx, tipX - 3, tipY - 3, 7, 6, C.ink);
        px(ctx, tipX - 2, tipY - 2, 5, 4, flash ? C.white : C.anemHi);
        px(ctx, tipX - 2, tipY - 1 + chomp, 5, 3 - chomp, C.mawDeep);
        px(ctx, tipX - 1, tipY - 1 + chomp, 1, 1, C.white);
        px(ctx, tipX + 1, tipY - 1 + chomp, 1, 1, C.white);
      });
      blooms.push({
        x: sx,
        y: y - 16,
        r: 18,
        inner: "rgba(255, 115, 175, 0.26)",
        outer: "rgba(255, 115, 175, 0)",
      });
      break;
    }

    case "crab": {
      const y = Math.round(sy);
      const bob = f % 2 === 0 ? 0 : -1;
      const by = y - 8 + bob;
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 3; i += 1) {
          const step = (f + i) % 2 === 0 ? 0 : -1;
          const lx = sx + dir * (7 + i * 3);
          const ly = by + i;
          px(ctx, lx - 1, ly - 1, 3, 2, C.ink);
          px(ctx, lx + dir * 2 - 1, ly + 1, 3, Math.max(3, y - ly - 1 + step), C.ink);
          px(ctx, lx + dir * 2, ly + 1, 1, Math.max(2, y - ly - 2 + step), flash ? C.white : C.crabDark);
        }
      }
      const pinch = isAtk && f % 2 === 0 ? 1 : 0;
      for (const dir of [-1, 1]) {
        const ax = sx + dir * 8;
        const ay = by - 5 - (isAtk ? 1 : 0);
        px(ctx, ax - 1, ay + 1, 3, 5, C.ink);
        px(ctx, ax, ay + 2, 1, 4, flash ? C.white : C.crabMid);
        const cxClaw = ax + dir;
        px(ctx, cxClaw - 3, ay - 5, 7, 7, C.ink);
        px(ctx, cxClaw - 2, ay - 4, 5, 5, flash ? C.white : C.crabClaw);
        px(ctx, cxClaw - 2, ay - 2, 5, 3, flash ? C.white : C.crabMid);
        px(ctx, cxClaw - 1, ay - 5, 3 - pinch, 3, "#15496e");
      }
      px(ctx, sx - 8, by - 4, 16, 8, C.ink);
      px(ctx, sx - 6, by - 5, 12, 10, C.ink);
      px(ctx, sx - 7, by - 3, 14, 6, flash ? C.white : C.crabMid);
      px(ctx, sx - 5, by - 4, 10, 8, flash ? C.white : C.crabMid);
      if (!flash) {
        px(ctx, sx - 5, by - 4, 9, 2, C.crabHi);
        px(ctx, sx - 6, by + 2, 12, 2, C.crabDark);
      }
      px(ctx, sx - 4, by - 1, 2, 2, C.ink);
      px(ctx, sx + 2, by - 1, 2, 2, C.ink);
      px(ctx, sx - 4, by - 1, 1, 1, C.white);
      px(ctx, sx + 2, by - 1, 1, 1, C.white);
      break;
    }

    case "glow_jelly": {
      const pulse = Math.sin(time * 4.5 + enemy.homeX);
      const oy = Math.round(sy) - 9;
      const stretch = pulse > 0.2 ? 1 : 0;
      for (const tx of [-4, 0, 4]) {
        for (let seg = 0; seg < 10; seg += 2) {
          const sway = Math.round(Math.sin(time * 5 + tx + seg * 0.5) * 1.5);
          px(ctx, sx + tx + sway, oy + 2 + seg, 1, 2, seg % 4 === 0 ? C.jellyCore : C.jellyMid);
        }
      }
      px(ctx, sx - 7 - stretch, oy - 7, 14 + stretch * 2, 9, C.ink);
      px(ctx, sx - 6 - stretch, oy - 6, 12 + stretch * 2, 7, flash ? C.white : C.jellyMid);
      px(ctx, sx - 5, oy - 6, 10, 4, C.jellyCore);
      px(ctx, sx - 3, oy - 5, 5, 2, C.jellyHi);
      blooms.push({
        x: sx,
        y: oy - 2,
        r: 18,
        inner: "rgba(100, 240, 255, 0.48)",
        outer: "rgba(100, 240, 255, 0)",
      });
      break;
    }

    case "puffer_mine": {
      const puffed = enemy.state === "puffed" || enemy.state === "puff" || isAtk;
      const oy = Math.round(sy) - 10;
      const r = puffed ? 9 : 6;
      if (puffed) {
        // Extra-spiky 16-spine radial ring!
        for (let i = 0; i < 16; i += 1) {
          const a = (i * Math.PI) / 8;
          const len = i % 2 === 0 ? 4 : 3;
          const spx = sx + Math.round(Math.cos(a) * (r + len));
          const spy = oy + Math.round(Math.sin(a) * (r + len));
          const bx = sx + Math.round(Math.cos(a) * (r + 1));
          const by = oy + Math.round(Math.sin(a) * (r + 1));
          px(ctx, bx - 1, by - 1, 3, 3, C.ink);
          px(ctx, spx - 1, spy - 1, 3, 3, C.ink);
          px(ctx, bx, by, 1, 1, C.pufferHi);
          px(ctx, spx, spy, 1, 1, C.goldHi);
        }
      }
      px(ctx, sx - r - 1, oy - r, (r + 1) * 2, r * 2, C.ink);
      px(ctx, sx - r, oy - r - 1, r * 2, (r + 1) * 2, C.ink);
      px(ctx, sx - r, oy - r + 1, r * 2, (r - 1) * 2, flash ? C.white : C.pufferMid);
      px(ctx, sx - r + 1, oy - r, (r - 1) * 2, r * 2, flash ? C.white : C.pufferMid);
      if (!flash) {
        px(ctx, sx - r + 2, oy - r + 1, r, 3, C.pufferHi);
        px(ctx, sx - r + 2, oy + r - 3, r * 2 - 4, 2, C.pufferDark);
      }
      if (puffed) {
        // Additional bristling body spikes across the puffed belly!
        for (const [dx, dy] of [[-6, -5], [5, -5], [-7, 2], [6, 2], [-3, 5], [3, 5], [0, -6]]) {
          px(ctx, sx + dx - 1, oy + dy, 3, 2, C.ink);
          px(ctx, sx + dx, oy + dy, 1, 1, C.goldHi);
        }
      }
      px(ctx, sx - 4, oy - 2, 3, 3, C.ink);
      px(ctx, sx - 3, oy - 1, 1, 1, C.white);
      px(ctx, sx + 1, oy - 2, 3, 3, C.ink);
      px(ctx, sx + 2, oy - 1, 1, 1, C.white);
      px(ctx, sx - 1, oy + 2, 2, 1, C.ink);
      break;
    }

    case "zap_barnacle": {
      drawZapTheBarnacle(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "gulper": {
      drawGulper(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    // ==================== STAGE 4: THE VOLCANO ====================
    case "lava_worm": {
      drawFlipped(ctx, sx, enemy.facing, () => {
        const lunge = enemy.state === "attack";
        const segs = 8;
        const baseX = -16;
        for (let i = 0; i < segs; i += 1) {
          const ex = baseX + i * 4.2;
          const wave = Math.sin(time * (lunge ? 11 : 6.5) - i * 0.72) * (lunge ? 2.2 : 1.5);
          const ey = Math.round(sy) - 5 + wave;
          const r = i === 0 ? 2.5 : i === segs - 1 ? 4 : 3.4;
          const rw = Math.round(r * 2);
          px(ctx, ex - r - 1, ey - r, rw + 2, rw, C.ink);
          px(ctx, ex - r, ey - r - 1, rw, rw + 2, C.ink);
          px(ctx, ex - r, ey - r, rw, rw, flash ? C.white : C.wormMid);
          px(ctx, ex - r + 1, ey - r, Math.max(2, rw - 2), Math.max(2, Math.floor(rw * 0.45)), C.wormHi);
          if (i > 0) px(ctx, ex - r, ey - 1, 1, 2, C.lavaGold);
        }
        const hx = baseX + (segs - 1) * 4.2 + 2;
        const hy = Math.round(sy) - 5 + Math.sin(time * (lunge ? 11 : 6.5) - (segs - 1) * 0.72) * 1.6;
        const mr = lunge ? 5 : 4;
        px(ctx, hx - mr - 1, hy - mr, mr * 2 + 2, mr * 2, C.ink);
        px(ctx, hx - mr, hy - mr - 1, mr * 2, mr * 2 + 2, C.ink);
        px(ctx, hx - mr, hy - mr, mr * 2, mr * 2, flash ? C.white : C.wormHi);
        px(ctx, hx - mr + 1, hy - mr + 1, mr * 2 - 2, mr * 2 - 2, C.mawDeep);
        px(ctx, hx - 1, hy - 1, 2, 2, C.lavaGold);
        for (const [tx, ty] of [[-mr + 1, -mr + 1], [mr - 2, -mr + 1], [-mr + 1, mr - 2], [mr - 2, mr - 2]]) {
          px(ctx, hx + tx, hy + ty, 2, 2, C.fang);
        }
      });
      blooms.push({
        x: sx + enemy.facing * 12,
        y: sy - 5,
        r: 14,
        inner: "rgba(255, 130, 35, 0.32)",
        outer: "rgba(255, 90, 20, 0)",
      });
      break;
    }

    case "lava_rock": {
      const slam = enemy.state === "attack";
      const bob = slam ? -3 : Math.round(Math.sin(time * 4.5 + enemy.homeX) * 1.2);
      const armLift = slam ? -5 : Math.round(Math.sin(time * 4.5 + 0.8) * 1.5);
      const gy = Math.round(sy);
      drawCrackedVolcanoBoulder(ctx, sx - 5, gy - 2, 4, 2, flash, slam);
      drawCrackedVolcanoBoulder(ctx, sx + 5, gy - 2, 4, 2, flash, slam);
      const by = gy - 11 + bob;
      drawCrackedVolcanoBoulder(ctx, sx, by, 9, 7, flash, slam);
      px(ctx, sx - 5, by - 2, 3, 2, C.ink);
      px(ctx, sx - 4, by - 2, 2, 1, C.lavaCore);
      px(ctx, sx + 2, by - 2, 3, 2, C.ink);
      px(ctx, sx + 3, by - 2, 2, 1, C.lavaCore);
      drawCrackedVolcanoBoulder(ctx, sx - 12, by - 2 + armLift, 3, 3, flash, slam);
      drawCrackedVolcanoBoulder(ctx, sx - 14, by + 3 + armLift, 3, 3, flash, slam);
      drawCrackedVolcanoBoulder(ctx, sx + 12, by - 2 + armLift, 3, 3, flash, slam);
      drawCrackedVolcanoBoulder(ctx, sx + 14, by + 3 + armLift, 3, 3, flash, slam);
      blooms.push({
        x: sx,
        y: by,
        r: 20,
        inner: "rgba(255, 120, 30, 0.3)",
        outer: "rgba(255, 80, 15, 0)",
      });
      break;
    }

    case "fire_bat": {
      const fy = Math.round(sy) - 7;
      const wingLift = Math.round(Math.sin(time * 12 + enemy.homeX) * 4);
      // Roaring flames rising straight off top of wings!
      for (let i = -10; i <= 10; i += 3) {
        const dist = Math.abs(i);
        const wy = fy - 3 - Math.round((dist / 12) * wingLift);
        const fh = Math.round(4 + ((Math.sin(time * 14 + i * 0.9) + 1) * 2.4) * (1 - dist / 22));
        px(ctx, sx + i - 1, wy - fh, 3, fh + 1, C.lavaRed);
        px(ctx, sx + i, wy - Math.max(1, fh - 1), 2, Math.max(1, fh - 1), C.lavaOrange);
        if (fh > 4) px(ctx, sx + i, wy - Math.max(1, fh - 3), 1, Math.max(1, fh - 3), C.lavaGold);
      }
      for (const side of [-1, 1]) {
        const ix = sx + side * 3;
        const iy = fy - 2 - Math.round(wingLift * 0.35);
        px(ctx, side < 0 ? ix - 5 : ix, iy - 2, 6, 6, C.ink);
        px(ctx, side < 0 ? ix - 4 : ix + 1, iy - 1, 4, 4, flash ? C.white : C.batMid);
        const ox = sx + side * 9;
        const oy = fy - 4 - wingLift;
        px(ctx, side < 0 ? ox - 6 : ox, oy, 6, 7, C.ink);
        px(ctx, side < 0 ? ox - 5 : ox + 1, oy + 1, 4, 5, flash ? C.white : C.batDark);
        px(ctx, side < 0 ? ox - 5 : ox + 1, oy, 4, 1, C.lavaGold);
        px(ctx, side < 0 ? ox - 5 : ox + 3, oy + 6, 2, 2, C.ink);
      }
      px(ctx, sx - 4, fy - 4, 8, 8, C.ink);
      px(ctx, sx - 3, fy - 3, 6, 6, C.lavaOrange);
      px(ctx, sx - 2, fy - 2, 4, 4, C.lavaCore);
      px(ctx, sx, fy - 2, 1, 4, C.ink);
      blooms.push({
        x: sx,
        y: fy - 3,
        r: 20,
        inner: "rgba(255, 130, 35, 0.44)",
        outer: "rgba(255, 70, 15, 0)",
      });
      break;
    }

    case "lava_bubble": {
      const by = Math.round(sy) - 8;
      // 3 falling molten droplets beneath it!
      for (const [dx, off] of [[-5, 0], [0, 3], [5, 5]]) {
        const dy = 7 + Math.round(((time * 16 + off) % 6));
        px(ctx, sx + dx - 1, by + dy - 1, 3, 3, C.ink);
        px(ctx, sx + dx, by + dy, 1, 2, C.lavaGold);
      }
      px(ctx, sx - 7, by - 6, 14, 12, C.ink);
      px(ctx, sx - 8, by - 4, 16, 10, C.ink);
      px(ctx, sx - 6, by - 5, 12, 10, flash ? C.white : C.lavaRed);
      px(ctx, sx - 7, by - 3, 14, 8, flash ? C.white : C.lavaOrange);
      px(ctx, sx - 4, by - 5, 8, 5, C.lavaGold);
      px(ctx, sx - 2, by - 4, 4, 2, C.lavaCore);
      // Angry furrowed eyebrows + vertical-slit eyes + smirk
      px(ctx, sx - 5, by - 3, 3, 1, C.ink);
      px(ctx, sx + 2, by - 3, 3, 1, C.ink);
      px(ctx, sx - 4, by - 2, 2, 3, C.lavaCore);
      px(ctx, sx - 3, by - 1, 1, 2, C.ink);
      px(ctx, sx + 2, by - 2, 2, 3, C.lavaCore);
      px(ctx, sx + 3, by - 1, 1, 2, C.ink);
      px(ctx, sx - 3, by + 2, 6, 2, C.ink);
      blooms.push({
        x: sx,
        y: by,
        r: 18,
        inner: "rgba(255, 160, 40, 0.48)",
        outer: "rgba(255, 70, 20, 0)",
      });
      break;
    }

    case "rock_worm": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const gy = Math.round(sy);
        const chomp = enemy.state === "attack";
        const sway = Math.sin(time * (chomp ? 9 : 4.2));
        const lungeX = chomp ? Math.max(0, sway) * -4 : sway * 1.2;
        // Basalt eruption mound
        px(ctx, -2, gy - 4, 15, 4, C.ink);
        px(ctx, -1, gy - 3, 13, 3, C.volcStoneMid);
        const spine = [
          [6, gy - 5, 6, 4],
          [6, gy - 10, 6, 5],
          [5, gy - 16, 6, 5],
          [2 + lungeX * 0.4, gy - 21, 6, 5],
          [-4 + lungeX * 0.8, gy - 21, 6, 6],
          [-10 + lungeX, gy - 20, 6, 6],
        ];
        for (let i = 0; i < spine.length; i += 1) {
          const [rx, ry, rw, rh] = spine[i];
          px(ctx, rx - rw - 1, ry - rh, rw * 2 + 2, rh * 2, C.ink);
          px(ctx, rx - rw, ry - rh - 1, rw * 2, rh * 2 + 2, C.ink);
          px(ctx, rx - rw, ry - rh, rw * 2, rh * 2, flash ? C.white : C.slateMid);
          px(ctx, rx - rw + 1, ry - rh + 1, rw - 1, rh - 1, C.slateHi);
          px(ctx, rx + 1, ry, rw - 2, rh - 1, C.slateDark);
          if (i % 2 === 1) px(ctx, rx - 1, ry, 2, 1, C.lavaOrange);
        }
        const mx = -15 + lungeX;
        const my = gy - 20;
        const mr = chomp && sway > 0 ? 7 : 6;
        px(ctx, mx - 3, my - mr - 1, 7, mr * 2 + 2, C.ink);
        px(ctx, mx - 2, my - mr, 5, mr * 2, C.slateRim);
        px(ctx, mx - 2, my - mr + 1, 4, mr * 2 - 2, C.mawDeep);
        px(ctx, mx - 1, my - 2, 2, 4, C.lavaRed);
        for (let ty = -mr + 1; ty <= mr - 2; ty += 3) {
          px(ctx, mx - 3, my + ty, 2, 2, C.fang);
        }
      });
      break;
    }

    case "cinder_imp": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const hop = Math.round(Math.abs(Math.sin(time * 7 + enemy.homeX)) * 3);
        const iy = Math.round(sy) - 2 - hop;
        const wag = Math.round(Math.sin(time * 9) * 2);
        px(ctx, 4, iy - 6 + wag, 4, 2, C.ink);
        px(ctx, 7, iy - 8 + wag, 3, 3, C.lavaOrange);
        px(ctx, -4, iy - 2, 3, 4, C.ink);
        px(ctx, 1, iy - 2, 3, 4, C.ink);
        px(ctx, -5, iy - 12, 10, 10, C.ink);
        px(ctx, -4, iy - 11, 8, 8, flash ? C.white : C.impMid);
        px(ctx, -3, iy - 11, 5, 3, C.impHi);
        px(ctx, -5, iy - 15, 2, 3, C.ink);
        px(ctx, -4, iy - 14, 1, 2, C.impHorn);
        px(ctx, 3, iy - 15, 2, 3, C.ink);
        px(ctx, 3, iy - 14, 1, 2, C.impHorn);
        px(ctx, -3, iy - 9, 2, 2, C.lavaCore);
        px(ctx, 1, iy - 9, 2, 2, C.lavaCore);
        px(ctx, -2, iy - 5, 4, 1, C.lavaGold);
        px(ctx, -8, iy - 9 + Math.round(Math.sin(time * 8) * 2), 3, 3, C.lavaGold);
      });
      break;
    }

    case "magma_shell": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const gy = Math.round(sy);
        const spin = enemy.state === "spin";
        const step = Math.floor(time * 6) % 2;
        if (!spin) {
          px(ctx, -7 + step, gy - 4, 3, 4, C.ink);
          px(ctx, 4 - step, gy - 4, 3, 4, C.ink);
          px(ctx, -12, gy - 8, 5, 5, C.ink);
          px(ctx, -11, gy - 7, 4, 3, flash ? C.white : C.turtleSkin);
          px(ctx, -10, gy - 7, 2, 2, C.lavaCore);
        }
        const sy2 = gy - (spin ? 10 : 12);
        px(ctx, -9, sy2 + 2, 18, 8, C.ink);
        px(ctx, -7, sy2, 14, 10, C.ink);
        px(ctx, -8, sy2 + 3, 16, 6, flash ? C.white : C.shellDark);
        px(ctx, -6, sy2 + 1, 12, 6, flash ? C.white : C.shellMid);
        const sh = spin ? (Math.floor(time * 24) % 5) - 2 : 0;
        px(ctx, -4 + sh, sy2 + 4, 8, 1, C.lavaOrange);
        px(ctx, -1 + sh, sy2 + 2, 2, 5, C.lavaGold);
        px(ctx, -4, sy2 - 3, 2, 3, C.lavaOrange);
        px(ctx, 0, sy2 - 4, 2, 4, C.lavaGold);
        px(ctx, 3, sy2 - 3, 2, 3, C.lavaOrange);
      });
      if (enemy.state === "spin") {
        blooms.push({
          x: sx,
          y: sy - 6,
          r: 16,
          inner: "rgba(255, 130, 35, 0.45)",
          outer: "rgba(255, 70, 15, 0)",
        });
      }
      break;
    }

    case "bigback_lava_worm": {
      drawBigbackLavaWorm(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "big_rock": {
      drawBigRock(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    // ==================== STAGE 5: THE MINE ====================
    case "mine_blob": {
      const sq = Math.sin(time * 5 + enemy.homeX) > 0.25 ? 1 : 0;
      const gy = Math.round(sy);
      // Rounded pale cavern slime dome with staring eyes, dot nostrils & wide checkerboard toothy grin
      px(ctx, sx - 8, gy - 11 + sq, 16, 11 - sq, C.ink);
      px(ctx, sx - 7, gy - 10 + sq, 14, 9 - sq, flash ? C.white : "#cbd4ce");
      px(ctx, sx - 5, gy - 10 + sq, 10, 3, flash ? C.white : "#edf5ef");
      px(ctx, sx - 7, gy - 3, 14, 2, "#8f9c96");
      // Wide staring eyes + tiny dot nostrils
      px(ctx, sx - 5, gy - 8 + sq, 3, 3, C.ink);
      px(ctx, sx - 4, gy - 8 + sq, 1, 1, C.white);
      px(ctx, sx + 2, gy - 8 + sq, 3, 3, C.ink);
      px(ctx, sx + 3, gy - 8 + sq, 1, 1, C.white);
      px(ctx, sx - 1, gy - 6 + sq, 1, 1, "#5c6662");
      px(ctx, sx + 1, gy - 6 + sq, 1, 1, "#5c6662");
      // Huge square-tooth checkerboard grin
      px(ctx, sx - 5, gy - 4 + sq, 10, 3, C.ink);
      px(ctx, sx - 4, gy - 4 + sq, 2, 1, C.white);
      px(ctx, sx, gy - 4 + sq, 2, 1, C.white);
      px(ctx, sx + 3, gy - 4 + sq, 1, 1, C.white);
      px(ctx, sx - 2, gy - 2 + sq, 2, 1, C.white);
      px(ctx, sx + 2, gy - 2 + sq, 2, 1, C.white);
      break;
    }

    case "mine_parasite": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const gy = Math.round(sy);
        const legShift = Math.floor(time * 12) % 2;
        // Flat elongated floor-skittering crawler with 7 sideways eyes & spiky dorsal bristles
        px(ctx, -10, gy - 6, 20, 6, C.ink);
        px(ctx, -9, gy - 5, 18, 4, flash ? C.white : "#5d4c6b");
        px(ctx, -8, gy - 5, 16, 2, flash ? C.white : "#887299");
        // Tall spiky bristles along the back
        for (let bx = -8; bx <= 7; bx += 3) {
          px(ctx, bx, gy - 9, 2, 3, C.ink);
          px(ctx, bx, gy - 8, 1, 2, "#dcd0eb");
        }
        // 7 glowing sideways eyes along flank
        for (let ex = -7; ex <= 5; ex += 2) {
          px(ctx, ex, gy - 4, 1, 2, "#ffe28a");
        }
        // Skittering tiny legs
        for (let lx = -8; lx <= 7; lx += 3) {
          px(ctx, lx + legShift, gy - 1, 1, 2, C.ink);
        }
      });
      break;
    }

    case "hunk_o_coal": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const gy = Math.round(sy);
        const stomp = Math.floor(time * 4 + enemy.homeX) % 2;
        // 2 stacked chunky coal-block legs (4 coal blocks total)
        px(ctx, -8, gy - 8 + stomp, 6, 8 - stomp, C.ink);
        px(ctx, -7, gy - 7 + stomp, 4, 3, flash ? C.white : "#2c2e3b");
        px(ctx, -7, gy - 3 + stomp, 4, 2, flash ? C.white : "#1e1f29");
        px(ctx, 2, gy - 8 + (1 - stomp), 6, 8 - (1 - stomp), C.ink);
        px(ctx, 3, gy - 7 + (1 - stomp), 4, 3, flash ? C.white : "#2c2e3b");
        px(ctx, 3, gy - 3 + (1 - stomp), 4, 2, flash ? C.white : "#1e1f29");
        // Hulking dark jagged charcoal boulder torso with glowing ember cracks
        px(ctx, -10, gy - 21, 20, 14, C.ink);
        px(ctx, -8, gy - 23, 16, 4, C.ink);
        px(ctx, -9, gy - 20, 18, 12, flash ? C.white : "#292b38");
        px(ctx, -7, gy - 22, 14, 4, flash ? C.white : "#46495e");
        px(ctx, -6, gy - 19, 8, 4, "#5d617a");
        // Glowing ember glints + eyes
        px(ctx, -5, gy - 14, 3, 2, "#ff8b24");
        px(ctx, -4, gy - 14, 1, 1, "#fff2a6");
        px(ctx, 2, gy - 14, 3, 2, "#ff8b24");
        px(ctx, 3, gy - 14, 1, 1, "#fff2a6");
        px(ctx, -2, gy - 11, 5, 1, "#e84a1a");
      });
      blooms.push({
        x: sx,
        y: sy - 14,
        r: 12,
        inner: "rgba(255, 130, 35, 0.34)",
        outer: "rgba(255, 70, 15, 0)",
      });
      break;
    }

    case "infected_miner": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const gy = Math.round(sy);
        const walk = Math.floor(time * 6 + enemy.homeX) % 2;
        const swing = enemy.state === "attack" ? -5 : Math.round(Math.sin(time * 5) * 1.5);
        // Glowing bulbous orange infection cysts growing on the back!
        px(ctx, 4, gy - 16, 6, 8, C.ink);
        px(ctx, 5, gy - 15, 4, 6, "#e85d1a");
        px(ctx, 6, gy - 14, 2, 3, "#ffe28a");
        px(ctx, 7, gy - 10, 4, 4, "#ff9b24");
        // Legs & miner overalls
        px(ctx, -4, gy - 4 + walk, 3, 4 - walk, C.ink);
        px(ctx, 1, gy - 4 + (1 - walk), 3, 4 - (1 - walk), C.ink);
        px(ctx, -5, gy - 13, 10, 10, C.ink);
        px(ctx, -4, gy - 12, 8, 8, flash ? C.white : "#465978");
        px(ctx, -3, gy - 12, 6, 3, "#627ba3");
        // Face & yellow hard hat + glowing headlamp
        px(ctx, -4, gy - 18, 8, 5, "#f0cfa6");
        px(ctx, -3, gy - 16, 2, 2, "#ff9b24");
        px(ctx, -6, gy - 21, 12, 4, C.ink);
        px(ctx, -5, gy - 20, 10, 3, flash ? C.white : "#f5c438");
        px(ctx, -6, gy - 19, 3, 2, "#fff7c7"); // glowing headlamp lens
        // Headlamp beam cone in front
        ctx.save();
        ctx.fillStyle = "rgba(255, 240, 175, 0.16)";
        ctx.beginPath();
        ctx.moveTo(-6, gy - 18);
        ctx.lineTo(-26, gy - 24);
        ctx.lineTo(-26, gy - 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        // Attached arm holding mine pickaxe
        px(ctx, -7, gy - 11 + swing, 4, 3, "#465978");
        px(ctx, -9, gy - 15 + swing, 2, 10, "#945b36");
        px(ctx, -13, gy - 16 + swing, 9, 2, C.ink);
        px(ctx, -12, gy - 15 + swing, 7, 2, "#aebbd1");
      });
      blooms.push({
        x: sx + enemy.facing * 6,
        y: sy - 18,
        r: 15,
        inner: "rgba(255, 232, 150, 0.4)",
        outer: "rgba(255, 190, 70, 0)",
      });
      break;
    }

    case "infected_beetle": {
      drawFlipped(ctx, sx, -enemy.facing, () => {
        const gy = Math.round(sy);
        const step = Math.floor(time * 7 + enemy.homeX) % 2;
        const pulse = Math.round(Math.sin(time * 6 + enemy.homeX) * 0.8);
        // 2 oversized glowing orange bulbous spore sacs on back
        px(ctx, -7, gy - 15 - pulse, 7, 7, C.ink);
        px(ctx, -6, gy - 14 - pulse, 5, 5, "#e85d1a");
        px(ctx, -5, gy - 13 - pulse, 3, 2, "#ffe28a");
        px(ctx, 1, gy - 14 + pulse, 7, 6, C.ink);
        px(ctx, 2, gy - 13 + pulse, 5, 4, "#e85d1a");
        px(ctx, 3, gy - 12 + pulse, 3, 2, "#ff9b24");
        // Striped oval beetle body
        px(ctx, -10, gy - 9, 20, 7, C.ink);
        px(ctx, -9, gy - 8, 18, 5, flash ? C.white : "#364369");
        px(ctx, -6, gy - 8, 2, 5, "#677db0");
        px(ctx, -1, gy - 8, 2, 5, "#677db0");
        px(ctx, 4, gy - 8, 2, 5, "#677db0");
        px(ctx, -9, gy - 6, 2, 2, "#ffe28a"); // glowing eye
        // 6 animated beetle legs
        for (let lx = -7; lx <= 6; lx += 3) {
          px(ctx, lx + step, gy - 2, 2, 2, C.ink);
        }
      });
      blooms.push({
        x: sx,
        y: sy - 12,
        r: 14,
        inner: "rgba(255, 145, 40, 0.36)",
        outer: "rgba(255, 90, 20, 0)",
      });
      break;
    }

    case "crystal_bat": {
      const oy = Math.round(sy) - 7;
      const flap = Math.round(Math.sin(time * 11 + enemy.homeX) * 4);
      const innerY = oy - 2 - Math.round(flap * 0.35);
      const outerY = oy - 3 - flap;
      // Hinged 2-segment wings firmly anchored into bat torso!
      for (const dir of [-1, 1]) {
        const ix = dir < 0 ? sx - 8 : sx + 3;
        px(ctx, ix, innerY, 5, 5, C.ink);
        px(ctx, ix + (dir < 0 ? 1 : 0), innerY + 1, 4, 3, flash ? C.white : "#563175");
        const ox = dir < 0 ? sx - 13 : sx + 7;
        px(ctx, ox, outerY, 6, 5, C.ink);
        px(ctx, ox + 1, outerY + 1, 4, 3, flash ? C.white : "#3d2154");
      }
      // Bat body + glowing amethyst head crystal
      px(ctx, sx - 4, oy - 4, 8, 8, C.ink);
      px(ctx, sx - 3, oy - 3, 6, 6, flash ? C.white : "#38224a");
      px(ctx, sx - 1, oy - 8, 2, 5, "#d896ff");
      px(ctx, sx - 1, oy - 7, 1, 2, C.white);
      px(ctx, sx - 2, oy - 1, 1, 2, "#ffe28a");
      px(ctx, sx + 1, oy - 1, 1, 2, "#ffe28a");
      blooms.push({
        x: sx,
        y: oy - 5,
        r: 13,
        inner: "rgba(216, 150, 255, 0.42)",
        outer: "rgba(180, 90, 255, 0)",
      });
      break;
    }

    case "spore_floater": {
      const bob = Math.round(Math.sin(time * 3.8 + enemy.homeX) * 2.5);
      const oy = Math.round(sy) - 9 + bob;
      // Glowing pulsing fungal dome
      px(ctx, sx - 7, oy - 6, 14, 9, C.ink);
      px(ctx, sx - 6, oy - 5, 12, 7, flash ? C.white : "#d94e16");
      px(ctx, sx - 4, oy - 5, 8, 4, flash ? C.white : "#ff9b24");
      px(ctx, sx - 2, oy - 4, 4, 2, "#ffe89e");
      // Eyes
      px(ctx, sx - 3, oy - 1, 2, 2, C.ink);
      px(ctx, sx + 1, oy - 1, 2, 2, C.ink);
      // Swaying glowing spore tendrils
      const sw = Math.round(Math.sin(time * 6 + enemy.homeX));
      px(ctx, sx - 4 + sw, oy + 3, 2, 6, "#ff9b24");
      px(ctx, sx - 1 - sw, oy + 3, 2, 7, "#ffe28a");
      px(ctx, sx + 3 + sw, oy + 3, 2, 6, "#ff9b24");
      blooms.push({
        x: sx,
        y: oy,
        r: 18,
        inner: "rgba(255, 165, 50, 0.48)",
        outer: "rgba(255, 95, 20, 0)",
      });
      break;
    }

    case "wiggle_worm": {
      drawWiggleWorm(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "squirrel_god": {
      drawSquirrelGod(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "frost_slime": {
      drawFrostSlime(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "snowball_roller": {
      drawSnowballRoller(ctx, enemy, sx, sy, time, flash);
      break;
    }

    case "slide_penguin": {
      drawSlidePenguin(ctx, enemy, sx, sy, time, flash);
      break;
    }

    case "frost_wisp": {
      drawFrostWisp(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "snow_brawler": {
      drawSnowBrawler(ctx, enemy, sx, sy, time, flash);
      break;
    }

    case "glacier_ram": {
      drawGlacierRam(ctx, enemy, sx, sy, time, flash);
      break;
    }

    case "frosthorn_yeti": {
      drawFrosthornYeti(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "borealis_dragon": {
      drawBorealisDragon(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "evil_axolotl": {
      drawEvilAxolotl(ctx, enemy, sx, sy, time, flash);
      break;
    }

    case "living_fungi": {
      drawLivingFungi(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "bog_skeleton": {
      drawBogSkeleton(ctx, enemy, sx, sy, time, flash);
      break;
    }

    case "swamp_mosquito": {
      drawSwampMosquito(ctx, enemy, sx, sy, time, flash);
      break;
    }

    case "bog_gator": {
      drawBogGator(ctx, enemy, sx, sy, time, flash);
      break;
    }

    case "marsh_wisp": {
      drawMarshWisp(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "snapping_turtle": {
      drawSnappingTurtle(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    case "chad_frog": {
      drawChadFrog(ctx, enemy, sx, sy, time, flash, blooms);
      break;
    }

    default:
      break;
  }

  // Flickering Fire Arrow burn flames on ignited foes!
  if ((enemy.burnTimer || 0) > 0 && !enemy.defeated) {
    const fH = 5 + (Math.floor(time * 14 + enemy.x) % 3);
    const fx = Math.round(sx + Math.sin(time * 11 + enemy.x) * 3);
    const fy = Math.round(sy - Math.max(8, (enemy.h || 14) * 0.55));
    px(ctx, fx - 3, fy - fH, 6, fH, C.flameOut);
    px(ctx, fx - 2, fy - fH + 1, 4, Math.max(2, fH - 1), C.flameMid);
    px(ctx, fx - 1, fy - Math.max(2, fH - 2), 2, 2, C.flameCore);
    if (blooms) {
      blooms.push({
        x: fx,
        y: fy - 3,
        r: 16,
        inner: "rgba(255, 175, 65, 0.55)",
        outer: "rgba(255, 80, 20, 0)",
      });
    }
  }

  ctx.restore();
}

/* ==================== STAGE 6: THE SNOWY PEAKS ENEMIES ==================== */

function drawFrostSlime(ctx, enemy, sx, sy, time, flash, blooms) {
  const spiky = enemy.state === "spike";
  const hop = Math.round(Math.abs(Math.sin(time * 5.2 + enemy.homeX)) * 4);
  const squash = hop > 1 ? -1 : 0;
  const w = 14 + squash * 2;
  const h = 9 - squash;
  const cx = Math.round(sx);
  const y = Math.round(sy) - h - hop;
  const dir = enemy.facing || -1;

  px(ctx, cx - w / 2, y + 2, w, h - 2, C.ink);
  px(ctx, cx - w / 2 + 1, y, w - 2, h, C.ink);
  px(ctx, cx - w / 2 + 1, y + 2, w - 2, h - 3, flash ? C.white : C.iceMid);
  px(ctx, cx - w / 2 + 2, y + 1, w - 4, h - 2, flash ? C.white : C.iceBright);
  px(ctx, cx - w / 2 + 3, y + 2, Math.max(2, w - 8), 2, C.iceCore);
  px(ctx, cx - w / 2 + 2, y + h - 3, w - 4, 2, flash ? C.white : C.iceDark);

  const sh = spiky ? 6 : 3;
  for (const ox of [-4, 0, 4]) {
    px(ctx, cx + ox - 1, y - sh + 1, 3, sh, C.ink);
    px(ctx, cx + ox, y - sh + 1, 1, sh - 1, spiky ? C.white : C.iceCore);
  }

  const ex = dir > 0 ? 1 : -5;
  px(ctx, cx + ex, y + 4, 2, 2, C.ink);
  px(ctx, cx + ex + 3, y + 4, 2, 2, C.ink);
  px(ctx, cx + ex + 1, y + 4, 1, 1, C.white);
  px(ctx, cx + ex + 4, y + 4, 1, 1, C.white);
  if (spiky) {
    blooms.push({
      x: cx,
      y: y + 2,
      r: 16,
      inner: "rgba(139, 238, 255, 0.55)",
      outer: "rgba(71, 196, 235, 0)",
    });
  }
}

function drawSnowballRoller(ctx, enemy, sx, sy, time, flash) {
  const dir = enemy.facing || -1;
  drawFlipped(ctx, sx, dir, () => {
    const by = Math.round(sy);
    const spin = Math.floor(time * 10);
    const gx = -7;
    const bx = 5;
    const tossing = enemy.state === "toss";
    const r = tossing ? 4 : 6;
    const ballY = tossing ? by - 12 : by - 6;

    px(ctx, bx - r, ballY - r + 1, r * 2, r * 2 - 2, C.ink);
    px(ctx, bx - r + 1, ballY - r, r * 2 - 2, r * 2, C.ink);
    px(ctx, bx - r + 1, ballY - r + 1, r * 2 - 2, r * 2 - 2, flash ? C.white : C.snowMid);
    px(ctx, bx - r + 2, ballY - r + 1, r, r - 1, C.snowBright);
    const dx = Math.round(Math.cos(spin * 0.6) * (r - 2));
    const dy = Math.round(Math.sin(spin * 0.6) * (r - 2));
    px(ctx, bx + dx, ballY + dy, 2, 1, C.snowDeep);

    const step = Math.floor(time * 7) % 2;
    px(ctx, gx - 4, by - 11 + step, 9, 9, C.ink);
    px(ctx, gx - 3, by - 10 + step, 7, 7, flash ? C.white : C.gobBlue);
    px(ctx, gx - 2, by - 10 + step, 4, 3, flash ? C.white : C.gobHi);
    px(ctx, gx - 5, by - 14 + step, 8, 4, C.ink);
    px(ctx, gx - 4, by - 13 + step, 6, 3, C.iceDark);
    px(ctx, gx - 6, by - 15 + step, 3, 2, C.snowBright);
    px(ctx, gx + 1, by - 8 + step, 2, 2, C.gold);
    px(ctx, gx + 4, by - 7 + step, 3, 3, C.scarf);
    px(ctx, gx - 3 + step, by - 2, 3, 2, C.ink);
    px(ctx, gx + 1 - step, by - 2, 3, 2, C.ink);
  });
}

function drawSlidePenguin(ctx, enemy, sx, sy, time, flash) {
  const dir = enemy.facing || -1;
  drawFlipped(ctx, sx, dir, () => {
    const by = Math.round(sy);
    if (enemy.state === "slide") {
      const jitter = Math.floor(time * 14) % 2;
      const y = by - 8 + jitter;
      px(ctx, -15, by - 3, 4, 2, C.iceBright);
      px(ctx, -18, by - 5, 2, 2, C.white);
      px(ctx, -10, y, 20, 8, C.ink);
      px(ctx, -9, y + 1, 18, 4, flash ? C.white : C.pengDark);
      px(ctx, -7, y + 1, 12, 2, flash ? C.white : C.pengMid);
      px(ctx, -8, y + 5, 16, 2, C.snowBright);
      px(ctx, 4, y - 2, 6, 4, C.iceMid);
      px(ctx, 5, y - 1, 4, 2, C.iceCore);
      px(ctx, 9, y + 3, 4, 2, C.pengBeak);
      px(ctx, 10, y + 3, 2, 1, C.pengBeakHi);
      px(ctx, 6, y + 2, 2, 2, C.white);
      px(ctx, 7, y + 2, 1, 1, C.ink);
      px(ctx, -4, y + 2, 7, 2, C.pengMid);
      return;
    }

    const waddle = Math.round(Math.sin(time * 8 + enemy.homeX) * 1.1);
    const y = by - 16;
    px(ctx, -4, by - 2, 4, 2, C.pengBeak);
    px(ctx, 1, by - 2, 4, 2, C.pengBeak);
    px(ctx, -6 + waddle, y + 2, 12, 13, C.ink);
    px(ctx, -5 + waddle, y + 3, 10, 11, flash ? C.white : C.pengDark);
    px(ctx, -2 + waddle, y + 6, 6, 8, C.snowBright);
    px(ctx, -5 + waddle, y, 10, 4, C.ink);
    px(ctx, -4 + waddle, y + 1, 8, 2, C.iceBright);
    px(ctx, -2 + waddle, y + 1, 4, 1, C.white);
    px(ctx, 1 + waddle, y + 5, 2, 2, C.white);
    px(ctx, 2 + waddle, y + 5, 1, 1, C.ink);
    px(ctx, 5 + waddle, y + 6, 4, 2, C.pengBeak);
    px(ctx, 6 + waddle, y + 6, 2, 1, C.pengBeakHi);
    const flap = Math.sin(time * 10) > 0 ? -1 : 1;
    px(ctx, -7 + waddle, y + 7 + flap, 3, 5, C.pengMid);
  });
}

function drawFrostWisp(ctx, enemy, sx, sy, time, flash, blooms) {
  const cx = Math.round(sx);
  const cy = Math.round(sy) - 8 + Math.round(Math.sin(time * 3.8 + enemy.homeX) * 2.5);
  const casting = enemy.state === "cast";

  for (let i = 0; i < 3; i += 1) {
    const ang = time * (casting ? 6 : 2.8) + (i * Math.PI * 2) / 3;
    const ox = cx + Math.round(Math.cos(ang) * (casting ? 10 : 8));
    const oy = cy + Math.round(Math.sin(ang) * 4);
    px(ctx, ox - 1, oy - 2, 3, 4, C.iceDark);
    px(ctx, ox, oy - 1, 1, 2, C.white);
  }

  px(ctx, cx - 5, cy - 5, 10, 10, C.ink);
  px(ctx, cx - 3, cy - 7, 6, 14, C.ink);
  px(ctx, cx - 4, cy - 4, 8, 8, flash ? C.white : C.iceMid);
  px(ctx, cx - 2, cy - 6, 4, 12, flash ? C.white : C.iceBright);
  px(ctx, cx - 2, cy - 3, 4, 5, casting ? C.auroraMint : C.iceCore);
  px(ctx, cx - 3, cy - 1, 2, 2, C.ink);
  px(ctx, cx + 1, cy - 1, 2, 2, C.ink);
  px(ctx, cx - 2, cy - 1, 1, 1, C.gold);
  px(ctx, cx + 2, cy - 1, 1, 1, C.gold);

  blooms.push({
    x: cx,
    y: cy,
    r: casting ? 24 : 18,
    inner: "rgba(108, 247, 200, 0.5)",
    outer: "rgba(71, 196, 235, 0)",
  });
}

function drawSnowBrawler(ctx, enemy, sx, sy, time, flash) {
  const dir = enemy.facing || -1;
  drawFlipped(ctx, sx, dir, () => {
    const by = Math.round(sy);
    const step = Math.round(Math.sin(time * 5 + enemy.homeX));
    const throwing = enemy.state === "throw";

    px(ctx, -7, by - 8, 14, 8, C.ink);
    px(ctx, -6, by - 7, 12, 6, flash ? C.white : C.snowMid);
    px(ctx, -5, by - 7, 7, 4, C.snowBright);

    px(ctx, -6, by - 14 + step, 12, 7, C.ink);
    px(ctx, -5, by - 13 + step, 10, 5, flash ? C.white : C.snowBright);
    px(ctx, 1, by - 12 + step, 2, 1, C.ink);
    px(ctx, 1, by - 10 + step, 2, 1, C.ink);

    px(ctx, -4, by - 20 + step, 9, 7, C.ink);
    px(ctx, -3, by - 19 + step, 7, 5, flash ? C.white : C.snowBright);
    px(ctx, 1, by - 18 + step, 2, 2, C.ink);
    px(ctx, 4, by - 17 + step, 4, 2, C.carrot);
    px(ctx, 5, by - 17 + step, 2, 1, C.carrotHi);

    px(ctx, -5, by - 22 + step, 11, 3, C.pineDark);
    px(ctx, -3, by - 24 + step, 7, 3, C.pineMid);
    px(ctx, -1, by - 24 + step, 3, 2, C.pineHi);

    if (throwing) {
      px(ctx, 5, by - 15 + step, 5, 2, C.wood);
      px(ctx, 8, by - 19 + step, 5, 5, C.ink);
      px(ctx, 9, by - 18 + step, 3, 3, C.snowBright);
    } else {
      px(ctx, -9, by - 13 + step, 4, 2, C.wood);
      px(ctx, 5, by - 12 + step, 5, 2, C.wood);
    }
  });
}

function drawGlacierRam(ctx, enemy, sx, sy, time, flash) {
  const dir = enemy.facing || -1;
  drawFlipped(ctx, sx, dir, () => {
    const by = Math.round(sy);
    const charging = enemy.state === "charge";
    const pawing = enemy.state === "paw";
    const bounce = charging ? (Math.floor(time * 16) % 2) : Math.round(Math.sin(time * 5) * 0.5);
    const y = by - 14 + bounce;

    if (charging) {
      px(ctx, -16, by - 3, 5, 2, C.snowBright);
      px(ctx, -20, by - 5, 3, 2, C.iceBright);
    }

    const legKick = charging ? (Math.floor(time * 14) % 2 ? 2 : -2) : 0;
    const pawLift = pawing && Math.sin(time * 10) > 0 ? -2 : 0;
    px(ctx, -8 + legKick, by - 4, 3, 4, C.ink);
    px(ctx, -4 - legKick, by - 4, 3, 4, C.ink);
    px(ctx, 2 - legKick, by - 4, 3, 4, C.ink);
    px(ctx, 6 + legKick, by - 4 + pawLift, 3, 4, C.ink);

    px(ctx, -10, y, 18, 11, C.ink);
    px(ctx, -9, y + 1, 16, 9, flash ? C.white : C.ramWool);
    px(ctx, -8, y + 1, 12, 4, C.white);
    px(ctx, -9, y + 7, 15, 3, flash ? C.white : C.ramShade);
    px(ctx, -5, y - 2, 3, 3, C.iceBright);
    px(ctx, 0, y - 2, 3, 3, C.iceCore);

    const hx = 6;
    const hy = charging ? y + 3 : y - 1;
    px(ctx, hx, hy, 8, 7, C.ink);
    px(ctx, hx + 1, hy + 1, 6, 5, flash ? C.white : C.ramFace);
    px(ctx, hx + 5, hy + 2, 2, 2, C.gold);
    px(ctx, hx - 2, hy - 4, 6, 4, C.ink);
    px(ctx, hx - 1, hy - 3, 4, 2, C.iceBright);
    px(ctx, hx + 4, hy - 2, 5, 3, C.ink);
    px(ctx, hx + 5, hy - 1, 4, 2, C.iceCore);
  });
}

/** Frosthorn Yeti — Stage 6 Frozen Mountain Tunnel Miniboss! */
function drawFrosthornYeti(ctx, enemy, sx, sy, time, flash, blooms) {
  const by = Math.round(sy);
  const cx = Math.round(sx);
  if (enemy.defeated || enemy.dying || enemy.state === "defeated") {
    // Cozy snowdrift pile with Yeti's dizzy eyes peeking out so Pip can hop right past!
    px(ctx, cx - 16, by - 9, 32, 9, C.ink);
    px(ctx, cx - 15, by - 8, 30, 8, C.snowMid);
    px(ctx, cx - 12, by - 11, 24, 5, C.snowBright);
    px(ctx, cx - 5, by - 6, 10, 4, C.yetiFace);
    const dizzy = Math.floor(time * 6) % 2;
    px(ctx, cx - 3 + dizzy, by - 5, 2, 2, C.white);
    px(ctx, cx + 2 - dizzy, by - 5, 2, 2, C.white);
    px(ctx, cx - 8, by - 13, 3, 3, C.iceBright);
    px(ctx, cx + 5, by - 13, 3, 3, C.iceBright);
    return;
  }

  const dir = enemy.facing || -1;
  const stomp = enemy.state === "stomp";
  const roll = enemy.state === "roll";
  const breath = enemy.state === "breath";
  const stompUp = stomp && (enemy.stateTimer || 0) < 0.42;

  drawFlipped(ctx, sx, dir, () => {
    const bodyY = by - 26 + (stompUp ? -3 : 0);

    px(ctx, -11, by - 8, 8, 8, C.ink);
    px(ctx, -10, by - 7, 6, 6, flash ? C.white : C.yetiShade);
    px(ctx, 3, by - 8, 8, 8, C.ink);
    px(ctx, 4, by - 7, 6, 6, flash ? C.white : C.yetiFur);

    px(ctx, -14, bodyY + 4, 28, 17, C.ink);
    px(ctx, -13, bodyY + 5, 26, 15, flash ? C.white : C.yetiFur);
    px(ctx, -11, bodyY + 5, 18, 8, C.white);
    px(ctx, -12, bodyY + 15, 24, 5, flash ? C.white : C.yetiShade);
    px(ctx, -6, bodyY + 10, 12, 8, C.iceCore);

    px(ctx, -9, bodyY - 5, 18, 12, C.ink);
    px(ctx, -8, bodyY - 4, 16, 10, flash ? C.white : C.yetiFur);
    px(ctx, -6, bodyY - 1, 12, 6, flash ? C.white : C.yetiFace);
    px(ctx, -4, bodyY + 1, 3, 2, C.iceBright);
    px(ctx, 2, bodyY + 1, 3, 2, C.iceBright);
    px(ctx, -3, bodyY + 1, 1, 1, C.white);
    px(ctx, 3, bodyY + 1, 1, 1, C.white);
    if (breath || (stomp && !stompUp)) {
      px(ctx, -3, bodyY + 4, 7, 3, C.ink);
      px(ctx, -2, bodyY + 4, 2, 1, C.white);
      px(ctx, 2, bodyY + 4, 2, 1, C.white);
    }

    // Glowing Frost Horns
    px(ctx, -12, bodyY - 9, 5, 6, C.ink);
    px(ctx, -11, bodyY - 8, 3, 4, C.iceBright);
    px(ctx, 7, bodyY - 9, 5, 6, C.ink);
    px(ctx, 8, bodyY - 8, 3, 4, C.iceBright);

    // Massive attached arms
    if (stomp) {
      const lift = stompUp ? -8 : 3;
      px(ctx, -18, bodyY + 5 + lift, 6, 12, C.ink);
      px(ctx, -17, bodyY + 6 + lift, 4, 10, flash ? C.white : C.yetiShade);
      px(ctx, 12, bodyY + 5 + lift, 6, 12, C.ink);
      px(ctx, 13, bodyY + 6 + lift, 4, 10, flash ? C.white : C.yetiFur);
      if (!stompUp) {
        px(ctx, -22, by - 2, 44, 2, C.iceBright);
      }
    } else if (roll) {
      px(ctx, -16, bodyY + 7, 5, 11, C.ink);
      px(ctx, -15, bodyY + 8, 3, 9, flash ? C.white : C.yetiShade);
      px(ctx, 11, bodyY + 7, 6, 9, C.ink);
      px(ctx, 12, bodyY + 8, 4, 7, flash ? C.white : C.yetiFur);
      if ((enemy.stateTimer || 0) < 0.38) {
        px(ctx, 14, by - 13, 10, 10, C.ink);
        px(ctx, 15, by - 12, 8, 8, C.snowBright);
      }
    } else {
      px(ctx, -17, bodyY + 7, 5, 12, C.ink);
      px(ctx, -16, bodyY + 8, 3, 10, flash ? C.white : C.yetiShade);
      px(ctx, 12, bodyY + 7, 5, 12, C.ink);
      px(ctx, 13, bodyY + 8, 3, 10, flash ? C.white : C.yetiFur);
    }

    if (breath && (enemy.stateTimer || 0) >= 0.35) {
      for (let i = 0; i < 6; i += 1) {
        const p = (time * 2.8 + i * 0.17) % 1;
        px(ctx, 8 + Math.round(p * 34), bodyY + 5 + Math.round((i % 2 ? 1 : -1) * p * 6), 3, 2, i % 2 === 0 ? C.white : C.iceBright);
      }
    }
  });

  blooms.push({
    x: cx,
    y: by - 22,
    r: 22,
    inner: "rgba(139, 238, 255, 0.35)",
    outer: "rgba(71, 196, 235, 0)",
  });
}

/** Borealis Frost Dragon — Stage 6 Mountain Summit Boss (attached wings & articulated tail!). */
function drawBorealisDragon(ctx, enemy, sx, sy, time, flash, blooms) {
  const by = Math.round(sy);
  const cx = Math.round(sx);
  if (enemy.defeated || enemy.dying || enemy.state === "defeated") {
    // Snoozing peacefully on a snowbank as the Stage 7 Portal opens!
    px(ctx, cx - 20, by - 10, 40, 10, C.ink);
    px(ctx, cx - 19, by - 9, 38, 8, C.drakeScale);
    px(ctx, cx - 16, by - 8, 24, 4, C.drakeHi);
    px(ctx, cx + 6, by - 7, 11, 5, C.drakeBelly);
    px(ctx, cx + 11, by - 5, 3, 1, C.ink);
    const zOff = Math.floor(time * 3) % 4;
    px(ctx, cx + 16, by - 13 - zOff, 3, 1, C.auroraMint);
    px(ctx, cx + 19, by - 16 - zOff, 3, 1, C.iceBright);
    return;
  }

  const dir = enemy.facing || -1;
  const swoop = enemy.state === "swoop";
  const breath = enemy.state === "breath";
  const barrage = enemy.state === "barrage";
  const tailSlam = enemy.state === "slam";
  const slamDown = tailSlam && (enemy.stateTimer || 0) >= 0.38;

  drawFlipped(ctx, sx, dir, () => {
    const y = by - 24;

    // Articulated Crystal Tail — ALWAYS rooted inside the dragon's hip (-9, y + 13)!
    const rootX = -9;
    const rootY = y + 13;
    const tipX = -26;
    const tipY = slamDown
      ? by - 3
      : tailSlam
        ? y + 3
        : y + 11 + Math.round(Math.sin(time * 4) * 2);

    const tailSegs = 5;
    for (let i = 0; i <= tailSegs; i += 1) {
      const f = i / tailSegs;
      const tx = Math.round(rootX + (tipX - rootX) * f);
      const arch = slamDown ? Math.sin(f * Math.PI) * -2 : Math.sin(f * Math.PI) * 2;
      const ty = Math.round(rootY + (tipY - rootY) * f + arch);
      const thick = i <= 1 ? 6 : i <= 3 ? 5 : 4;
      px(ctx, tx - 2, ty - Math.floor(thick / 2), 6, thick, C.ink);
      px(ctx, tx - 1, ty - Math.floor(thick / 2) + 1, 4, Math.max(2, thick - 2), flash ? C.white : C.drakeDeep);
      px(ctx, tx - 1, ty - Math.floor(thick / 2) + 1, 4, 1, flash ? C.white : C.drakeHi);
    }
    px(ctx, tipX - 3, tipY - 4, 6, 7, C.ink);
    px(ctx, tipX - 2, tipY - 3, 4, 5, C.auroraMint);
    px(ctx, tipX - 1, tipY - 2, 2, 3, C.white);
    if (slamDown && (enemy.stateTimer || 0) < 0.62) {
      px(ctx, -30, by - 2, 60, 2, C.iceBright);
    }

    // Regal Dragon Body & Aurora-Mint Belly
    px(ctx, -11, y + 4, 22, 15, C.ink);
    px(ctx, -10, y + 5, 20, 13, flash ? C.white : C.drakeScale);
    px(ctx, -8, y + 5, 13, 5, flash ? C.white : C.drakeHi);
    px(ctx, 2, y + 9, 8, 9, C.drakeBelly);
    px(ctx, -8, by - 5, 5, 5, C.drakeDeep);
    px(ctx, 3, by - 5, 5, 5, C.drakeDeep);

    // Articulated Aurora-Trimmed Wing — ALWAYS anchored at shoulder socket (-2, y + 6)!
    const flap = Math.sin(time * (swoop || barrage ? 11 : 4.5));
    const shX = -2;
    const shY = y + 6;
    const midX = -10;
    const midY = Math.round(y + 1 + flap * 4);
    const wingTipX = -19;
    const wingTipY = Math.round(y - 3 + flap * 9);
    const wingSteps = 4;
    for (let i = 0; i <= wingSteps; i += 1) {
      const f = i / wingSteps;
      const inv = 1 - f;
      const wx = Math.round(inv * inv * shX + 2 * inv * f * midX + f * f * wingTipX);
      const wy = Math.round(inv * inv * shY + 2 * inv * f * midY + f * f * wingTipY);
      const segW = i === 0 ? 6 : 7;
      const segH = i === 0 ? 7 : i < wingSteps ? 9 : 7;
      px(ctx, wx - 2, wy - 2, segW, segH, C.ink);
      px(ctx, wx - 1, wy - 1, segW - 2, segH - 2, flash ? C.white : C.drakeWing);
      px(ctx, wx - 1, wy - 1, segW - 2, 2, C.drakeWingHi);
      px(ctx, wx - 1, wy + segH - 4, segW - 2, 2, C.auroraMint);
    }
    px(ctx, shX - 2, shY - 1, 5, 5, flash ? C.white : C.drakeScale);
    px(ctx, shX - 1, shY, 3, 2, C.drakeHi);

    // Neck, Horned Dragon Head & Crystal Crest
    const hx = 6;
    const hy = y - 5;
    px(ctx, 3, y, 7, 9, flash ? C.white : C.drakeScale);
    px(ctx, hx, hy, 13, 9, C.ink);
    px(ctx, hx + 1, hy + 1, 11, 7, flash ? C.white : C.drakeScale);
    px(ctx, hx + 2, hy + 1, 8, 3, C.drakeHi);
    px(ctx, hx - 2, hy - 5, 5, 6, C.ink);
    px(ctx, hx - 1, hy - 4, 3, 4, C.auroraViolet);
    px(ctx, hx + 2, hy - 4, 4, 4, C.iceBright);
    px(ctx, hx + 7, hy + 2, 3, 2, C.gold);
    px(ctx, hx + 9, hy + 2, 1, 1, C.white);

    // Active Aurora Frost Breath Beam!
    if (breath && (enemy.stateTimer || 0) >= 0.42) {
      px(ctx, hx + 11, hy + 5, 3, 3, C.ink);
      px(ctx, hx + 12, hy + 4, 46, 5, C.iceBright);
      px(ctx, hx + 13, hy + 5, 44, 3, C.auroraMint);
      px(ctx, hx + 14, hy + 6, 42, 1, C.white);
    }
  });

  blooms.push({
    x: cx,
    y: by - 18,
    r: enemy.enraged ? 34 : 26,
    inner: enemy.enraged ? "rgba(181, 140, 255, 0.45)" : "rgba(108, 247, 200, 0.38)",
    outer: "rgba(71, 196, 235, 0)",
  });
}

/**
 * Draws Wiggle Worm (3-phase recurring boxing Miniboss):
 * Unmistakable Earthworm-Jim-style curvy segmented pink-peach earthworm body with a
 * rounded worm head/neck arching above narrow shoulders, ringed worm segments, coiled
 * worm lower body, and smoothly attached arms across Jab, Uppercut, and Whirlwind!
 */
function drawWiggleWorm(ctx, enemy, sx, sy, time, flash, blooms) {
  const gy = Math.round(sy);
  const phase = enemy.phase || 1;
  const wormLight = flash ? C.white : "#ffd3c7";
  const wormMain = flash ? C.white : "#eb9788";
  const wormRing = flash ? C.white : "#b85c52";
  const wormDark = flash ? C.white : "#873c38";
  const glove = flash ? C.white : phase === 3 ? "#e83024" : "#d93030";
  const gloveHi = flash ? C.white : "#ff8578";

  if (enemy.defeated || enemy.dying || enemy.state === "defeated") {
    // Flattened wavy pink earthworm resting cleanly on the arena floor with dizzy stars!
    for (let i = 0; i < 8; i += 1) {
      const wx = sx - 16 + i * 4.5;
      const wy2 = gy - 4 + (i % 2 === 0 ? 0 : 1);
      px(ctx, wx - 2, wy2 - 2, 6, 5, C.ink);
      px(ctx, wx - 1, wy2 - 1, 4, 3, i % 2 === 0 ? wormMain : wormRing);
      px(ctx, wx - 1, wy2 - 1, 3, 1, wormLight);
    }
    for (let i = 0; i < 3; i += 1) {
      const ang = time * 4 + i * 2.1;
      px(ctx, Math.round(sx + Math.cos(ang) * 9), Math.round(gy - 11 + Math.sin(ang) * 2), 2, 2, C.gold);
    }
    return;
  }

  // Continuously draws a segmented fleshy worm-arm from shoulder to boxing glove (NEVER detaches!)
  const drawConnectedArm = (shX, shY, fistX, fistY) => {
    const dx = fistX - shX;
    const dy = fistY - shY;
    const steps = Math.max(4, Math.ceil(Math.hypot(dx, dy) / 2.4));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const ax = Math.round(shX + dx * t);
      const ay = Math.round(shY + dy * t);
      px(ctx, ax - 3, ay - 2, 6, 5, C.ink);
      px(ctx, ax - 2, ay - 1, 4, 3, i % 2 === 0 ? wormMain : wormRing);
      px(ctx, ax - 2, ay - 1, 2, 1, wormLight);
    }
    const fx = Math.round(fistX);
    const fy = Math.round(fistY);
    px(ctx, fx - 5, fy - 5, 10, 10, C.ink);
    px(ctx, fx - 4, fy - 4, 8, 8, glove);
    px(ctx, fx - 3, fy - 3, 4, 2, gloveHi);
    px(ctx, fx - 4, fy + 2, 8, 2, "#8c1b1b");
  };

  // Draws a plump rounded worm body segment (oval ring!)
  const drawWormSeg = (cx, cy, rx, ry, ringed = false) => {
    const x0 = Math.round(cx);
    const y0 = Math.round(cy);
    px(ctx, x0 - rx - 1, y0 - ry, rx * 2 + 2, ry * 2, C.ink);
    px(ctx, x0 - rx, y0 - ry - 1, rx * 2, ry * 2 + 2, C.ink);
    px(ctx, x0 - rx, y0 - ry, rx * 2, ry * 2, ringed ? wormRing : wormMain);
    px(ctx, x0 - rx + 1, y0 - ry, Math.max(2, rx * 2 - 3), Math.max(1, ry), wormLight);
    px(ctx, x0 - rx + 1, y0 + ry - 1, Math.max(2, rx * 2 - 2), 1, wormDark);
  };

  // Phase 3 enraged boxing aura
  if (phase >= 3) {
    blooms.push({
      x: sx,
      y: gy - 18,
      r: 28,
      inner: "rgba(255, 130, 40, 0.36)",
      outer: "rgba(255, 65, 20, 0)",
    });
  }

  // Draw facing LEFT by default inside drawFlipped(ctx, sx, -enemy.facing)
  drawFlipped(ctx, sx, -enemy.facing, () => {
    const st = enemy.state || "stalk";
    const stT = enemy.stateTimer || 0;

    if (st === "whirlwind") {
      // PHASE 3 SPINNING WIGGLE WHIRLWIND — curvy spinning worm column + BOTH arms attached!
      const spin = Math.floor(time * 24) % 4;
      const wig = Math.round(Math.sin(time * 22) * 2);
      const wy = gy;

      // Coiled worm base tail
      drawWormSeg(4, wy - 3, 5, 3, true);
      drawWormSeg(-2, wy - 4, 5, 3, false);
      // Spinning undulating segmented worm column
      drawWormSeg(wig, wy - 9, 6, 3, spin % 2 === 0);
      drawWormSeg(-wig, wy - 14, 6, 3, spin % 2 !== 0);
      drawWormSeg(wig, wy - 19, 6, 3, spin % 2 === 0);
      drawWormSeg(-wig * 0.5, wy - 25, 5, 3, spin % 2 !== 0);
      // Rounded worm head crest spinning on top
      drawWormSeg(0, wy - 30, 5, 4, false);

      // BOTH arms continuously connected from worm torso sides (-5, +5) out to spinning boxing gloves!
      const reach = 17 + (spin % 2 === 0 ? 2 : 0);
      const leftY = wy - 18 + (spin < 2 ? -2 : 2);
      const rightY = wy - 18 + (spin < 2 ? 2 : -2);
      drawConnectedArm(-5, wy - 19, -reach, leftY);
      drawConnectedArm(5, wy - 19, reach, rightY);

      px(ctx, -20 + spin * 2, wy - 14, 10, 1, "#fff6cc");
      px(ctx, 10 - spin * 2, wy - 22, 10, 1, "#7ceeff");
      return;
    }

    const crouch = st === "uppercut" && stT < 0.34 ? 3 : 0;
    const leap = st === "uppercut" && stT >= 0.34 && stT < 0.78 ? -5 : 0;
    const bounce = st === "stalk" ? Math.round(Math.abs(Math.sin(time * 5.5)) * -2) : 0;
    const wig = Math.round(Math.sin(time * 7) * 1.3);
    const wy = gy + bounce + crouch + leap;

    // 1. Back boxing arm (anchored directly into rear side of worm torso at +5, wy - 17)
    drawConnectedArm(5, wy - 17, st === "jab" ? 12 : 11, wy - 16);

    // 2. CURVING SEGMENTED WORM TAIL & LOWER BODY (Earthworm Jim S-curve!)
    const tailWag = Math.round(Math.sin(time * 6) * 1.5);
    drawWormSeg(10 + tailWag, wy - 3, 4, 2, true);   // curled worm tail tip behind!
    drawWormSeg(6, wy - 4, 5, 3, false);             // lower tail coil
    drawWormSeg(1, wy - 6, 5, 3, true);              // base belly ring
    drawWormSeg(-1 + wig * 0.4, wy - 11, 6, 3, false); // lower torso segment
    drawWormSeg(0, wy - 16, 6, 3, true);             // mid-chest clitellum band (classic earthworm ring!)
    drawWormSeg(-1 - wig * 0.3, wy - 21, 5, 3, false); // upper worm neck

    // 3. EXPRESSIVE EARTHWORM-JIM-STYLE ROUNDED WORM HEAD (arching slightly forward!)
    const hx = -3;
    const hy = wy - 27;
    drawWormSeg(hx + 1, hy + 1, 5, 4, false); // rounded worm head dome!
    drawWormSeg(hx - 1, hy - 3, 4, 2, false); // smooth worm crown tip
    // Big expressive googly/cocky boxing eyes & V-eyebrows
    px(ctx, hx - 4, hy - 2, 4, 4, C.ink);
    px(ctx, hx - 3, hy - 1, 3, 3, C.white);
    px(ctx, hx - 3, hy, 1, 2, C.ink);
    px(ctx, hx + 1, hy - 2, 4, 4, C.ink);
    px(ctx, hx + 2, hy - 1, 3, 3, C.white);
    px(ctx, hx + 2, hy, 1, 2, C.ink);
    // Angry slanted brows
    px(ctx, hx - 4, hy - 3, 4, 1, C.ink);
    px(ctx, hx + 1, hy - 3, 4, 1, C.ink);
    // Confident worm smirk
    px(ctx, hx - 4, hy + 3, 6, 2, C.ink);
    px(ctx, hx - 3, hy + 3, 4, 1, C.white);

    // 4. LEAD BOXING ARM — smoothly anchored directly to worm shoulder (-5, wy - 17)!
    if (st === "jab" || st === "attack") {
      const p = Math.min(1, stT / 0.55);
      const ext = Math.sin(p * Math.PI);
      const fistX = -11 - ext * 13;
      const fistY = wy - 17;
      drawConnectedArm(-5, wy - 17, fistX, fistY);
      if (ext > 0.55) {
        px(ctx, Math.round(fistX) - 9, fistY - 3, 4, 1, "#fff6cc");
        px(ctx, Math.round(fistX) - 10, fistY, 5, 1, "#ff9b24");
        px(ctx, Math.round(fistX) - 9, fistY + 3, 4, 1, "#fff6cc");
      }
    } else if (st === "uppercut") {
      // TRUE BOXING UPPERCUT: crouch low -> punch steeply upward in front with connected worm arm!
      if (stT < 0.34) {
        const elbowX = -9;
        const elbowY = wy - 12;
        drawConnectedArm(-5, wy - 17, elbowX, elbowY);
        drawConnectedArm(elbowX, elbowY, -12, wy - 9);
      } else {
        const upP = Math.min(1, (stT - 0.34) / 0.28);
        const fistX = -12 - Math.sin(upP * Math.PI) * 3;
        const fistY = wy - 11 - upP * 22;
        const elbowX = -11;
        const elbowY = Math.round((wy - 17 + fistY) * 0.5) + 3;
        const dx1 = elbowX - -5;
        const dy1 = elbowY - (wy - 17);
        for (let i = 0; i <= 4; i += 1) {
          const ax = Math.round(-5 + (dx1 * i) / 4);
          const ay = Math.round(wy - 17 + (dy1 * i) / 4);
          px(ctx, ax - 3, ay - 2, 6, 5, C.ink);
          px(ctx, ax - 2, ay - 1, 4, 3, i % 2 === 0 ? wormMain : wormRing);
        }
        drawConnectedArm(elbowX, elbowY, fistX, fistY);
        px(ctx, Math.round(fistX) - 6, Math.round(fistY) - 2, 3, 12, "#ffe28a");
        px(ctx, Math.round(fistX) - 8, Math.round(fistY) + 2, 2, 10, "#7ceeff");
        px(ctx, Math.round(fistX) - 5, Math.round(fistY) - 5, 4, 3, C.white);
      }
    } else {
      const guardBob = Math.round(Math.sin(time * 8) * 1.5);
      drawConnectedArm(-5, wy - 17, -12, wy - 17 + guardBob);
    }
  });
}

/**
 * Draws The Squirrel God of Infection (Stage 5 Boss):
 * - Unmistakably a corrupted evil squirrel (pointed ears, clear squirrel snout/cheeks,
 *   unobstructed face, glowing eyes, upright squirrel torso with lighter belly, and a giant
 *   curved bushy squirrel tail studded with glowing orange fungal bulbs!).
 * - Clearly wields a massive gleaming spore-encrusted broadsword (never blocking his face!),
 *   raising it high overhead and slashing downward in a bright glowing arc on Spore Cleave!
 */
function drawSquirrelGod(ctx, enemy, sx, sy, time, flash, blooms) {
  const gy = Math.round(sy);
  const fur = flash ? C.white : "#4a3352";
  const furDark = flash ? C.white : "#281a30";
  const furHi = flash ? C.white : "#755482";
  const belly = flash ? C.white : "#b8a0c2";
  const spore = flash ? C.white : "#e85d1a";
  const sporeHi = flash ? C.white : "#ff9b24";
  const sporeGlow = flash ? C.white : "#ffe28a";

  if (enemy.defeated || enemy.dying || enemy.state === "defeated") {
    const fp = Math.min(1, enemy.fallProgress || 1);
    ctx.save();
    ctx.translate(Math.round(sx), gy - 2);
    ctx.rotate(fp * 1.48);
    // Fallen corrupted squirrel silhouette + planted broadsword
    px(ctx, -10, -34, 20, 32, C.ink);
    px(ctx, -9, -33, 18, 30, fur);
    px(ctx, -6, -26, 10, 16, belly);
    px(ctx, 8, -32, 11, 22, furDark);
    px(ctx, 11, -28, 5, 5, spore);
    ctx.restore();
    // Giant broadsword resting planted upright beside the defeated boss!
    px(ctx, sx - 20, gy - 24, 4, 24, C.ink);
    px(ctx, sx - 19, gy - 23, 2, 22, "#c8d7e8");
    px(ctx, sx - 23, gy - 22, 10, 3, C.gold);
    px(ctx, sx - 19, gy - 27, 2, 5, "#6b3c1f");
    return;
  }

  blooms.push({
    x: sx,
    y: gy - 22,
    r: 36,
    inner: "rgba(255, 130, 35, 0.34)",
    outer: "rgba(180, 45, 15, 0)",
  });

  // Draw facing LEFT by default inside drawFlipped(ctx, sx, -enemy.facing)
  drawFlipped(ctx, sx, -enemy.facing, () => {
    const st = enemy.state || "stalk";
    const stT = enemy.stateTimer || 0;
    const hover = Math.round(Math.sin(time * 3.2) * 1.5);
    const by = gy + hover;

    // 1. GIANT ICONIC S-CURVED BUSHY SQUIRREL TAIL behind his back (studded with glowing fungal bulbs!)
    const tailWag = Math.round(Math.sin(time * 4) * 1.5);
    px(ctx, 7, by - 20, 10, 12, C.ink);
    px(ctx, 10, by - 34 + tailWag, 12, 20, C.ink);
    px(ctx, 6, by - 40 + tailWag, 14, 10, C.ink);
    px(ctx, 8, by - 19, 8, 10, furDark);
    px(ctx, 11, by - 33 + tailWag, 10, 18, fur);
    px(ctx, 7, by - 39 + tailWag, 12, 8, furHi);
    // Glowing orange infection bulbs nested in the fluffy squirrel tail
    px(ctx, 14, by - 31 + tailWag, 5, 5, spore);
    px(ctx, 15, by - 30 + tailWag, 3, 2, sporeGlow);
    px(ctx, 16, by - 21 + tailWag, 5, 5, sporeHi);
    px(ctx, 17, by - 20 + tailWag, 2, 2, sporeGlow);
    px(ctx, 9, by - 37 + tailWag, 4, 4, spore);
    px(ctx, 10, by - 36 + tailWag, 2, 2, sporeGlow);

    // 2. SQUIRREL HIND LEGS & PAWS
    const step = st === "stalk" || st === "dash" ? Math.floor(time * 7) % 2 : 0;
    px(ctx, -7, by - 7 + step, 6, 7 - step, C.ink);
    px(ctx, -6, by - 6 + step, 4, 5 - step, furDark);
    px(ctx, 2, by - 7 + (1 - step), 6, 7 - (1 - step), C.ink);
    px(ctx, 3, by - 6 + (1 - step), 4, 5 - (1 - step), furDark);

    // 3. UPRIGHT SQUIRREL TORSO + LIGHTER SQUIRREL BELLY PATCH (facing left!)
    px(ctx, -9, by - 25, 18, 19, C.ink);
    px(ctx, -8, by - 24, 16, 17, fur);
    px(ctx, -8, by - 22, 9, 13, belly); // clear front squirrel belly!
    // Spore growth crown on back shoulder
    px(ctx, 5, by - 26, 6, 6, C.ink);
    px(ctx, 6, by - 25, 4, 4, sporeHi);
    px(ctx, 7, by - 24, 2, 2, sporeGlow);

    // 4. CLEAR, UNOBSTRUCTED CORRUPTED SQUIRREL HEAD, EARS, CHEEKS & SNOUT!
    // Pointed squirrel ears with glowing spore tips
    px(ctx, -5, by - 42, 5, 8, C.ink);
    px(ctx, -4, by - 41, 3, 6, fur);
    px(ctx, -4, by - 41, 2, 2, sporeHi);
    px(ctx, 2, by - 43, 5, 9, C.ink);
    px(ctx, 3, by - 42, 3, 7, furHi);
    px(ctx, 3, by - 42, 2, 2, sporeGlow);
    // Head dome + protruding left-facing squirrel muzzle & rounded cheek!
    px(ctx, -10, by - 35, 18, 11, C.ink);
    px(ctx, -14, by - 31, 6, 6, C.ink); // unmistakable squirrel snout!
    px(ctx, -9, by - 34, 16, 9, fur);
    px(ctx, -13, by - 30, 6, 4, furHi); // squirrel snout fur
    px(ctx, -9, by - 28, 7, 3, belly);  // lighter squirrel cheek/jaw
    px(ctx, -14, by - 30, 2, 2, C.ink); // cute/sinister dark squirrel nose tip!
    // Glowing fierce squirrel eye (100% visible, NEVER blocked by arm or weapon!)
    px(ctx, -9, by - 33, 5, 1, C.ink);  // furrowed brow
    px(ctx, -8, by - 32, 3, 3, C.ink);
    px(ctx, -7, by - 31, 2, 2, sporeGlow);
    px(ctx, -7, by - 31, 1, 1, C.white);
    // Tiny squirrel bucktooth glint under snout
    px(ctx, -11, by - 26, 2, 2, C.white);

    // 5. FRONT PAW & MASSIVE GLEAMING SPORE-ENCRUSTED BROADSWORD (clear silhouette & cleave arc!)
    if (st === "cleave") {
      if (stT < 0.42) {
        // WIND-UP: raises the giant broadsword HIGH OVERHEAD behind/above head — crystal clear sword!
        // Connected shoulder arm raising hilt upward
        px(ctx, -4, by - 23, 5, 5, C.ink);
        px(ctx, -3, by - 22, 3, 3, furHi);
        px(ctx, -6, by - 28, 5, 6, C.ink);
        px(ctx, -5, by - 27, 3, 4, fur);
        // Hilt & golden crossguard held above
        px(ctx, -7, by - 33, 4, 6, "#6b3c1f");
        px(ctx, -11, by - 35, 12, 3, C.ink);
        px(ctx, -10, by - 34, 10, 2, C.gold);
        // Towering broadsword blade angled slightly back-up overhead!
        px(ctx, -9, by - 58, 7, 24, C.ink);
        px(ctx, -8, by - 57, 5, 22, "#d8e6f5");
        px(ctx, -8, by - 57, 2, 22, C.white);
        px(ctx, -6, by - 50, 4, 5, sporeHi);
        px(ctx, -9, by - 43, 4, 4, sporeGlow);
      } else {
        // DOWNWARD SPORE CLEAVE SLASH: swings the giant broadsword cleanly forward/down in a glowing arc!
        px(ctx, -11, by - 19, 7, 5, C.ink);
        px(ctx, -10, by - 18, 5, 3, furHi);
        // Hilt & golden crossguard clearly in front paw
        px(ctx, -15, by - 18, 5, 3, "#6b3c1f");
        px(ctx, -17, by - 23, 4, 13, C.ink);
        px(ctx, -16, by - 22, 2, 11, C.gold);
        // Massive broadsword blade slashing forward horizontally!
        px(ctx, -45, by - 20, 29, 7, C.ink);
        px(ctx, -44, by - 19, 27, 5, "#dce9f7");
        px(ctx, -44, by - 19, 27, 2, C.white);
        px(ctx, -38, by - 21, 5, 3, sporeHi);
        px(ctx, -28, by - 16, 5, 3, sporeGlow);
        // Huge glowing orange-gold overhead-to-forward SWORD CLEAVE ARC!
        ctx.save();
        ctx.strokeStyle = "#ff9b24";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(-14, by - 18, 30, -Math.PI * 0.65, -Math.PI * 1.12, true);
        ctx.stroke();
        ctx.strokeStyle = "#fff5b8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-14, by - 18, 30, -Math.PI * 0.68, -Math.PI * 1.08, true);
        ctx.stroke();
        ctx.restore();
      }
    } else if (st === "leap_slam") {
      // SPORE SLAM: plunges giant broadsword straight downward beneath him!
      px(ctx, -6, by - 19, 10, 4, C.ink);
      px(ctx, -5, by - 18, 8, 2, furHi);
      // Crossguard + downward-pointed broadsword blade
      px(ctx, -11, by - 15, 14, 3, C.ink);
      px(ctx, -10, by - 14, 12, 2, C.gold);
      px(ctx, -7, by - 12, 6, 20, C.ink);
      px(ctx, -6, by - 11, 4, 18, "#dce9f7");
      px(ctx, -6, by - 11, 2, 18, C.white);
      px(ctx, -8, by - 4, 8, 4, sporeHi);
      px(ctx, -6, by - 2, 4, 3, sporeGlow);
      if (enemy.slamImpactTimer > 0) {
        // Shockwave impact ring at ground contact
        px(ctx, -26, by - 5, 52, 3, sporeHi);
        px(ctx, -20, by - 7, 40, 2, sporeGlow);
      }
    } else {
      // STALK / VOLLEY / DASH: Giant broadsword held cleanly below chin level, jutting boldly forward!
      const thrust = st === "dash" ? -10 : st === "volley" ? -6 : Math.round(Math.sin(time * 4) * 1.5);
      // Front arm anchored at torso (-5, by - 18), NEVER blocking face!
      px(ctx, -10 + thrust * 0.3, by - 18, 7, 4, C.ink);
      px(ctx, -9 + thrust * 0.3, by - 17, 5, 2, furHi);
      // Hilt & gleaming golden crossguard
      const gx = Math.round(-13 + thrust);
      const gy2 = by - 16;
      px(ctx, gx + 1, gy2 - 1, 5, 3, "#6b3c1f");
      px(ctx, gx - 1, gy2 - 6, 4, 13, C.ink);
      px(ctx, gx, gy2 - 5, 2, 11, C.gold);
      // Massive broadsword blade extending boldly forward in front of the squirrel!
      px(ctx, gx - 28, gy2 - 3, 28, 7, C.ink);
      px(ctx, gx - 31, gy2 - 2, 4, 5, C.ink);
      px(ctx, gx - 27, gy2 - 2, 26, 5, "#cddceb");
      px(ctx, gx - 30, gy2 - 1, 4, 3, C.white);
      px(ctx, gx - 27, gy2 - 2, 26, 2, C.white);
      // Glowing fungal crystals crusted along the broadsword!
      px(ctx, gx - 22, gy2 - 4, 5, 3, sporeHi);
      px(ctx, gx - 21, gy2 - 3, 2, 1, sporeGlow);
      px(ctx, gx - 12, gy2 + 2, 5, 3, spore);
      px(ctx, gx - 11, gy2 + 2, 2, 1, sporeGlow);
      if (st === "volley") {
        // Crackling spore-orb charge halo at sword tip!
        const pulse = Math.floor(time * 14) % 2;
        px(ctx, gx - 35 - pulse, gy2 - 4 - pulse, 8 + pulse * 2, 8 + pulse * 2, sporeHi);
        px(ctx, gx - 33, gy2 - 2, 4, 4, sporeGlow);
      } else if (st === "dash") {
        // Blazing horizontal lance-charge wind streaks!
        px(ctx, gx - 38, gy2 - 6, 14, 2, sporeGlow);
        px(ctx, gx - 36, gy2 + 5, 16, 2, sporeHi);
        px(ctx, 16, by - 26, 14, 2, sporeHi);
        px(ctx, 18, by - 14, 12, 2, sporeGlow);
      }
    }
  });
}

function drawCrackedVolcanoBoulder(ctx, x, y, rx, ry, flash, bright) {
  px(ctx, x - rx - 1, y - ry + 1, rx * 2 + 2, ry * 2 - 2, C.ink);
  px(ctx, x - rx + 1, y - ry - 1, rx * 2 - 2, ry * 2 + 2, C.ink);
  px(ctx, x - rx, y - ry, rx * 2, ry * 2, flash ? C.white : C.volcStoneDark);
  px(ctx, x - rx + 1, y - ry + 1, rx * 2 - 2, ry * 2 - 2, flash ? C.white : C.volcStoneMid);
  px(ctx, x - rx + 2, y - ry + 1, Math.max(2, rx * 2 - 5), Math.max(1, Math.floor(ry * 0.65)), C.volcStoneHi);
  px(ctx, x - Math.floor(rx * 0.45), y - 1, Math.max(2, rx), 1, bright ? C.lavaCore : C.lavaOrange);
  px(ctx, x, y - Math.floor(ry * 0.5), 1, Math.max(2, ry), C.lavaRed);
}

function drawBigbackLavaWorm(ctx, enemy, sx, sy, time, flash, blooms) {
  const gy = Math.round(sy);
  if (enemy.dying || enemy.defeated || enemy.state === "defeated") {
    // Cooled cracked basalt worm coil resting flat on the central island!
    for (let i = 0; i < 10; i += 1) {
      const wx = sx - 26 + i * 5.8;
      const wy = gy - 4 - (i < 5 ? i * 0.4 : (9 - i) * 0.4);
      px(ctx, wx - 4, wy - 4, 8, 7, C.ink);
      px(ctx, wx - 3, wy - 3, 6, 5, C.ashMid);
      px(ctx, wx - 2, wy - 3, 4, 2, C.ashHi);
      if (i % 2 === 0) px(ctx, wx - 1, wy, 2, 1, C.lavaRed);
    }
    for (let s = 0; s < 3; s += 1) {
      const lift = (time * 14 + s * 9) % 16;
      const wx = sx - 14 + s * 14 + Math.round(Math.sin(time * 4 + s) * 2);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 0.7 - lift / 18);
      px(ctx, wx, gy - 9 - lift, 3, 3, C.steamCore);
      ctx.restore();
    }
    return;
  }

  const charge = enemy.state === "charge";
  drawFlipped(ctx, sx, -enemy.facing, () => {
    const segs = 12;
    for (let i = segs - 1; i >= 0; i -= 1) {
      const frac = i / (segs - 1);
      const wx = -22 + i * 4.8;
      const wave = Math.sin(time * (charge ? 10 : 5.5) - i * 0.55) * (charge ? 3.2 : 2.2);
      const arch = (1 - frac) * (charge ? -5 : -2) + Math.sin(frac * Math.PI) * -4;
      const wy = gy - 7 + wave + arch;
      const r = Math.max(3, Math.round(8.5 - frac * 5.2));
      const rw = r * 2;
      px(ctx, wx - r - 1, wy - r, rw + 2, rw, C.ink);
      px(ctx, wx - r, wy - r - 1, rw, rw + 2, C.ink);
      px(ctx, wx - r, wy - r, rw, rw, flash ? C.white : C.wormDark);
      px(ctx, wx - r + 1, wy - r + 1, rw - 2, Math.max(2, rw - 3), flash ? C.white : C.wormMid);
      px(ctx, wx - r + 2, wy - r + 1, Math.max(2, rw - 4), Math.max(2, Math.floor(rw * 0.4)), C.wormHi);
      if (i > 0 && i < segs - 2) {
        px(ctx, wx - 2, wy - r - 2, 4, 3, C.ink);
        px(ctx, wx - 1, wy - r - 1, 2, 2, charge ? C.lavaCore : C.lavaGold);
      }
      px(ctx, wx + r - 1, wy - r + 2, 1, Math.max(2, rw - 4), C.lavaOrange);
    }
    const hx = -25;
    const hy = gy - 10 + Math.sin(time * (charge ? 10 : 5.5)) * (charge ? 3 : 2);
    const mr = charge ? 9 : 8;
    px(ctx, hx - mr - 1, hy - mr, mr * 2 + 2, mr * 2, C.ink);
    px(ctx, hx - mr, hy - mr - 1, mr * 2, mr * 2 + 2, C.ink);
    px(ctx, hx - mr, hy - mr, mr * 2, mr * 2, flash ? C.white : C.wormHi);
    px(ctx, hx - mr + 2, hy - mr + 2, mr * 2 - 4, mr * 2 - 4, C.mawDeep);
    px(ctx, hx - 3, hy - 3, 6, 6, C.lavaRed);
    px(ctx, hx - 2, hy - 2, 4, 4, charge ? C.lavaCore : C.lavaGold);
    for (const [fx, fy] of [
      [0, -mr + 2], [0, mr - 4], [-mr + 2, 0], [mr - 4, 0],
      [-mr + 3, -mr + 3], [mr - 5, -mr + 3], [-mr + 3, mr - 5], [mr - 5, mr - 5],
    ]) {
      px(ctx, hx + fx, hy + fy, 2, 2, C.fang);
    }
  });

  blooms.push({
    x: sx + enemy.facing * 24,
    y: gy - 10,
    r: charge ? 34 : 26,
    inner: charge ? "rgba(255, 200, 75, 0.58)" : "rgba(255, 125, 30, 0.42)",
    outer: "rgba(255, 65, 15, 0)",
  });
}

function drawBigRock(ctx, enemy, sx, sy, time, flash, blooms) {
  const gy = Math.round(sy);
  const fallP = Math.min(1, enemy.fallProgress || 0);
  if (enemy.dying || enemy.defeated || fallP > 0.05) {
    // Crumbled steaming boulder pile on the caldera floor!
    const rocks = [
      [-15, -5, 8, 5], [14, -5, 8, 5], [-4, -8, 11, 7], [8, -10, 6, 4], [-11, -10, 5, 4],
    ];
    for (const [ox, oy, rx, ry] of rocks) {
      drawCrackedVolcanoBoulder(ctx, sx + ox, gy + oy, rx, ry, flash && fallP < 0.35, false);
    }
    px(ctx, sx - 8, gy - 10, 3, 1, C.lavaOrange);
    px(ctx, sx - 7, gy - 11, 1, 3, C.lavaOrange);
    px(ctx, sx - 2, gy - 10, 3, 1, C.lavaOrange);
    px(ctx, sx - 1, gy - 11, 1, 3, C.lavaOrange);
    for (let s = 0; s < 4; s += 1) {
      const lift = (time * 13 + s * 8) % 20;
      const wx = sx - 16 + s * 10 + Math.round(Math.sin(time * 3.5 + s) * 2);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 0.75 - lift / 22);
      px(ctx, wx, gy - 14 - lift, 4, 3, C.steamCore);
      ctx.restore();
    }
    blooms.push({
      x: sx,
      y: gy - 8,
      r: 30,
      inner: "rgba(255, 130, 45, 0.3)",
      outer: "rgba(255, 80, 20, 0)",
    });
    return;
  }

  const slam = enemy.state === "slam";
  const windup = enemy.state === "windup" || enemy.state === "charge_prep";
  const toss = enemy.state === "toss";
  const charge = enemy.state === "charge";
  const bright = slam || windup || toss || charge;
  const bob = windup ? -5 : slam ? 3 : charge ? -2 : Math.round(Math.sin(time * 3.4) * 1.5);
  const armY = windup ? -9 : slam ? 6 : charge ? 2 : toss ? -6 : Math.round(Math.sin(time * 3.4 + 0.7) * 2);
  const armFwd = charge ? enemy.facing * 5 : 0;

  // 2 wide flat cracked boulder feet
  drawCrackedVolcanoBoulder(ctx, sx - 10, gy - 3, 7, 3, flash, slam);
  drawCrackedVolcanoBoulder(ctx, sx + 10, gy - 3, 7, 3, flash, slam);

  // Giant cracked magma-veined boulder torso
  const by = gy - 21 + bob;
  drawCrackedVolcanoBoulder(ctx, sx, by, 16, 13, flash, bright);
  px(ctx, sx - 12, by - 5, 5, 1, C.lavaRed);
  px(ctx, sx - 8, by - 10, 1, 5, bright ? C.lavaCore : C.lavaOrange);
  px(ctx, sx + 7, by - 10, 1, 5, bright ? C.lavaCore : C.lavaOrange);
  px(ctx, sx + 8, by - 5, 5, 1, C.lavaRed);
  px(ctx, sx - 10, by + 6, 6, 1, C.lavaOrange);
  px(ctx, sx + 4, by + 6, 7, 1, C.lavaOrange);

  // Expressive V-eyebrows, half-lidded glowing eyes with vertical pupils, nose & wide smirk!
  px(ctx, sx - 10, by - 6, 5, 2, C.ink);
  px(ctx, sx - 6, by - 5, 3, 2, C.ink);
  px(ctx, sx + 5, by - 6, 5, 2, C.ink);
  px(ctx, sx + 3, by - 5, 3, 2, C.ink);
  px(ctx, sx - 9, by - 4, 5, 4, C.ink);
  px(ctx, sx - 8, by - 3, 3, 2, C.lavaCore);
  px(ctx, sx - 7, by - 3, 1, 2, C.ink);
  px(ctx, sx + 4, by - 4, 5, 4, C.ink);
  px(ctx, sx + 5, by - 3, 3, 2, C.lavaCore);
  px(ctx, sx + 6, by - 3, 1, 2, C.ink);
  px(ctx, sx - 1, by, 2, 2, C.ink);
  px(ctx, sx - 8, by + 4, 16, 3, C.ink);
  px(ctx, sx - 7, by + 5, 14, 1, bright ? C.lavaCore : C.lavaGold);
  px(ctx, sx - 4, by + 4, 2, 1, C.fang);
  px(ctx, sx + 2, by + 4, 2, 1, C.fang);

  // 4 floating stacked cracked rock fists!
  drawCrackedVolcanoBoulder(ctx, sx - 21 + armFwd, by - 4 + armY, 5, 4, flash, bright);
  drawCrackedVolcanoBoulder(ctx, sx - 25 + armFwd, by + 5 + Math.round(armY * 1.1), 5, 5, flash, bright);
  drawCrackedVolcanoBoulder(ctx, sx + 21 + armFwd, by - 4 + armY, 5, 4, flash, bright);
  drawCrackedVolcanoBoulder(ctx, sx + 25 + armFwd, by + 5 + Math.round(armY * 1.1), 5, 5, flash, bright);

  blooms.push({
    x: sx,
    y: by,
    r: bright ? 46 : 36,
    inner: bright ? "rgba(255, 185, 65, 0.52)" : "rgba(255, 115, 25, 0.34)",
    outer: "rgba(255, 60, 10, 0)",
  });
}

function drawZapTheBarnacle(ctx, enemy, sx, sy, time, flash, blooms) {
  const y = Math.round(sy);
  const zap = enemy.state === "zap";
  const charging = enemy.state === "charge";
  const defeated = enemy.defeated || enemy.dying || enemy.state === "defeated";

  if (enemy.wallMount === "right") {
    // Mounted sideways directly on the right coral wall right above the exit door!
    // Barnacle base clings to the wall at wallX; stalks & electric beams shoot horizontally LEFT across the whole arena.
    const wallX = Math.round(sx) + Math.round((enemy.w || 40) / 2);
    const cy = y - Math.round((enemy.h || 46) / 2);

    if (defeated) {
      // Dormant cracked barnacle crusts flat against the wall above the open exit door!
      px(ctx, wallX - 5, cy - 22, 5, 44, C.ink);
      px(ctx, wallX - 4, cy - 21, 3, 42, C.barnacleBase);
      for (const oy of [-16, -8, 0, 8, 16]) {
        px(ctx, wallX - 9, cy + oy - 3, 6, 6, C.ink);
        px(ctx, wallX - 8, cy + oy - 2, 4, 4, C.barnacleMid);
        px(ctx, wallX - 7, cy + oy - 1, 1, 2, C.ink);
      }
      return;
    }

    // Vertical barnacle cluster base gripping the coral wall
    px(ctx, wallX - 5, cy - 23, 5, 46, C.ink);
    px(ctx, wallX - 4, cy - 22, 3, 44, C.barnacleBase);
    px(ctx, wallX - 4, cy - 20, 1, 40, C.barnacleMid);

    const stalks = [
      { oy: -18, len: 23, ph: 0.0 },
      { oy: -13, len: 29, ph: 0.9 },
      { oy: -8, len: 22, ph: 1.8 },
      { oy: -3, len: 31, ph: 2.6 },
      { oy: 3, len: 26, ph: 0.5 },
      { oy: 8, len: 30, ph: 1.4 },
      { oy: 13, len: 23, ph: 2.2 },
      { oy: 18, len: 27, ph: 3.1 },
    ];
    const tips = [];
    stalks.forEach((st, idx) => {
      let tipX = wallX - 4 - st.len;
      let tipY = cy + st.oy;
      for (let seg = 0; seg < st.len; seg += 2) {
        const t = seg / st.len;
        const sway = Math.round(Math.sin(time * (zap || charging ? 9 : 3.2) + st.ph + seg * 0.22) * 2.4 * t);
        const tx = wallX - 7 - seg;
        const ty = cy + st.oy + sway;
        px(ctx, tx, ty - 2, 3, 5, C.ink);
        px(ctx, tx, ty - 1, 2, 3, flash ? C.white : idx % 2 === 0 ? C.barnacleMid : C.barnacleBase);
        px(ctx, tx, ty - 1, 2, 1, C.barnacleHi);
        if (seg >= st.len - 2) {
          tipX = tx;
          tipY = ty;
        }
      }
      // Pointed electric spire tip pointing horizontally LEFT!
      px(ctx, tipX - 3, tipY - 3, 4, 7, C.ink);
      px(ctx, tipX - 6, tipY - 2, 4, 5, C.ink);
      px(ctx, tipX - 9, tipY - 1, 4, 3, C.ink);
      px(ctx, tipX - 2, tipY - 2, 2, 5, flash ? C.white : C.spireDark);
      px(ctx, tipX - 5, tipY - 1, 4, 3, zap || charging ? C.zapCyan : C.spireTip);
      px(ctx, tipX - 8, tipY, 4, 1, zap || charging ? C.white : C.zapCyan);
      tips.push({ x: tipX - 7, y: tipY });
    });

    const boltStep = Math.floor(time * 16);
    for (let i = 0; i < tips.length - 1; i += 1) {
      if (zap || charging || (i + boltStep) % 3 === 0) {
        const a = tips[i];
        const b = tips[i + 1];
        const mx = Math.round((a.x + b.x) / 2) + ((boltStep + i) % 2 === 0 ? -2 : 2);
        const my = Math.round((a.y + b.y) / 2);
        px(ctx, Math.min(a.x, mx), a.y, Math.abs(mx - a.x) + 1, 1, C.zapCyan);
        px(ctx, mx, Math.min(a.y, my), 1, Math.abs(my - a.y) + 1, C.white);
        px(ctx, Math.min(b.x, mx), b.y, Math.abs(b.x - mx) + 1, 1, C.zapGold);
      }
    }

    if (charging) {
      // Bright crackling charge orbs at the tips telegraphing the incoming full-arena beam!
      const pulse = boltStep % 2 === 0 ? 1 : 0;
      for (const t of [tips[1], tips[3], tips[5]]) {
        px(ctx, t.x - 4 - pulse, t.y - 3 - pulse, 6 + pulse * 2, 6 + pulse * 2, C.zapCyan);
        px(ctx, t.x - 2, t.y - 1, 3, 3, C.zapGold);
        px(ctx, t.x - 1, t.y, 1, 1, C.white);
        blooms.push({
          x: t.x - 2,
          y: t.y,
          r: 22,
          inner: "rgba(255, 240, 120, 0.72)",
          outer: "rgba(110, 245, 255, 0)",
        });
      }
    } else if (zap) {
      // Full-arena horizontal crackling lightning beams shooting ALL THE WAY to the left sanctuary wall!
      const leftWallSx =
        enemy.arenaMinX != null
          ? Math.round(sx - (enemy.x - enemy.arenaMinX))
          : Math.round(wallX - 240);
      const beamSpireTips = [tips[1], tips[3], tips[5]];
      beamSpireTips.forEach((t, bIdx) => {
        const beamLen = Math.max(24, Math.round(t.x - leftWallSx));
        const segW = 12;
        // Soft outer horizontal glow band
        ctx.save();
        ctx.globalAlpha = 0.35;
        px(ctx, leftWallSx, t.y - 3, beamLen, 7, C.zapCyan);
        ctx.restore();
        // Jagged animated lightning segments spanning the entire chamber!
        for (let bx = leftWallSx; bx < t.x; bx += segW) {
          const w = Math.min(segW, t.x - bx);
          const jag = Math.round(Math.sin(bx * 0.19 + boltStep * 1.9 + bIdx * 2.1) * 2.1);
          px(ctx, bx, t.y - 1 + jag, w, 3, C.zapCyan);
          px(ctx, bx, t.y + jag, w, 1, (Math.floor(bx / segW) + boltStep) % 3 === 0 ? C.zapGold : C.white);
        }
        // Impact sparks where the lightning beam hits the far left wall!
        px(ctx, leftWallSx, t.y - 4 + (boltStep % 2), 3, 8, C.zapCyan);
        px(ctx, leftWallSx, t.y - 2, 2, 4, C.white);
        blooms.push({
          x: t.x - 10,
          y: t.y,
          r: 24,
          inner: "rgba(110, 245, 255, 0.72)",
          outer: "rgba(110, 245, 255, 0)",
        });
        blooms.push({
          x: Math.round((leftWallSx + t.x) / 2),
          y: t.y,
          r: 22,
          inner: "rgba(110, 245, 255, 0.38)",
          outer: "rgba(110, 245, 255, 0)",
        });
      });
    } else {
      blooms.push({
        x: wallX - 28,
        y: cy,
        r: 28,
        inner: "rgba(110, 245, 255, 0.34)",
        outer: "rgba(110, 245, 255, 0)",
      });
    }
    return;
  }

  if (defeated) {
    // Cracked dormant barnacles on seafloor so Pip swims cleanly right past!
    px(ctx, sx - 22, y - 5, 44, 5, C.ink);
    px(ctx, sx - 21, y - 4, 42, 3, C.barnacleBase);
    for (const ox of [-16, -8, 0, 8, 16]) {
      px(ctx, sx + ox - 3, y - 9, 6, 6, C.ink);
      px(ctx, sx + ox - 2, y - 8, 4, 4, C.barnacleMid);
      px(ctx, sx + ox - 1, y - 7, 2, 1, C.ink);
    }
    return;
  }

  px(ctx, sx - 23, y - 5, 46, 5, C.ink);
  px(ctx, sx - 22, y - 4, 44, 3, C.barnacleBase);
  px(ctx, sx - 20, y - 4, 40, 1, C.barnacleMid);

  const stalks = [
    { ox: -18, h: 24, ph: 0.0 },
    { ox: -13, h: 29, ph: 0.9 },
    { ox: -8, h: 22, ph: 1.8 },
    { ox: -3, h: 31, ph: 2.6 },
    { ox: 3, h: 26, ph: 0.5 },
    { ox: 8, h: 30, ph: 1.4 },
    { ox: 13, h: 23, ph: 2.2 },
    { ox: 18, h: 27, ph: 3.1 },
  ];
  const tips = [];
  stalks.forEach((st, idx) => {
    let tipX = sx + st.ox;
    let tipY = y - 4 - st.h;
    for (let seg = 0; seg < st.h; seg += 2) {
      const t = seg / st.h;
      const sway = Math.round(Math.sin(time * (zap ? 8 : 3.2) + st.ph + seg * 0.22) * 2.5 * t);
      const tx = sx + st.ox + sway;
      const ty = y - 5 - seg;
      px(ctx, tx - 2, ty, 5, 3, C.ink);
      px(ctx, tx - 1, ty, 3, 2, flash ? C.white : idx % 2 === 0 ? C.barnacleMid : C.barnacleBase);
      px(ctx, tx - 1, ty, 1, 2, C.barnacleHi);
      if (seg >= st.h - 2) {
        tipX = tx;
        tipY = ty;
      }
    }
    px(ctx, tipX - 3, tipY - 3, 7, 4, C.ink);
    px(ctx, tipX - 2, tipY - 6, 5, 4, C.ink);
    px(ctx, tipX - 1, tipY - 9, 3, 4, C.ink);
    px(ctx, tipX - 2, tipY - 2, 5, 2, flash ? C.white : C.spireDark);
    px(ctx, tipX - 1, tipY - 5, 3, 4, zap ? C.zapCyan : C.spireTip);
    px(ctx, tipX, tipY - 8, 1, 4, zap ? C.white : C.zapCyan);
    tips.push({ x: tipX, y: tipY - 7 });
  });

  const boltStep = Math.floor(time * 14);
  for (let i = 0; i < tips.length - 1; i += 1) {
    if (zap || (i + boltStep) % 3 === 0) {
      const a = tips[i];
      const b = tips[i + 1];
      const mx = Math.round((a.x + b.x) / 2);
      const my = Math.round((a.y + b.y) / 2) + ((boltStep + i) % 2 === 0 ? -2 : 2);
      px(ctx, a.x, a.y, Math.max(1, mx - a.x), 1, C.zapCyan);
      px(ctx, mx, my, Math.max(1, b.x - mx), 1, C.zapGold);
      px(ctx, mx, Math.min(a.y, my), 1, Math.abs(my - a.y) + 1, C.white);
    }
  }
  if (zap) {
    for (const t of [tips[1], tips[3], tips[5]]) {
      const zig = boltStep % 2 === 0 ? -1 : 1;
      px(ctx, t.x - 1, t.y - 16, 3, 16, C.zapCyan);
      px(ctx, t.x + zig, t.y - 16, 1, 16, C.white);
      blooms.push({
        x: t.x,
        y: t.y - 6,
        r: 24,
        inner: "rgba(110, 245, 255, 0.7)",
        outer: "rgba(110, 245, 255, 0)",
      });
    }
  } else {
    blooms.push({
      x: sx,
      y: y - 32,
      r: 28,
      inner: "rgba(110, 245, 255, 0.34)",
      outer: "rgba(110, 245, 255, 0)",
    });
  }
}

function drawGulper(ctx, boss, sx, sy, time, flash, blooms) {
  const f = Math.floor(time * 8) % 4;
  const ox = Math.round(sx);
  const oy = Math.round(sy) - 17;
  const vortex = boss.state === "vortex" || boss.state === "suction";
  const defeated = boss.defeated || boss.dying;

  if (defeated) {
    const slumpY = Math.round(sy) - 11;
    px(ctx, ox - 20, slumpY - 10, 40, 21, C.ink);
    px(ctx, ox - 19, slumpY - 9, 38, 19, C.gulperMid);
    px(ctx, ox - 18, slumpY - 9, 36, 4, C.gulperHi);
    px(ctx, ox - 18, slumpY + 5, 36, 4, C.gulperDark);
    px(ctx, ox - 21, slumpY - 8, 8, 16, C.ink);
    px(ctx, ox - 19, slumpY - 6, 5, 12, C.gulperThroat);
    px(ctx, ox - 9, slumpY - 5, 4, 4, C.ink);
    px(ctx, ox - 8, slumpY - 4, 2, 2, C.white);
    px(ctx, ox - 8, slumpY - 4, 1, 1, C.ink);
    for (let i = 0; i < 3; i += 1) {
      const by = slumpY - 12 - Math.round((time * 8 + i * 7) % 14);
      px(ctx, ox - 10 + i * 11, by, 2, 2, C.bubble);
    }
    return;
  }

  drawFlipped(ctx, ox, -boss.facing, () => {
    px(ctx, -12, oy - 17, 36, 34, C.ink);
    px(ctx, -14, oy - 15, 39, 30, C.ink);
    px(ctx, -11, oy - 16, 34, 32, flash ? C.white : C.gulperMid);
    px(ctx, -13, oy - 14, 37, 28, flash ? C.white : C.gulperMid);
    if (!flash) {
      px(ctx, -10, oy - 16, 31, 5, C.gulperHi);
      px(ctx, -8, oy - 15, 22, 2, C.gulperRim);
      px(ctx, -11, oy + 10, 33, 6, C.gulperDark);
    }
    const gillPulse = vortex && f % 2 === 0 ? 1 : 0;
    for (const gx of [4, 10, 16]) {
      px(ctx, gx, oy - 7, 2 + gillPulse, 15, C.ink);
      px(ctx, gx + 1, oy - 6, 1, 13, C.gulperDark);
    }
    px(ctx, -5, oy - 12, 5, 5, C.ink);
    px(ctx, -4, oy - 11, 3, 3, C.white);
    px(ctx, -4, oy - 10, 2, 2, C.ink);
    px(ctx, -3, oy - 11, 1, 1, "#ff6b81");

    const mx = -15;
    const rOuter = vortex ? 15 + (f % 2) : 14;
    px(ctx, mx - 8, oy - rOuter, 16, rOuter * 2, C.ink);
    px(ctx, mx - 10, oy - rOuter + 3, 20, (rOuter - 3) * 2, C.ink);
    px(ctx, mx - 7, oy - rOuter + 1, 14, rOuter * 2 - 2, C.gulperGum);
    px(ctx, mx - 9, oy - rOuter + 4, 18, (rOuter - 4) * 2, C.gulperGum);
    px(ctx, mx - 7, oy - rOuter + 3, 14, rOuter * 2 - 6, C.gulperThroat);
    px(ctx, mx - 5, oy - rOuter + 6, 10, rOuter * 2 - 12, "#0a020a");

    const toothRot = vortex ? time * 1.4 : 0;
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI * 2) / 12 + toothRot;
      const x1 = mx + Math.cos(a) * 8.5;
      const y1 = oy + Math.sin(a) * (rOuter - 1.5);
      const x2 = mx + Math.cos(a) * 4.2;
      const y2 = oy + Math.sin(a) * (rOuter - 6.8);
      px(ctx, x1 - 1, y1 - 1, 2, 2, C.boneShade);
      px(ctx, (x1 + x2) / 2 - 0.5, (y1 + y2) / 2 - 0.5, 2, 2, C.white);
      px(ctx, x2, y2, 1, 1, C.white);
    }

    if (vortex) {
      for (let i = 0; i < 4; i += 1) {
        const p = (time * 1.6 + i * 0.25) % 1;
        const dist = 26 * (1 - p);
        const sxLine = mx - 8 - dist;
        const syLine = oy + Math.round((i - 1.5) * 6 * (1 - p * 0.7));
        px(ctx, sxLine, syLine, 4, 1, C.bubble);
        px(ctx, sxLine + 1, syLine, 2, 1, C.white);
      }
    }
  });

  blooms.push({
    x: ox + boss.facing * 15,
    y: oy,
    r: vortex ? 30 : 22,
    inner: vortex ? "rgba(110, 230, 255, 0.45)" : "rgba(160, 80, 145, 0.28)",
    outer: "rgba(110, 230, 255, 0)",
  });
}

function drawKingAcidSpitter(ctx, enemy, sx, sy, time, flash, blooms) {
  const f = Math.floor(time * 6) % 4;
  const y = Math.round(sy);
  const isFlat = enemy.dying || enemy.defeated || enemy.state === "defeated";

  if (isFlat) {
    const p = enemy.defeated ? 1 : Math.min(1, Math.max(0, enemy.fallProgress || 0));
    const ease = 1 - (1 - p) * (1 - p);

    if (p < 0.72) {
      // Smooth melting/squishing collapse from tall dome down into wide puddle!
      const h = Math.max(7, Math.round(30 - ease * 24));
      const halfW = Math.round(15 + ease * 7);
      const topY = y - h - 2;

      px(ctx, sx - halfW - 1, topY - 1, (halfW + 1) * 2, h + 3, C.ink);
      px(ctx, sx - halfW, topY, halfW * 2, h + 1, flash ? C.white : C.acidCore);
      px(ctx, sx - halfW + 2, topY, Math.max(6, halfW * 2 - 4), Math.max(2, Math.round(h * 0.28)), C.acidHi);
      px(ctx, sx - halfW, y - 4, halfW * 2, 4, C.acidDark);

      // Squinting eyes sliding down with the dome
      const eyeY = Math.min(y - 6, topY + Math.round(h * 0.32));
      px(ctx, sx - 8, eyeY, 4, 2, C.ink);
      px(ctx, sx + 3, eyeY, 4, 2, C.ink);

      // Golden crown settling downward onto the flattening slime!
      const crY = topY - 8;
      px(ctx, sx - 8, crY + 4, 16, 4, C.ink);
      px(ctx, sx - 7, crY + 5, 14, 2, C.gold);
      px(ctx, sx - 8, crY + 1, 3, 4, C.ink);
      px(ctx, sx - 7, crY + 2, 1, 3, C.goldHi);
      px(ctx, sx - 1, crY, 3, 5, C.ink);
      px(ctx, sx, crY + 1, 1, 4, C.goldHi);
      px(ctx, sx + 5, crY + 1, 3, 4, C.ink);
      px(ctx, sx + 6, crY + 2, 1, 3, C.gold);
      blooms.push({
        x: sx,
        y: y - Math.round(h / 2) - 4,
        r: 26,
        inner: "rgba(155, 255, 120, 0.42)",
        outer: "rgba(155, 255, 120, 0)",
      });
      return;
    }

    // Fully defeated: flat melted royal puddle with dizzy eyes & golden crown resting on top!
    const ripple = Math.sin(time * 2.5) > 0.4 ? 1 : 0;
    px(ctx, sx - 22 - ripple, y - 6, 44 + ripple * 2, 6, C.ink);
    px(ctx, sx - 20 - ripple, y - 5, 40 + ripple * 2, 4, C.acidDark);
    px(ctx, sx - 16, y - 6, 32, 3, C.acidCore);
    px(ctx, sx - 12, y - 6, 18, 1, C.acidHi);
    // Flat dizzy eyes resting in the puddle
    px(ctx, sx - 8, y - 5, 3, 2, C.ink);
    px(ctx, sx - 7, y - 5, 1, 1, C.white);
    px(ctx, sx + 2, y - 5, 3, 2, C.ink);
    px(ctx, sx + 3, y - 5, 1, 1, C.white);
    // Royal golden crown resting on the flattened slime!
    const cy = y - 12;
    px(ctx, sx - 7, cy + 4, 15, 4, C.ink);
    px(ctx, sx - 6, cy + 5, 13, 2, C.gold);
    px(ctx, sx - 6, cy + 6, 13, 1, C.crownShade);
    px(ctx, sx - 7, cy + 1, 3, 4, C.ink);
    px(ctx, sx - 6, cy + 2, 1, 3, C.goldHi);
    px(ctx, sx - 1, cy, 3, 5, C.ink);
    px(ctx, sx, cy + 1, 1, 4, C.goldHi);
    px(ctx, sx + 5, cy + 1, 3, 4, C.ink);
    px(ctx, sx + 6, cy + 2, 1, 3, C.gold);
    px(ctx, sx, cy + 5, 1, 1, C.potionRed);
    blooms.push({
      x: sx,
      y: y - 7,
      r: 20,
      inner: "rgba(255, 225, 110, 0.34)",
      outer: "rgba(255, 225, 110, 0)",
    });
    return;
  }

  const volley = enemy.state === "volley";
  const squash = volley ? (f === 1 ? 3 : -1) : f === 1 || f === 3 ? 1 : 0;

  drawFlipped(ctx, sx, -enemy.facing, () => {
    const topY = y - 34 + squash;
    const wOff = f % 2 === 0 ? 0 : 1;
    px(ctx, -17, y - 7, 34, 7, C.ink);
    px(ctx, -16, y - 6, 32, 5, flash ? C.white : C.acidDark);
    for (let lx = -14; lx <= 10; lx += 8) {
      px(ctx, lx + wOff, y - 3, 5, 3, flash ? C.white : C.acidMid);
      px(ctx, lx + 1 + wOff, y - 3, 3, 2, flash ? C.white : C.acidCore);
    }

    px(ctx, -13, topY, 26, 30 - squash, C.ink);
    px(ctx, -15, topY + 4, 30, 26 - squash, C.ink);
    px(ctx, -12, topY + 1, 24, 28 - squash, flash ? C.white : C.acidCore);
    px(ctx, -14, topY + 5, 28, 24 - squash, flash ? C.white : C.acidCore);
    px(ctx, -10, topY + 2, 16, 6, C.acidHi);
    px(ctx, 6, topY + 6, 8, 22 - squash, C.acidMid);

    // 3-point royal golden crown perched on top!
    const crY = topY - 9;
    px(ctx, -9, crY + 5, 18, 5, C.ink);
    px(ctx, -8, crY + 6, 16, 3, C.gold);
    px(ctx, -8, crY + 8, 16, 1, C.crownShade);
    px(ctx, -10, crY + 1, 4, 6, C.ink);
    px(ctx, -9, crY + 2, 2, 5, C.goldHi);
    px(ctx, -2, crY - 1, 4, 8, C.ink);
    px(ctx, -1, crY, 2, 7, C.goldHi);
    px(ctx, 6, crY + 1, 4, 6, C.ink);
    px(ctx, 7, crY + 2, 2, 5, C.gold);
    px(ctx, -1, crY + 6, 2, 2, C.potionRed);

    // Wide staring eyes & long tubular royal snout
    px(ctx, -9, topY + 8, 5, 5, C.ink);
    px(ctx, -8, topY + 9, 3, 3, C.white);
    px(ctx, -8, topY + 10, 2, 2, C.ink);
    px(ctx, 1, topY + 9, 5, 5, C.ink);
    px(ctx, 2, topY + 10, 3, 3, C.white);
    px(ctx, 2, topY + 11, 2, 2, C.ink);

    const puff = volley ? 3 : 0;
    px(ctx, -22 - puff, topY + 13, 12 + puff, 6, C.ink);
    px(ctx, -21 - puff, topY + 14, 11 + puff, 4, flash ? C.white : C.acidHi);
    px(ctx, -22 - puff, topY + 14, 3, 4, C.ink);
  });

  blooms.push({
    x: sx,
    y: y - 18,
    r: 30,
    inner: "rgba(110, 245, 95, 0.34)",
    outer: "rgba(110, 245, 95, 0)",
  });
  blooms.push({
    x: sx,
    y: y - 38,
    r: 16,
    inner: "rgba(255, 232, 120, 0.42)",
    outer: "rgba(255, 232, 120, 0)",
  });
}

function drawSausageAssassin(ctx, boss, sx, sy, time, flash, blooms) {
  const f = Math.floor(time * 8) % 4;
  const ox = Math.round(sx);
  const oy = Math.round(sy);
  const slash = boss.state === "slash";
  const fallP = Math.min(1, boss.fallProgress || 0);

  if (boss.dying || boss.defeated || fallP > 0.05) {
    const p = boss.defeated ? 1 : fallP;

    if (p < 0.86) {
      // Tips over onto its side with sear marks forming as it hits the floor
      const angle = p * p * (Math.PI / 2);
      ctx.save();
      ctx.translate(ox, oy - 3);
      ctx.rotate(angle);
      px(ctx, -3, -44, 6, 4, C.ink);
      px(ctx, -2, -43, 4, 2, C.casing);
      px(ctx, -7, -40, 14, 32, C.ink);
      px(ctx, -6, -39, 12, 30, flash ? C.white : C.sausage);
      px(ctx, -5, -39, 3, 30, C.sausageHi);
      px(ctx, 3, -39, 3, 30, C.sausageDark);
      // Grill marks emerging
      px(ctx, -4, -31, 8, 2, C.grillMark);
      px(ctx, -4, -23, 8, 2, C.grillMark);
      px(ctx, -4, -15, 8, 2, C.grillMark);
      px(ctx, -3, -8, 6, 4, C.ink);
      px(ctx, -2, -7, 4, 2, C.casing);
      ctx.restore();
      blooms.push({
        x: ox + Math.round(p * 14),
        y: oy - 10,
        r: 34,
        inner: "rgba(255, 220, 135, 0.58)",
        outer: "rgba(255, 220, 135, 0)",
      });
      return;
    }

    // Fully defeated: plump char-grilled sausage resting on the ground with curling steam!
    const gx = ox + 6;
    const y = oy;

    // Ground contact shadow
    ctx.save();
    ctx.globalAlpha = 0.34;
    px(ctx, gx - 19, y - 1, 38, 2, C.ink);
    ctx.restore();

    // Dropped butcher cleaver planted blade-down in the moss nearby
    px(ctx, gx - 25, y - 9, 5, 9, C.ink);
    px(ctx, gx - 24, y - 8, 3, 7, C.blade);
    px(ctx, gx - 24, y - 8, 1, 6, C.bladeHi);
    px(ctx, gx - 26, y - 13, 6, 4, C.ink);
    px(ctx, gx - 25, y - 12, 4, 2, C.hilt);

    // Pinched twisted sausage casing knots on both ends
    px(ctx, gx - 20, y - 8, 4, 5, C.ink);
    px(ctx, gx - 19, y - 7, 2, 3, C.casing);
    px(ctx, gx - 21, y - 7, 2, 3, C.ink);
    px(ctx, gx + 16, y - 8, 4, 5, C.ink);
    px(ctx, gx + 17, y - 7, 2, 3, C.casing);
    px(ctx, gx + 19, y - 7, 2, 3, C.ink);

    // Plump slightly arched grilled sausage link silhouette
    px(ctx, gx - 17, y - 11, 34, 9, C.ink);
    px(ctx, gx - 15, y - 12, 30, 11, C.ink);
    px(ctx, gx - 12, y - 13, 24, 12, C.ink);

    // Roasted golden-brown meat fill & curved shading
    px(ctx, gx - 16, y - 10, 32, 7, C.sausage);
    px(ctx, gx - 14, y - 11, 28, 9, C.sausage);
    px(ctx, gx - 11, y - 12, 22, 10, C.sausage);

    // Glossy roasted top highlight & hot glistening sheen spots
    px(ctx, gx - 13, y - 11, 26, 3, C.sausageHi);
    px(ctx, gx - 10, y - 12, 20, 2, C.sausageHi);
    px(ctx, gx - 9, y - 11, 5, 1, "#ffd7b0");
    px(ctx, gx + 3, y - 11, 6, 1, "#ffd7b0");

    // Deep seared underside contour
    px(ctx, gx - 15, y - 4, 30, 2, C.sausageDark);
    px(ctx, gx - 12, y - 3, 24, 1, C.grillMark);

    // 4 crisp diagonal char-grill sear stripes across the link!
    for (const sxOff of [-11, -4, 3, 10]) {
      px(ctx, gx + sxOff, y - 11, 2, 2, C.grillMark);
      px(ctx, gx + sxOff - 1, y - 9, 2, 3, C.grillMark);
      px(ctx, gx + sxOff - 2, y - 6, 2, 2, C.grillMark);
      px(ctx, gx + sxOff - 1, y - 9, 1, 2, C.ink);
    }

    // Continuous animated curling steam wisps rising gently from the hot grilled sausage!
    const steamCols = [-10, -3, 4, 11];
    steamCols.forEach((offX, idx) => {
      const cycle = (time * 0.72 + idx * 0.27) % 1;
      const rise = Math.round(cycle * 18);
      const sway = Math.round(Math.sin(time * 4.2 + idx * 1.9 + cycle * 4) * 2);
      const alpha = cycle < 0.2 ? cycle / 0.2 : Math.max(0, 1 - (cycle - 0.2) / 0.8);
      if (alpha > 0.08) {
        ctx.save();
        ctx.globalAlpha = alpha * 0.78;
        const stX = gx + offX + sway;
        const stY = y - 14 - rise;
        px(ctx, stX, stY, 2, 3, "#fff9ed");
        px(ctx, stX + (sway >= 0 ? 1 : -1), stY - 2, 2, 2, "#e8f2f5");
        ctx.restore();
      }
    });

    // Subtle warm freshly-grilled ambient glow
    blooms.push({
      x: gx,
      y: y - 9,
      r: 22,
      inner: "rgba(255, 196, 112, 0.3)",
      outer: "rgba(255, 196, 112, 0)",
    });
    return;
  }

  drawFlipped(ctx, ox, -boss.facing, () => {
    const y = oy + (f === 1 || f === 3 ? -1 : 0);
    const step = f % 2 === 0 ? 0 : 2;

    // Skinny L-shaped cartoon legs + bottom casing knot
    px(ctx, -8, y - 10, 3, 9, C.ink);
    px(ctx, -7, y - 9, 1, 7, C.sausageHi);
    px(ctx, -11 - step, y - 3, 6, 3, C.ink);
    px(ctx, -10 - step, y - 2, 4, 1, C.sausage);
    px(ctx, 2, y - 10, 3, 9, C.ink);
    px(ctx, 3, y - 9, 1, 7, C.sausage);
    px(ctx, 2 + step, y - 3, 6, 3, C.ink);
    px(ctx, 3 + step, y - 2, 4, 1, C.sausage);
    px(ctx, -4, y - 11, 5, 4, C.ink);
    px(ctx, -3, y - 10, 3, 2, C.casing);

    // Tall curved grilled sausage body + top casing knot
    const slices = [
      { dx: -4, dy: -15, w: 12 },
      { dx: -3, dy: -19, w: 13 },
      { dx: -2, dy: -23, w: 13 },
      { dx: -1, dy: -27, w: 13 },
      { dx: 0, dy: -31, w: 13 },
      { dx: 0, dy: -35, w: 13 },
      { dx: -1, dy: -39, w: 12 },
      { dx: 0, dy: -42, w: 10 },
    ];
    for (const s of slices) px(ctx, s.dx - 1, y + s.dy, s.w + 2, 5, C.ink);
    for (const s of slices) {
      px(ctx, s.dx, y + s.dy + 1, s.w, 4, flash ? C.white : C.sausage);
      px(ctx, s.dx + 1, y + s.dy + 1, 3, 4, C.sausageHi);
      px(ctx, s.dx + s.w - 3, y + s.dy + 1, 3, 4, C.sausageDark);
    }
    px(ctx, 1, y - 22, 6, 1, C.grillMark);
    px(ctx, 0, y - 18, 6, 1, C.grillMark);
    px(ctx, 2, y - 45, 5, 4, C.ink);
    px(ctx, 3, y - 44, 3, 2, C.casing);

    // Angry V-brow, slit eyes, wide toothy snarling grin & drool!
    px(ctx, 2, y - 38, 2, 2, C.ink);
    px(ctx, 4, y - 36, 2, 2, C.ink);
    px(ctx, 6, y - 38, 2, 2, C.ink);
    px(ctx, 2, y - 35, 1, 3, C.ink);
    px(ctx, 8, y - 35, 1, 3, C.ink);
    px(ctx, 1, y - 32, 9, 6, C.ink);
    px(ctx, 2, y - 31, 7, 4, C.white);
    px(ctx, 2, y - 29, 7, 1, C.ink);
    px(ctx, 4, y - 31, 1, 4, C.ink);
    px(ctx, 6, y - 31, 1, 4, C.ink);
    px(ctx, 3, y - 25 + (f % 2), 1, 2, C.drool);
    px(ctx, 6, y - 24 - (f % 2), 1, 2, C.drool);

    // Right 3-fingered arm
    px(ctx, 11, y - 29, 6, 3, C.ink);
    px(ctx, 15, y - 28, 3, 9, C.ink);
    px(ctx, 16, y - 27, 1, 7, C.sausageHi);
    px(ctx, 14, y - 19, 5, 3, C.ink);

    // Weapon arm & gleaming curved butcher cleaver!
    const armY = y - 29 + (slash && f === 1 ? -3 : slash && f === 2 ? 3 : 0);
    px(ctx, -12, armY, 12, 3, C.ink);
    px(ctx, -11, armY + 1, 10, 1, C.sausageHi);
    if (slash && f === 2) {
      px(ctx, -25, armY - 4, 14, 7, C.ink);
      px(ctx, -24, armY - 3, 12, 5, C.blade);
      px(ctx, -28, armY - 8, 4, 14, C.bladeHi);
    } else {
      const kx = -15;
      const ky = armY - 12;
      px(ctx, kx + 2, armY - 1, 4, 7, C.ink);
      px(ctx, kx + 3, armY, 2, 5, C.hilt);
      px(ctx, kx - 3, ky, 9, 12, C.ink);
      px(ctx, kx - 1, ky - 2, 7, 14, C.ink);
      px(ctx, kx - 2, ky + 1, 7, 10, C.blade);
      px(ctx, kx, ky - 1, 5, 12, C.blade);
      px(ctx, kx - 2, ky + 1, 2, 9, C.bladeHi);
    }
  });

  blooms.push({
    x: ox + boss.facing * 14,
    y: oy - 32,
    r: slash ? 24 : 15,
    inner: "rgba(220, 248, 255, 0.45)",
    outer: "rgba(220, 248, 255, 0)",
  });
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

export function drawSpringShroom(ctx, sx, sy, bounceTimer, style = "red", blooms = null) {
  const squash = bounceTimer > 0 ? 2 : 0;
  if (style === "steam_vent") {
    const erupt = bounceTimer > 0;
    px(ctx, sx - 9, sy - 5, 18, 5, C.ink);
    px(ctx, sx - 7, sy - 7, 14, 7, C.ink);
    px(ctx, sx - 8, sy - 4, 16, 4, C.volcStoneDark);
    px(ctx, sx - 6, sy - 6, 12, 5, C.volcStoneMid);
    px(ctx, sx - 5, sy - 6, 10, 2, C.volcStoneHi);
    px(ctx, sx - 4, sy - 7, 8, 2, erupt ? C.lavaCore : C.lavaOrange);
    const jetH = erupt ? 20 : 8;
    ctx.save();
    ctx.globalAlpha = erupt ? 0.9 : 0.62;
    px(ctx, sx - 3, sy - 7 - jetH, 6, jetH, C.steamCore);
    px(ctx, sx - 2, sy - 7 - jetH + 2, 4, Math.max(2, jetH - 3), C.steamMid);
    ctx.restore();
    if (blooms) {
      blooms.push({
        x: sx,
        y: sy - 8,
        r: erupt ? 24 : 14,
        inner: "rgba(255, 220, 145, 0.48)",
        outer: "rgba(255, 125, 40, 0)",
      });
    }
    return;
  }
  if (style === "glowshroom") {
    px(ctx, sx - 4, sy - 7 + squash, 8, 7 - squash, C.ink);
    px(ctx, sx - 3, sy - 6 + squash, 6, 6 - squash, C.shroomStem);
    px(ctx, sx - 9, sy - 13 + squash, 18, 7, C.ink);
    px(ctx, sx - 8, sy - 12 + squash, 16, 5, C.shroomViolet);
    px(ctx, sx - 7, sy - 12 + squash, 14, 3, C.shroomTeal);
    px(ctx, sx - 5, sy - 11 + squash, 3, 2, C.shroomHi);
    px(ctx, sx + 1, sy - 12 + squash, 4, 2, C.shroomHi);
    if (blooms) {
      blooms.push({
        x: sx,
        y: sy - 10 + squash,
        r: bounceTimer > 0 ? 22 : 16,
        inner: "rgba(80, 245, 225, 0.5)",
        outer: "rgba(80, 245, 225, 0)",
      });
    }
    return;
  }
  px(ctx, sx - 3, sy - 7 + squash, 6, 7 - squash, C.ink);
  px(ctx, sx - 2, sy - 6 + squash, 4, 6 - squash, "#fff1d6");
  px(ctx, sx - 8, sy - 12 + squash, 16, 6, C.ink);
  px(ctx, sx - 7, sy - 11 + squash, 14, 4, C.capRed);
  px(ctx, sx - 5, sy - 10 + squash, 3, 2, C.white);
  px(ctx, sx + 2, sy - 10 + squash, 3, 2, C.white);
}

export function drawChest(ctx, sx, sy, opened, blooms, style = "wood") {
  const y = Math.round(sy);
  if (style === "clam") {
    // Sunken Giant Clam Chest: scalloped lilac-aqua shell with glowing pearl inside!
    if (opened) {
      // Wide-open upper hinged shell
      px(ctx, sx - 8, y - 16, 17, 7, C.ink);
      px(ctx, sx - 7, y - 15, 15, 5, C.clamShell);
      px(ctx, sx - 6, y - 15, 13, 2, C.clamHi);
      px(ctx, sx - 4, y - 14, 1, 4, C.clamShade);
      px(ctx, sx, y - 14, 1, 4, C.clamShade);
      px(ctx, sx + 4, y - 14, 1, 4, C.clamShade);
      // Lower shell cradle + glowing pearl
      px(ctx, sx - 8, y - 9, 17, 9, C.ink);
      px(ctx, sx - 7, y - 8, 15, 3, "#36254a");
      px(ctx, sx - 3, y - 9, 6, 5, C.ink);
      px(ctx, sx - 2, y - 8, 4, 3, C.clamPearl);
      px(ctx, sx - 1, y - 8, 2, 1, C.white);
      px(ctx, sx - 7, y - 5, 15, 4, C.clamShell);
      px(ctx, sx - 6, y - 4, 13, 2, C.clamShade);
    } else {
      // Closed plump scalloped Sunken Clam (17w x 12h)
      px(ctx, sx - 6, y - 12, 13, 1, C.ink);
      px(ctx, sx - 8, y - 11, 17, 11, C.ink);
      px(ctx, sx - 6, y - 11, 13, 3, C.clamHi);
      px(ctx, sx - 7, y - 8, 15, 4, C.clamShell);
      px(ctx, sx - 7, y - 4, 15, 3, C.clamShade);
      // Scallop ridges & peeking pearl glint
      px(ctx, sx - 4, y - 10, 1, 8, C.ink);
      px(ctx, sx, y - 10, 1, 8, C.ink);
      px(ctx, sx + 4, y - 10, 1, 8, C.ink);
      px(ctx, sx - 7, y - 5, 15, 1, C.ink);
      px(ctx, sx - 2, y - 6, 5, 2, C.clamPearl);
      if (blooms) {
        blooms.push({
          x: sx,
          y: y - 6,
          r: 18,
          inner: "rgba(185, 245, 255, 0.44)",
          outer: "rgba(185, 245, 255, 0)",
        });
      }
    }
    return;
  }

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

    if (blooms) {
      blooms.push({
        x: sx,
        y: y - 7,
        r: 18,
        inner: "rgba(255, 235, 130, 0.38)",
        outer: "rgba(255, 235, 130, 0)",
      });
    }
  }
}

export function drawBubbleVent(ctx, sx, sy, time, blooms, height = 74) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  // Coral chimney nozzle seated on the seafloor
  px(ctx, x - 7, y - 6, 14, 6, C.ink);
  px(ctx, x - 6, y - 5, 12, 5, C.ventRock);
  px(ctx, x - 5, y - 5, 5, 2, C.ventHi);
  px(ctx, x - 4, y - 6, 8, 2, C.ink);
  px(ctx, x - 3, y - 5, 6, 2, C.bubbleEdge);
  px(ctx, x - 2, y - 5, 4, 1, C.bubbleCore);

  // Shimmering rising bubble current column!
  ctx.save();
  ctx.globalAlpha = 0.22;
  px(ctx, x - 6, y - height, 12, height - 5, C.bubbleEdge);
  ctx.restore();

  const count = Math.max(4, Math.floor(height / 14));
  for (let i = 0; i < count; i += 1) {
    const prog = ((time * 1.15 + i / count) % 1);
    const by = Math.round(y - 7 - prog * (height - 8));
    const sway = Math.round(Math.sin(time * 5 + i * 2.1) * 3.5);
    const bx = x + sway;
    const size = i % 2 === 0 ? 4 : 3;
    px(ctx, bx - 1, by - 1, size, size, C.bubbleEdge);
    px(ctx, bx, by, size - 2, size - 2, C.bubbleCore);
    px(ctx, bx, by, 1, 1, C.white);
  }

  if (blooms) {
    blooms.push({
      x,
      y: y - 10,
      r: 22,
      inner: "rgba(130, 240, 255, 0.36)",
      outer: "rgba(130, 240, 255, 0)",
    });
  }
}

export function drawPickup(ctx, p, sx, sy, time, blooms) {
  const bob = Math.round(Math.sin(time * 4.5 + p.x) * 1.5);
  const y = Math.round(sy) + bob;
  if (p.type === "fire_arrows") {
    // Mossy stone pedestal + hovering blazing Fire Arrow upgrade!
    const baseY = Math.round(sy) + 12;
    px(ctx, sx - 9, baseY - 6, 18, 6, C.ink);
    px(ctx, sx - 8, baseY - 5, 16, 4, "#4b594f");
    px(ctx, sx - 7, baseY - 5, 14, 1, C.swMossHi);
    px(ctx, sx - 9, y - 3, 14, 3, C.ink);
    px(ctx, sx - 8, y - 2, 12, 1, C.bowLight);
    px(ctx, sx - 10, y - 3, 3, 4, C.scarf);
    const fH = 5 + (Math.floor(time * 12) % 3);
    px(ctx, sx + 3, y - fH + 1, 5, fH, C.flameOut);
    px(ctx, sx + 4, y - fH + 2, 3, Math.max(2, fH - 2), C.flameMid);
    px(ctx, sx + 4, y - 2, 2, 2, C.flameCore);
    if (blooms) {
      blooms.push({
        x: sx + 4,
        y: y - 2,
        r: 24,
        inner: "rgba(255, 200, 80, 0.72)",
        outer: "rgba(255, 90, 20, 0)",
      });
    }
    return;
  }
  if (p.type === "c4") {
    const blink = Math.floor(time * 5) % 2 === 0;
    px(ctx, sx - 6, y - 8, 12, 9, C.ink);
    px(ctx, sx - 5, y - 7, 10, 7, "#5e754a");
    px(ctx, sx - 4, y - 6, 8, 2, "#a2c27a");
    px(ctx, sx - 5, y - 3, 10, 1, "#2a3322");
    px(ctx, sx - 1, y - 5, 2, 2, blink ? "#ff4438" : "#ffbe4d");
    blooms.push({
      x: sx,
      y: y - 4,
      r: 18,
      inner: blink ? "rgba(255, 110, 75, 0.56)" : "rgba(255, 210, 95, 0.48)",
      outer: "rgba(255, 150, 50, 0)",
    });
    return;
  }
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
    // Locked rune shimmer until Stage Boss is defeated
    px(ctx, sx - 4, y - 15, 8, 2, "#63768c");
    px(ctx, sx - 4, y - 10, 8, 2, "#63768c");
    px(ctx, sx - 1, y - 13, 2, 4, "#ff7aa2");
  }
}

export function drawProjectile(ctx, proj, sx, sy, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  if (proj.kind === "fire_arrow") {
    const dir = proj.vx >= 0 ? 1 : -1;
    // Blazing ember trail behind Fire Arrow!
    px(ctx, x - dir * 8, y + (x % 2 ? -1 : 1), 2, 1, C.flameOut);
    px(ctx, x - dir * 5, y - (x % 2 ? 1 : 0), 2, 2, C.flameMid);
    // Arrow shaft & scarlet fletching
    px(ctx, x - 4, y, 8, 1, C.bowLight);
    px(ctx, x - dir * 4, y - 1, 2, 3, C.scarf);
    // Blazing flame arrowhead
    const tipX = x + (dir > 0 ? 3 : -6);
    px(ctx, tipX, y - 2, 4, 5, C.flameOut);
    px(ctx, tipX + (dir > 0 ? 1 : 0), y - 1, 3, 3, C.flameMid);
    px(ctx, tipX + (dir > 0 ? 1 : 1), y, 2, 1, C.flameCore);
    if (blooms) {
      blooms.push({
        x: tipX + 2,
        y,
        r: 18,
        inner: "rgba(255, 205, 85, 0.78)",
        outer: "rgba(255, 85, 20, 0)",
      });
    }
  } else if (proj.kind === "arrow") {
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
  } else if (proj.kind === "mud_glob") {
    px(ctx, x - 3, y - 2, 6, 4, C.ink);
    px(ctx, x - 2, y - 1, 4, 2, C.swBogHi);
    px(ctx, x - 1, y - 1, 2, 1, C.sporeGlow);
  } else if (proj.kind === "bone_spin") {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((proj.x || 0) * 0.18);
    px(ctx, -4, -1, 8, 2, C.ink);
    px(ctx, -3, -2, 2, 4, C.bone);
    px(ctx, 2, -2, 2, 4, C.bone);
    px(ctx, -2, -1, 4, 2, C.bone);
    ctx.restore();
  } else if (proj.kind === "marsh_orb") {
    px(ctx, x - 3, y - 3, 6, 6, C.ink);
    px(ctx, x - 2, y - 2, 4, 4, C.marshWispOut);
    px(ctx, x - 1, y - 1, 2, 2, C.marshWispCore);
    if (blooms) {
      blooms.push({
        x,
        y,
        r: 16,
        inner: "rgba(73, 214, 139, 0.65)",
        outer: "rgba(73, 214, 139, 0)",
      });
    }
  } else if (proj.kind === "bog_bubble") {
    px(ctx, x - 4, y - 4, 8, 8, C.ink);
    px(ctx, x - 3, y - 3, 6, 6, C.marshWispOut);
    px(ctx, x - 2, y - 2, 3, 3, C.sporeGlow);
    px(ctx, x - 2, y - 2, 1, 1, C.white);
    if (blooms) {
      blooms.push({
        x,
        y,
        r: 18,
        inner: "rgba(169, 255, 104, 0.58)",
        outer: "rgba(73, 214, 139, 0)",
      });
    }
  } else if (proj.kind === "mud_wave") {
    px(ctx, x - 6, y - 8, 12, 8, C.ink);
    px(ctx, x - 5, y - 7, 10, 6, C.swBogWater);
    px(ctx, x - 4, y - 7, 8, 3, C.swBogHi);
    px(ctx, x - 3, y - 8, 6, 2, C.sporeGlow);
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
  } else if (proj.kind === "spore_orb") {
    px(ctx, x - 3, y - 3, 6, 6, C.ink);
    px(ctx, x - 2, y - 2, 4, 4, "#e85d1a");
    px(ctx, x - 1, y - 1, 2, 2, "#ffe28a");
    blooms.push({
      x,
      y,
      r: 16,
      inner: "rgba(255, 165, 50, 0.65)",
      outer: "rgba(255, 90, 20, 0)",
    });
  } else if (proj.kind === "seismic_wave") {
    // Rising golden-cyan uppercut shockwave from Wiggle Worm Phase 2+!
    px(ctx, x - 5, y - 9, 10, 9, C.ink);
    px(ctx, x - 4, y - 8, 8, 7, "#ff9b24");
    px(ctx, x - 3, y - 7, 6, 5, "#ffe28a");
    px(ctx, x - 2, y - 10, 4, 3, "#7ceeff");
    blooms.push({
      x,
      y: y - 5,
      r: 18,
      inner: "rgba(255, 220, 110, 0.68)",
      outer: "rgba(110, 232, 255, 0)",
    });
  } else if (proj.kind === "snowball") {
    const r = proj.large ? 5 : 3;
    px(ctx, x - r, y - r, r * 2, r * 2, C.ink);
    px(ctx, x - r + 1, y - r + 1, r * 2 - 2, r * 2 - 2, C.snowMid);
    px(ctx, x - r + 1, y - r + 1, Math.max(2, r), Math.max(2, r - 1), C.snowBright);
  } else if (proj.kind === "frost_bolt") {
    px(ctx, x - 3, y - 2, 6, 4, C.ink);
    px(ctx, x - 2, y - 1, 4, 2, C.iceBright);
    px(ctx, x - 1, y - 1, 2, 1, C.white);
    blooms.push({
      x,
      y,
      r: 16,
      inner: "rgba(108, 247, 200, 0.65)",
      outer: "rgba(71, 196, 235, 0)",
    });
  } else if (proj.kind === "icicle_spear") {
    px(ctx, x - 2, y - 5, 4, 10, C.ink);
    px(ctx, x - 1, y - 4, 2, 8, C.iceBright);
    px(ctx, x, y - 3, 1, 7, C.white);
    blooms.push({
      x,
      y,
      r: 14,
      inner: "rgba(139, 238, 255, 0.65)",
      outer: "rgba(71, 196, 235, 0)",
    });
  } else if (proj.kind === "ice_wave") {
    px(ctx, x - 6, y - 10, 12, 10, C.ink);
    px(ctx, x - 5, y - 9, 10, 8, C.iceMid);
    px(ctx, x - 4, y - 8, 8, 5, C.iceBright);
    px(ctx, x - 2, y - 11, 4, 4, C.auroraMint);
    px(ctx, x - 1, y - 10, 2, 2, C.white);
    blooms.push({
      x,
      y: y - 5,
      r: 20,
      inner: "rgba(108, 247, 200, 0.7)",
      outer: "rgba(71, 196, 235, 0)",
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
  } else if (proj.kind === "acid") {
    px(ctx, x - 2, y - 2, 5, 4, C.ink);
    px(ctx, x - 1, y - 1, 3, 2, C.acidGlow);
    px(ctx, x, y - 1, 1, 1, C.white);
    blooms.push({
      x,
      y,
      r: 14,
      inner: "rgba(165, 255, 110, 0.72)",
      outer: "rgba(165, 255, 110, 0)",
    });
  } else if (proj.kind === "cleaver") {
    const rot = Math.floor((proj.life || 0) * 20) % 2;
    if (rot === 0) {
      px(ctx, x - 4, y - 2, 9, 5, C.ink);
      px(ctx, x - 3, y - 1, 7, 3, C.bladeHi);
    } else {
      px(ctx, x - 2, y - 4, 5, 9, C.ink);
      px(ctx, x - 1, y - 3, 3, 7, C.bladeHi);
    }
    blooms.push({
      x,
      y,
      r: 14,
      inner: "rgba(220, 248, 255, 0.65)",
      outer: "rgba(220, 248, 255, 0)",
    });
  } else if (proj.kind === "zap") {
    // Crackling yellow-cyan electric orb fired by Zap the Barnacle!
    const zig = Math.floor((proj.life || 0) * 18) % 2;
    px(ctx, x - 3, y - 3, 7, 7, C.ink);
    px(ctx, x - 2, y - 2, 5, 5, C.zapBolt);
    px(ctx, x - 1, y - 1, 3, 3, C.zapArc);
    px(ctx, x - 4 + zig, y - 1, 2, 1, C.zapBolt);
    px(ctx, x + 3 - zig, y + 1, 2, 1, C.zapArc);
    px(ctx, x, y, 1, 1, C.white);
    blooms.push({
      x,
      y,
      r: 20,
      inner: "rgba(120, 245, 255, 0.72)",
      outer: "rgba(255, 235, 90, 0)",
    });
  } else if (proj.kind === "fireball") {
    px(ctx, x - 3, y - 3, 6, 6, C.lavaRed);
    px(ctx, x - 2, y - 2, 4, 4, C.lavaOrange);
    px(ctx, x - 1, y - 1, 2, 2, C.lavaCore);
    blooms.push({
      x,
      y,
      r: 15,
      inner: "rgba(255, 165, 45, 0.6)",
      outer: "rgba(255, 70, 15, 0)",
    });
  } else if (proj.kind === "lava_boulder") {
    drawCrackedVolcanoBoulder(ctx, x, y, 5, 5, false, true);
    blooms.push({
      x,
      y,
      r: 18,
      inner: "rgba(255, 150, 40, 0.55)",
      outer: "rgba(255, 65, 15, 0)",
    });
  } else if (proj.kind === "quake_wave") {
    px(ctx, x - 5, y - 6, 10, 6, C.ink);
    px(ctx, x - 4, y - 5, 8, 5, C.lavaOrange);
    px(ctx, x - 3, y - 4, 6, 3, C.lavaGold);
    px(ctx, x - 2, y - 7, 4, 3, C.lavaCore);
    blooms.push({
      x,
      y: y - 3,
      r: 18,
      inner: "rgba(255, 190, 70, 0.68)",
      outer: "rgba(255, 85, 20, 0)",
    });
  }
}

export function drawSceneryProp(ctx, prop, sx, sy) {
  const y = Math.round(sy);
  if (prop.kind === "skull_sign") {
    // Skull & crossbones trap warning sign next to the Trap Elevator!
    px(ctx, sx - 1, y - 14, 3, 14, C.ink);
    px(ctx, sx, y - 14, 1, 14, "#8c5734");
    px(ctx, sx - 9, y - 28, 18, 16, C.ink);
    px(ctx, sx - 8, y - 27, 16, 14, "#4a2c1b");
    px(ctx, sx - 7, y - 26, 14, 12, "#6b3f24");
    // Crossbones
    px(ctx, sx - 5, y - 17, 10, 1, C.white);
    px(ctx, sx - 4, y - 19, 2, 5, C.white);
    px(ctx, sx + 2, y - 19, 2, 5, C.white);
    // Crisp pixel skull
    px(ctx, sx - 4, y - 24, 8, 6, C.white);
    px(ctx, sx - 3, y - 22, 2, 2, C.ink);
    px(ctx, sx + 1, y - 22, 2, 2, C.ink);
    // Red warning arrow pointing right toward Trap Elevator
    px(ctx, sx + 10, y - 21, 5, 2, "#ff5c5c");
    px(ctx, sx + 13, y - 23, 2, 6, "#ff5c5c");
    return;
  }
  if (prop.kind === "volcano_rock") {
    px(ctx, sx - 7, y - 9, 14, 9, C.ink);
    px(ctx, sx - 6, y - 8, 12, 8, C.volcStoneDark);
    px(ctx, sx - 5, y - 8, 9, 4, C.volcStoneMid);
    px(ctx, sx - 3, y - 5, 4, 1, C.lavaOrange);
    px(ctx, sx + 1, y - 3, 3, 1, C.lavaRed);
    return;
  }
  if (prop.kind === "tree") {
    px(ctx, sx - 3, y - 16, 6, 16, C.barkDark);
    px(ctx, sx - 2, y - 16, 3, 16, C.bark);
    px(ctx, sx - 11, y - 30, 22, 14, "#2f7a44");
    px(ctx, sx - 9, y - 34, 18, 12, "#46a85c");
    px(ctx, sx - 6, y - 34, 10, 5, "#7be07e");
  } else if (prop.kind === "forest_tree") {
    px(ctx, sx - 4, y - 26, 8, 26, "#3b2317");
    px(ctx, sx - 3, y - 26, 3, 26, "#5c3926");
    px(ctx, sx - 14, y - 44, 28, 20, "#174233");
    px(ctx, sx - 11, y - 50, 22, 16, "#226147");
    px(ctx, sx - 8, y - 50, 12, 6, "#3ca370");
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
  } else if (prop.kind === "kelp") {
    // Swaying ribbon sea-kelp frond anchored to seafloor
    const h = prop.variant === 1 ? 26 : 18;
    for (let i = 0; i < h; i += 3) {
      const sw = ((i / 3) % 2 === 0) ? 0 : 1;
      px(ctx, sx - 1 + sw, y - i - 3, 3, 3, i > h - 6 ? "#42d99b" : "#1f9975");
      if (i % 6 === 0) px(ctx, sx + 2 + sw, y - i - 2, 2, 2, "#2cb588");
    }
  } else if (prop.kind === "coral_fan") {
    // Vibrant reef coral fan cluster
    const col = prop.variant === 1 ? "#ff7d9e" : "#ff9b5e";
    const hi = prop.variant === 1 ? "#ffc4d6" : "#ffd6a8";
    px(ctx, sx - 1, y - 5, 2, 5, "#87324e");
    px(ctx, sx - 5, y - 9, 3, 5, col);
    px(ctx, sx - 2, y - 11, 4, 7, col);
    px(ctx, sx + 2, y - 8, 3, 4, col);
    px(ctx, sx - 4, y - 9, 2, 2, hi);
    px(ctx, sx - 1, y - 11, 2, 2, hi);
    px(ctx, sx + 2, y - 8, 2, 1, hi);
  }
}

/* ==================== TEMPLE, WOOD ARENA, SECRET ROOM, WATER & SPIKES ==================== */

export function drawTempleBackdrop(ctx, zone, camX, camY, time, blooms) {
  const sx = Math.round(zone.x - camX);
  const sy = Math.round(zone.y - camY);
  const w = zone.w;
  const h = zone.h;

  if (zone.style === "moss_ruins") {
    // Dreary ancient moss-covered stone ruins interior for Snapping Turtle Miniboss!
    px(ctx, sx + 6, sy + 10, w - 12, h - 10, "#14211c");
    px(ctx, sx + 12, sy + 14, w - 24, h - 14, "#1d2f27");
    ctx.fillStyle = "#101a16";
    for (let row = 0; row < h - 14; row += 10) {
      ctx.fillRect(sx + 12, sy + 14 + row, w - 24, 1);
      const off = (row / 10) % 2 === 0 ? 0 : 8;
      for (let col = off; col < w - 24; col += 16) {
        ctx.fillRect(sx + 12 + col, sy + 14 + row, 1, 10);
      }
    }
    // Draped mossy vines & dim swamp-gas braziers
    for (let vx = 22; vx < w - 22; vx += 28) {
      const vh = 8 + (vx % 14);
      px(ctx, sx + vx, sy + 10, 2, vh, C.swMossMid);
      px(ctx, sx + vx + 1, sy + 10, 1, Math.max(3, vh - 4), C.swMossHi);
    }
    const flicker = Math.floor(time * 7) % 2;
    for (const bxOff of [54, w - 54]) {
      const tx = sx + bxOff;
      const ty = sy + 34;
      px(ctx, tx - 2, ty + 2, 5, 6, C.ink);
      px(ctx, tx - 1, ty + 3, 3, 4, C.swBarkMid);
      px(ctx, tx - 2, ty - 2 - flicker, 5, 4 + flicker, C.marshWispOut);
      px(ctx, tx - 1, ty - 1 - flicker, 3, 2, C.marshWispCore);
      if (blooms) {
        blooms.push({
          x: tx,
          y: ty,
          r: 28,
          inner: "rgba(110, 235, 165, 0.36)",
          outer: "rgba(73, 214, 139, 0)",
        });
      }
    }
    return;
  }

  if (zone.style === "lava_brick") {
    // Enclosed Lava Brick Miniboss Arena interior with glowing magma sconces!
    px(ctx, sx + 6, sy + 12, w - 12, h - 12, "#210e12");
    px(ctx, sx + 12, sy + 16, w - 24, h - 16, "#2c1419");
    ctx.fillStyle = "#190a0d";
    for (let row = 0; row < h - 16; row += 10) {
      ctx.fillRect(sx + 12, sy + 16 + row, w - 24, 1);
    }
    const flicker = Math.floor(time * 9) % 2;
    for (let bx = 36; bx < w - 36; bx += 54) {
      const tx = sx + bx;
      const ty = sy + 36;
      px(ctx, tx - 2, sy + 16, 4, h - 22, "#3a1a1f");
      px(ctx, tx - 2, ty - 2 - flicker, 5, 4 + flicker, C.lavaOrange);
      px(ctx, tx - 1, ty - 1 - flicker, 3, 2, C.lavaCore);
      blooms.push({
        x: tx,
        y: ty,
        r: 26,
        inner: "rgba(255, 145, 45, 0.36)",
        outer: "rgba(255, 80, 20, 0)",
      });
    }
    return;
  }

  if (zone.style === "ocean") {
    // Deep sunken coral sanctuary backdrop for Zap the Barnacle!
    px(ctx, sx + 6, sy + 6, w - 12, h - 12, "#0b2a42");
    px(ctx, sx + 12, sy + 12, w - 24, h - 24, "#103957");
    // Carved sunken reef arches & softly pulsing sea-crystals
    ctx.fillStyle = "#082033";
    for (let col = 24; col < w - 24; col += 34) {
      ctx.fillRect(sx + col, sy + 14, 6, h - 26);
    }
    const pulse = 0.72 + Math.sin(time * 3.2) * 0.22;
    for (const cxOff of [42, w - 42]) {
      const lx = sx + cxOff;
      const ly = sy + 28;
      px(ctx, lx - 2, ly - 4, 5, 8, C.ink);
      px(ctx, lx - 1, ly - 3, 3, 6, C.zapArc);
      px(ctx, lx, ly - 2, 1, 3, C.white);
      blooms.push({
        x: lx,
        y: ly,
        r: 32,
        inner: `rgba(110, 240, 255, ${0.42 * pulse})`,
        outer: "rgba(110, 240, 255, 0)",
      });
    }
    return;
  }

  if (zone.style === "wood") {
    // Cozy shadowed timber/log fort interior for Stage 2's King Acid Spitter Miniboss!
    px(ctx, sx + 6, sy + 14, w - 12, h - 14, "#261812");
    px(ctx, sx + 12, sy + 18, w - 24, h - 18, "#362218");
    ctx.fillStyle = "#1f130d";
    for (let col = 0; col < w - 24; col += 12) {
      ctx.fillRect(sx + 12 + col, sy + 18, 1, h - 18);
    }
    for (let row = 16; row < h - 18; row += 22) {
      ctx.fillRect(sx + 12, sy + 18 + row, w - 24, 2);
    }
    // Hanging emerald-gold forest lanterns inside the wooden arena!
    const flicker = Math.floor(time * 7) % 2;
    for (const txOff of [72, w - 58]) {
      const tx = sx + txOff;
      const ty = sy + 32;
      px(ctx, tx, sy + 18, 1, 14, C.ink);
      px(ctx, tx - 3, ty, 7, 8, C.ink);
      px(ctx, tx - 2, ty + 1, 5, 6, flicker === 0 ? "#8cf5b8" : "#ffe680");
      blooms.push({
        x: tx,
        y: ty + 4,
        r: 32,
        inner: "rgba(155, 250, 175, 0.45)",
        outer: "rgba(155, 250, 175, 0)",
      });
    }
    return;
  }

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
  if (room.style === "volcano") {
    px(ctx, sx, sy, room.w, room.h, "#180d12");
    px(ctx, sx + 3, sy + 3, room.w - 6, room.h - 4, "#24131a");
    for (let rx = 10; rx < room.w - 10; rx += 18) {
      px(ctx, sx + rx, sy + 14, 6, 2, "#452229");
      px(ctx, sx + rx + 4, sy + 28, 8, 2, "#452229");
    }
    const pulse = 0.8 + Math.sin(time * 3.2) * 0.2;
    blooms.push({
      x: sx + 28,
      y: sy + room.h - 14,
      r: 32,
      inner: `rgba(255, 195, 95, ${0.42 * pulse})`,
      outer: "rgba(255, 140, 40, 0)",
    });
    return;
  }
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

  if (block.style === "moss_ground") {
    // Dreary olive-peat bog earth topped with lush wet swamp moss!
    px(ctx, x, y, w, h, C.swMudDark);
    px(ctx, x, y + 4, w, Math.min(12, Math.max(0, h - 4)), C.swMudMid);
    for (let cx = 6; cx < w - 6; cx += 18) {
      if (h > 14) {
        px(ctx, x + cx, y + 10, 6, 2, "#2c362a");
      }
    }
    px(ctx, x, y, w, Math.min(4, h), C.swMossMid);
    px(ctx, x, y, w, Math.min(2, h), C.swMossHi);
    for (let tx = 4; tx < w - 4; tx += 10) {
      px(ctx, x + tx, y + 4, 4, 2, C.swMossDark);
    }
    return;
  }

  if (block.style === "moss_brick") {
    // Ancient mossy swamp ruins masonry blocks (Snapping Turtle arena!)
    px(ctx, x, y, w, h, "#2c3d32");
    px(ctx, x, y, w, Math.min(3, h), C.swMossHi);
    px(ctx, x, y + Math.max(0, h - 2), w, Math.min(2, h), "#1b2620");
    ctx.fillStyle = "#19241e";
    for (let row = 0; row < h; row += 8) {
      ctx.fillRect(x, y + row, w, 1);
      const off = (row / 8) % 2 === 0 ? 0 : 7;
      for (let col = off; col < w; col += 14) {
        ctx.fillRect(x + col, y + row, 1, Math.min(8, h - row));
      }
    }
    for (let mx = 4; mx < w - 6; mx += 16) {
      px(ctx, x + mx, y, 6, 3, C.swMossMid);
      px(ctx, x + mx + 1, y, 3, 1, C.swMossHi);
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    return;
  }

  if (block.style === "snow_ground" || block.style === "snow_vault_floor" || block.style === "ice_ceiling") {
    if (block.style === "ice_ceiling") {
      px(ctx, x, y, w, h, C.iceDeep);
      px(ctx, x, y + Math.max(0, h - 4), w, 4, C.iceDark);
      px(ctx, x, y + Math.max(0, h - 2), w, 2, C.iceBright);
      return;
    }
    // Deep alpine granite base + fluffy draped snow top (or warm crystal rock in hot-spring vault!)
    px(ctx, x, y, w, h, "#203047");
    px(ctx, x, y + 5, w, Math.min(10, Math.max(0, h - 5)), "#324969");
    for (let cx = 8; cx < w - 6; cx += 22) {
      if (h > 14) {
        px(ctx, x + cx, y + 10, 8, 2, "#45648c");
      }
    }
    if (block.style === "snow_ground") {
      px(ctx, x, y, w, Math.min(5, h), C.snowMid);
      px(ctx, x, y, w, Math.min(2, h), C.snowBright);
      // Tiny hanging snow-lip tufts along edge
      for (let tx = 4; tx < w - 4; tx += 12) {
        px(ctx, x + tx, y + 5, 5, 1, C.snowShade);
      }
    } else {
      px(ctx, x, y, w, Math.min(4, h), "#46658a");
      px(ctx, x, y, w, Math.min(1, h), "#7ca3cc");
    }
    return;
  }

  if (block.style === "mine_rock" || block.style === "mine_boss" || block.style === "mine_sealed") {
    const isBoss = block.style === "mine_boss";
    const isSealed = block.style === "mine_sealed";
    px(ctx, x, y, w, h, isSealed ? "#2b1624" : "#1d1b26");
    px(ctx, x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2), isSealed ? "#3f2033" : isBoss ? "#2e2438" : "#2c293a");
    px(ctx, x, y, w, Math.min(3, h), isBoss ? "#705380" : isSealed ? "#7a3b52" : "#554f6b");
    px(ctx, x, y, w, 1, isBoss ? "#a47eb8" : "#767091");
    // Subtle dark mine brick seams & occasional glowing ore / fungal veins
    ctx.fillStyle = "#16141f";
    for (let row = 8; row < h - 2; row += 10) {
      ctx.fillRect(x + 1, y + row, Math.max(0, w - 2), 1);
    }
    for (let col = 12; col < w - 4; col += 24) {
      if (h > 8) {
        px(ctx, x + col, y + 5, 4, 2, isBoss || col % 48 === 12 ? "#e85d1a" : "#ffbe4d");
      }
    }
    if (isSealed && h > 16) {
      // Heavy iron-riveted boss barrier bands so it clearly reads as unbreakable sealed stone
      for (let ry = 8; ry < h - 6; ry += 16) {
        px(ctx, x + 1, y + ry, Math.max(0, w - 2), 3, "#1a1721");
        px(ctx, x + 3, y + ry + 1, 2, 1, "#ff9b24");
      }
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    return;
  }

  if (block.style === "lava_brick") {
    px(ctx, x, y, w, h, "#451919");
    for (let ry = 0; ry < h; ry += 6) {
      const off = (ry / 6) % 2 === 0 ? 0 : 6;
      for (let rx = -off; rx < w; rx += 12) {
        const bx = Math.max(0, rx);
        const bw = Math.min(10, w - bx);
        if (bw > 1) {
          px(ctx, x + bx, y + ry + 1, bw, Math.min(4, h - ry - 1), "#702822");
          px(ctx, x + bx, y + ry + 1, bw, 1, "#9e3b2e");
        }
      }
      if (ry > 0 && ry < h - 1) {
        px(ctx, x + 1, y + ry, w - 2, 1, "#b83c1c");
      }
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    return;
  }
  if (block.style === "volcanic_rock" || block.style === "underground_basalt") {
    px(ctx, x, y, w, h, "#24191c");
    px(ctx, x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2), "#3d2c30");
    px(ctx, x, y, w, Math.min(3, h), "#75575d");
    for (let cx = 6; cx < w - 6; cx += 18) {
      if (h > 8) {
        px(ctx, x + cx, y + 6, 4, 1, C.lavaRed);
        px(ctx, x + cx + 1, y + 6, 2, 1, C.lavaOrange);
      }
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    return;
  }
  if (block.style === "boss_obsidian") {
    px(ctx, x, y, w, h, "#1d141a");
    px(ctx, x, y, w, 3, "#543b4a");
    px(ctx, x, y + 3, w, 1, C.lavaOrange);
    ctx.fillStyle = "#2b1d26";
    for (let col = 0; col < w; col += 18) {
      ctx.fillRect(x + col, y + 4, 1, Math.max(0, h - 4));
    }
    px(ctx, x, y, w, 1, C.ink);
    return;
  }

  if (block.style === "coral_rock") {
    // Deep oceanic coral-limestone reef cave rock with bright aqua crust & organic pockets!
    px(ctx, x, y, w, h, "#1e4b63");
    px(ctx, x, y, w, 2, "#3a89a8");
    px(ctx, x, y + h - 2, w, 2, "#112e42");
    // Subtle organic reef limestone texture
    ctx.fillStyle = "#153a50";
    for (let py = 4; py < h - 3; py += 8) {
      const off = (py % 16 === 4) ? 3 : 9;
      for (let px2 = off; px2 < w - 4; px2 += 14) {
        ctx.fillRect(x + px2, y + py, 4, 2);
      }
    }
    // Occasional tiny pink/teal coral crust accents along top rim
    for (let cx = 6; cx < w - 8; cx += 28) {
      px(ctx, x + cx, y, 5, 2, (cx % 56 === 6) ? "#59d4c0" : "#e87898");
    }
    ctx.strokeStyle = "#0a1c2b";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  } else if (block.style === "temple_brick") {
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
  } else if (block.style === "forest_wood") {
    // Timber log walls & roof for the Forest Wooden Miniboss Arena!
    px(ctx, x, y, w, h, "#704326");
    px(ctx, x, y, w, 2, "#a86d42");
    px(ctx, x, y + h - 2, w, 2, "#472916");
    ctx.fillStyle = "#3d2312";
    if (w >= h) {
      for (let row = 5; row < h; row += 6) ctx.fillRect(x, y + row, w, 1);
      for (let col = 16; col < w; col += 24) ctx.fillRect(x + col, y, 1, h);
    } else {
      for (let col = 5; col < w; col += 5) ctx.fillRect(x + col, y, 1, h);
      for (let row = 14; row < h; row += 18) ctx.fillRect(x, y + row, w, 1);
    }
    for (let mx = 4; mx < w - 8; mx += 20) {
      px(ctx, x + mx, y, 6, 2, "#359457");
      px(ctx, x + mx + 1, y, 3, 1, "#62d482");
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  } else if (block.style === "forest_cliff" || block.style === "forest_boss") {
    // Deep woodland earth & mossy forest cliff / tall climbing tower!
    px(ctx, x, y, w, h, "#453027");
    px(ctx, x, y, w, 4, "#2d8a52");
    px(ctx, x, y, w, 1, "#66e08c");
    px(ctx, x, y + 4, w, 1, "#1a4f32");
    for (let py = 8; py < h - 4; py += 12) {
      for (let px2 = (py % 24 === 8 ? 4 : 10); px2 < w - 5; px2 += 14) {
        px(ctx, x + px2, y + py, 4, 2, "#2f1f18");
      }
    }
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

export function drawWaterZone(ctx, water, sx, sy, time, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(water.w);
  const h = Math.round(water.h);

  if (water.style === "bog") {
    // Murky dreary deep swamp bog pit with bubbling olive-green marsh film!
    px(ctx, x, y + 2, w, Math.max(4, h - 2), "#1b3329");
    px(ctx, x, y + 6, w, Math.max(2, h - 6), "#11211b");
    px(ctx, x, y + 1, w, 3, C.swBogWater);
    const shift = Math.floor(time * 4) % 8;
    for (let wx = 0; wx < w; wx += 8) {
      const waveY = ((wx + shift) % 16 < 8) ? 0 : 1;
      px(ctx, x + wx, y + waveY, Math.min(6, w - wx), 2, C.swBogHi);
      if ((wx / 8) % 2 === 0) {
        px(ctx, x + wx + 1, y + waveY, Math.min(3, Math.max(0, w - wx - 1)), 1, C.swMossHi);
      }
    }
    // Slow popping swamp gas bubbles
    for (let bx = 8; bx < w - 8; bx += 22) {
      const phase = (time * 0.8 + bx * 0.05) % 1;
      if (phase < 0.65) {
        px(ctx, x + bx, y + 3 - Math.round(phase * 3), 2, 2, C.sporeGlow);
      }
    }
    if (blooms) {
      blooms.push({
        x: x + w / 2,
        y: y + 3,
        r: Math.min(26, Math.max(14, w * 0.35)),
        inner: "rgba(110, 185, 115, 0.2)",
        outer: "rgba(70, 130, 80, 0)",
      });
    }
    return;
  }

  // Shimmering deep forest creek/pond water with animated foam wave crest!
  px(ctx, x, y + 2, w, Math.max(4, h - 2), "#1a567d");
  px(ctx, x, y + 5, w, Math.max(2, h - 5), "#123b59");
  px(ctx, x, y + 1, w, 3, "#2e8bc2");

  // Animated wavy surface ripples & foam glints
  const shift = Math.floor(time * 8) % 8;
  for (let wx = 0; wx < w; wx += 8) {
    const waveY = ((wx + shift) % 16 < 8) ? 0 : 1;
    px(ctx, x + wx, y + waveY, Math.min(6, w - wx), 2, "#59c4f2");
    px(ctx, x + wx + 1, y + waveY, Math.min(3, Math.max(0, w - wx - 1)), 1, "#cff6ff");
  }
  for (let wx = 4; wx < w - 6; wx += 14) {
    const subX = x + ((wx + shift) % Math.max(1, w - 4));
    px(ctx, subX, y + 6, 4, 1, "#3aa3d6");
  }

  if (blooms) {
    blooms.push({
      x: x + w / 2,
      y: y + 3,
      r: Math.min(28, Math.max(14, w * 0.4)),
      inner: "rgba(90, 210, 255, 0.24)",
      outer: "rgba(90, 210, 255, 0)",
    });
  }
}

export function drawGhostBlock(ctx, gb, sx, sy, time, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(gb.w);
  const h = Math.round(gb.h);
  const pulse = 0.42 + Math.sin(time * 3.8) * 0.14;

  // Distinct partly see-through shimmering spirit/coral block!
  ctx.save();
  ctx.globalAlpha = pulse;
  px(ctx, x, y, w, Math.min(3, h), "#7cf5cb");
  if (h > 3) px(ctx, x, y + 3, w, h - 3, "#4e8a7d");
  // Subtle translucent checker gaps so players notice it's see-through!
  ctx.fillStyle = "#d9fff4";
  for (let gy = 1; gy < h - 1; gy += 6) {
    for (let i = 2; i < w - 2; i += 4) {
      ctx.fillRect(x + i, y + gy, 2, 1);
      if (gy + 3 < h) ctx.fillRect(x + i + 1, y + gy + 3, 1, 2);
    }
  }
  ctx.restore();

  if (blooms) {
    blooms.push({
      x: x + w / 2,
      y: y + Math.min(h / 2, 12),
      r: 18,
      inner: "rgba(124, 245, 203, 0.34)",
      outer: "rgba(124, 245, 203, 0)",
    });
  }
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
  const isWood = door.style === "wood";
  const isCoral = door.style === "coral";
  const isLavaBrick = door.style === "lava_brick";
  const isMineIron = door.style === "mine_iron";
  const isMossGate = door.style === "moss_gate";
  const outer = isMossGate ? "#19261f" : isMineIron ? "#1c1f29" : isLavaBrick ? "#361212" : isCoral ? "#153d54" : isWood ? "#472916" : "#4f4a45";
  const mid = isMossGate ? "#35543e" : isMineIron ? "#434b5e" : isLavaBrick ? "#702822" : isCoral ? "#286e8c" : isWood ? "#7d4a28" : "#7a6f64";
  const inner = isMossGate ? "#22382b" : isMineIron ? "#2b3140" : isLavaBrick ? "#4f1b19" : isCoral ? "#1b506b" : isWood ? "#5c341b" : "#595048";

  px(ctx, x, y, door.w, drawH, outer);
  px(ctx, x + 1, y + 1, door.w - 2, Math.max(0, drawH - 2), mid);
  px(ctx, x + 3, y + 2, door.w - 6, Math.max(0, drawH - 4), inner);
  if (isMossGate && drawH > 8) {
    for (let by = y + 4; by < y + drawH - 3; by += 6) {
      px(ctx, x + 2, by, door.w - 4, 1, C.swMossHi);
    }
  } else if (isMineIron && drawH > 8) {
    for (let by = y + 4; by < y + drawH - 3; by += 6) {
      px(ctx, x + 2, by, door.w - 4, 1, "#ff9b24");
    }
  } else if (isCoral && drawH > 8) {
    // Sea-iron horizontal lock bars
    for (let by = y + 4; by < y + drawH - 3; by += 6) {
      px(ctx, x + 2, by, door.w - 4, 1, "#62d4e8");
    }
  } else if (isLavaBrick && drawH > 8) {
    for (let by = y + 4; by < y + drawH - 3; by += 6) {
      px(ctx, x + 2, by, door.w - 4, 1, C.lavaOrange);
    }
  }
  // Glowing golden/cyan/lava/emerald lock seal in center while closed
  if (!door.open && drawH > 12) {
    const cy = y + Math.floor(drawH / 2) - 2;
    const lx = x + Math.max(1, Math.floor((door.w - 6) / 2));
    px(ctx, lx, cy, Math.min(6, door.w - 2), 5, C.ink);
    px(
      ctx,
      lx + 1,
      cy + 1,
      Math.max(2, Math.min(4, door.w - 4)),
      3,
      isMossGate ? C.sporeGlow : isMineIron ? "#ffe28a" : isLavaBrick ? C.lavaGold : isCoral ? C.zapArc : C.gold,
    );
    if (blooms) {
      blooms.push({
        x: x + door.w / 2,
        y: cy + 2,
        r: 14,
        inner: isMossGate
          ? "rgba(169, 255, 104, 0.48)"
          : isMineIron || isLavaBrick
            ? "rgba(255, 165, 50, 0.52)"
            : isCoral
              ? "rgba(110, 240, 255, 0.5)"
              : "rgba(255, 215, 100, 0.42)",
        outer: "rgba(255, 165, 50, 0)",
      });
    }
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, door.w - 1, drawH - 1);
}

export function drawLavaZone(ctx, lava, sx, sy, time, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(lava.w);
  const h = Math.round(lava.h);

  px(ctx, x, y + 2, w, Math.max(4, h - 2), C.lavaDeep);
  px(ctx, x, y + 1, w, 6, C.lavaRed);
  px(ctx, x, y, w, 3, C.lavaOrange);

  const shift = Math.floor(time * 7);
  for (let lx = 0; lx < w; lx += 6) {
    const wave = Math.round(Math.sin(time * 5 + (lava.x + lx) * 0.25));
    px(ctx, x + lx, y + wave, Math.min(4, w - lx), 2, C.lavaGold);
    if ((lx + shift) % 12 === 0 && lx + 2 < w) {
      px(ctx, x + lx + 1, y - 2, 2, 2, C.lavaCore);
    }
  }

  if (blooms) {
    blooms.push({
      x: x + w / 2,
      y: y + 2,
      r: Math.min(34, Math.max(16, w * 0.45)),
      inner: "rgba(255, 120, 30, 0.36)",
      outer: "rgba(255, 65, 15, 0)",
    });
  }
}

export function drawLadder(ctx, ladder, sx, topSy, bottomSy) {
  const x = Math.round(sx);
  const top = Math.round(topSy);
  const bot = Math.round(bottomSy);
  const w = Math.round(ladder.w || 12);
  const h = Math.max(4, bot - top);

  // Iron & volcanic timber side rails
  px(ctx, x, top, 3, h, C.ink);
  px(ctx, x + 1, top, 1, h, C.ladderHi);
  px(ctx, x + w - 3, top, 3, h, C.ink);
  px(ctx, x + w - 2, top, 1, h, C.ladderHi);

  // Horizontal rungs every 6px
  for (let ry = top + 3; ry < bot - 1; ry += 6) {
    px(ctx, x + 2, ry, w - 4, 2, C.ink);
    px(ctx, x + 2, ry, w - 4, 1, C.ladderMid);
    px(ctx, x + 3, ry, Math.max(1, w - 6), 1, C.ladderHi);
  }
}

export function drawFallingLavaRock(ctx, rock, sx, sy, floorSy, time, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  if (rock.shatterTimer > 0) {
    const sp = 1 - rock.shatterTimer / 0.35;
    for (const [dx, dy] of [[-1, -1], [-0.4, -1.4], [0.5, -1.3], [1, -0.9]]) {
      const fx = x + dx * sp * 14;
      const fy = y + dy * sp * 11 + sp * sp * 10;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - sp);
      px(ctx, fx - 1, fy - 1, 3, 3, sp < 0.45 ? C.lavaCore : C.lavaOrange);
      ctx.restore();
    }
    return;
  }

  // Ground warning shimmer when rock is nearing impact
  const dist = floorSy - y;
  if (dist > 0 && dist < 72) {
    ctx.save();
    ctx.globalAlpha = 0.22 + (1 - dist / 72) * 0.5;
    px(ctx, x - 5, Math.round(floorSy) - 2, 10, 2, C.lavaGold);
    ctx.restore();
  }

  // Trailing sparks above slowly falling volcanic meteor
  const wig = Math.round(Math.sin(time * 12 + rock.x) * 1.5);
  px(ctx, x + wig - 1, y - 8, 2, 2, C.lavaRed);
  px(ctx, x - wig, y - 5, 2, 2, C.lavaGold);

  drawCrackedVolcanoBoulder(ctx, x, y, 4, 4, false, true);
  if (blooms) {
    blooms.push({
      x,
      y,
      r: 14,
      inner: "rgba(255, 160, 40, 0.54)",
      outer: "rgba(255, 65, 15, 0)",
    });
  }
}

export function drawSpikes(ctx, sp, sx, sy, time = 0, blooms = null) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const toothW = 6;
  const count = Math.max(1, Math.floor(sp.w / toothW));
  const isGhost = Boolean(sp.ghost);

  if (sp.ceiling) {
    // Downward-pointing ceiling spikes (used at the top of the Trap Elevator shaft!)
    for (let i = 0; i < count; i += 1) {
      const tx = x + i * toothW;
      px(ctx, tx, y, 6, 3, C.ink);
      px(ctx, tx + 1, y + 3, 4, 3, C.ink);
      px(ctx, tx + 2, y + 6, 2, 3, C.ink);
      px(ctx, tx + 1, y, 4, 3, "#d94545");
      px(ctx, tx + 2, y + 3, 2, 3, "#ff8f8f");
      px(ctx, tx + 2, y + 6, 1, 2, C.white);
    }
    return;
  }

  if (isGhost) {
    // Translucent shimmering cyan-mint Ghost Spikes (harmless illusion matching sketch!)
    ctx.save();
    ctx.globalAlpha = 0.46 + Math.sin(time * 4.2) * 0.16;
    for (let i = 0; i < count; i += 1) {
      const tx = x + i * toothW;
      px(ctx, tx, y - 2, 6, 2, "#2a7570");
      px(ctx, tx + 1, y - 4, 4, 2, "#4ec4b5");
      px(ctx, tx + 2, y - 6, 2, 2, "#8cf7e6");
      px(ctx, tx + 2, y - 5, 1, 1, "#e8fffb");
    }
    ctx.restore();
    if (blooms) {
      blooms.push({
        x: x + sp.w / 2,
        y: y - 3,
        r: 14,
        inner: "rgba(124, 245, 203, 0.28)",
        outer: "rgba(124, 245, 203, 0)",
      });
    }
    return;
  }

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

/**
 * Draws Stage 5 Breakable Mineable Walls (with FULL-WALL cracks spanning top-to-bottom
 * and left-to-right!) AND C4 Ground (with the pulsing dotted-line C4 placement outline!).
 */
export function drawBreakableWall(ctx, wall, sx, sy, time, blooms) {
  if (wall.broken) return;
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(wall.w);
  const h = Math.round(wall.h);
  const hurtFlash = wall.hurtTimer > 0 && Math.floor(time * 28) % 2 === 0;

  if (wall.kind === "c4") {
    // Reinforced blast-rock C4 Ground barrier!
    px(ctx, x, y, w, h, C.ink);
    px(ctx, x + 1, y + 1, w - 2, h - 2, "#353d30");
    px(ctx, x + 2, y + 2, w - 4, h - 4, "#4b5742");
    // Diagonal yellow-orange hazard stripes + deep rock seams across entire barrier
    for (let ry = 4; ry < h - 4; ry += 10) {
      px(ctx, x + 2, y + ry, w - 4, 2, "#e88a24");
      px(ctx, x + 3, y + ry + 4, w - 6, 1, C.ink);
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

    // Dotted-line C4 placement outline right beside the C4 ground (or planted blinking C4!)
    const ox = Math.round(x - 14);
    const oy = Math.round(y + h - 13);
    if (wall.c4Planted) {
      const blink = Math.floor(time * (wall.c4Timer < 1 ? 14 : 6)) % 2 === 0;
      px(ctx, ox - 5, oy - 4, 11, 9, C.ink);
      px(ctx, ox - 4, oy - 3, 9, 7, "#5e754a");
      px(ctx, ox - 3, oy - 2, 7, 2, "#a2c27a");
      px(ctx, ox - 1, oy - 1, 3, 3, blink ? "#ff382e" : "#ffe28a");
      if (blooms) {
        blooms.push({
          x: ox,
          y: oy,
          r: blink ? 22 : 14,
          inner: blink ? "rgba(255, 70, 50, 0.72)" : "rgba(255, 200, 75, 0.45)",
          outer: "rgba(255, 65, 25, 0)",
        });
      }
    } else {
      // Pulsing dotted outline inviting Pip to step up and place the C4!
      const pulse = 0.55 + Math.sin(time * 5.5) * 0.35;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = "#ffe28a";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.strokeRect(ox - 5.5, oy - 4.5, 11, 9);
      ctx.setLineDash([]);
      ctx.restore();
      if (blooms) {
        blooms.push({
          x: ox,
          y: oy,
          r: 14,
          inner: "rgba(255, 226, 138, 0.38)",
          outer: "rgba(255, 190, 70, 0)",
        });
      }
    }
    return;
  }

  // Sword-breakable Mineable Wall — FULL-WALL cracks spanning every single tile!
  const dmgRatio = 1 - (wall.hp || 1) / Math.max(1, wall.maxHp || 2);
  px(ctx, x, y, w, h, C.ink);
  px(ctx, x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2), hurtFlash ? C.white : "#6b4328");
  px(ctx, x + 2, y + 2, Math.max(0, w - 4), Math.max(0, h - 4), hurtFlash ? C.white : "#875736");

  // Full-wall cracked stone/timber grid & jagged fracture veins from top to bottom and left to right!
  const stepY = Math.min(10, Math.max(6, Math.floor(h / 2)));
  for (let ry = 2; ry < h - 2; ry += stepY) {
    // Horizontal jagged mortar crack all the way across the wall
    px(ctx, x + 1, y + ry, Math.max(2, w - 2), 1, C.ink);
    if (!hurtFlash) {
      px(ctx, x + 2, y + ry + 1, Math.max(1, w - 4), 1, "#b88254");
    }
    // Diagonal/vertical branching cracks inside every single band!
    const segW = Math.min(10, Math.max(6, Math.floor(w / 2)));
    for (let rx = 2; rx < w - 2; rx += segW) {
      const zig = ((ry + rx) % 4 === 0) ? 1 : -1;
      px(ctx, x + rx + 2, y + ry, 1, Math.min(stepY, h - ry - 1), C.ink);
      px(ctx, x + rx + 2 + zig, y + ry + Math.floor(stepY * 0.45), 2, 1, C.ink);
      if (dmgRatio > 0.25 || (rx + ry) % 8 === 0) {
        px(ctx, x + rx + 1, y + ry + 2, 2, 2, "#ffbe4d"); // gleaming ore cracks!
      }
    }
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

export function drawElevator(ctx, el, sx, sy, time, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(el.w);
  const h = Math.round(el.h || 6);
  const topSy = Math.round(sy - (el.y - el.yTop));
  const botSy = Math.round(sy + (el.yBottom - el.y));

  // Guide cables spanning the full elevator shaft
  px(ctx, x + 3, topSy - 8, 1, Math.max(8, botSy - topSy + 14), "#5b667d");
  px(ctx, x + w - 4, topSy - 8, 1, Math.max(8, botSy - topSy + 14), "#5b667d");

  // Riveted iron mine lift platform
  px(ctx, x, y, w, h, C.ink);
  px(ctx, x + 1, y + 1, w - 2, h - 2, el.trap ? "#d9352b" : "#3aa3d6");
  px(ctx, x + 2, y + 1, w - 4, 2, el.trap ? "#ff887d" : "#9cf0ff");
  px(ctx, x + 2, y + h - 2, w - 4, 1, "#202736");
  // Subtle pulsing chevron indicator when idle at bottom
  if (el.state === "idle_bottom") {
    const bob = Math.floor(time * 4) % 2;
    px(ctx, x + Math.floor(w / 2) - 2, y - 4 - bob, 4, 1, el.trap ? "#ff887d" : "#fff6cc");
    px(ctx, x + Math.floor(w / 2) - 1, y - 5 - bob, 2, 1, el.trap ? "#ff887d" : "#fff6cc");
  }
  if (blooms) {
    blooms.push({
      x: x + w / 2,
      y: y + 2,
      r: 14,
      inner: el.trap ? "rgba(255, 95, 85, 0.36)" : "rgba(110, 232, 255, 0.36)",
      outer: "rgba(110, 232, 255, 0)",
    });
  }
}

export function drawTntPad(ctx, pad, sx, sy, time, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(pad.w);
  const h = Math.round(pad.h || 6);

  if (pad.state === "spent" || pad.state === "cooldown") {
    // One-time TNT already detonated -> scorched dark crater!
    px(ctx, x, y + 2, w, h - 2, "#1c171a");
    px(ctx, x + 2, y + 3, w - 4, 1, "#4a3330");
    return;
  }

  const counting = pad.state === "counting";
  const fastFlash = counting && Math.floor(time * (pad.timer < 1.5 ? 16 : 7)) % 2 === 0;
  px(ctx, x, y, w, h, C.ink);
  px(ctx, x + 1, y + 1, w - 2, h - 2, fastFlash ? "#fff6b0" : "#d92b24");
  px(ctx, x + 2, y + 2, w - 4, 2, fastFlash ? "#ff6959" : C.white);

  if (counting) {
    // Sizzling sparks flying off TNT fuse!
    const spX = x + Math.floor(w / 2) + Math.round(Math.sin(time * 24) * 8);
    px(ctx, spX, y - 3, 2, 2, "#ffe28a");
    px(ctx, spX + 2, y - 5, 1, 2, "#ff6959");
    if (blooms) {
      blooms.push({
        x: x + w / 2,
        y: y + 2,
        r: fastFlash ? 26 : 18,
        inner: "rgba(255, 110, 50, 0.65)",
        outer: "rgba(255, 40, 20, 0)",
      });
    }
  }
}

export function drawUnstableFloor(ctx, uf, sx, sy, time) {
  if (uf.state === "fallen" && (uf.fallOffset || 0) > 120) return;
  const shakeX = uf.state === "shaking" ? Math.round(Math.sin(time * 52 + uf.x) * 1.4) : 0;
  const x = Math.round(sx + shakeX);
  const y = Math.round(sy + (uf.fallOffset || 0));
  const w = Math.round(uf.w);
  const h = Math.round(uf.h || 12);

  ctx.save();
  if (uf.state === "fallen") {
    ctx.globalAlpha = Math.max(0, 1 - (uf.fallOffset || 0) / 110);
  }
  px(ctx, x, y, w, h, C.ink);
  px(ctx, x + 1, y + 1, w - 2, h - 2, "#5e331e");
  px(ctx, x + 1, y + 1, w - 2, 3, "#c96e3c");
  // Prominent fracture cracks showing it is fragile crumbly earth!
  px(ctx, x + 4, y + 2, 1, h - 4, C.ink);
  px(ctx, x + Math.floor(w * 0.62), y + 4, 1, h - 5, C.ink);
  px(ctx, x + 3, y + 6, w - 6, 1, C.ink);
  if (uf.state === "shaking") {
    // Falling pebbles underneath as countdown ticks toward collapse!
    const pebY = Math.round((time * 36 + uf.x) % 14);
    px(ctx, x + 5, y + h + pebY, 2, 2, "#c96e3c");
    px(ctx, x + w - 7, y + h + ((pebY + 6) % 14), 2, 2, "#8f4e2a");
  }
  ctx.restore();
}

export function drawWallLantern(ctx, lx, ly, time, blooms) {
  const x = Math.round(lx);
  const y = Math.round(ly);
  const flick = Math.sin(time * 7 + lx * 0.15) * 0.08;
  // Wrought-iron sconce bracket + warm glowing amber glass cage
  px(ctx, x - 1, y - 6, 2, 4, "#4b556b");
  px(ctx, x - 3, y - 2, 6, 7, C.ink);
  px(ctx, x - 2, y - 1, 4, 5, "#ffbe4d");
  px(ctx, x - 1, y, 2, 3, "#fff7c7");
  if (blooms) {
    blooms.push({
      x,
      y: y + 1,
      r: 36,
      inner: `rgba(255, 205, 105, ${(0.44 + flick).toFixed(2)})`,
      outer: "rgba(242, 138, 46, 0)",
    });
  }
}

/* ==================== STAGE 6: SNOWY PEAKS PROPS & HAZARDS ==================== */

export function drawTallPineTree(ctx, x, gy, h = 58) {
  const rx = Math.round(x);
  const ry = Math.round(gy);
  const trunkH = Math.round(h * 0.24);
  const trunkW = h > 60 ? 6 : 5;
  px(ctx, rx - Math.floor(trunkW / 2), ry - trunkH, trunkW, trunkH, "#59341d");
  px(ctx, rx - Math.floor(trunkW / 2) + 1, ry - trunkH, 2, trunkH, "#825131");

  const tiers = 5;
  const canopyH = h - trunkH + 6;
  for (let i = 0; i < tiers; i += 1) {
    const frac = i / (tiers - 1);
    const tierW = Math.round((26 - frac * 17) * (h / 56));
    const tierH = Math.round(canopyH / tiers + 4);
    const ty = ry - trunkH - Math.round(frac * (canopyH - tierH)) - tierH + 4;
    const half = Math.floor(tierW / 2);
    px(ctx, rx - half, ty + 3, tierW, tierH - 2, "#123830");
    px(ctx, rx - half + 1, ty + 2, tierW - 2, tierH - 3, C.pineDark);
    px(ctx, rx - half + 2, ty + 1, Math.max(2, tierW - 4), Math.max(2, tierH - 4), C.pineMid);
    px(ctx, rx - Math.floor(half * 0.7), ty + 1, Math.max(2, Math.round(tierW * 0.6)), 3, C.pineHi);
    px(ctx, rx - half + 1, ty, tierW - 2, 2, C.snowMid);
    px(ctx, rx - half + 2, ty, Math.max(2, tierW - 4), 1, C.snowBright);
  }
  px(ctx, rx - 2, ry - h - 2, 4, 3, C.snowBright);
  px(ctx, rx - 1, ry - h - 4, 2, 2, C.white);
}

export function drawThinIceTile(ctx, tile, sx, sy, time) {
  if (tile.state === "fallen" && (tile.fallOffset || 0) > 76) return;
  const wobX = tile.state === "cracking" ? (Math.sin(time * 52 + tile.x) > 0 ? 1 : -1) : 0;
  const x = Math.round(sx + wobX);
  const y = Math.round(sy + (tile.fallOffset || 0));
  const w = Math.round(tile.w);
  const h = Math.round(tile.h || 6);

  ctx.save();
  ctx.globalAlpha =
    tile.state === "fallen"
      ? Math.max(0, 0.78 - (tile.fallOffset || 0) / 80)
      : tile.state === "cracking"
        ? 0.9
        : 0.78;
  px(ctx, x, y, w - 1, h, C.iceDark);
  px(ctx, x + 1, y + 1, w - 3, h - 2, C.iceCore);
  px(ctx, x + 2, y + 1, Math.max(2, w - 6), 1, C.white);
  // Delicate fracture cracks clearly telegraphing fragile thin ice!
  px(ctx, x + 4, y + 2, 4, 1, C.iceDark);
  px(ctx, x + 8, y + 3, 5, 1, C.iceDark);
  if (tile.state === "cracking") {
    px(ctx, x + 6, y + 1, 1, h - 2, C.ink);
    px(ctx, x + 12, y + 2, 1, h - 3, C.ink);
  }
  ctx.restore();
}

export function drawHangingIcicle(ctx, ic, sx, sy, time, blooms) {
  if (ic.state === "shattered") return;
  const wob = ic.state === "wiggling" ? (Math.sin(time * 56 + ic.x) > 0 ? 1 : -1) : 0;
  const x = Math.round(sx + wob);
  const y = Math.round(sy);
  px(ctx, x - 3, y, 6, 4, C.ink);
  px(ctx, x - 2, y, 4, 7, C.iceMid);
  px(ctx, x - 1, y + 1, 2, 10, C.iceBright);
  px(ctx, x, y + 2, 1, 10, C.white);
  if (blooms && ic.state !== "hanging") {
    blooms.push({
      x,
      y: y + 6,
      r: 12,
      inner: "rgba(139, 238, 255, 0.55)",
      outer: "rgba(71, 196, 235, 0)",
    });
  }
}

export function drawSnowdrift(ctx, drift, sx, sy) {
  const squash = (drift.bounceTimer || 0) > 0 ? 2 : 0;
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(drift.w || 22);
  px(ctx, x, y - 8 + squash, w, 8 - squash, C.ink);
  px(ctx, x + 1, y - 7 + squash, w - 2, 7 - squash, C.snowMid);
  px(ctx, x + 3, y - 7 + squash, w - 6, 3, C.snowBright);
  px(ctx, x + 6, y - 6 + squash, Math.max(2, w - 12), 1, C.white);
}

export function drawIceBlockWall(ctx, bw, sx, sy, blooms) {
  if (bw.broken) return;
  const flash = (bw.flashTimer || 0) > 0;
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(bw.w);
  const h = Math.round(bw.h);
  px(ctx, x, y, w, h, C.ink);
  px(ctx, x + 1, y + 1, w - 2, h - 2, flash ? C.white : C.iceMid);
  px(ctx, x + 2, y + 2, w - 4, Math.min(7, h - 4), C.iceBright);
  px(ctx, x + 3, y + 3, Math.max(2, w - 8), 2, C.white);
  // Cracks all across block (deepen as Pip slashes it!)
  const dmg = (bw.maxHp || 3) - (bw.hp || 3);
  px(ctx, x + 3, y + 8, w - 6, 1, C.iceDeep);
  px(ctx, x + 5, y + Math.floor(h * 0.56), w - 8, 1, C.iceDeep);
  if (dmg >= 1) {
    px(ctx, x + Math.floor(w * 0.45), y + 4, 1, h - 8, C.ink);
  }
  if (dmg >= 2) {
    px(ctx, x + 3, y + Math.floor(h * 0.35), w - 6, 1, C.ink);
    px(ctx, x + 4, y + Math.floor(h * 0.72), w - 8, 1, C.ink);
  }
  if (blooms) {
    blooms.push({
      x: x + w / 2,
      y: y + h / 2,
      r: 18,
      inner: "rgba(139, 238, 255, 0.32)",
      outer: "rgba(71, 196, 235, 0)",
    });
  }
}

export function drawHotSpringPool(ctx, pool, sx, sy, time, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(pool.w);
  px(ctx, x, y - 5, w, 9, C.springDeep);
  px(ctx, x + 2, y - 4, w - 4, 6, C.springWarm);
  px(ctx, x + 5, y - 4, w - 10, 1, C.white);
  // Steaming wisps & emerald healing "+" sparkles!
  for (let i = 0; i < 6; i += 1) {
    const p = (time * 0.9 + i * 0.17) % 1;
    const pxX = x + 8 + ((i * 11) % Math.max(8, w - 16)) + Math.round(Math.sin(time * 3 + i) * 2);
    const pxY = y - 7 - Math.round(p * 26);
    if (i % 2 === 0) {
      px(ctx, pxX, pxY - 1, 1, 3, "#7dff9b");
      px(ctx, pxX - 1, pxY, 3, 1, "#7dff9b");
    } else {
      px(ctx, pxX, pxY, 3, 2, "rgba(232, 249, 255, 0.72)");
    }
  }
  if (blooms) {
    blooms.push({
      x: x + w / 2,
      y: y - 4,
      r: 30,
      inner: "rgba(86, 230, 216, 0.45)",
      outer: "rgba(125, 255, 155, 0)",
    });
  }
}

export function drawHotWaterJet(ctx, jet, sx, sy, topSy, time, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const topY = Math.round(topSy);
  const w = Math.round(jet.w || 28);
  const jetH = Math.max(10, y - topY);

  ctx.save();
  ctx.fillStyle = "rgba(86, 230, 216, 0.56)";
  ctx.fillRect(x + 6, topY, w - 12, jetH);
  ctx.fillStyle = "rgba(224, 251, 255, 0.85)";
  ctx.fillRect(x + 10, topY + 2, w - 20, jetH - 2);
  ctx.restore();

  px(ctx, x + 2, y - 5, w - 4, 7, C.springWarm);
  for (let i = 0; i < 6; i += 1) {
    const p = (time * 2.1 + i * 0.16) % 1;
    const jx = x + 7 + ((i * 5) % Math.max(4, w - 14));
    const jy = y - 4 - Math.round(p * jetH);
    px(ctx, jx, jy, 3, 2, i % 2 === 0 ? C.white : C.iceBright);
  }
  const crownBob = Math.round(Math.sin(time * 10) * 1.5);
  px(ctx, x + 4, topY - 2 + crownBob, w - 8, 3, C.white);

  if (blooms) {
    blooms.push({
      x: x + w / 2,
      y: topY + jetH / 2,
      r: 24,
      inner: "rgba(139, 238, 255, 0.42)",
      outer: "rgba(86, 230, 216, 0)",
    });
  }
}

/* ==================== STAGE 7: THE DREARY SWAMP ENEMIES & PROPS ==================== */

function drawSwampFlameCluster(ctx, fx, fy, time, scale = 1) {
  const flick = Math.floor(time * 14 + fx) % 3;
  const h = Math.round((6 + flick) * scale);
  const w = Math.round(5 * scale);
  px(ctx, fx - Math.floor(w / 2), fy - h, w, h, C.flameOut);
  px(ctx, fx - Math.floor(w / 2) + 1, fy - h + 1, Math.max(2, w - 2), Math.max(2, h - 1), C.flameMid);
  px(ctx, fx - 1, fy - Math.max(2, Math.round(h * 0.45)), 2, 2, C.flameCore);
}

function drawEvilAxolotl(ctx, enemy, sx, sy, time, flash) {
  drawFlipped(ctx, sx, enemy.facing || 1, () => {
    const atk = enemy.state === "attack";
    const f = Math.floor(time * 7) % 4;
    const lunge = atk && Math.sin(time * 9) > 0.2 ? 3 : 0;
    const x = -2 + lunge;
    const y = Math.round(sy);
    const body = flash ? C.white : C.axoBody;
    const hi = flash ? C.white : C.axoHi;

    // Long flat swimming fin tail
    const tailWag = Math.round(Math.sin(time * (atk ? 14 : 6)) * 1.5);
    px(ctx, x - 18, y - 8 + tailWag, 12, 6, C.ink);
    px(ctx, x - 17, y - 7 + tailWag, 10, 4, body);
    px(ctx, x - 16, y - 7 + tailWag, 8, 2, hi);
    px(ctx, x - 19, y - 6 + tailWag, 3, 2, C.axoDark);

    // Waddling amphibian legs
    const step = f % 2 === 0 ? 1 : 0;
    px(ctx, x - 6, y - 3 + step, 3, 3, C.ink);
    px(ctx, x - 5, y - 2 + step, 1, 2, C.axoDark);
    px(ctx, x + 2, y - 3 + (1 - step), 3, 3, C.ink);
    px(ctx, x + 3, y - 2 + (1 - step), 1, 2, body);

    // Plump swamp body
    px(ctx, x - 8, y - 10, 14, 8, C.ink);
    px(ctx, x - 7, y - 9, 12, 6, body);
    px(ctx, x - 6, y - 9, 10, 2, hi);
    px(ctx, x - 6, y - 4, 10, 1, C.axoBelly);

    // 6 frilly crimson external gill tufts
    const gx = x + 6;
    const gillFlutter = Math.sin(time * 9) > 0 ? 0 : 1;
    px(ctx, gx - 5, y - 14 - gillFlutter, 4, 3, C.ink);
    px(ctx, gx - 4, y - 13 - gillFlutter, 2, 2, C.axoGill);
    px(ctx, gx + 5, y - 14 + gillFlutter, 4, 3, C.ink);
    px(ctx, gx + 6, y - 13 + gillFlutter, 2, 2, C.axoGillHi);
    px(ctx, gx - 6, y - 10, 3, 3, C.ink);
    px(ctx, gx - 5, y - 9, 2, 2, C.axoGillHi);
    px(ctx, gx + 7, y - 10, 3, 3, C.ink);
    px(ctx, gx + 7, y - 9, 2, 2, C.axoGill);
    px(ctx, gx - 5, y - 6 + gillFlutter, 3, 3, C.ink);
    px(ctx, gx - 4, y - 5 + gillFlutter, 2, 2, C.axoGill);
    px(ctx, gx + 6, y - 6 - gillFlutter, 3, 3, C.ink);
    px(ctx, gx + 6, y - 5 - gillFlutter, 2, 2, C.axoGillHi);

    // Wide rounded head + evil slanted eyes & grumpy smirk
    px(ctx, gx - 3, y - 13, 10, 9, C.ink);
    px(ctx, gx - 2, y - 12, 8, 7, body);
    px(ctx, gx - 1, y - 12, 6, 2, hi);
    px(ctx, gx - 1, y - 10, 2, 2, C.ink);
    px(ctx, gx, y - 9, 1, 1, C.axoEye);
    px(ctx, gx + 3, y - 10, 2, 2, C.ink);
    px(ctx, gx + 3, y - 9, 1, 1, C.axoEye);
    px(ctx, gx, y - 7, 4, 1, C.ink);
  });
}

function drawLivingFungi(ctx, enemy, sx, sy, time, flash, blooms) {
  const puff = enemy.state === "attack";
  const sway = Math.round(Math.sin(time * 4.5 + (enemy.x || 0) * 0.1) * 1.5);
  const puffScale = puff && Math.sin(time * 8) > 0 ? 1 : 0;
  const cx = Math.round(sx);
  const gy = Math.round(sy);
  const capCol = flash ? C.white : C.fungiCap;
  const capHi = flash ? C.white : C.fungiCapHi;

  const stalks = [
    { dx: -5, h: 17, capW: 10 },
    { dx: 5, h: 22, capW: 10 },
  ];
  for (const s of stalks) {
    const pxX = cx + s.dx;
    const topY = gy - s.h + (puffScale ? 1 : 0);
    px(ctx, pxX - 2, topY + 4, 4, s.h - 4, C.ink);
    px(ctx, pxX - 1, topY + 4, 2, s.h - 5, flash ? C.white : C.fungiStem);
    px(ctx, pxX, topY + 5, 1, s.h - 6, C.fungiStemShade);

    const cw = s.capW + puffScale * 2;
    const cxCap = pxX - Math.floor(cw / 2) + sway;
    px(ctx, cxCap, topY - 4, cw, 9, C.ink);
    px(ctx, cxCap + 1, topY - 5, cw - 2, 1, C.ink);
    px(ctx, cxCap + 1, topY - 4, cw - 2, 7, capCol);
    px(ctx, cxCap + 2, topY - 4, cw - 4, 2, capHi);
    px(ctx, cxCap + 1, topY + 2, cw - 2, 1, C.fungiCapDark);
    px(ctx, cxCap + 2, topY - 1, 2, 2, C.ink);
    px(ctx, cxCap + cw - 4, topY - 1, 2, 2, C.ink);
    px(ctx, cxCap + 3, topY - 1, 1, 1, puff ? C.sporeGlow : C.white);
    px(ctx, cxCap + cw - 3, topY - 1, 1, 1, puff ? C.sporeGlow : C.white);
    px(ctx, cxCap + Math.floor(cw / 2) - 1, topY + 1, 2, 1, C.ink);
  }

  if (puff) {
    for (let i = 0; i < 6; i += 1) {
      const p = (time * 1.1 + i * 0.16) % 1;
      const ang = i * 1.1 + time * 1.8;
      const spX = cx + Math.cos(ang) * (5 + p * 14);
      const spY = gy - 18 - p * 9 + Math.sin(ang * 2) * 3;
      px(ctx, spX, spY, 2, 2, i % 2 === 0 ? C.sporeGlow : C.fungiCapHi);
    }
    if (blooms) {
      blooms.push({
        x: cx,
        y: gy - 18,
        r: 22,
        inner: "rgba(169, 255, 104, 0.36)",
        outer: "rgba(126, 94, 138, 0)",
      });
    }
  }
}

function drawBogSkeleton(ctx, enemy, sx, sy, time, flash) {
  drawFlipped(ctx, sx, enemy.facing || 1, () => {
    const toss = enemy.state === "attack";
    const step = Math.floor(time * 6.5) % 2;
    const rattle = Math.sin(time * 16) > 0.7 ? 1 : 0;
    const y = Math.round(sy);
    const bone = flash ? C.white : C.bone;
    const boneShade = flash ? C.white : C.boneShade;

    // Bony legs & feet
    px(ctx, -4, y - 9 + step, 3, 9 - step, C.ink);
    px(ctx, -3, y - 8 + step, 1, 7 - step, bone);
    px(ctx, 1, y - 9 + (1 - step), 3, 9 - (1 - step), C.ink);
    px(ctx, 2, y - 8 + (1 - step), 1, 7 - (1 - step), boneShade);
    px(ctx, -4, y - 2, 4, 2, bone);
    px(ctx, 1, y - 2, 4, 2, boneShade);

    // Pelvis, ribcage & dreary bog moss patch
    px(ctx, -4, y - 18, 8, 9, C.ink);
    px(ctx, -1, y - 17, 2, 8, boneShade);
    px(ctx, -3, y - 16, 6, 1, bone);
    px(ctx, -3, y - 14, 6, 1, bone);
    px(ctx, -3, y - 12, 6, 1, boneShade);
    px(ctx, -3, y - 10, 6, 2, bone);
    px(ctx, -4, y - 18, 3, 2, C.swMossMid);

    // Skull & glowing hollow sockets
    const hy = y - 27 + rattle;
    px(ctx, -4, hy, 8, 8, C.ink);
    px(ctx, -3, hy - 1, 6, 1, C.ink);
    px(ctx, -3, hy, 6, 5, bone);
    px(ctx, -2, hy + 5, 4, 2, boneShade);
    px(ctx, -2, hy + 2, 2, 2, C.ink);
    px(ctx, 1, hy + 2, 2, 2, C.ink);
    px(ctx, -1, hy + 2, 1, 1, C.skullEye);
    px(ctx, 2, hy + 2, 1, 1, C.skullEye);
    px(ctx, -2, hy + 6, 1, 1, C.ink);
    px(ctx, 0, hy + 6, 1, 1, C.ink);
    px(ctx, 2, hy + 6, 1, 1, C.ink);

    // Arm winding up or tossing
    if (toss) {
      px(ctx, 3, y - 23, 3, 7, C.ink);
      px(ctx, 4, y - 22, 1, 5, bone);
    } else {
      px(ctx, 3, y - 17, 6, 3, C.ink);
      px(ctx, 4, y - 16, 4, 1, bone);
    }
  });
}

function drawSwampMosquito(ctx, enemy, sx, sy, time, flash) {
  drawFlipped(ctx, sx, enemy.facing || 1, () => {
    const oy = Math.round(sy - 8);
    const flap = Math.floor(time * 24) % 2;

    // Rapid buzzing translucent wings firmly attached to thorax
    px(ctx, -3, oy - 7 + flap * 3, 7, 4, C.skeeterWing);
    px(ctx, -1, oy - 8 + flap * 4, 5, 3, C.white);
    // Striped red-swollen abdomen & thorax
    px(ctx, -9, oy - 2, 10, 5, C.ink);
    px(ctx, -8, oy - 1, 5, 3, flash ? C.white : C.skeeterRed);
    px(ctx, -6, oy - 1, 1, 3, C.ink);
    px(ctx, -3, oy - 1, 3, 3, flash ? C.white : C.skeeterMid);
    // Head, glowing red eye & sharp proboscis needle
    px(ctx, 1, oy - 3, 5, 5, C.ink);
    px(ctx, 2, oy - 2, 3, 3, flash ? C.white : C.skeeterDark);
    px(ctx, 3, oy - 2, 2, 2, C.skeeterRed);
    px(ctx, 6, oy, 7, 2, C.ink);
    px(ctx, 6, oy, 6, 1, C.white);
    // Dangling legs
    px(ctx, -2, oy + 3, 1, 4, C.ink);
    px(ctx, 1, oy + 3, 1, 4, C.ink);
  });
}

function drawBogGator(ctx, enemy, sx, sy, time, flash) {
  drawFlipped(ctx, sx, enemy.facing || 1, () => {
    const snap = enemy.state === "attack";
    const jawOpen = snap && Math.sin(time * 10) > -0.15 ? 4 : 0;
    const x = -2 + (snap && jawOpen === 0 ? 3 : 0);
    const y = Math.round(sy);
    const mid = flash ? C.white : C.gatorMid;
    const hi = flash ? C.white : C.gatorHi;

    // Shallow murky ripple beneath belly
    px(ctx, x - 20, y - 2, 42, 3, C.swBogWater);
    px(ctx, x - 18, y - 2, 10, 1, C.swBogHi);
    px(ctx, x + 8, y - 2, 11, 1, C.swBogHi);

    // Serrated armored tail & body
    px(ctx, x - 18, y - 7, 26, 6, C.ink);
    px(ctx, x - 17, y - 6, 24, 4, mid);
    px(ctx, x - 14, y - 8, 3, 2, C.gatorDark);
    px(ctx, x - 8, y - 9, 3, 3, C.gatorDark);
    px(ctx, x - 2, y - 9, 3, 3, C.gatorDark);
    px(ctx, x - 10, y - 3, 16, 2, C.gatorBelly);

    // Head + glowing yellow eye ridge
    px(ctx, x + 4, y - 11, 7, 6, C.ink);
    px(ctx, x + 5, y - 10, 5, 4, hi);
    px(ctx, x + 7, y - 10, 2, 2, C.axoEye);
    px(ctx, x + 8, y - 10, 1, 2, C.ink);

    // Hinged upper & lower jaws with rear hinge + mouth gape so jaws stay firmly attached!
    if (jawOpen > 0) {
      px(ctx, x + 9, y - 7 - jawOpen, 4, 4 + jawOpen, C.ink);
      px(ctx, x + 10, y - 6 - jawOpen, 3, 2 + jawOpen, "#4a1f24");
    }
    px(ctx, x + 10, y - 8 - jawOpen, 11, 4, C.ink);
    px(ctx, x + 10, y - 7 - jawOpen, 9, 2, mid);
    px(ctx, x + 12, y - 5 - jawOpen, 1, 2, C.white);
    px(ctx, x + 16, y - 5 - jawOpen, 1, 2, C.white);
    px(ctx, x + 10, y - 4, 10, 3, C.ink);
    px(ctx, x + 10, y - 3, 8, 1, C.gatorBelly);
  });
}

function drawMarshWisp(ctx, enemy, sx, sy, time, flash, blooms) {
  const ox = Math.round(sx);
  const oy = Math.round(sy - 9 + Math.sin(time * 4.5 + (enemy.x || 0) * 0.1) * 2);
  const flick = Math.floor(time * 10) % 2;

  px(ctx, ox - 5, oy - 6, 10, 11, C.ink);
  px(ctx, ox - 3, oy - 10 - flick, 6, 5, flash ? C.white : C.marshWispOut);
  px(ctx, ox - 1, oy - 13 + flick, 2, 4, C.sporeGlow);
  px(ctx, ox - 4, oy - 5, 8, 9, flash ? C.white : C.marshWispOut);
  px(ctx, ox - 3, oy - 4, 6, 6, C.marshWispCore);
  px(ctx, ox - 2, oy - 2, 2, 2, C.ink);
  px(ctx, ox + 1, oy - 2, 2, 2, C.ink);

  if (blooms) {
    blooms.push({
      x: ox,
      y: oy,
      r: 22,
      inner: "rgba(73, 214, 139, 0.42)",
      outer: "rgba(73, 214, 139, 0)",
    });
  }
}

function drawSnappingTurtle(ctx, enemy, sx, sy, time, flash, blooms) {
  const y = Math.round(sy);
  if (enemy.defeated) {
    const x = Math.round(sx);
    // Flipped upside-down dizzy shell so Pip can walk right past!
    px(ctx, x - 14, y - 10, 28, 10, C.ink);
    px(ctx, x - 13, y - 9, 26, 8, C.snShellMid);
    px(ctx, x - 11, y - 3, 22, 2, C.snShellDark);
    px(ctx, x - 12, y - 10, 24, 3, C.snBeakShade);
    const wig = Math.sin(time * 8) > 0 ? 1 : 0;
    px(ctx, x - 10, y - 14 + wig, 4, 4, C.snSkin);
    px(ctx, x + 6, y - 14 - wig, 4, 4, C.snSkin);
    for (let i = 0; i < 3; i += 1) {
      const a = time * 4 + i * 2.1;
      px(ctx, x + Math.cos(a) * 10, y - 18 + Math.sin(a) * 2, 2, 2, C.goldHi);
    }
    return;
  }

  drawFlipped(ctx, sx, enemy.facing || -1, () => {
    const x = -4;
    const shellCol = flash ? C.white : C.snShellMid;
    const shellHi = flash ? C.white : C.snShellHi;

    if (enemy.state === "shell") {
      // Retracted armored shell spin / slide!
      px(ctx, x - 15, y - 16, 30, 16, C.ink);
      px(ctx, x - 14, y - 15, 28, 13, shellCol);
      px(ctx, x - 12, y - 14, 24, 4, shellHi);
      const spinOff = Math.floor(time * 18) % 6;
      for (let gx = -10 + spinOff; gx <= 10; gx += 6) {
        px(ctx, x + gx, y - 14, 1, 11, C.snShellDark);
      }
      px(ctx, x - 14, y - 9, 28, 3, C.snShellRim);
      px(ctx, x - 14, y - 3, 28, 2, C.snBeakShade);
      return;
    }

    const snap = enemy.state === "snap";
    const spit = enemy.state === "spit";
    const step = Math.floor(time * 5) % 2;
    const neckStretch = snap ? Math.round(Math.max(0, Math.sin(time * 9)) * 7) : spit ? 3 : 0;
    const jawOpen = (snap && neckStretch > 2) || spit ? 3 : 0;

    // Sturdy stubby feet
    px(ctx, x - 11, y - 6 + step, 6, 6 - step, C.ink);
    px(ctx, x - 10, y - 5 + step, 4, 4 - step, C.snSkin);
    px(ctx, x + 3, y - 6 + (1 - step), 6, 6 - (1 - step), C.ink);
    px(ctx, x + 4, y - 5 + (1 - step), 4, 4 - (1 - step), C.snSkinHi);

    // Chunky domed grid-plated carapace + moss crest
    px(ctx, x - 15, y - 22, 28, 17, C.ink);
    px(ctx, x - 13, y - 24, 24, 3, C.ink);
    px(ctx, x - 14, y - 21, 26, 15, shellCol);
    px(ctx, x - 12, y - 23, 22, 5, shellHi);
    px(ctx, x - 15, y - 13, 28, 4, C.ink);
    px(ctx, x - 14, y - 12, 26, 2, C.snShellRim);
    for (const gx of [-8, -2, 4, 9]) {
      px(ctx, x + gx, y - 22, 1, 9, C.snShellDark);
      px(ctx, x + gx, y - 9, 1, 4, C.snShellDark);
    }
    px(ctx, x - 13, y - 17, 24, 1, C.snShellDark);
    px(ctx, x - 10, y - 24, 7, 2, C.swMossHi);
    px(ctx, x + 1, y - 23, 5, 2, C.swMossMid);

    // Extendable neck + hooked snapping beak head + firmly hinged lower jaw!
    const hx = x + 13 + neckStretch;
    const hy = spit ? y - 21 : y - 18;
    px(ctx, x + 11, hy + 3, 4 + neckStretch, spit ? 8 : 6, C.ink);
    px(ctx, x + 11, hy + 4, 3 + neckStretch, spit ? 6 : 4, flash ? C.white : C.snSkin);

    if (jawOpen > 0) {
      px(ctx, hx, hy + 5, 6, 4 + jawOpen, C.ink);
      px(ctx, hx + 1, hy + 5, 3, 3 + jawOpen, C.snSkin);
      px(ctx, hx + 4, hy + 6, 5, jawOpen + 1, "#4a1f24");
      px(ctx, hx + 5, hy + 7 + Math.min(1, jawOpen - 1), 4, 2, spit ? C.sporeGlow : C.tonguePink);
    }

    // Upper hooked beak head
    px(ctx, hx, hy, 14, 7, C.ink);
    px(ctx, hx + 1, hy + 1, 12, 5, flash ? C.white : C.snSkinHi);
    px(ctx, hx + 9, hy + 2, 5, 5, C.ink);
    px(ctx, hx + 10, hy + 2, 3, 4, C.snBeak);
    px(ctx, hx + 5, hy + 2, 2, 2, C.ink);
    px(ctx, hx + 6, hy + 2, 1, 1, spit ? C.sporeGlow : C.axoEye);

    // Firmly hinged lower jaw anchored at (hx, hy + 6)
    if (jawOpen === 0) {
      px(ctx, hx + 1, hy + 6, 12, 4, C.ink);
      px(ctx, hx + 2, hy + 7, 10, 2, C.snBeakShade);
    } else {
      px(ctx, hx, hy + 6, 5, 4, C.ink);
      px(ctx, hx + 1, hy + 7, 4, 2, C.snSkin);
      px(ctx, hx + 4, hy + 7, 5, 4, C.ink);
      px(ctx, hx + 5, hy + 8, 4, 2, C.snBeakShade);
      px(ctx, hx + 8, hy + 6 + jawOpen, 5, 4, C.ink);
      px(ctx, hx + 9, hy + 7 + jawOpen, 3, 2, C.snBeak);
    }
    if (snap && neckStretch > 5) {
      px(ctx, hx + 15, hy + 4, 3, 3, C.white);
    }
    if (spit) {
      const pulse = Math.floor(time * 12) % 2;
      px(ctx, hx + 11, hy + 6, 3 + pulse, 3, C.sporeGlow);
    }
  });

  if (blooms && (enemy.state === "shell" || enemy.state === "spit")) {
    blooms.push({
      x: sx + (enemy.state === "spit" ? (enemy.facing || -1) * 18 : 0),
      y: y - (enemy.state === "spit" ? 16 : 10),
      r: 22,
      inner: enemy.state === "spit" ? "rgba(169, 255, 104, 0.45)" : "rgba(169, 255, 104, 0.25)",
      outer: "rgba(73, 214, 139, 0)",
    });
  }
}

function drawChadFrog(ctx, enemy, sx, sy, time, flash, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);

  if (enemy.defeated) {
    // Dramatic toasty charred swoon on his back, medallion askew, tongue poking out!
    px(ctx, x - 20, y - 12, 40, 12, C.ink);
    px(ctx, x - 19, y - 11, 38, 10, "#3b4738");
    px(ctx, x - 14, y - 11, 24, 4, "#8a9978");
    px(ctx, x - 4, y - 9, 8, 4, C.gold);
    px(ctx, x - 1, y - 8, 2, 2, C.gem);
    px(ctx, x - 24, y - 16, 13, 12, C.ink);
    px(ctx, x - 23, y - 15, 11, 10, "#4c5c47");
    px(ctx, x - 20, y - 12, 3, 3, C.ink);
    px(ctx, x - 15, y - 12, 3, 3, C.ink);
    px(ctx, x - 25, y - 8, 4, 3, C.tonguePink);
    for (let i = 0; i < 3; i += 1) {
      const sp = (time * 0.8 + i * 0.33) % 1;
      px(ctx, x - 10 + i * 10, y - 14 - sp * 14, 3, 2, C.ashMid);
    }
    return;
  }

  const enraged = enemy.hp <= enemy.maxHp * 0.45;
  const fMid = flash ? C.white : enraged ? "#4d8f44" : C.frogMid;
  const fHi = flash ? C.white : enraged ? "#84d468" : C.frogHi;
  const fDark = flash ? C.white : C.frogDark;
  const facing = enemy.facing || -1;
  const inAir = Boolean(enemy.inAir);
  const flexBob = enemy.state === "stalk" || enemy.state === "flex"
    ? -Math.round((Math.sin(time * (enraged ? 9 : 6)) + 1) * 1.0)
    : 0;
  const puffSac = Math.round(enemy.puffSac || 0);
  const tongueExt = Math.round(enemy.tongueExtend || 0);
  const footY = y;
  const legStretch = inAir ? 3 : 0;
  const hindFootY = footY - 1 + legStretch;
  const kneeTopY = y - 16 + flexBob;
  const haunchH = Math.max(10, hindFootY - 2 - kneeTopY);

  // 1. BACK LEGS (Folded muscular frog haunches & calves continuously anchored down to outer webbed hind feet!)
  px(ctx, x - 27, kneeTopY, 12, haunchH, C.ink);
  px(ctx, x - 26, kneeTopY + 1, 10, haunchH - 2, fDark);
  px(ctx, x - 25, kneeTopY + 1, 8, Math.min(6, haunchH - 3), fMid);
  px(ctx, x - 24, kneeTopY + 2, 4, 2, fHi);
  px(ctx, x - 22, kneeTopY + 5, 5, 1, C.ink);
  px(ctx, x - 31, hindFootY - 3, 12, 4, C.ink);
  px(ctx, x - 30, hindFootY - 2, 10, 2, fDark);
  px(ctx, x - 31, hindFootY - 1, 3, 2, fHi);
  px(ctx, x - 27, hindFootY - 1, 3, 2, fHi);
  px(ctx, x - 23, hindFootY - 1, 2, 2, fMid);

  px(ctx, x + 15, kneeTopY, 12, haunchH, C.ink);
  px(ctx, x + 16, kneeTopY + 1, 10, haunchH - 2, fDark);
  px(ctx, x + 17, kneeTopY + 1, 8, Math.min(6, haunchH - 3), fMid);
  px(ctx, x + 20, kneeTopY + 2, 4, 2, fHi);
  px(ctx, x + 17, kneeTopY + 5, 5, 1, C.ink);
  px(ctx, x + 19, hindFootY - 3, 12, 4, C.ink);
  px(ctx, x + 20, hindFootY - 2, 10, 2, fDark);
  px(ctx, x + 21, hindFootY - 1, 2, 2, fMid);
  px(ctx, x + 24, hindFootY - 1, 3, 2, fHi);
  px(ctx, x + 28, hindFootY - 1, 3, 2, fHi);

  // 2. Broad muscular frog torso (strictly above ground!)
  px(ctx, x - 16, y - 23 + flexBob, 32, 19, C.ink);
  px(ctx, x - 15, y - 22 + flexBob, 30, 17, fMid);
  px(ctx, x - 13, y - 21 + flexBob, 26, 5, fHi);
  px(ctx, x - 10, y - 17 + flexBob, 20, 11, flash ? C.white : C.frogBelly);
  px(ctx, x - 7, y - 13 + flexBob, 14, 1, fMid);
  px(ctx, x, y - 16 + flexBob, 1, 8, fMid);

  // 3. FRONT LEGS (Muscular shoulders -> forelegs -> splayed webbed front feet planted forward!)
  const armTopY = y - 17 + flexBob;
  const armBotY = footY - 4;
  const armH = Math.max(8, armBotY - armTopY + 2);
  px(ctx, x - 18, armTopY, 8, armH, C.ink);
  px(ctx, x - 17, armTopY + 1, 6, armH - 2, fHi);
  px(ctx, x - 17, armBotY - 4, 6, 4, fMid);
  px(ctx, x - 20, footY - 4, 12, 4, C.ink);
  px(ctx, x - 19, footY - 3, 10, 2, fMid);
  px(ctx, x - 21, footY - 2, 3, 2, fHi);
  px(ctx, x - 16, footY - 2, 3, 2, fHi);
  px(ctx, x - 11, footY - 2, 3, 2, fHi);

  px(ctx, x + 10, armTopY, 8, armH, C.ink);
  px(ctx, x + 11, armTopY + 1, 6, armH - 2, fHi);
  px(ctx, x + 11, armBotY - 4, 6, 4, fMid);
  px(ctx, x + 8, footY - 4, 12, 4, C.ink);
  px(ctx, x + 9, footY - 3, 10, 2, fMid);
  px(ctx, x + 8, footY - 2, 3, 2, fHi);
  px(ctx, x + 13, footY - 2, 3, 2, fHi);
  px(ctx, x + 18, footY - 2, 3, 2, fHi);

  // Iconic Chunky Gold Beaded Medallion Necklace
  for (let bx = -10; bx <= 10; bx += 4) {
    const drop = Math.round((100 - bx * bx) * 0.03);
    px(ctx, x + bx - 2, y - 22 + drop + flexBob, 4, 4, C.ink);
    px(ctx, x + bx - 1, y - 21 + drop + flexBob, 2, 2, C.gold);
    px(ctx, x + bx - 1, y - 21 + drop + flexBob, 1, 1, C.goldHi);
  }
  px(ctx, x - 3, y - 18 + flexBob, 6, 6, C.ink);
  px(ctx, x - 2, y - 17 + flexBob, 4, 4, C.gold);
  px(ctx, x - 1, y - 16 + flexBob, 2, 2, C.gem);

  // Puffed glowing throat sac while charging Toxic Bubble Volley
  if (puffSac > 0) {
    px(ctx, x - 9 - puffSac, y - 24 - puffSac, 18 + puffSac * 2, 7 + puffSac, C.ink);
    px(ctx, x - 8 - puffSac, y - 23 - puffSac, 16 + puffSac * 2, 5 + puffSac, C.sporeGlow);
    px(ctx, x - 5, y - 22 - puffSac, 10, 2, C.marshWispCore);
  }

  // Sculpted GIGACHAD Frog Head with Cleft Chin & Smug Smirk!
  const hy = y - 40 + flexBob;
  px(ctx, x - 12, hy + 2, 24, 13, C.ink);
  px(ctx, x - 9, hy + 14, 18, 6, C.ink);
  px(ctx, x - 6, hy + 19, 12, 3, C.ink);
  px(ctx, x - 11, hy + 3, 22, 11, fMid);
  px(ctx, x - 10, hy + 3, 20, 4, fHi);
  px(ctx, x - 8, hy + 14, 16, 5, fMid);
  px(ctx, x - 5, hy + 18, 10, 3, fHi);
  px(ctx, x - 9, hy + 12, 2, 5, fDark);
  px(ctx, x + 7, hy + 12, 2, 5, fDark);
  px(ctx, x, hy + 17, 1, 4, C.ink);

  // Bulging half-lidded confident eyes + arched Chad eyebrows
  px(ctx, x - 11, hy - 2, 9, 7, C.ink);
  px(ctx, x - 10, hy - 1, 7, 5, fHi);
  px(ctx, x - 9, hy + 1, 5, 3, enraged ? "#ffe699" : C.white);
  px(ctx, x - 7 + (facing > 0 ? 1 : -1), hy + 2, 2, 2, C.ink);
  px(ctx, x - 10, hy, 7, 2, fMid);

  px(ctx, x + 2, hy - 2, 9, 7, C.ink);
  px(ctx, x + 3, hy - 1, 7, 5, fHi);
  px(ctx, x + 4, hy + 1, 5, 3, enraged ? "#ffe699" : C.white);
  px(ctx, x + 5 + (facing > 0 ? 1 : -1), hy + 2, 2, 2, C.ink);
  px(ctx, x + 3, hy, 7, 2, fMid);

  px(ctx, x - 10, hy - 4, 5, 1, C.ink);
  px(ctx, x - 5, hy - 3, 2, 1, C.ink);
  px(ctx, x + 3, hy - 3, 2, 1, C.ink);
  px(ctx, x + 5, hy - 4, 5, 1, C.ink);

  // Mouth / Long Tongue Whip / Bubble Spit
  if (enemy.state === "tongue") {
    px(ctx, x - 6, hy + 12, 12, 4, C.ink);
    if (tongueExt > 3) {
      const startX = facing > 0 ? x + 3 : x - 3 - tongueExt;
      const tipX = facing > 0 ? x + 3 + tongueExt - 3 : x - 3 - tongueExt - 1;
      px(ctx, startX, hy + 13, tongueExt, 3, C.ink);
      px(ctx, startX + 1, hy + 13, Math.max(1, tongueExt - 2), 2, C.tonguePink);
      px(ctx, tipX, hy + 12, 4, 4, C.tongueHi);
    }
  } else if (enemy.state === "bubbles" && puffSac === 0) {
    px(ctx, x - 4, hy + 11, 8, 5, C.ink);
    px(ctx, x - 3, hy + 12, 6, 3, "#4a1f24");
  } else {
    px(ctx, x - 5, hy + 13, 10, 1, C.ink);
    px(ctx, x + (facing > 0 ? 5 : -7), hy + 12, 2, 1, C.ink);
  }

  // Metallic clang spark when melee sword bounces harmlessly off Chad Frog!
  if ((enemy.immuneFlash || 0) > 0) {
    const sp = Math.floor(time * 16) % 2;
    const cxSp = x + facing * 16;
    px(ctx, cxSp - 2, y - 18, 4 + sp, 4 + sp, C.goldHi);
    px(ctx, cxSp - 4, y - 16, 8, 1, C.white);
    px(ctx, cxSp, y - 20, 1, 8, C.white);
  }

  if (blooms) {
    blooms.push({
      x,
      y: y - 16,
      r: enraged ? 32 : 22,
      inner: enraged ? "rgba(169, 255, 104, 0.36)" : "rgba(255, 224, 110, 0.24)",
      outer: "rgba(73, 214, 139, 0)",
    });
  }
}

/* ==================== STAGE 7 SWAMP PROPS ==================== */

export function drawSwampCypress(ctx, tree, sx, sy) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const h = Math.round(tree.h || 78);
  px(ctx, x - 7, y - 12, 14, 12, "#192622");
  px(ctx, x - 5, y - h, 10, h, "#1e2e29");
  px(ctx, x - 4, y - h + 4, 2, h - 8, "#293d36");
  px(ctx, x - 24, y - h - 10, 48, 14, "#16241f");
  px(ctx, x - 18, y - h - 16, 36, 9, "#1c2e27");
  px(ctx, x - 12, y - h - 14, 24, 4, "#273d33");
  for (let mx = -20; mx <= 18; mx += 8) {
    const mh = 10 + (Math.abs(mx * 7) % 14);
    px(ctx, x + mx, y - h + 2, 2, mh, "#2d4537");
    px(ctx, x + mx, y - h + 2, 1, Math.max(4, mh - 4), "#3d5c48");
  }
}

export function drawShallowBog(ctx, bog, sx, sy, time) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(bog.w);
  px(ctx, x, y - 2, w, 4, C.swBogWater);
  const shift = Math.floor(time * 4) % 10;
  for (let wx = 2; wx < w - 4; wx += 12) {
    px(ctx, x + ((wx + shift) % Math.max(4, w - 6)), y - 2, 5, 1, C.swBogHi);
  }
}

export function drawQuagmireBog(ctx, q, sx, sy, time, blooms) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = Math.round(q.w);
  const h = Math.round(q.h || 24);
  px(ctx, x, y - 3, w, h + 3, "#1b2119");
  px(ctx, x + 1, y - 2, w - 2, Math.min(10, h), "#2d3826");
  const shift = Math.floor(time * 3) % 12;
  for (let wx = 2; wx < w - 6; wx += 10) {
    const swirl = Math.round(Math.sin(time * 2.5 + wx * 0.15));
    px(ctx, x + wx, y - 2 + swirl, 6, 2, "#465738");
    if ((wx + shift) % 20 < 8) {
      px(ctx, x + wx + 1, y - 3 + swirl, 3, 2, C.swMossHi);
    }
  }
  for (let bx = 10; bx < w - 10; bx += 24) {
    const bp = (time * 0.75 + bx * 0.04) % 1;
    const rad = bp < 0.7 ? 2 : 3;
    px(ctx, x + bx, y - 3 - Math.round(bp * 2), rad, 2, bp > 0.75 ? C.sporeGlow : C.swBogHi);
  }
  for (const rx of [x + 3, x + w - 5]) {
    px(ctx, rx, y - 16, 1, 14, C.swMossDark);
    px(ctx, rx - 1, y - 15, 3, 5, C.swBarkMid);
  }
  if (blooms) {
    blooms.push({
      x: x + w / 2,
      y: y - 2,
      r: 34,
      inner: "rgba(130, 180, 95, 0.22)",
      outer: "rgba(70, 100, 55, 0)",
    });
  }
}

export function drawBurnableWood(ctx, bw, sx, sy, time, blooms) {
  const x = Math.round(sx);
  const baseY = Math.round(sy + bw.h);
  const w = Math.round(bw.w);
  const h = Math.round(bw.h);

  if (bw.state === "ash") {
    px(ctx, x - 1, baseY - 5, w + 2, 5, C.ink);
    px(ctx, x, baseY - 4, w, 4, C.ashDark);
    px(ctx, x + 2, baseY - 4, Math.max(4, w - 4), 2, C.ashMid);
    px(ctx, x + 4, baseY - 4, Math.max(2, w - 8), 1, C.ashLight);
    if (Math.sin(time * 8 + bw.x) > 0) {
      px(ctx, x + Math.floor(w * 0.4), baseY - 2, 2, 1, C.flameMid);
    }
    return;
  }

  if (bw.state === "burning") {
    const bt = Math.min(1, (bw.burnTimer || 0) / (bw.burnDuration || 2.5));
    const curH = Math.max(8, Math.round(h * (1 - bt * 0.55)));
    px(ctx, x, baseY - curH, w, curH, C.ink);
    px(ctx, x + 1, baseY - curH + 1, w - 2, curH - 2, bt > 0.5 ? C.ashDark : C.swBarkDark);
    px(ctx, x + 2, baseY - curH + 3, Math.max(4, w - 4), 2, C.flameOut);
    if (curH > 12) {
      px(ctx, x + 3, baseY - curH + 8, Math.max(4, w - 6), 2, C.flameMid);
    }
    for (let i = 0; i < 3; i += 1) {
      drawSwampFlameCluster(ctx, x + 3 + Math.round((i / 2) * (w - 6)), baseY - curH + 2, time + i * 0.35, 1.05);
    }
    if (blooms) {
      blooms.push({
        x: x + w / 2,
        y: baseY - curH / 2,
        r: 26,
        inner: "rgba(255, 155, 50, 0.55)",
        outer: "rgba(232, 72, 56, 0)",
      });
    }
    return;
  }

  px(ctx, x, baseY - h, w, h, C.ink);
  px(ctx, x + 1, baseY - h + 1, w - 2, h - 2, C.swBarkMid);
  px(ctx, x + 2, baseY - h + 1, Math.min(4, w - 4), h - 2, C.swBarkHi);
  px(ctx, x + Math.max(4, w - 5), baseY - h + 1, 3, h - 2, C.swBarkDark);
  if (bw.isTree) {
    px(ctx, x - 6, baseY - h - 10, w + 12, 12, C.ink);
    px(ctx, x - 5, baseY - h - 9, w + 10, 10, C.swMossDark);
    px(ctx, x - 3, baseY - h - 8, w + 6, 4, C.swMossMid);
    px(ctx, x + 2, baseY - Math.round(h * 0.5), w - 4, 2, C.swBarkDark);
  } else {
    px(ctx, x + 1, baseY - Math.round(h * 0.65), w - 2, 4, C.ink);
    px(ctx, x + 2, baseY - Math.round(h * 0.65) + 1, w - 4, 2, C.bowLight);
    px(ctx, x + 1, baseY - Math.round(h * 0.25), w - 2, 4, C.ink);
    px(ctx, x + 2, baseY - Math.round(h * 0.25) + 1, w - 4, 2, C.bowLight);
    px(ctx, x + 2, baseY - h, Math.min(8, w - 4), 3, C.swMossMid);
  }
}

export function drawDeadBareTree(ctx, dt, sx, sy, time, blooms) {
  const cx = Math.round(sx);
  const gy = Math.round(sy);
  const treeH = Math.round(dt.h || 84);
  const tw = Math.round(dt.trunkW || 14);
  const tx = cx - Math.floor(tw / 2);

  if (dt.state === "ash") {
    px(ctx, cx - 16, gy - 5, 32, 5, C.ink);
    px(ctx, cx - 14, gy - 4, 28, 4, C.ashDark);
    px(ctx, cx - 10, gy - 5, 20, 3, C.ashMid);
    px(ctx, cx - 6, gy - 5, 12, 1, C.ashLight);
    if (Math.sin(time * 7 + dt.x) > 0) {
      px(ctx, cx - 2, gy - 3, 2, 1, C.flameMid);
    }
    return;
  }

  const bt = dt.state === "burning" ? Math.min(1, (dt.burnTimer || 0) / (dt.burnDuration || 5.0)) : 0;
  const bodyCol = bt > 0.55 ? C.ashDark : bt > 0.12 ? C.swBarkDark : C.swBarkMid;
  const hiCol = bt > 0.55 ? C.ashMid : C.swBarkHi;

  px(ctx, tx, gy - treeH, tw, treeH, C.ink);
  px(ctx, tx + 1, gy - treeH + 1, tw - 2, treeH - 1, bodyCol);
  px(ctx, tx + 2, gy - treeH + 1, 3, treeH - 2, hiCol);
  px(ctx, tx - 5, gy - 5, 6, 5, C.ink);
  px(ctx, tx - 4, gy - 4, 5, 4, bodyCol);
  px(ctx, tx + tw - 1, gy - 5, 6, 5, C.ink);
  px(ctx, tx + tw - 1, gy - 4, 5, 4, bodyCol);

  px(ctx, cx - 9, gy - treeH - 6, 2, 7, C.ink);
  px(ctx, cx - 8, gy - treeH - 5, 1, 5, bodyCol);
  px(ctx, cx + 6, gy - treeH - 7, 2, 8, C.ink);
  px(ctx, cx + 7, gy - treeH - 6, 1, 6, bodyCol);
  px(ctx, cx - 1, gy - treeH - 9, 2, 9, C.ink);

  if (dt.state === "burning") {
    const climbY = gy - Math.round(Math.min(1, bt / 0.85) * treeH);
    for (let fy = gy - 4; fy >= climbY; fy -= 12) {
      drawSwampFlameCluster(ctx, cx - 4 + ((fy * 3) % 9), fy, time + fy * 0.12, 1.05);
    }
    if (blooms) {
      blooms.push({
        x: cx,
        y: Math.round((gy + climbY) / 2),
        r: 36,
        inner: "rgba(255, 148, 45, 0.46)",
        outer: "rgba(232, 72, 56, 0)",
      });
    }
  }
}



