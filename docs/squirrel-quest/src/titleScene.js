/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * 2D cartoon canvas renderer for the Squirrel Quest title screen,
 * faithfully adapted from Branden's hand-drawn sketch:
 * - Ornate "Squirrel [sword] quest" fantasy title across the top
 * - Sloping mossy cracked stone cavern walls framing left and right
 * - Glowing golden sunbeam shining from the cavern ceiling onto the sword
 * - Central cracked boulder pedestal topped with an emerald mossy mound
 * - Gleaming silver-and-gold sword with gem pommel planted in the stone
 * - Three tiny glowing winged fireflies fluttering around the sword
 * - Shimmering crystal-blue cave pool with animated cartoon wave ripples
 */

const ROCK_CRACKS_LEFT = [
  { x: 54, y: 174, d: [[0, 0], [10, 4], [16, -2], [11, 12]] },
  { x: 112, y: 215, d: [[0, 0], [-8, 8], [-2, 16]] },
  { x: 42, y: 262, d: [[0, 0], [12, 3], [8, 12]] },
  { x: 146, y: 286, d: [[0, 0], [-10, 6], [-14, 15], [-4, 11]] },
  { x: 76, y: 332, d: [[0, 0], [14, -4], [20, 6]] },
  { x: 184, y: 360, d: [[0, 0], [-9, 7], [-5, 16]] },
  { x: 48, y: 416, d: [[0, 0], [15, 5], [10, 16], [22, 13]] },
  { x: 132, y: 452, d: [[0, 0], [9, -6], [17, 4]] },
  { x: 82, y: 518, d: [[0, 0], [14, 6], [6, 15]] },
  { x: 196, y: 492, d: [[0, 0], [-11, 5], [-7, 15]] },
];

const ROCK_CRACKS_RIGHT = [
  { x: 842, y: 186, d: [[0, 0], [-12, 5], [-18, -2], [-10, 14]] },
  { x: 774, y: 230, d: [[0, 0], [11, 7], [5, 16]] },
  { x: 856, y: 294, d: [[0, 0], [-14, 4], [-9, 14]] },
  { x: 734, y: 318, d: [[0, 0], [12, 6], [16, 16], [6, 12]] },
  { x: 816, y: 374, d: [[0, 0], [-15, -3], [-21, 8]] },
  { x: 718, y: 410, d: [[0, 0], [10, 8], [4, 18]] },
  { x: 846, y: 456, d: [[0, 0], [-16, 4], [-10, 15], [-22, 12]] },
  { x: 758, y: 496, d: [[0, 0], [-10, -6], [-18, 5]] },
  { x: 822, y: 534, d: [[0, 0], [-13, 6], [-6, 14]] },
  { x: 696, y: 472, d: [[0, 0], [10, 4], [14, 13]] },
];

const PEDESTAL_CRACKS = [
  { x: 382, y: 376, d: [[0, 0], [14, 7], [10, 22], [22, 15]] },
  { x: 472, y: 354, d: [[0, 0], [-8, 12], [2, 20]] },
  { x: 438, y: 406, d: [[0, 0], [13, 5], [8, 16], [19, 13]] },
  { x: 520, y: 392, d: [[0, 0], [-11, 8], [-6, 17]] },
  { x: 364, y: 422, d: [[0, 0], [10, 4], [6, 12]] },
];

