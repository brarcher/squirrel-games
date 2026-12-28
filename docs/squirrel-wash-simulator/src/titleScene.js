/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * 2D cartoon renderer for the front screen, faithfully inspired by the user's sketch:
 * - Big playful "Squirrel" + "Wash [squirrel icon] Simulator" header
 * - Clawfoot bathtub filled with shimmering bathwater on a tiled bathroom floor
 * - Happy cartoon squirrel in the tub with a bubbly sponge
 * - Hair dryer plugged into a wall outlet on the left
 * - Towel hanging on a towel bar on the right
 */

export class TitleScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.time = 0;
    this.bubbles = Array.from({ length: 14 }, (_, i) => ({
      x: 340 + (i * 23) % 240,
      y: 320 + (i * 19) % 60,
      r: 5 + (i % 5) * 2.4,
      speed: 14 + (i % 4) * 7,
      phase: i * 0.9,
    }));
  }

  update(dt) {
    this.time += dt;
    for (const b of this.bubbles) {
      b.y -= b.speed * dt;
      if (b.y < 185) {
        b.y = 335 + Math.random() * 25;
        b.x = 345 + Math.random() * 210;
      }
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    // 1. Cozy pastel bathroom wall background
    const wallGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    wallGrad.addColorStop(0, "#fff8e8");
    wallGrad.addColorStop(1, "#e8f6ff");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle polka-dot / wallpaper warmth
    ctx.fillStyle = "rgba(138, 196, 232, 0.16)";
    for (let x = 35; x < w; x += 70) {
      for (let y = 35; y < h * 0.66; y += 70) {
        ctx.beginPath();
        ctx.arc(x + ((y / 70) % 2) * 35, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Tiled bathroom floor (matches sketch bottom tiled perspective)
    this._drawTiledFloor(ctx, w, h);

    // 3. Hair dryer plugged into wall outlet on the left (matches sketch)
    this._drawWallHairDryer(ctx);

    // 4. Hanging towel on towel bar on the right (matches sketch)
    this._drawHangingTowel(ctx);

    // 5. Title typography matching the sketch composition
    this._drawSketchTitle(ctx, w);

    // 6. Clawfoot bathtub + cartoon squirrel + bubbly sponge + water
    this._drawTubAndSquirrel(ctx);

    // 7. Floating cartoon soap bubbles
    this._drawFloatingBubbles(ctx);
  }

  _drawTiledFloor(ctx, w, h) {
    const horizonY = 398;
    const floorGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    floorGrad.addColorStop(0, "#d9effa");
    floorGrad.addColorStop(1, "#b4dcf2");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Baseboard trim
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, horizonY - 12, w, 12);
    ctx.strokeStyle = "#5c7a8e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, horizonY - 12);
    ctx.lineTo(w, horizonY - 12);
    ctx.moveTo(0, horizonY);
    ctx.lineTo(w, horizonY);
    ctx.stroke();

    // Tile grid with slight hand-drawn charm
    ctx.strokeStyle = "rgba(75, 114, 140, 0.45)";
    ctx.lineWidth = 2.5;
    const rows = [434, 476, 524, 576];
    for (const y of rows) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const cols = 11;
    for (let i = 0; i <= cols; i++) {
      const topX = (w / cols) * i;
      const spread = (topX - w / 2) * 1.18 + w / 2;
      ctx.beginPath();
      ctx.moveTo(topX, horizonY);
      ctx.lineTo(spread, h);
      ctx.stroke();
    }
  }

  _drawWallHairDryer(ctx) {
    const sway = Math.sin(this.time * 1.8) * 2.5;

    // Wall electrical outlet (lower left, like sketch)
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#3a4552";
    ctx.lineWidth = 3;
    this._roundRect(ctx, 44, 344, 30, 42, 6);
    ctx.fill();
    ctx.stroke();
    // Outlet slots
    ctx.fillStyle = "#3a4552";
    ctx.fillRect(53, 354, 3, 8);
    ctx.fillRect(62, 354, 3, 8);
    ctx.beginPath();
    ctx.arc(59, 369, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Plug
    ctx.fillStyle = "#505d6e";
    this._roundRect(ctx, 52, 352, 16, 16, 4);
    ctx.fill();
    ctx.stroke();

    // Squiggly power cord looping up to dryer
    ctx.strokeStyle = "#3a4552";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(60, 352);
    ctx.bezierCurveTo(22, 315, 112, 298, 92, 268 + sway * 0.5);
    ctx.stroke();

    // Hair dryer body mounted/hovering on left wall
    ctx.translate(106, 246 + sway);
    ctx.rotate(-0.18);

    // Handle
    ctx.fillStyle = "#ff8fab";
    ctx.strokeStyle = "#3a4552";
    ctx.lineWidth = 3.5;
    this._roundRect(ctx, -16, 6, 16, 30, 6);
    ctx.fill();
    ctx.stroke();

    // Main barrel
    ctx.fillStyle = "#ff6b8b";
    ctx.beginPath();
    ctx.moveTo(-26, -14);
    ctx.lineTo(24, -10);
    ctx.lineTo(24, 12);
    ctx.lineTo(-26, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Nozzle tip
    ctx.fillStyle = "#ffd166";
    this._roundRect(ctx, 22, -12, 12, 24, 3);
    ctx.fill();
    ctx.stroke();

    // Back cap + glossy highlight
    ctx.fillStyle = "#ff9ebb";
    ctx.beginPath();
    ctx.arc(-26, 0, 14, Math.PI * 0.5, Math.PI * 1.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.ellipse(-2, -6, 14, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawHangingTowel(ctx) {
    const gentleSway = Math.sin(this.time * 1.3 + 1.2) * 2;
    ctx.save();
    ctx.translate(715, 206);

    // Towel rod brackets & bar
    ctx.fillStyle = "#b9c8d6";
    ctx.strokeStyle = "#3a4552";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-58, 0, 8, 0, Math.PI * 2);
    ctx.arc(58, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#d9e4ee";
    this._roundRect(ctx, -56, -5, 112, 10, 5);
    ctx.fill();
    ctx.stroke();

    // Towel cloth draped over rod
    ctx.fillStyle = "#72d6c9";
    ctx.strokeStyle = "#3a4552";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-42, -6);
    ctx.quadraticCurveTo(0, -14, 42, -6);
    ctx.lineTo(44 + gentleSway, 118);
    ctx.quadraticCurveTo(gentleSway, 124, -40 + gentleSway, 118);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stripes near bottom of towel
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-39 + gentleSway * 0.85, 92, 80, 9);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(-39 + gentleSway * 0.9, 104, 80, 6);

    // Subtle fold line
    ctx.strokeStyle = "rgba(58, 69, 82, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.lineTo(-12 + gentleSway * 0.8, 112);
    ctx.stroke();
    ctx.restore();
  }

  _drawSketchTitle(ctx, w) {
    ctx.save();
    const cx = w / 2;

    // Big playful "Squirrel" text at top
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '900 84px "Comic Sans MS", "Chalkboard SE", "Arial Rounded MT Bold", system-ui, sans-serif';
    ctx.lineJoin = "round";

    // Drop shadow
    ctx.fillStyle = "rgba(69, 40, 21, 0.18)";
    ctx.fillText("Squirrel", cx + 4, 82);

    // Thick cartoon outline + warm fill
    ctx.strokeStyle = "#452815";
    ctx.lineWidth = 12;
    ctx.strokeText("Squirrel", cx, 76);

    const titleGrad = ctx.createLinearGradient(0, 32, 0, 112);
    titleGrad.addColorStop(0, "#ffd166");
    titleGrad.addColorStop(1, "#f49242");
    ctx.fillStyle = titleGrad;
    ctx.fillText("Squirrel", cx, 76);

    // Subtitle: "Wash [mini squirrel icon] Simulator"
    ctx.font = '800 34px "Comic Sans MS", "Chalkboard SE", "Arial Rounded MT Bold", system-ui, sans-serif';
    ctx.strokeStyle = "#3a4552";
    ctx.lineWidth = 7;
    ctx.fillStyle = "#4ea8de";

    ctx.strokeText("Wash", cx - 108, 142);
    ctx.fillText("Wash", cx - 108, 142);

    ctx.strokeText("Simulator", cx + 92, 142);
    ctx.fillText("Simulator", cx + 92, 142);

    // Cute mini squirrel icon right between "Wash" and "Simulator" (like the sketch!)
    this._drawMiniSquirrelIcon(ctx, cx - 22, 141);
    ctx.restore();
  }

  _drawMiniSquirrelIcon(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "#452815";
    ctx.lineWidth = 2.6;

    // Fluffy tail
    ctx.fillStyle = "#b86b3a";
    ctx.beginPath();
    ctx.ellipse(-12, -2, 9, 13, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Body + head
    ctx.fillStyle = "#d9884e";
    ctx.beginPath();
    ctx.ellipse(2, 4, 9, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(5, -8, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ear
    ctx.beginPath();
    ctx.arc(1, -15, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = "#2b1d17";
    ctx.beginPath();
    ctx.arc(8, -9, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawTubAndSquirrel(ctx) {
    const bob = Math.sin(this.time * 2.4) * 3.5;
    const cx = 445;
    const tubY = 355;

    ctx.save();

    // Tub shadow on tiled floor
    ctx.fillStyle = "rgba(49, 86, 114, 0.2)";
    ctx.beginPath();
    ctx.ellipse(cx, 456, 178, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Claw feet (matches sketch!)
    this._drawClawFoot(ctx, cx - 122, 434, -1);
    this._drawClawFoot(ctx, cx + 122, 434, 1);

    // Back rim of tub (behind squirrel)
    ctx.fillStyle = "#e9f3fa";
    ctx.strokeStyle = "#3a4552";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, tubY - 12, 195, 38, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Back water surface
    ctx.fillStyle = "#89d2f7";
    ctx.beginPath();
    ctx.ellipse(cx, tubY - 6, 182, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cartoon squirrel sitting happily in the tub (matching the sketch pose!)
    ctx.save();
    ctx.translate(cx - 10, tubY - 22 + bob);

    // Big fluffy curved tail on left
    ctx.fillStyle = "#b86b3a";
    ctx.strokeStyle = "#452815";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-26, 36);
    ctx.bezierCurveTo(-92, 24, -104, -56, -54, -76);
    ctx.bezierCurveTo(-18, -88, -8, -42, -16, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tail highlight swirl
    ctx.strokeStyle = "rgba(255, 232, 200, 0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-52, -32, 18, 1.9, 4.4);
    ctx.stroke();

    // Squirrel body & head facing right with open happy smile
    ctx.fillStyle = "#d9884e";
    ctx.strokeStyle = "#452815";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-24, 38);
    ctx.bezierCurveTo(-34, -15, -24, -78, 12, -82);
    ctx.bezierCurveTo(44, -84, 52, -52, 44, -26);
    ctx.bezierCurveTo(50, -2, 52, 22, 46, 38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Belly patch
    ctx.fillStyle = "#fae4cb";
    ctx.beginPath();
    ctx.ellipse(22, 10, 20, 28, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Cute rounded ear
    ctx.fillStyle = "#d9884e";
    ctx.beginPath();
    ctx.ellipse(-2, -78, 12, 15, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f7b5a8";
    ctx.beginPath();
    ctx.ellipse(-1, -78, 6, 8, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Cheeky open mouth / snout (like the sketch!)
    ctx.fillStyle = "#d9884e";
    ctx.beginPath();
    ctx.ellipse(48, -44, 18, 10, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ff8c94";
    ctx.beginPath();
    ctx.ellipse(44, -34, 13, 7, 0.15, 0, Math.PI);
    ctx.fill();
    ctx.stroke();

    // Cute nose + sparkle eye
    ctx.fillStyle = "#452815";
    ctx.beginPath();
    ctx.arc(63, -47, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2b1d17";
    ctx.beginPath();
    ctx.arc(24, -62, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(26, -64, 2, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheek
    ctx.fillStyle = "rgba(255, 130, 145, 0.45)";
    ctx.beginPath();
    ctx.ellipse(28, -46, 9, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bubbly sponge on its side/belly (just like the sketch!)
    ctx.save();
    ctx.translate(4, -14);
    ctx.rotate(-0.08);
    ctx.fillStyle = "#ffe169";
    ctx.strokeStyle = "#452815";
    ctx.lineWidth = 3;
    this._roundRect(ctx, -16, -22, 32, 44, 12);
    ctx.fill();
    ctx.stroke();

    // Sponge pores / bubbles
    ctx.fillStyle = "#f4b942";
    const pores = [
      [-6, -11, 3.5],
      [6, -9, 2.8],
      [-5, 1, 3],
      [6, 3, 4],
      [-4, 12, 3.2],
      [7, 13, 2.6],
    ];
    for (const [px, py, pr] of pores) {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    // Little white suds around sponge
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.beginPath();
    ctx.arc(-14, -16, 6, 0, Math.PI * 2);
    ctx.arc(14, -14, 5, 0, Math.PI * 2);
    ctx.arc(12, 16, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore(); // end squirrel

    // Animated water wave rim in front of squirrel
    ctx.fillStyle = "#6cc5f0";
    ctx.beginPath();
    ctx.moveTo(cx - 180, tubY - 4);
    for (let x = -180; x <= 180; x += 30) {
      const wy = Math.sin(this.time * 3 + x * 0.04) * 3.5;
      ctx.lineTo(cx + x, tubY - 2 + wy);
    }
    ctx.lineTo(cx + 180, tubY + 26);
    ctx.lineTo(cx - 180, tubY + 26);
    ctx.closePath();
    ctx.fill();

    // Front tub body (classic curved clawfoot bowl)
    const tubGrad = ctx.createLinearGradient(cx, tubY - 12, cx, tubY + 92);
    tubGrad.addColorStop(0, "#ffffff");
    tubGrad.addColorStop(0.75, "#eef6fc");
    tubGrad.addColorStop(1, "#d5e7f5");
    ctx.fillStyle = tubGrad;
    ctx.strokeStyle = "#3a4552";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 196, tubY - 10);
    ctx.quadraticCurveTo(cx, tubY + 24, cx + 196, tubY - 10);
    ctx.bezierCurveTo(cx + 182, tubY + 72, cx + 115, tubY + 92, cx, tubY + 92);
    ctx.bezierCurveTo(cx - 115, tubY + 92, cx - 182, tubY + 72, cx - 196, tubY - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Shiny curved tub rim highlight
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 170, tubY + 2);
    ctx.quadraticCurveTo(cx - 60, tubY + 22, cx + 30, tubY + 18);
    ctx.stroke();

    ctx.restore();
  }

  _drawClawFoot(ctx, x, y, dir) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = "#e0b35a";
    ctx.strokeStyle = "#3a4552";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(10, -14);
    ctx.lineTo(18, 14);
    ctx.quadraticCurveTo(6, 20, -4, 12);
    ctx.quadraticCurveTo(-14, 20, -22, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawFloatingBubbles(ctx) {
    ctx.save();
    for (const b of this.bubbles) {
      const wobbleX = b.x + Math.sin(this.time * 2 + b.phase) * 8;
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.strokeStyle = "rgba(116, 195, 240, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wobbleX, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.beginPath();
      ctx.arc(wobbleX - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
