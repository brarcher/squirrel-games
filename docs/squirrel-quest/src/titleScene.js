/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * HD-2D Pixel Art (Sunlit Octopath Grotto) renderer for the Squirrel Quest title screen,
 * faithfully adapted from Branden's hand-drawn sketch:
 * - Offscreen crisp 4x pixel-art buffer (225x145 -> 900x580, imageSmoothingEnabled = false)
 *   for dithered cavern skies, sloping cracked mossy cavern walls, central boulder pedestal,
 *   emerald mossy mound, gleaming Sword in the Stone, animated pixel water ripples,
 *   3 fluttering winged pixel fireflies, and crisp pixel-serif "Squirrel [sword] quest" logo
 * - Full-resolution HD-2D lighting pass layered on top: volumetric golden god-rays,
 *   soft sword gem & firefly bloom, shimmering water reflections, drifting light motes,
 *   and gentle atmospheric depth vignette
 */

const PW = 225;
const PH = 145;

// Crisp custom pixel-serif glyphs (2x scaled on full 900x580 canvas for razor-sharp RPG title art!)
const PIXEL_FONT = {
  S: [
    "..XXXXXX.",
    ".XX....XX",
    "XX......X",
    "XX.......",
    ".XXXXXX..",
    "......XX.",
    ".......XX",
    "XX.....XX",
    ".XXXXXXX.",
    "XX.......",
  ],
  q: [
    ".........",
    ".........",
    "..XXXXX..",
    ".XX...XX.",
    "XX.....XX",
    "XX.....XX",
    ".XX...XX.",
    "..XXXXXX.",
    "......XX.",
    "......XX.",
    ".....XXXX",
  ],
  u: [
    ".........",
    ".........",
    "XX.....XX",
    "XX.....XX",
    "XX.....XX",
    "XX.....XX",
    "XX....XXX",
    ".XXXXX.XX",
    ".........",
  ],
  i: [
    "...XX....",
    "...XX....",
    ".........",
    "..XXX....",
    "...XX....",
    "...XX....",
    "...XX....",
    "..XXXX...",
    ".........",
  ],
  r: [
    ".........",
    ".........",
    "XX..XXX..",
    "XXX...XX.",
    "XX.......",
    "XX.......",
    "XX.......",
    "XXXX.....",
    ".........",
  ],
  e: [
    ".........",
    ".........",
    "..XXXXX..",
    ".XX...XX.",
    "XXXXXXXX.",
    "XX.......",
    ".XX...XX.",
    "..XXXXX..",
    ".........",
  ],
  l: [
    "..XXX....",
    "...XX....",
    "...XX....",
    "...XX....",
    "...XX....",
    "...XX....",
    "...XX....",
    "..XXXX...",
    ".........",
  ],
  s: [
    ".........",
    ".........",
    ".XXXXXX..",
    "XX.......",
    ".XXXXX...",
    ".....XX..",
    "XX...XX..",
    ".XXXXX...",
    ".........",
  ],
  // Stylized sword-like final "t" matching the sketch's elongated crossguard & pointed tip
  t: [
    "...XX....",
    "...XX....",
    "XXXXXXXX.",
    "...XX....",
    "...XX....",
    "...XX....",
    "...XX....",
    "...XX....",
    "...XX....",
    "....X....",
  ],
};

const PALETTE = {
  sky: ["#fff4c2", "#b8e1e8", "#5f9cb3", "#366982"],
  arch: "rgba(38, 72, 92, 0.34)",
  wallBase: "#685c54",
  wallDark: "#473e39",
  wallMid: "#7d7066",
  wallRim: "#a79884",
  wallHighlight: "#cfc0a8",
  wallCrack: "#2c221d",
  rockLight: "#adb6be",
  rockMid: "#828e99",
  rockDark: "#586370",
  mossBright: "#72d672",
  mossMid: "#3fa35b",
  mossDark: "#246b3c",
  waterTop: "#55c6e8",
  waterMid: "#2c8fc2",
  waterDeep: "#185985",
  outline: "#231710",
};