export class TitleScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.time = 0;

    // Three signature tiny glowing fireflies around the sword (matching sketch positions!)
    this.fireflies = [
      { baseX: 356, baseY: 256, ampX: 11, ampY: 8, speed: 1.55, phase: 0.4, scale: 1.0 },
      { baseX: 462, baseY: 214, ampX: 13, ampY: 9, speed: 1.85, phase: 2.2, scale: 1.05 },
      { baseX: 526, baseY: 266, ampX: 10, ampY: 7, speed: 1.4, phase: 4.1, scale: 0.95 },
    ];

    // Gentle floating sunbeam dust motes
    this.motes = Array.from({ length: 18 }, (_, i) => ({
      x: 345 + ((i * 37) % 210),
      y: 120 + ((i * 53) % 240),
      r: 1.8 + (i % 3) * 1.1,
      speedY: 7 + (i % 4) * 3.5,
      drift: 6 + (i % 3) * 4,
      phase: i * 1.1,
    }));
  }

  update(dt) {
    this.time += dt;
    for (const mote of this.motes) {
      mote.y -= mote.speedY * dt;
      if (mote.y < 80) {
        mote.y = 355 + (mote.phase % 20);
      }
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    // 1. Bright sunlit grotto background (open cavern sky + misty cavern depths)
    this._drawGrottoBackdrop(ctx, w, h);

    // 2. Golden sunbeam pouring from top opening down to the sword and boulder
    this._drawSunbeam(ctx, w, h);

    // 3. Crystal-blue cave pool across the bottom
    this._drawWaterPool(ctx, w, h);

    // 4. Central cracked boulder pedestal + lush emerald mossy mound
    this._drawPedestalAndMound(ctx);

    // 5. Legendary Sword in the Stone with glowing gem pommel
    this._drawSwordInStone(ctx);

    // 6. Sloping cracked cavern walls framing left & right (matching sketch)
    this._drawCavernWalls(ctx, w, h);

    // 7. Floating sunbeam motes & the 3 tiny glowing fireflies around the sword
    this._drawSunbeamMotes(ctx);
    this._drawFireflies(ctx);

    // 8. Ornate fantasy title lettering across the top: "Squirrel [sword] quest"
    this._drawFantasyTitle(ctx, w);
  }

  _drawGrottoBackdrop(ctx, w, h) {
    const bg = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    bg.addColorStop(0, "#fff8db");
    bg.addColorStop(0.28, "#dff5f7");
    bg.addColorStop(0.68, "#9fd7e6");
    bg.addColorStop(1, "#69b1cc");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Soft distant cavern arch silhouette for cozy depth
    ctx.save();
    ctx.fillStyle = "rgba(72, 124, 148, 0.22)";
    ctx.beginPath();
    ctx.moveTo(190, 445);
    ctx.quadraticCurveTo(300, 210, 450, 200);
    ctx.quadraticCurveTo(600, 210, 710, 445);
    ctx.closePath();
    ctx.fill();

    // Subtle sunlit atmospheric halo around the upper center
    const glow = ctx.createRadialGradient(450, 90, 20, 450, 175, 290);
    glow.addColorStop(0, "rgba(255, 246, 196, 0.85)");
    glow.addColorStop(0.55, "rgba(255, 232, 145, 0.22)");
    glow.addColorStop(1, "rgba(255, 232, 145, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  _drawSunbeam(ctx) {
    const pulse = 0.92 + Math.sin(this.time * 1.4) * 0.08;
    ctx.save();

    // Main outer trapezoid sunbeam matching sketch's diagonal beam lines
    const beamGrad = ctx.createLinearGradient(450, 0, 450, 390);
    beamGrad.addColorStop(0, `rgba(255, 244, 176, ${0.62 * pulse})`);
    beamGrad.addColorStop(0.55, `rgba(255, 234, 142, ${0.34 * pulse})`);
    beamGrad.addColorStop(1, `rgba(255, 236, 158, ${0.08 * pulse})`);

    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(404, 0);
    ctx.lineTo(496, 0);
    ctx.lineTo(568, 368);
    ctx.lineTo(332, 368);
    ctx.closePath();
    ctx.fill();

    // Brighter inner core shaft onto the sword
    const innerGrad = ctx.createLinearGradient(450, 0, 450, 340);
    innerGrad.addColorStop(0, `rgba(255, 252, 224, ${0.52 * pulse})`);
    innerGrad.addColorStop(1, "rgba(255, 248, 200, 0.02)");
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.moveTo(426, 0);
    ctx.lineTo(474, 0);
    ctx.lineTo(516, 336);
    ctx.lineTo(384, 336);
    ctx.closePath();
    ctx.fill();

    // Crisp faint cartoon sunbeam edge highlights echoing the sketch's beam lines
    ctx.strokeStyle = "rgba(255, 244, 184, 0.55)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(404, 0);
    ctx.lineTo(336, 355);
    ctx.moveTo(496, 0);
    ctx.lineTo(564, 355);
    ctx.stroke();

    ctx.restore();
  }

  _drawWaterPool(ctx, w, h) {
    const waterTop = 442;
    ctx.save();

    // Crystal-blue grotto water fill
    const waterGrad = ctx.createLinearGradient(0, waterTop, 0, h);
    waterGrad.addColorStop(0, "#79dbf5");
    waterGrad.addColorStop(0.45, "#42b5e2");
    waterGrad.addColorStop(1, "#2486bd");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(210, waterTop, w - 420, h - waterTop);

    // Golden sunbeam reflection shimmering on the water
    const reflectAlpha = 0.24 + Math.sin(this.time * 2.1) * 0.06;
    const reflectGrad = ctx.createRadialGradient(450, 476, 15, 450, 505, 165);
    reflectGrad.addColorStop(0, `rgba(255, 246, 178, ${reflectAlpha})`);
    reflectGrad.addColorStop(1, "rgba(255, 246, 178, 0)");
    ctx.fillStyle = reflectGrad;
    ctx.fillRect(220, waterTop, w - 440, h - waterTop);

    // Top wavy water horizon line (cartoon outline)
    ctx.strokeStyle = "#2d4c63";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = 232; x <= 668; x += 12) {
      const waveY = waterTop + Math.sin(x * 0.045 + this.time * 2.0) * 2.4;
      if (x === 232) {
        ctx.moveTo(x, waveY);
      } else {
        ctx.lineTo(x, waveY);
      }
    }
    ctx.stroke();

    // Cute cartoon "w" wave ripples across the pool (echoing the sketch!)
    const ripples = [
      { x: 294, y: 468, s: 1.0 },
      { x: 598, y: 472, s: 0.95 },
      { x: 342, y: 504, s: 0.9 },
      { x: 562, y: 508, s: 1.0 },
      { x: 452, y: 528, s: 1.1 },
      { x: 282, y: 544, s: 0.85 },
      { x: 618, y: 548, s: 0.9 },
    ];
    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    for (let i = 0; i < ripples.length; i += 1) {
      const r = ripples[i];
      const dx = Math.sin(this.time * 1.6 + i * 1.3) * 4;
      const rx = r.x + dx;
      const ry = r.y;
      ctx.beginPath();
      ctx.moveTo(rx - 10 * r.s, ry);
      ctx.quadraticCurveTo(rx - 5 * r.s, ry + 5 * r.s, rx, ry);
      ctx.quadraticCurveTo(rx + 5 * r.s, ry + 5 * r.s, rx + 10 * r.s, ry);
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawPedestalAndMound(ctx) {
    ctx.save();

    // Water foam ring around base of the stone island
    ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(450, 447, 118, 12, 0, 0, Math.PI);
    ctx.stroke();

    // Central cracked stone boulder pedestal (matching sketch proportions!)
    const rockGrad = ctx.createLinearGradient(340, 326, 560, 456);
    rockGrad.addColorStop(0, "#b8c0c8");
    rockGrad.addColorStop(0.45, "#9aa5b0");
    rockGrad.addColorStop(1, "#7b8794");

    ctx.fillStyle = rockGrad;
    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(338, 446);
    ctx.bezierCurveTo(334, 396, 338, 344, 358, 332);
    ctx.quadraticCurveTo(450, 314, 542, 332);
    ctx.bezierCurveTo(562, 344, 566, 396, 562, 446);
    ctx.quadraticCurveTo(450, 456, 338, 446);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm sunlit highlight rim along upper boulder shoulder
    ctx.strokeStyle = "rgba(255, 247, 200, 0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(364, 338);
    ctx.quadraticCurveTo(450, 322, 536, 338);
    ctx.stroke();

    // Subtle shaded underside right above water
    ctx.fillStyle = "rgba(42, 62, 78, 0.22)";
    ctx.beginPath();
    ctx.moveTo(342, 424);
    ctx.quadraticCurveTo(450, 434, 558, 424);
    ctx.lineTo(560, 444);
    ctx.quadraticCurveTo(450, 454, 340, 444);
    ctx.closePath();
    ctx.fill();

    // Cartoon rock cracks on pedestal (echoing sketch!)
    this._drawCracks(ctx, PEDESTAL_CRACKS, "#493e36", 2.4);

    // Emerald mossy dome/mound on top of the boulder (matching sketch's rounded cap!)
    const mossGrad = ctx.createLinearGradient(450, 294, 450, 346);
    mossGrad.addColorStop(0, "#7ee081");
    mossGrad.addColorStop(0.55, "#47b86e");
    mossGrad.addColorStop(1, "#2f8f54");

    ctx.fillStyle = mossGrad;
    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(364, 336);
    ctx.quadraticCurveTo(450, 278, 536, 336);
    ctx.quadraticCurveTo(494, 346, 450, 344);
    ctx.quadraticCurveTo(406, 346, 364, 336);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hanging cozy moss tufts draping slightly over the boulder top edge
    ctx.fillStyle = "#3ca862";
    const tufts = [
      [378, 338, 12],
      [405, 341, 10],
      [496, 340, 11],
      [522, 337, 9],
    ];
    for (const [tx, ty, tr] of tufts) {
      ctx.beginPath();
      ctx.arc(tx, ty, tr * 0.65, 0, Math.PI);
      ctx.fill();
    }

    // Little sunny grass blades & tiny golden flowers on the mossy mound
    ctx.strokeStyle = "#266e40";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    const blades = [
      [392, 324, -4, -9],
      [396, 323, 3, -10],
      [424, 314, -3, -8],
      [478, 315, 4, -9],
      [506, 325, -2, -9],
      [510, 326, 4, -8],
    ];
    for (const [bx, by, dx, dy] of blades) {
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + dx, by + dy);
      ctx.stroke();
    }

    // Tiny bright wildflowers
    const flowers = [
      [402, 322, "#ffe169"],
      [498, 323, "#fff4b8"],
      [472, 324, "#ffd166"],
    ];
    for (const [fx, fy, color] of flowers) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawSwordInStone(ctx) {
    const glowPulse = 0.8 + Math.sin(this.time * 2.6) * 0.2;
    ctx.save();

    // Soft magical golden-cyan aura behind the sword
    const aura = ctx.createRadialGradient(450, 262, 6, 450, 266, 62);
    aura.addColorStop(0, `rgba(255, 248, 190, ${0.7 * glowPulse})`);
    aura.addColorStop(0.5, `rgba(126, 232, 255, ${0.26 * glowPulse})`);
    aura.addColorStop(1, "rgba(126, 232, 255, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(450, 266, 62, 0, Math.PI * 2);
    ctx.fill();

    // Gleaming silver steel blade planted into the mossy mound
    const bladeGrad = ctx.createLinearGradient(441, 266, 459, 316);
    bladeGrad.addColorStop(0, "#ffffff");
    bladeGrad.addColorStop(0.5, "#dcebf5");
    bladeGrad.addColorStop(1, "#9eb8cc");
    ctx.fillStyle = bladeGrad;
    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 3.2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(441, 266);
    ctx.lineTo(459, 266);
    ctx.lineTo(457, 315);
    ctx.lineTo(443, 315);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center blade fuller line
    ctx.strokeStyle = "#6c8aa3";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(450, 270);
    ctx.lineTo(450, 312);
    ctx.stroke();

    // Little stone/moss collar around where the blade enters the mound
    ctx.fillStyle = "#3ea863";
    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(450, 314, 15, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Golden crossguard with rounded circular end-caps (faithful to sketch!)
    const guardGrad = ctx.createLinearGradient(422, 254, 478, 268);
    guardGrad.addColorStop(0, "#ffe87a");
    guardGrad.addColorStop(0.5, "#f7b538");
    guardGrad.addColorStop(1, "#d9822b");

    ctx.fillStyle = guardGrad;
    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(424, 256, 52, 11, 5);
    ctx.fill();
    ctx.stroke();

    // Rounded end-cap medallions on both sides of crossguard
    for (const cx of [424, 476]) {
      ctx.fillStyle = "#ffe26a";
      ctx.beginPath();
      ctx.arc(cx, 261.5, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#82e8ff";
      ctx.beginPath();
      ctx.arc(cx, 261.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wrapped leather hilt grip
    ctx.fillStyle = "#8a4f2d";
    ctx.beginPath();
    ctx.roundRect(444, 232, 12, 25, 4);
    ctx.fill();
    ctx.stroke();

    // Grip diagonal wrap lines
    ctx.strokeStyle = "#c9854a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(445, 239);
    ctx.lineTo(455, 243);
    ctx.moveTo(445, 246);
    ctx.lineTo(455, 250);
    ctx.stroke();

    // Glowing faceted diamond gem pommel at top of hilt (matching sketch!)
    const gemGrad = ctx.createLinearGradient(450, 214, 450, 236);
    gemGrad.addColorStop(0, "#e3fbff");
    gemGrad.addColorStop(0.45, "#5cd8ff");
    gemGrad.addColorStop(1, "#228be6");

    ctx.fillStyle = gemGrad;
    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(450, 214);
    ctx.lineTo(459, 225);
    ctx.lineTo(450, 235);
    ctx.lineTo(441, 225);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sparkling star glint on the gem
    const glint = 5.5 + Math.sin(this.time * 3.4) * 2.2;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(450, 214 - glint);
    ctx.quadraticCurveTo(450, 214, 450 + glint, 214);
    ctx.quadraticCurveTo(450, 214, 450, 214 + glint);
    ctx.quadraticCurveTo(450, 214, 450 - glint, 214);
    ctx.quadraticCurveTo(450, 214, 450, 214 - glint);
    ctx.fill();

    ctx.restore();
  }

  _drawCavernWalls(ctx, w, h) {
    ctx.save();

    // --- LEFT CAVERN WALL ---
    const leftGrad = ctx.createLinearGradient(0, 0, 275, h);
    leftGrad.addColorStop(0, "#9d8b78");
    leftGrad.addColorStop(0.5, "#7e7064");
    leftGrad.addColorStop(1, "#5d5552");

    ctx.fillStyle = leftGrad;
    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(74, 0);
    ctx.bezierCurveTo(132, 130, 214, 286, 254, 442);
    ctx.lineTo(260, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner beveled ridge edge along left wall (matches the double cliff-edge lines in sketch!)
    const leftRimGrad = ctx.createLinearGradient(35, 0, 250, 445);
    leftRimGrad.addColorStop(0, "#c8b69e");
    leftRimGrad.addColorStop(0.6, "#a49484");
    leftRimGrad.addColorStop(1, "#7b7068");
    ctx.fillStyle = leftRimGrad;
    ctx.beginPath();
    ctx.moveTo(48, 0);
    ctx.lineTo(74, 0);
    ctx.bezierCurveTo(132, 130, 214, 286, 254, 442);
    ctx.lineTo(234, 442);
    ctx.bezierCurveTo(196, 290, 114, 134, 48, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // --- RIGHT CAVERN WALL ---
    const rightGrad = ctx.createLinearGradient(w, 0, w - 275, h);
    rightGrad.addColorStop(0, "#9d8b78");
    rightGrad.addColorStop(0.5, "#7e7064");
    rightGrad.addColorStop(1, "#5d5552");

    ctx.fillStyle = rightGrad;
    ctx.beginPath();
    ctx.moveTo(w, 0);
    ctx.lineTo(w - 74, 0);
    ctx.bezierCurveTo(w - 132, 130, w - 214, 286, w - 254, 442);
    ctx.lineTo(w - 260, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner beveled ridge edge along right wall (matches sketch!)
    const rightRimGrad = ctx.createLinearGradient(w - 35, 0, w - 250, 445);
    rightRimGrad.addColorStop(0, "#c8b69e");
    rightRimGrad.addColorStop(0.6, "#a49484");
    rightRimGrad.addColorStop(1, "#7b7068");
    ctx.fillStyle = rightRimGrad;
    ctx.beginPath();
    ctx.moveTo(w - 48, 0);
    ctx.lineTo(w - 74, 0);
    ctx.bezierCurveTo(w - 132, 130, w - 214, 286, w - 254, 442);
    ctx.lineTo(w - 234, 442);
    ctx.bezierCurveTo(w - 196, 290, w - 114, 134, w - 48, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cartoon cavern rock cracks across left and right walls (matching sketch!)
    this._drawCracks(ctx, ROCK_CRACKS_LEFT, "#3f322a", 2.4);
    this._drawCracks(ctx, ROCK_CRACKS_RIGHT, "#3f322a", 2.4);

    // Cozy patches of emerald cavern moss clinging to the sloping walls
    const mossPatches = [
      { x: 112, y: 146, rx: 18, ry: 9, rot: 0.9 },
      { x: 188, y: 294, rx: 22, ry: 10, rot: 1.05 },
      { x: 234, y: 422, rx: 16, ry: 8, rot: 0.35 },
      { x: 786, y: 152, rx: 18, ry: 9, rot: -0.9 },
      { x: 710, y: 300, rx: 22, ry: 10, rot: -1.05 },
      { x: 666, y: 422, rx: 16, ry: 8, rot: -0.35 },
    ];
    for (const m of mossPatches) {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.rot);
      ctx.fillStyle = "#48bd72";
      ctx.strokeStyle = "#352315";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, m.rx, m.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  _drawCracks(ctx, cracks, color, width) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const crack of cracks) {
      ctx.beginPath();
      for (let i = 0; i < crack.d.length; i += 1) {
        const [dx, dy] = crack.d[i];
        if (i === 0) {
          ctx.moveTo(crack.x + dx, crack.y + dy);
        } else {
          ctx.lineTo(crack.x + dx, crack.y + dy);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawSunbeamMotes(ctx) {
    ctx.save();
    for (const mote of this.motes) {
      const x = mote.x + Math.sin(this.time * 0.9 + mote.phase) * mote.drift;
      const alpha = 0.35 + Math.sin(this.time * 2.2 + mote.phase) * 0.25;
      ctx.fillStyle = `rgba(255, 250, 200, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawFireflies(ctx) {
    for (const fly of this.fireflies) {
      const fx = fly.baseX + Math.sin(this.time * fly.speed + fly.phase) * fly.ampX;
      const fy = fly.baseY + Math.cos(this.time * (fly.speed * 1.2) + fly.phase) * fly.ampY;
      const glowPulse = 0.72 + Math.sin(this.time * 4.2 + fly.phase) * 0.28;
      const wingFlap = Math.sin(this.time * 20 + fly.phase) * 0.32;

      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(fly.scale, fly.scale);

      // Warm golden-lime firefly glow halo
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
      halo.addColorStop(0, `rgba(255, 250, 150, ${0.88 * glowPulse})`);
      halo.addColorStop(0.5, `rgba(210, 255, 112, ${0.38 * glowPulse})`);
      halo.addColorStop(1, "rgba(210, 255, 112, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();

      // Left & right delicate fluttering cartoon wings (echoing the 3 winged shapes in sketch!)
      ctx.fillStyle = "rgba(255, 255, 242, 0.88)";
      ctx.strokeStyle = "#4d3a24";
      ctx.lineWidth = 1.6;

      ctx.save();
      ctx.rotate(-0.22 + wingFlap);
      ctx.beginPath();
      ctx.ellipse(-9, -2, 7.5, 4.2, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(0.22 - wingFlap);
      ctx.beginPath();
      ctx.ellipse(9, -2, 7.5, 4.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Cute glowing firefly body
      ctx.fillStyle = "#fff380";
      ctx.strokeStyle = "#452815";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bright glowing lantern core
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-1, -1, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  _drawFantasyTitle(ctx, w) {
    ctx.save();

    const titleY = 128;
    const swordCenterX = 500;
    const fontSpec = '900 76px "Georgia", "Palatino Linotype", "Book Antiqua", serif';

    // Golden-amber fantasy fill gradient
    const textGrad = ctx.createLinearGradient(0, titleY - 66, 0, titleY + 12);
    textGrad.addColorStop(0, "#fff3a6");
    textGrad.addColorStop(0.45, "#ffd154");
    textGrad.addColorStop(1, "#e8882e");

    ctx.font = fontSpec;
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // --- LEFT WORD: "Squirrel" ---
    ctx.textAlign = "right";
    const leftX = swordCenterX - 24;

    // Soft shadow
    ctx.fillStyle = "rgba(42, 24, 12, 0.34)";
    ctx.fillText("Squirrel", leftX + 4, titleY + 5);

    // Chunky cartoon dark outline + golden gradient fill
    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 11;
    ctx.strokeText("Squirrel", leftX, titleY);
    ctx.fillStyle = textGrad;
    ctx.fillText("Squirrel", leftX, titleY);

    // Subtle inner specular highlight along top edge of letters
    ctx.strokeStyle = "rgba(255, 255, 232, 0.42)";
    ctx.lineWidth = 1.6;
    ctx.strokeText("Squirrel", leftX, titleY - 1);

    // --- CENTER VERTICAL DIVIDING TITLE SWORD (matching sketch!) ---
    this._drawTitleSword(ctx, swordCenterX, titleY - 30);

    // --- RIGHT WORD: "ques" + ornate sword-like "t" ---
    ctx.textAlign = "left";
    const rightX = swordCenterX + 24;

    ctx.fillStyle = "rgba(42, 24, 12, 0.34)";
    ctx.fillText("quest", rightX + 4, titleY + 5);

    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 11;
    ctx.strokeText("quest", rightX, titleY);
    ctx.fillStyle = textGrad;
    ctx.fillText("quest", rightX, titleY);

    ctx.strokeStyle = "rgba(255, 255, 232, 0.42)";
    ctx.lineWidth = 1.6;
    ctx.strokeText("quest", rightX, titleY - 1);

    // Playful fantasy sword-glint flourish on the final "t" crossbar (echoing sketch!)
    const questWidth = ctx.measureText("quest").width;
    const tTipX = rightX + questWidth - 11;
    const tBarY = titleY - 46;
    ctx.fillStyle = "#fff9cc";
    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tTipX, tBarY - 12);
    ctx.quadraticCurveTo(tTipX + 2, tBarY, tTipX + 14, tBarY);
    ctx.quadraticCurveTo(tTipX + 2, tBarY, tTipX, tBarY + 12);
    ctx.quadraticCurveTo(tTipX - 2, tBarY, tTipX - 14, tBarY);
    ctx.quadraticCurveTo(tTipX - 2, tBarY, tTipX, tBarY - 12);
    ctx.fill();
    ctx.stroke();

    // Subtle sparkle beside the opening "S"
    const sStarX = Math.max(150, leftX - ctx.measureText("Squirrel").width - 14);
    const sStarY = titleY - 46;
    ctx.fillStyle = "#7ceeff";
    ctx.beginPath();
    ctx.moveTo(sStarX, sStarY - 9);
    ctx.quadraticCurveTo(sStarX, sStarY, sStarX + 9, sStarY);
    ctx.quadraticCurveTo(sStarX, sStarY, sStarX, sStarY + 9);
    ctx.quadraticCurveTo(sStarX, sStarY, sStarX - 9, sStarY);
    ctx.quadraticCurveTo(sStarX, sStarY, sStarX, sStarY - 9);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  _drawTitleSword(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);

    // Drop shadow
    ctx.fillStyle = "rgba(42, 24, 12, 0.28)";
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(10, -14);
    ctx.lineTo(10, 38);
    ctx.lineTo(3, 52);
    ctx.lineTo(-4, 38);
    ctx.closePath();
    ctx.fill();

    // Gleaming pointed blade pointing down
    const bladeGrad = ctx.createLinearGradient(-7, -14, 7, 48);
    bladeGrad.addColorStop(0, "#ffffff");
    bladeGrad.addColorStop(0.55, "#d8eefc");
    bladeGrad.addColorStop(1, "#90b8d4");

    ctx.fillStyle = bladeGrad;
    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 3.2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-6.5, -16);
    ctx.lineTo(6.5, -16);
    ctx.lineTo(6.5, 34);
    ctx.lineTo(0, 48);
    ctx.lineTo(-6.5, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center blade shine
    ctx.strokeStyle = "#6c91ad";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(0, 38);
    ctx.stroke();

    // Curved golden crossguard
    ctx.fillStyle = "#ffd154";
    ctx.strokeStyle = "#352315";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-18, -24, 36, 9, 4.5);
    ctx.fill();
    ctx.stroke();

    // Hilt grip
    ctx.fillStyle = "#8a4f2d";
    ctx.beginPath();
    ctx.roundRect(-4.5, -39, 9, 16, 3);
    ctx.fill();
    ctx.stroke();

    // Diamond pommel at top of title sword (matching sketch!)
    ctx.fillStyle = "#63dcff";
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(7, -44);
    ctx.lineTo(0, -37);
    ctx.lineTo(-7, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