export class TitleScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.time = 0;

    // Offscreen low-res pixel buffer for crisp 4x pixel art
    this.pixCanvas = document.createElement("canvas");
    this.pixCanvas.width = PW;
    this.pixCanvas.height = PH;
    this.pctx = this.pixCanvas.getContext("2d");

    // Three signature tiny glowing winged fireflies around the sword (matching sketch!)
    this.fireflies = [
      { bx: 89, by: 64, ax: 2.8, ay: 2.0, sp: 1.5, ph: 0.4 },
      { bx: 116, by: 54, ax: 3.2, ay: 2.2, sp: 1.85, ph: 2.2 },
      { bx: 132, by: 67, ax: 2.6, ay: 1.8, sp: 1.4, ph: 4.1 },
    ];

    // Drifting HD golden dust motes in the sunbeam
    this.motes = Array.from({ length: 24 }, (_, i) => ({
      x: 340 + ((i * 39) % 220),
      y: 75 + ((i * 47) % 305),
      r: 1.8 + (i % 3) * 1.1,
      vy: 8 + (i % 4) * 3.5,
      ph: i * 1.1,
    }));
  }

  update(dt) {
    this.time += dt;
    for (const mote of this.motes) {
      mote.y -= mote.vy * dt;
      if (mote.y < 60) {
        mote.y = 372;
      }
    }
  }

  render() {
    this._renderPixelLayer();
    this._renderHDComposite();
  }

  _px(x, y, w, h, color) {
    this.pctx.fillStyle = color;
    this.pctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  _drawPixelCircle(cx, cy, r, color) {
    this.pctx.fillStyle = color;
    const r2 = r * r;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dy * dy <= r2) {
          this.pctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
        }
      }
    }
  }

  _drawPixelCrack(x, y, pts, color) {
    this.pctx.fillStyle = color;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let s = 0; s <= steps; s += 1) {
        const rx = Math.round(x + x0 + ((x1 - x0) * s) / Math.max(1, steps));
        const ry = Math.round(y + y0 + ((y1 - y0) * s) / Math.max(1, steps));
        this.pctx.fillRect(rx, ry, 1, 1);
      }
    }
  }

  _renderPixelLayer() {
    const pctx = this.pctx;
    const st = PALETTE;
    pctx.clearRect(0, 0, PW, PH);

    // 1. Stepped sunlit cavern sky backdrop with Bayer-dither transitions
    const bands = [
      [0, 28, st.sky[0]],
      [28, 60, st.sky[1]],
      [60, 92, st.sky[2]],
      [92, PH, st.sky[3]],
    ];
    for (const [y0, y1, col] of bands) {
      this._px(0, y0, PW, y1 - y0, col);
    }

    const transitions = [
      [26, st.sky[1]],
      [58, st.sky[2]],
      [90, st.sky[3]],
    ];
    for (const [ty, col] of transitions) {
      pctx.fillStyle = col;
      for (let y = ty; y < ty + 4; y += 1) {
        for (let x = 0; x < PW; x += 1) {
          if ((x + y) % 2 === 0 && (y - ty < 2 ? x % 2 === 0 : true)) {
            pctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }

    // Distant cavern arch silhouette
    pctx.fillStyle = st.arch;
    for (let y = 48; y < 112; y += 1) {
      const t = (y - 48) / 64;
      const halfW = Math.round(14 + Math.sqrt(t) * 52);
      pctx.fillRect(112 - halfW, y, halfW * 2, 1);
    }

    // 2. Crystal-blue pixel cave pool
    const waterY = 110;
    this._px(52, waterY, PW - 104, 12, st.waterTop);
    this._px(52, waterY + 12, PW - 104, 12, st.waterMid);
    this._px(52, waterY + 24, PW - 104, PH - (waterY + 24), st.waterDeep);

    pctx.fillStyle = st.waterMid;
    for (let x = 52; x < PW - 52; x += 2) pctx.fillRect(x, waterY + 11, 1, 1);
    pctx.fillStyle = st.waterDeep;
    for (let x = 53; x < PW - 52; x += 2) pctx.fillRect(x, waterY + 23, 1, 1);

    // Subtle pixel reflection glints directly under the sunbeam
    const shimmerShift = Math.round(Math.sin(this.time * 2.4));
    this._px(105 + shimmerShift, waterY + 5, 14, 1, "#c9f4ff");
    this._px(108 - shimmerShift, waterY + 10, 9, 1, "#fff6c2");
    this._px(106 + shimmerShift, waterY + 16, 12, 1, "#8ce0f5");

    // Wavy water horizon line
    for (let x = 58; x < PW - 58; x += 1) {
      const wy = waterY + Math.round(Math.sin(x * 0.25 + this.time * 2.2) * 0.6);
      this._px(x, wy, 1, 1, st.outline);
    }

    // Animated cartoon pixel "w" ripples matching the sketch
    const ripples = [
      [72, 117],
      [148, 118],
      [86, 126],
      [139, 127],
      [112, 133],
      [70, 137],
      [154, 138],
    ];
    ripples.forEach(([rx, ry], idx) => {
      const dx = Math.round(Math.sin(this.time * 1.8 + idx * 1.4) * 1.2);
      const x = rx + dx;
      this._px(x - 3, ry, 2, 1, "#d8f8ff");
      this._px(x - 1, ry + 1, 1, 1, "#ffffff");
      this._px(x, ry, 1, 1, "#d8f8ff");
      this._px(x + 1, ry + 1, 1, 1, "#ffffff");
      this._px(x + 2, ry, 2, 1, "#d8f8ff");
    });

    // 3. Central cracked pixel boulder pedestal
    this._px(84, 111, 57, 1, "#e6faff");
    this._px(87, 112, 51, 1, "rgba(255, 255, 255, 0.55)");

    for (let y = 82; y <= 111; y += 1) {
      let halfW = 28;
      if (y < 86) halfW = 22 + (y - 82) * 1.5;
      else if (y > 107) halfW = 28 - (y - 107) * 0.6;
      const x0 = Math.round(112 - halfW);
      const w = Math.round(halfW * 2);
      this._px(x0, y, w, 1, st.rockMid);
      this._px(x0 + 1, y, Math.round(w * 0.36), 1, st.rockLight);
      this._px(x0 + Math.round(w * 0.72), y, Math.round(w * 0.28), 1, st.rockDark);
      if (y >= 106) this._px(x0 + 1, y, w - 2, 1, st.rockDark);
      // Dither rock shading seam
      if (y % 2 === 0) {
        this._px(x0 + Math.round(w * 0.36), y, 1, 1, st.rockLight);
        this._px(x0 + Math.round(w * 0.71), y, 1, 1, st.rockDark);
      }
      this._px(x0, y, 1, 1, st.outline);
      this._px(x0 + w - 1, y, 1, 1, st.outline);
    }
    this._px(90, 82, 45, 1, st.outline);
    this._px(86, 111, 53, 1, st.outline);

    // Pedestal pixel cracks
    this._drawPixelCrack(94, 92, [[0, 0], [3, 2], [2, 6], [5, 4]], st.wallCrack);
    this._drawPixelCrack(119, 88, [[0, 0], [-2, 3], [1, 6]], st.wallCrack);
    this._drawPixelCrack(109, 100, [[0, 0], [4, 1], [2, 5]], st.wallCrack);
    this._drawPixelCrack(128, 97, [[0, 0], [-3, 2], [-1, 5]], st.wallCrack);

    // 4. Emerald mossy dome atop boulder
    for (let y = 73; y <= 84; y += 1) {
      const t = (y - 73) / 11;
      const halfW = Math.round(Math.sqrt(t) * 23);
      const x0 = 112 - halfW;
      const w = halfW * 2 + 1;
      this._px(x0, y, w, 1, y < 77 ? st.mossBright : y < 82 ? st.mossMid : st.mossDark);
      if (y === 77) {
        for (let dx = 1; dx < w - 1; dx += 2) this._px(x0 + dx, y, 1, 1, st.mossBright);
      }
      this._px(x0, y, 1, 1, st.outline);
      this._px(x0 + w - 1, y, 1, 1, st.outline);
    }
    this._px(90, 84, 45, 1, st.outline);

    // Hanging moss tufts, tiny pixel grass, & tiny golden wildflowers
    this._px(94, 85, 3, 2, st.mossMid);
    this._px(103, 85, 2, 2, st.mossDark);
    this._px(123, 85, 3, 2, st.mossMid);
    this._px(98, 79, 1, 2, st.mossDark);
    this._px(126, 79, 1, 2, st.mossDark);
    this._px(100, 80, 1, 1, "#ffe566");
    this._px(124, 80, 1, 1, "#fff6b8");
    this._px(118, 81, 1, 1, "#ffd166");

    // 5. Pixel Sword in the Stone!
    this._px(110, 67, 5, 12, "#dbeeff");
    this._px(110, 67, 2, 12, "#ffffff");
    this._px(113, 67, 2, 12, "#8eaec7");
    this._px(112, 68, 1, 10, "#5e7c96");
    this._px(109, 67, 1, 12, st.outline);
    this._px(115, 67, 1, 12, st.outline);

    // Moss collar at blade entry
    this._px(108, 78, 9, 2, st.mossDark);
    this._px(109, 77, 7, 1, st.mossBright);

    // Golden crossguard + circular pixel end-caps
    this._px(104, 64, 17, 3, "#f7bc3e");
    this._px(105, 64, 15, 1, "#fff094");
    this._px(104, 63, 17, 1, st.outline);
    this._px(104, 67, 17, 1, st.outline);
    this._px(102, 64, 3, 3, "#ffe46e");
    this._px(103, 65, 1, 1, "#7ae8ff");
    this._px(101, 64, 1, 3, st.outline);
    this._px(120, 64, 3, 3, "#ffe46e");
    this._px(121, 65, 1, 1, "#7ae8ff");
    this._px(123, 64, 1, 3, st.outline);

    // Wrapped leather hilt
    this._px(111, 58, 3, 6, "#8a4f2d");
    this._px(112, 59, 1, 1, "#c9854a");
    this._px(112, 61, 1, 1, "#c9854a");
    this._px(110, 58, 1, 6, st.outline);
    this._px(114, 58, 1, 6, st.outline);

    // Faceted cyan diamond gem pommel
    this._px(112, 53, 1, 1, "#ffffff");
    this._px(111, 54, 3, 1, "#b8f4ff");
    this._px(110, 55, 5, 2, "#45d0ff");
    this._px(111, 57, 3, 1, "#1e88e5");
    this._px(112, 52, 1, 1, st.outline);
    this._px(110, 54, 1, 1, st.outline);
    this._px(114, 54, 1, 1, st.outline);
    this._px(109, 55, 1, 2, st.outline);
    this._px(115, 55, 1, 2, st.outline);

    // 6. Sloping cracked stone cavern walls framing left & right (matches sketch!)
    for (let y = 0; y < PH; y += 1) {
      const edge = y < 110 ? Math.round(18 + (y / 110) * 45) : 63 + Math.round((y - 110) * 0.06);

      // Left wall
      this._px(0, y, edge, 1, y % 9 < 3 ? st.wallMid : st.wallBase);
      this._px(0, y, Math.max(0, edge - 14), 1, st.wallDark);
      if (edge > 16 && y % 2 === 0) this._px(edge - 14, y, 2, 1, st.wallBase);
      this._px(edge - 5, y, 5, 1, st.wallRim);
      this._px(edge - 1, y, 1, 1, st.wallHighlight);
      this._px(edge - 6, y, 1, 1, st.outline);
      this._px(edge, y, 1, 1, st.outline);

      // Right wall
      const rStart = PW - edge;
      this._px(rStart, y, edge, 1, y % 9 < 3 ? st.wallMid : st.wallBase);
      this._px(rStart + 14, y, Math.max(0, edge - 14), 1, st.wallDark);
      if (edge > 16 && y % 2 === 1) this._px(rStart + 12, y, 2, 1, st.wallBase);
      this._px(rStart, y, 5, 1, st.wallRim);
      this._px(rStart, y, 1, 1, st.wallHighlight);
      this._px(rStart + 5, y, 1, 1, st.outline);
      this._px(rStart - 1, y, 1, 1, st.outline);
    }

    // Cavern wall pixel cracks
    this._drawPixelCrack(12, 44, [[0, 0], [3, 1], [5, -1], [3, 4]], st.wallCrack);
    this._drawPixelCrack(26, 56, [[0, 0], [-2, 3], [0, 6]], st.wallCrack);
    this._drawPixelCrack(16, 84, [[0, 0], [4, -1], [6, 2]], st.wallCrack);
    this._drawPixelCrack(12, 108, [[0, 0], [4, 2], [2, 6]], st.wallCrack);
    this._drawPixelCrack(44, 122, [[0, 0], [-3, 2], [-1, 5]], st.wallCrack);

    this._drawPixelCrack(210, 48, [[0, 0], [-3, 1], [-5, -1], [-3, 4]], st.wallCrack);
    this._drawPixelCrack(196, 62, [[0, 0], [2, 3], [0, 6]], st.wallCrack);
    this._drawPixelCrack(206, 90, [[0, 0], [-4, -1], [-6, 2]], st.wallCrack);
    this._drawPixelCrack(212, 114, [[0, 0], [-4, 2], [-2, 6]], st.wallCrack);
    this._drawPixelCrack(180, 124, [[0, 0], [3, 2], [1, 5]], st.wallCrack);

    // Emerald moss patches clinging to the cavern slopes
    this._drawPixelCircle(28, 38, 4, st.mossMid);
    this._drawPixelCircle(27, 37, 2, st.mossBright);
    this._drawPixelCircle(46, 74, 5, st.mossMid);
    this._drawPixelCircle(45, 73, 3, st.mossBright);
    this._drawPixelCircle(58, 106, 4, st.mossMid);

    this._drawPixelCircle(196, 40, 4, st.mossMid);
    this._drawPixelCircle(197, 39, 2, st.mossBright);
    this._drawPixelCircle(178, 76, 5, st.mossMid);
    this._drawPixelCircle(179, 75, 3, st.mossBright);
    this._drawPixelCircle(166, 106, 4, st.mossMid);

    // 7. Three tiny glowing winged pixel fireflies around the sword
    this.fireflies.forEach((fly, idx) => {
      const fx = Math.round(fly.bx + Math.sin(this.time * fly.sp + fly.ph) * fly.ax);
      const fy = Math.round(fly.by + Math.cos(this.time * (fly.sp * 1.2) + fly.ph) * fly.ay);
      const flap = Math.sin(this.time * 22 + idx * 2) > 0 ? -1 : 0;
      this._px(fx - 3, fy + flap, 2, 1, "#fffff2");
      this._px(fx + 2, fy + flap, 2, 1, "#fffff2");
      this._px(fx - 1, fy, 3, 2, "#fff380");
      this._px(fx, fy, 1, 1, "#ffffff");
    });
  }

  _renderHDComposite() {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    // 1. Blit razor-sharp 4x pixel-art buffer
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(this.pixCanvas, 0, 0, PW, PH, 0, 0, W, H);

    // 2. HD-2D Volumetric Golden Sunbeam (God-Rays)
    const pulse = 0.9 + Math.sin(this.time * 1.4) * 0.1;
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    const beamGrad = ctx.createLinearGradient(450, 0, 450, 385);
    beamGrad.addColorStop(0, `rgba(255, 240, 168, ${0.46 * pulse})`);
    beamGrad.addColorStop(0.55, `rgba(255, 240, 168, ${0.24 * pulse})`);
    beamGrad.addColorStop(1, "rgba(255, 240, 168, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(400, 0);
    ctx.lineTo(500, 0);
    ctx.lineTo(576, 376);
    ctx.lineTo(324, 376);
    ctx.closePath();
    ctx.fill();

    // Inner concentrated sun shaft onto the sword
    const coreGrad = ctx.createLinearGradient(450, 0, 450, 336);
    coreGrad.addColorStop(0, `rgba(255, 252, 224, ${0.38 * pulse})`);
    coreGrad.addColorStop(1, "rgba(255, 252, 224, 0)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.moveTo(426, 0);
    ctx.lineTo(474, 0);
    ctx.lineTo(516, 336);
    ctx.lineTo(384, 336);
    ctx.closePath();
    ctx.fill();

    // 3. Soft Cyan-Gold Sword Gem Bloom + Water Glow Reflection
    const swordAura = ctx.createRadialGradient(450, 232, 6, 450, 240, 82);
    swordAura.addColorStop(0, `rgba(170, 244, 255, ${0.48 * pulse})`);
    swordAura.addColorStop(0.45, "rgba(255, 240, 165, 0.24)");
    swordAura.addColorStop(1, "rgba(255, 240, 165, 0)");
    ctx.fillStyle = swordAura;
    ctx.beginPath();
    ctx.arc(450, 240, 82, 0, Math.PI * 2);
    ctx.fill();

    const waterGlow = ctx.createRadialGradient(450, 485, 16, 450, 505, 175);
    waterGlow.addColorStop(0, `rgba(255, 240, 168, ${0.26 * pulse})`);
    waterGlow.addColorStop(1, "rgba(255, 240, 168, 0)");
    ctx.fillStyle = waterGlow;
    ctx.fillRect(220, 440, 460, 140);

    // 4. Firefly Bioluminescent Bloom + Floating Golden Light Motes
    this.fireflies.forEach((fly, idx) => {
      const fx = (fly.bx + Math.sin(this.time * fly.sp + fly.ph) * fly.ax) * 4;
      const fy = (fly.by + Math.cos(this.time * (fly.sp * 1.2) + fly.ph) * fly.ay) * 4;
      const glow = 0.72 + Math.sin(this.time * 4.2 + idx * 1.8) * 0.28;
      const halo = ctx.createRadialGradient(fx, fy, 2, fx, fy, 36);
      halo.addColorStop(0, `rgba(255, 252, 160, ${0.65 * glow})`);
      halo.addColorStop(0.45, `rgba(205, 255, 110, ${0.28 * glow})`);
      halo.addColorStop(1, "rgba(205, 255, 110, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(fx, fy, 36, 0, Math.PI * 2);
      ctx.fill();
    });

    for (const mote of this.motes) {
      const mx = mote.x + Math.sin(this.time * 0.9 + mote.ph) * 8;
      const alpha = (0.24 + Math.sin(this.time * 2.4 + mote.ph) * 0.2) * 0.9;
      ctx.fillStyle = `rgba(255, 250, 196, ${alpha})`;
      ctx.beginPath();
      ctx.arc(mx, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 5. Gentle HD-2D Atmospheric Depth Vignette
    ctx.save();
    const vig = ctx.createRadialGradient(450, 290, 180, 450, 290, 520);
    vig.addColorStop(0, "rgba(18, 22, 34, 0)");
    vig.addColorStop(1, "rgba(18, 22, 34, 0.28)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // 6. Crisp Pixel-Art RPG Logo: "Squirrel [pixel sword] quest"
    this._drawPixelRpgTitle(ctx);
  }

  _drawPixelWord(ctx, word, startX, startY, pxSize) {
    const stepX = 10 * pxSize;
    const outline = PALETTE.outline;

    for (let i = 0; i < word.length; i += 1) {
      const ch = word[i];
      const glyph = PIXEL_FONT[ch];
      if (!glyph) continue;
      const gx = startX + i * stepX;

      // Pass 1: Drop shadow + 1-pixel crisp RPG outline
      for (let r = 0; r < glyph.length; r += 1) {
        const row = glyph[r];
        for (let c = 0; c < row.length; c += 1) {
          if (row[c] !== "X") continue;
          const x = gx + c * pxSize;
          const y = startY + r * pxSize;

          ctx.fillStyle = "rgba(18, 12, 8, 0.45)";
          ctx.fillRect(x + pxSize, y + pxSize * 1.5, pxSize, pxSize);

          ctx.fillStyle = outline;
          ctx.fillRect(x - pxSize, y, pxSize * 3, pxSize);
          ctx.fillRect(x, y - pxSize, pxSize, pxSize * 3);
        }
      }

      // Pass 2: Shaded golden RPG fill (bright ivory top -> warm gold -> amber bottom)
      for (let r = 0; r < glyph.length; r += 1) {
        const row = glyph[r];
        const color =
          r <= 2 ? "#fff8ba" : r <= 5 ? "#ffd24c" : r <= 7 ? "#f09d30" : "#c76b1e";
        ctx.fillStyle = color;
        for (let c = 0; c < row.length; c += 1) {
          if (row[c] !== "X") continue;
          ctx.fillRect(gx + c * pxSize, startY + r * pxSize, pxSize, pxSize);
        }
      }
    }
  }

  _drawPixelRpgTitle(ctx) {
    ctx.save();
    const pxSize = 4;
    const titleTopY = 74;
    const swordX = 500;

    // Left word: "Squirrel" (8 chars * 40px = 320px wide)
    this._drawPixelWord(ctx, "Squirrel", swordX - 352, titleTopY, pxSize);

    // Right word: "quest" (5 chars * 40px = 200px wide)
    this._drawPixelWord(ctx, "quest", swordX + 32, titleTopY, pxSize);

    // Center dividing vertical pixel sword (matches sketch!)
    const sx = swordX;
    const sy = titleTopY + 20;

    // Sword dark shadow
    ctx.fillStyle = "rgba(18, 12, 8, 0.42)";
    ctx.fillRect(sx - 6, sy - 14, 20, 56);
    ctx.fillRect(sx - 18, sy - 22, 44, 14);

    // Crisp pixel outline
    ctx.fillStyle = PALETTE.outline;
    ctx.fillRect(sx - 10, sy - 18, 20, 56);
    ctx.fillRect(sx - 6, sy + 38, 12, 8);
    ctx.fillRect(sx - 2, sy + 46, 4, 6);
    ctx.fillRect(sx - 22, sy - 26, 44, 14);
    ctx.fillRect(sx - 8, sy - 42, 16, 18);
    ctx.fillRect(sx - 10, sy - 54, 20, 14);

    // Steel blade pixels
    ctx.fillStyle = "#e8f6ff";
    ctx.fillRect(sx - 6, sy - 14, 6, 48);
    ctx.fillStyle = "#9ec2db";
    ctx.fillRect(sx, sy - 14, 6, 48);
    ctx.fillStyle = "#d4ecfc";
    ctx.fillRect(sx - 3, sy + 34, 6, 8);

    // Golden crossguard
    ctx.fillStyle = "#ffd654";
    ctx.fillRect(sx - 18, sy - 22, 36, 6);
    ctx.fillStyle = "#fff6b8";
    ctx.fillRect(sx - 18, sy - 22, 36, 2);

    // Grip & glowing cyan diamond gem pommel
    ctx.fillStyle = "#8a4f2d";
    ctx.fillRect(sx - 4, sy - 38, 8, 16);
    ctx.fillStyle = "#52d8ff";
    ctx.fillRect(sx - 6, sy - 50, 12, 8);
    ctx.fillStyle = "#d9fbff";
    ctx.fillRect(sx - 2, sy - 50, 4, 4);

    // Twinkling pixel sparkle near top-left of "S" and top-right of "t"
    const twinkle = Math.sin(this.time * 3.6) > 0 ? 4 : 0;
    ctx.fillStyle = "#7ceeff";
    ctx.fillRect(132, 72 - twinkle / 2, 4, 12 + twinkle);
    ctx.fillRect(128 - twinkle / 2, 76, 12 + twinkle, 4);

    ctx.fillStyle = "#fff6b0";
    ctx.fillRect(722, 74 - twinkle / 2, 4, 12 + twinkle);
    ctx.fillRect(718 - twinkle / 2, 78, 12 + twinkle, 4);

    ctx.restore();
  }
}
