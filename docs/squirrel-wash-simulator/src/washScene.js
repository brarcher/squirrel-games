/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import { SQUIRREL_ZONES } from "./constants.js";
import { getCurrentStep, getStepProgress } from "./state.js";

/**
 * Interactive 2D cartoon canvas for the poor owner's backyard squirrel wash.
 * Handles pointer/touch interaction, tool rendering, squirrel expressions,
 * dirt/bubbles/water/styling visuals, and celebratory particles.
 */
export class WashScene {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.callbacks = callbacks;

    this.time = 0;
    this.squirrelCenter = { x: 455, y: 282 };
    this.squirrelScale = 128;

    this.pointer = {
      x: 455,
      y: 282,
      inside: false,
      down: false,
    };

    this.particles = [];
    this.floatingTexts = [];
    this.idleTimer = 0;
    this.enterAnim = null;
    this.spookAnim = null;
    this.exitAnim = null;

    this._bindPointerEvents();
  }

  _bindPointerEvents() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    };

    this.canvas.addEventListener("pointerdown", (e) => {
      this.canvas.setPointerCapture(e.pointerId);
      const pos = getPos(e);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.inside = true;
      this.pointer.down = true;
      this.idleTimer = 0;
      if (this.callbacks.onPointerDown) {
        this.callbacks.onPointerDown(pos);
      }
    });

    this.canvas.addEventListener("pointermove", (e) => {
      const pos = getPos(e);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.inside = true;
      if (this.pointer.down) {
        this.idleTimer = 0;
      }
    });

    const release = () => {
      const wasDown = this.pointer.down;
      this.pointer.down = false;
      if (wasDown && this.callbacks.onPointerUp) {
        this.callbacks.onPointerUp();
      }
    };
    this.canvas.addEventListener("pointerup", release);
    this.canvas.addEventListener("pointercancel", release);
    this.canvas.addEventListener("pointerleave", () => {
      this.pointer.inside = false;
      release();
    });
  }

  getNormalizedPointer() {
    return {
      nx: (this.pointer.x - this.squirrelCenter.x) / this.squirrelScale,
      ny: (this.pointer.y - this.squirrelCenter.y) / this.squirrelScale,
    };
  }

  isPointerNearSquirrel() {
    if (!this.pointer.inside) return false;
    const { nx, ny } = this.getNormalizedPointer();
    return Math.hypot(nx, ny) <= 1.25;
  }

  spawnToolParticles(stepId, dryMode, styleMode, equipment = {}) {
    const x = this.pointer.x;
    const y = this.pointer.y;
    const hoseLevel = equipment.hoseLevel || 0;
    const soapLevel = equipment.scrubSoapLevel || 0;
    const dryerLevel = equipment.dryerLevel || 0;
    const stylerLevel = equipment.stylerLevel || 0;

    if (stepId === "wet" || stepId === "rinse") {
      const dropCount = hoseLevel >= 2 ? 4 : hoseLevel >= 1 ? 3 : 2;
      for (let i = 0; i < dropCount; i++) {
        this.particles.push({
          kind: "drop",
          x: x - 12 + (Math.random() - 0.5) * (30 + hoseLevel * 12),
          y: y + 8 + Math.random() * 10,
          vx: (Math.random() - 0.5) * (40 + hoseLevel * 20),
          vy: 120 + Math.random() * 70,
          r: 4 + Math.random() * 3.5,
          life: 0.45,
          maxLife: 0.45,
          color: hoseLevel >= 2 ? "#a2f0ff" : stepId === "rinse" ? "#74d4ff" : "#4ea8de",
        });
      }
    } else if (stepId === "shampoo") {
      this.particles.push({
        kind: "blob",
        x: x + (Math.random() - 0.5) * 20,
        y: y + 6,
        vx: (Math.random() - 0.5) * 25,
        vy: 30 + Math.random() * 25,
        r: (soapLevel >= 1 ? 8 : 6) + Math.random() * 4,
        life: 0.42,
        maxLife: 0.42,
        color: soapLevel >= 1 ? "#ffe5f1" : "#fff8f0",
      });
    } else if (stepId === "scrub") {
      const bubbleCount = soapLevel >= 1 ? 3 : 2;
      for (let i = 0; i < bubbleCount; i++) {
        this.particles.push({
          kind: "bubble",
          x: x + (Math.random() - 0.5) * 38,
          y: y + (Math.random() - 0.5) * 38,
          vx: (Math.random() - 0.5) * 50,
          vy: -42 - Math.random() * 48,
          r: (soapLevel >= 1 ? 7 : 5) + Math.random() * 7,
          life: 0.85,
          maxLife: 0.85,
          color: "#ffffff",
        });
      }
    } else if (stepId === "dry") {
      if (dryMode === "towel") {
        this.particles.push({
          kind: "puff",
          x: x + (Math.random() - 0.5) * 24,
          y: y + (Math.random() - 0.5) * 24,
          vx: (Math.random() - 0.5) * 30,
          vy: -25,
          r: 7,
          life: 0.35,
          maxLife: 0.35,
          color: "rgba(255,255,255,0.75)",
        });
      } else {
        const fast = dryMode === "dryer_high";
        const isQuiet = dryerLevel >= 1;
        this.particles.push({
          kind: "wind",
          x: x + 22,
          y: y + (Math.random() - 0.5) * 26,
          vx: fast ? 250 : 140,
          vy: (Math.random() - 0.5) * 35,
          r: fast ? 26 : 16,
          life: 0.28,
          maxLife: 0.28,
          color: isQuiet ? "#72efdd" : fast ? "#ffb703" : "#90e0ef",
        });
      }
    } else if (stepId === "style") {
      const starCount = stylerLevel >= 1 ? 2 : 1;
      for (let i = 0; i < starCount; i++) {
        this.particles.push({
          kind: "star",
          x: x + (Math.random() - 0.5) * 36,
          y: y + (Math.random() - 0.5) * 36,
          vx: (Math.random() - 0.5) * 48,
          vy: -48 - Math.random() * 35,
          r: (stylerLevel >= 1 ? 8 : 6) + Math.random() * 4,
          life: 0.68,
          maxLife: 0.68,
          color: styleMode === "gel" ? "#48cae4" : "#ffd166",
        });
      }
    }
  }

  triggerStepCelebration(text) {
    const { x, y } = this.squirrelCenter;
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16;
      this.particles.push({
        kind: "star",
        x,
        y: y - 15,
        vx: Math.cos(ang) * (90 + Math.random() * 70),
        vy: Math.sin(ang) * (90 + Math.random() * 70) - 35,
        r: 7 + Math.random() * 4,
        life: 0.85,
        maxLife: 0.85,
        color: i % 2 === 0 ? "#ffd166" : "#72efdd",
      });
    }
    this.floatingTexts.push({
      text,
      x,
      y: y - 115,
      vy: -36,
      life: 1.35,
      maxLife: 1.35,
      color: "#2b593f",
    });
  }

  startSquirrelEnter(squirrel, onArrived) {
    this.enterAnim = {
      squirrel,
      timer: 0,
      duration: 1.05,
      splashed: false,
      onArrived,
    };
  }

  triggerWashComplete(squirrel, rewardText, onExited) {
    this.exitAnim = {
      squirrel,
      timer: 0,
      duration: 2.0,
      onExited,
    };
    const { x, y } = this.squirrelCenter;
    for (let i = 0; i < 28; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 140;
      this.particles.push({
        kind: i % 3 === 0 ? "bubble" : "star",
        x,
        y: y - 20,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        r: 6 + Math.random() * 6,
        life: 1.2,
        maxLife: 1.2,
        color: ["#ffd166", "#ff8fab", "#72efdd", "#90e0ef"][i % 4],
      });
    }
    this.floatingTexts.push({
      text: rewardText,
      x,
      y: y - 125,
      vy: -32,
      life: 1.9,
      maxLife: 1.9,
      color: "#7f4f24",
    });
  }

  triggerSpookExit(squirrel, onExited) {
    this.spookAnim = { squirrel, timer: 0, duration: 1.1, onExited };
    this.floatingTexts.push({
      text: "EEK! Too loud!",
      x: this.squirrelCenter.x,
      y: this.squirrelCenter.y - 110,
      vy: -42,
      life: 1.3,
      maxLife: 1.3,
      color: "#c1121f",
    });
  }

  triggerFloatingNote(text, x, y, color = "#2e9b80") {
    this.floatingTexts.push({
      text,
      x,
      y,
      vy: -34,
      life: 1.5,
      maxLife: 1.5,
      color,
    });
  }

  _spawnTubSplash() {
    const cx = this.squirrelCenter.x;
    const cy = 350;
    for (let i = 0; i < 12; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      this.particles.push({
        kind: "drop",
        x: cx + side * (25 + Math.random() * 60),
        y: cy,
        vx: side * (45 + Math.random() * 75),
        vy: -130 - Math.random() * 80,
        r: 4.5 + Math.random() * 3,
        life: 0.55,
        maxLife: 0.55,
        color: "#6cc5f0",
      });
    }
  }

  update(dt) {
    this.time += dt;
    if (!this.pointer.down) {
      this.idleTimer += dt;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === "drop") {
        p.vy += 320 * dt;
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.life -= dt;
      f.y += f.vy * dt;
      if (f.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    if (this.enterAnim) {
      this.enterAnim.timer += dt;
      const t = this.enterAnim.timer / this.enterAnim.duration;
      if (t >= 0.88 && !this.enterAnim.splashed) {
        this.enterAnim.splashed = true;
        this._spawnTubSplash();
      }
      if (this.enterAnim.timer >= this.enterAnim.duration) {
        const done = this.enterAnim;
        this.enterAnim = null;
        if (done.onArrived) done.onArrived(done.squirrel);
      }
    }

    if (this.spookAnim) {
      this.spookAnim.timer += dt;
      if (this.spookAnim.timer >= this.spookAnim.duration) {
        const done = this.spookAnim;
        this.spookAnim = null;
        if (done.onExited) done.onExited();
      }
    }

    if (this.exitAnim) {
      this.exitAnim.timer += dt;
      const t = this.exitAnim.timer / this.exitAnim.duration;
      // Leave twinkling clean sparkles as the squirrel trots away!
      if (t > 0.55 && Math.random() < 0.35) {
        const pose = this._getExitPose(t);
        this.particles.push({
          kind: "star",
          x: pose.x - 18,
          y: pose.y + (Math.random() - 0.5) * 30,
          vx: -25 - Math.random() * 20,
          vy: -25 - Math.random() * 25,
          r: 5 + Math.random() * 4,
          life: 0.55,
          maxLife: 0.55,
          color: this.exitAnim.squirrel.isRare ? "#ffd166" : "#72efdd",
        });
      }
      if (this.exitAnim.timer >= this.exitAnim.duration) {
        const done = this.exitAnim;
        this.exitAnim = null;
        if (done.onExited) done.onExited();
      }
    }
  }

  render(session, queue, equipment = {}, shopVisuals = {}) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const isStorefront = equipment.location === "storefront_salon";
    ctx.clearRect(0, 0, w, h);

    // 1. Backyard Tub OR themed indoor Storefront Salon!
    if (isStorefront) {
      this._drawStorefrontBackground(ctx, w, h, shopVisuals);
    } else {
      this._drawBackyardBackground(ctx, w, h);
    }

    // 1b. Automated Squirrel-Wash Tunnel (Phase 3) & Helper Tub #2 (Phase 2) inside the Salon!
    if (isStorefront && shopVisuals.tunnelModules > 0) {
      this._drawAutomatedTunnel(
        ctx,
        shopVisuals.tunnelModules,
        shopVisuals.tunnelProgress || 0,
      );
    }
    if (isStorefront && shopVisuals.hasWasherHelper) {
      this._drawHelperStation(ctx, shopVisuals.staffProgress || 0);
    }

    // 2. Waiting squirrels on backyard log (4) or plush salon bench (6)
    this._drawWaitingQueue(ctx, queue, isStorefront);

    // 3. Back half of the clawfoot tub + water
    this._drawTubBack(ctx, isStorefront);

    // 4. Squirrel INSIDE the tub (active session, landing enter, or celebrating before hopping out)
    const enterPose = this.enterAnim
      ? this._getEnterPose(this.enterAnim.timer / this.enterAnim.duration)
      : null;
    const exitPose = this.exitAnim
      ? this._getExitPose(this.exitAnim.timer / this.exitAnim.duration)
      : null;

    if (enterPose && enterPose.insideTub) {
      this._drawCartoonSquirrel(ctx, this.enterAnim.squirrel, null, {
        x: enterPose.x,
        y: enterPose.y,
        scale: enterPose.scale,
        expression: "normal",
        rotation: enterPose.rotation,
        showRawDirt: true,
      });
    } else if (exitPose && exitPose.insideTub) {
      this._drawCartoonSquirrel(ctx, this.exitAnim.squirrel, null, {
        x: exitPose.x,
        y: exitPose.y,
        scale: exitPose.scale,
        expression: "happy",
        rotation: exitPose.rotation,
        sparkleClean: true,
        finishedStyle: this.exitAnim.squirrel._lastStyle || "comb",
      });
    } else if (session) {
      this._drawActiveSquirrel(ctx, session);
    } else if (!this.enterAnim && !this.exitAnim && !this.spookAnim) {
      this._drawEmptyTubPrompt(ctx);
    }

    // 5. Front half of tub (patched in backyard, pristine porcelain in Storefront Salon!)
    this._drawTubFront(ctx, isStorefront);

    // 5b. Squirrel IN FRONT of tub while walking in, hopping out, or leaping away spooked
    if (enterPose && !enterPose.insideTub) {
      this._drawCartoonSquirrel(ctx, this.enterAnim.squirrel, null, {
        x: enterPose.x,
        y: enterPose.y,
        scale: enterPose.scale,
        expression: "normal",
        rotation: enterPose.rotation,
        showRawDirt: true,
      });
    } else if (exitPose && !exitPose.insideTub) {
      this._drawCartoonSquirrel(ctx, this.exitAnim.squirrel, null, {
        x: exitPose.x,
        y: exitPose.y,
        scale: exitPose.scale,
        expression: "happy",
        rotation: exitPose.rotation,
        sparkleClean: true,
        finishedStyle: this.exitAnim.squirrel._lastStyle || "comb",
      });
    } else if (this.spookAnim) {
      const t = this.spookAnim.timer / this.spookAnim.duration;
      const jumpX = this.squirrelCenter.x + t * 380;
      const jumpY = this.squirrelCenter.y - Math.sin(t * Math.PI) * 190;
      this._drawCartoonSquirrel(ctx, this.spookAnim.squirrel, null, {
        x: jumpX,
        y: jumpY,
        scale: this.squirrelScale * (0.95 - t * 0.25),
        expression: "spooked",
        rotation: t * 0.55,
      });
    }

    // 6. Gentle zone hint ring for younger kids if idle on a step
    if (
      session &&
      !session.completed &&
      !session.spooked &&
      !session.pendingNextStep &&
      this.idleTimer > 1.4
    ) {
      this._drawHintRing(ctx, session);
    }

    // 7. Particles & floating celebration labels
    this._drawParticles(ctx);
    this._drawFloatingTexts(ctx);

    // 8. Cartoon cursor tool when hovering over wash area with an active squirrel
    if (
      session &&
      !session.completed &&
      !session.spooked &&
      !session.pendingNextStep &&
      this.pointer.inside
    ) {
      const step = getCurrentStep(session);
      if (step) {
        this._drawToolAtPointer(ctx, step.id, session.dryMode, session.styleMode, equipment);
      }
    }
  }

  _drawStorefrontBackground(ctx, w, h, shopVisuals = {}) {
    const theme = shopVisuals.branchTheme || "oak_park";
    const decor = new Set(shopVisuals.decor || []);
    const campaigns = new Set(shopVisuals.campaigns || []);
    const legacy = new Set(shopVisuals.legacyProjects || []);

    const palettes = {
      oak_park: {
        wallTop: "#fff8e8",
        wallBot: "#e8f6ff",
        dot: "rgba(114, 214, 201, 0.2)",
        awningA: "#ff7b89",
        awningB: "#ffffff",
        floorTop: "#d8f0fc",
        floorBot: "#b1dcf2",
        signSub: "OAK PARK SALON",
      },
      acorn_mall: {
        wallTop: "#f1ffe7",
        wallBot: "#d9f7ef",
        dot: "rgba(255, 209, 102, 0.26)",
        awningA: "#2ec4b6",
        awningB: "#ffe66d",
        floorTop: "#fff1d0",
        floorBot: "#f5d79b",
        signSub: "ACORN MALL EXPRESS",
      },
      pecan_heights: {
        wallTop: "#f7edff",
        wallBot: "#e8ddff",
        dot: "rgba(244, 196, 85, 0.22)",
        awningA: "#7b2cbf",
        awningB: "#ffd166",
        floorTop: "#f5ebff",
        floorBot: "#d8c2f0",
        signSub: "PECAN HEIGHTS LUXURY SPA",
      },
      pinecone_beach: {
        wallTop: "#fff2df",
        wallBot: "#d8f8ff",
        dot: "rgba(72, 202, 228, 0.22)",
        awningA: "#ff9f1c",
        awningB: "#ffffff",
        floorTop: "#ffe9be",
        floorBot: "#f4d399",
        signSub: "PINECONE BEACH WASH",
      },
    };
    const pal = palettes[theme] || palettes.oak_park;

    // Warm cozy indoor salon pastel wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 326);
    wallGrad.addColorStop(0, pal.wallTop);
    wallGrad.addColorStop(1, pal.wallBot);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, 326);

    // Soft polka-dot wallpaper
    ctx.fillStyle = pal.dot;
    for (let x = 34; x < w; x += 68) {
      for (let y = 34; y < 310; y += 68) {
        ctx.beginPath();
        ctx.arc(x + ((y / 68) % 2) * 34, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sunny Storefront Display Window (center-right) looking out to the neighborhood!
    ctx.save();
    ctx.fillStyle = "#bce8ff";
    ctx.strokeStyle = "#4c6273";
    ctx.lineWidth = 4;
    this._roundRect(ctx, 565, 58, 280, 178, 14);
    ctx.fill();
    ctx.stroke();

    // Window scenery
    this._drawCloud(ctx, 645, 118, 0.55);
    this._drawCloud(ctx, 775, 102, 0.48);

    // Phase 7: Solar-Powered Rainbow Bubble Dome gently floating rainbow bubbles in the sky!
    if (legacy.has("bubble_dome")) {
      const colors = [
        "rgba(255, 143, 171, 0.55)",
        "rgba(255, 209, 102, 0.55)",
        "rgba(114, 239, 221, 0.55)",
        "rgba(162, 155, 254, 0.55)",
      ];
      for (let i = 0; i < 8; i++) {
        const bx = 590 + ((i * 34 + this.time * 12) % 235);
        const by = 215 - ((this.time * (18 + (i % 3) * 6) + i * 29) % 120);
        const br = 7 + (i % 3) * 3;
        ctx.fillStyle = colors[i % colors.length];
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    if (theme === "pinecone_beach") {
      // Sunny ocean strip & cute palm fronds out the boardwalk window!
      ctx.fillStyle = "#48cae4";
      ctx.fillRect(567, 188, 276, 46);
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(808, 116, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Phase 5: Dancing Squirrel Mascot waving outside the storefront window!
    if (campaigns.has("dancing_mascot")) {
      ctx.save();
      const danceY = 196 - Math.abs(Math.sin(this.time * 5.5)) * 14;
      const sway = Math.sin(this.time * 5.5) * 0.14;
      ctx.translate(632, danceY);
      ctx.rotate(sway);
      // Giant goofy mascot squirrel suit
      ctx.fillStyle = "#e07a3f";
      ctx.strokeStyle = "#452815";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-12, 8, 9, 14, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(2, 12, 13, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(4, -9, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-4, -20, 5, 0, Math.PI * 2);
      ctx.arc(10, -20, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Smiling mascot eyes
      ctx.fillStyle = "#2b1d17";
      ctx.beginPath();
      ctx.arc(0, -10, 2.2, 0, Math.PI * 2);
      ctx.arc(9, -10, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Little waving foam sign!
      ctx.save();
      ctx.translate(28, -4);
      ctx.rotate(Math.sin(this.time * 8) * 0.25);
      ctx.fillStyle = "#ffd166";
      this._roundRect(ctx, -18, -12, 36, 20, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#452815";
      ctx.font = '900 9px "Comic Sans MS", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("WASH!", 0, 1);
      ctx.restore();
      ctx.restore();
    }

    // Phase 5: Park Tree Flyers poster taped to window corner!
    if (campaigns.has("tree_flyers")) {
      ctx.save();
      ctx.translate(808, 204);
      ctx.rotate(-0.08);
      ctx.fillStyle = "#fff3bf";
      ctx.strokeStyle = "#5c3d22";
      ctx.lineWidth = 2;
      this._roundRect(ctx, -18, -22, 36, 44, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff7b89";
      ctx.fillRect(-13, -15, 26, 7);
      ctx.fillStyle = "#52c4a8";
      ctx.fillRect(-13, -4, 26, 4);
      ctx.fillRect(-13, 4, 18, 4);
      ctx.restore();
    }

    // Striped awning scallops across top of storefront window
    const stripeCount = 7;
    const stripeW = 280 / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? pal.awningA : pal.awningB;
      ctx.beginPath();
      ctx.rect(565 + i * stripeW, 58, stripeW, 28);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(565 + i * stripeW + stripeW / 2, 86, stripeW / 2, 0, Math.PI);
      ctx.fill();
    }
    ctx.strokeStyle = "#4c6273";
    ctx.lineWidth = 3;
    ctx.strokeRect(565, 58, 280, 178);
    ctx.beginPath();
    ctx.moveTo(705, 86);
    ctx.lineTo(705, 236);
    ctx.moveTo(565, 165);
    ctx.lineTo(845, 165);
    ctx.stroke();
    ctx.restore();

    // Framed Storefront Salon Sign (plus Price Sign if Phase 1 is active!)
    ctx.save();
    ctx.translate(445, 118);
    ctx.fillStyle = "#fff3bf";
    ctx.strokeStyle = "#5c3d22";
    ctx.lineWidth = 3.5;
    this._roundRect(ctx, -114, -28, 228, 56, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#452815";
    ctx.textAlign = "center";
    ctx.font = '900 15px "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif';
    ctx.fillText(`✨ ${pal.signSub} ✨`, 0, -4);
    ctx.fillStyle = "#2e9b80";
    ctx.font = '800 13px "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif';
    const subLine =
      shopVisuals.priceTag != null
        ? `Wash: ${shopVisuals.priceTag} Nuts · ${shopVisuals.stars || 2.0}★`
        : "GRAND SALON";
    ctx.fillText(subLine, 0, 16);

    // Phase 7: Gleaming Golden Acorn Emblem beside the Salon Sign!
    if (legacy.has("golden_acorn")) {
      ctx.save();
      ctx.translate(128, -2);
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#8a5a00";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 6, 11, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#c97a00";
      ctx.beginPath();
      ctx.ellipse(0, -4, 13, 6, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      this._drawFourPointStar(ctx, 8, -12, 6 + Math.sin(this.time * 5) * 1.5);
      ctx.restore();
    }
    ctx.restore();

    // Decor: Sparkling Bubble Chandelier hanging from ceiling!
    if (decor.has("sparkle_chandelier")) {
      ctx.save();
      ctx.translate(290, 56);
      ctx.strokeStyle = "#d4a017";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(0, 8);
      ctx.moveTo(-34, 18);
      ctx.quadraticCurveTo(0, 2, 34, 18);
      ctx.stroke();
      for (const bx of [-34, 0, 34]) {
        ctx.fillStyle = "#fff3bf";
        ctx.strokeStyle = "#d4a017";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, 18, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#ffd166";
      this._drawFourPointStar(ctx, 0, 35, 7 + Math.sin(this.time * 4) * 2);
      ctx.restore();
    }

    // Hanging fluffy spa towel on right wall (hidden if tunnel occupies that wall)
    if (!shopVisuals.tunnelModules) {
      ctx.save();
      ctx.translate(782, 260);
      ctx.fillStyle = "#d9e4ee";
      ctx.strokeStyle = "#3a4552";
      ctx.lineWidth = 2.5;
      this._roundRect(ctx, -40, -4, 80, 8, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#72d6c9";
      this._roundRect(ctx, -28, -2, 56, 64, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(-26, 46, 52, 7);
      ctx.restore();
    }

    // Glossy ceramic tiled salon floor
    const floorY = 326;
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, h);
    floorGrad.addColorStop(0, pal.floorTop);
    floorGrad.addColorStop(1, pal.floorBot);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, w, h - floorY);

    // Baseboard
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, floorY - 10, w, 10);
    ctx.strokeStyle = "#5c7a8e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, floorY - 10);
    ctx.lineTo(w, floorY - 10);
    ctx.moveTo(0, floorY);
    ctx.lineTo(w, floorY);
    ctx.stroke();

    // Tile grid
    ctx.strokeStyle = "rgba(75, 114, 140, 0.32)";
    ctx.lineWidth = 2;
    for (const ty of [360, 400, 446, 494]) {
      ctx.beginPath();
      ctx.moveTo(0, ty);
      ctx.lineTo(w, ty);
      ctx.stroke();
    }
    const cols = 10;
    for (let i = 0; i <= cols; i++) {
      const topX = (w / cols) * i;
      const spread = (topX - w / 2) * 1.18 + w / 2;
      ctx.beginPath();
      ctx.moveTo(topX, floorY);
      ctx.lineTo(spread, h);
      ctx.stroke();
    }

    // Decor: Cozy Bath Rug & Potted Plant
    if (decor.has("cozy_plants")) {
      ctx.save();
      // Woven bath rug under main tub
      ctx.fillStyle = "#ffcad4";
      ctx.strokeStyle = "#c96f82";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(455, 470, 224, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute potted plant on left wall corner
      ctx.translate(58, 322);
      ctx.fillStyle = "#52b788";
      ctx.strokeStyle = "#2d6a4f";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-12, -26, 12, 20, -0.4, 0, Math.PI * 2);
      ctx.ellipse(12, -26, 12, 20, 0.4, 0, Math.PI * 2);
      ctx.ellipse(0, -34, 11, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e07a5f";
      ctx.strokeStyle = "#5c3d22";
      ctx.beginPath();
      ctx.moveTo(-18, -8);
      ctx.lineTo(18, -8);
      ctx.lineTo(13, 18);
      ctx.lineTo(-13, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Decor: Acorn Cookie Treat Bar next to waiting bench
    if (decor.has("treat_bar")) {
      ctx.save();
      ctx.translate(254, 342);
      ctx.fillStyle = "#ddb892";
      ctx.strokeStyle = "#5c3d22";
      ctx.lineWidth = 2.5;
      this._roundRect(ctx, -20, -6, 40, 28, 5);
      ctx.fill();
      ctx.stroke();
      // Cookie jar on top
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      this._roundRect(ctx, -12, -28, 24, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#b07d4f";
      ctx.beginPath();
      ctx.arc(-4, -14, 4, 0, Math.PI * 2);
      ctx.arc(5, -13, 4, 0, Math.PI * 2);
      ctx.arc(0, -20, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawAutomatedTunnel(ctx, moduleCount, progress) {
    ctx.save();
    const x0 = 595;
    const y0 = 264;
    const w = 272;

    // Conveyor belt base
    ctx.fillStyle = "#485460";
    ctx.strokeStyle = "#242c33";
    ctx.lineWidth = 3;
    this._roundRect(ctx, x0, y0 + 48, w, 16, 8);
    ctx.fill();
    ctx.stroke();

    // Animated conveyor rollers
    const offset = (this.time * 42) % 24;
    ctx.fillStyle = "#b8c2cc";
    for (let rx = x0 + 10 + offset; rx < x0 + w - 8; rx += 24) {
      ctx.beginPath();
      ctx.arc(rx, y0 + 56, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Little squirrel riding through the Automated Squirrel-Wash Tunnel!
    const sqX = x0 + 22 + progress * (w - 44);
    const sqY = y0 + 34;
    ctx.save();
    ctx.translate(sqX, sqY);
    ctx.fillStyle = "#c86d3b";
    ctx.strokeStyle = "#452815";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-10, 0, 7, 11, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4, -5, 8, 0, Math.PI * 2);
    ctx.ellipse(2, 6, 8, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Mud fades away halfway through the tunnel, replaced by clean sparkle!
    if (progress < 0.45) {
      ctx.fillStyle = "#6b4423";
      ctx.beginPath();
      ctx.arc(2, 5, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#ffd166";
      this._drawFourPointStar(ctx, 10, -14, 5);
    }
    ctx.restore();

    // Module 1: Warm Waterfall Arch
    ctx.fillStyle = "#54b2eb";
    ctx.strokeStyle = "#264653";
    ctx.lineWidth = 3;
    this._roundRect(ctx, x0 + 18, y0, 44, 48, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(180, 238, 255, 0.72)";
    ctx.fillRect(x0 + 26, y0 + 12, 28, 36);

    // Module 2: Spinning Soft Foam Brushes
    if (moduleCount >= 2) {
      ctx.fillStyle = "#ff8fab";
      this._roundRect(ctx, x0 + 78, y0, 50, 48, 12);
      ctx.fill();
      ctx.stroke();
      const spin = this.time * 6;
      for (const bx of [x0 + 93, x0 + 113]) {
        ctx.save();
        ctx.translate(bx, y0 + 26);
        ctx.rotate(spin);
        ctx.fillStyle = "#ffe169";
        this._roundRect(ctx, -7, -14, 14, 28, 5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Module 3: Whisper-Quiet Air Curtain
    if (moduleCount >= 3) {
      ctx.fillStyle = "#72efdd";
      this._roundRect(ctx, x0 + 144, y0, 50, 48, 12);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        const wy = y0 + 14 + i * 10;
        ctx.beginPath();
        ctx.moveTo(x0 + 154, wy);
        ctx.lineTo(x0 + 184, wy + Math.sin(this.time * 10 + i) * 3);
        ctx.stroke();
      }
    }

    // Module 4: Fluff-O-Matic Style Puffers
    if (moduleCount >= 4) {
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#5c3d22";
      ctx.lineWidth = 3;
      this._roundRect(ctx, x0 + 210, y0, 46, 48, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      this._drawFourPointStar(ctx, x0 + 233, y0 + 24, 9 + Math.sin(this.time * 6) * 2);
    }

    // Tunnel status label
    ctx.fillStyle = "#1d3557";
    ctx.font = '800 11px "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(`AUTO WASH TUNNEL (Lv.${moduleCount})`, x0 + w / 2, y0 - 6);
    ctx.restore();
  }

  _drawHelperStation(ctx, progress) {
    ctx.save();
    const hx = 775;
    const hy = 412;
    const scrubWobble = Math.sin(this.time * 10) * 6;

    // Cute Cartoon Wash Helper standing beside Tub #2!
    ctx.save();
    ctx.translate(hx + 52, hy - 14);
    // Helper torso (mint salon apron!)
    ctx.fillStyle = "#52c4a8";
    ctx.strokeStyle = "#2b3a42";
    ctx.lineWidth = 2.8;
    this._roundRect(ctx, -16, -2, 32, 36, 10);
    ctx.fill();
    ctx.stroke();
    // Helper head
    ctx.fillStyle = "#ffd6a5";
    ctx.beginPath();
    ctx.arc(0, -18, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute cap
    ctx.fillStyle = "#ff8fab";
    ctx.beginPath();
    ctx.arc(0, -24, 15, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Smiling eyes
    ctx.fillStyle = "#2b1d17";
    ctx.beginPath();
    ctx.arc(-5, -18, 2.2, 0, Math.PI * 2);
    ctx.arc(4, -18, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Scrubbing arm + little yellow sponge moving back and forth!
    ctx.fillStyle = "#ffe169";
    this._roundRect(ctx, -38 + scrubWobble, 2, 18, 12, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Mini Tub #2
    ctx.fillStyle = "#8fe0ff";
    ctx.beginPath();
    ctx.ellipse(hx, hy - 6, 56, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Little squirrel being washed in Tub #2
    ctx.fillStyle = "#8c929c";
    ctx.strokeStyle = "#3b3f47";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(hx - 14, hy - 18, 10, 15, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx + 4, hy - 26, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Suds bubbles on Tub #2
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.beginPath();
    ctx.arc(hx - 2 + scrubWobble * 0.4, hy - 16, 7, 0, Math.PI * 2);
    ctx.arc(hx + 10, hy - 18, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Mini tub front bowl
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#485460";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx - 60, hy - 6);
    ctx.quadraticCurveTo(hx, hy + 8, hx + 60, hy - 6);
    ctx.bezierCurveTo(hx + 52, hy + 28, hx + 30, hy + 34, hx, hy + 34);
    ctx.bezierCurveTo(hx - 30, hy + 34, hx - 52, hy + 28, hx - 60, hy - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Helper wash progress bar underneath Tub #2
    ctx.fillStyle = "#e9eef2";
    ctx.strokeStyle = "#35251a";
    ctx.lineWidth = 2;
    this._roundRect(ctx, hx - 44, hy + 40, 88, 9, 4);
    ctx.fill();
    ctx.fillStyle = "#52c4a8";
    this._roundRect(ctx, hx - 44, hy + 40, Math.max(4, 88 * progress), 9, 4);
    ctx.fill();
    ctx.strokeRect(hx - 44, hy + 40, 88, 9);

    ctx.fillStyle = "#1d4e73";
    ctx.font = '800 11px "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("TUB #2 · HELPER", hx, hy + 62);
    ctx.restore();
  }

  _drawBackyardBackground(ctx, w, h) {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 260);
    sky.addColorStop(0, "#a8e0ff");
    sky.addColorStop(1, "#e5f6ff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, 260);

    // Friendly sun + clouds
    ctx.fillStyle = "#ffe169";
    ctx.beginPath();
    ctx.arc(825, 62, 34, 0, Math.PI * 2);
    ctx.fill();

    this._drawCloud(ctx, 140 + Math.sin(this.time * 0.25) * 14, 68, 0.9);
    this._drawCloud(ctx, 640 + Math.cos(this.time * 0.2) * 12, 54, 0.78);

    // Backyard wooden fence (humble worn-plank look)
    const fenceTop = 148;
    const fenceBottom = 328;
    const plankW = 54;
    for (let x = 0; x < w; x += plankW) {
      const shade = (Math.floor(x / plankW) % 3) * 8;
      ctx.fillStyle = `rgb(${214 - shade}, ${178 - shade}, ${134 - shade})`;
      ctx.strokeStyle = "#8a623c";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 2, fenceBottom);
      ctx.lineTo(x + 2, fenceTop + 14);
      ctx.lineTo(x + plankW / 2, fenceTop + (x % 108 === 0 ? 4 : 0));
      ctx.lineTo(x + plankW - 2, fenceTop + 14);
      ctx.lineTo(x + plankW - 2, fenceBottom);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Horizontal fence rail
    ctx.fillStyle = "#c29463";
    ctx.fillRect(0, 212, w, 16);
    ctx.strokeStyle = "#8a623c";
    ctx.strokeRect(0, 212, w, 16);

    // Hand-painted cardboard sign nailed to fence (poor owner charm!)
    ctx.save();
    ctx.translate(760, 178);
    ctx.rotate(0.05);
    ctx.fillStyle = "#d9b382";
    ctx.strokeStyle = "#5c3d22";
    ctx.lineWidth = 3;
    this._roundRect(ctx, -78, -32, 156, 62, 6);
    ctx.fill();
    ctx.stroke();
    // Little nails
    ctx.fillStyle = "#55606e";
    ctx.beginPath();
    ctx.arc(-66, -20, 3.5, 0, Math.PI * 2);
    ctx.arc(66, -20, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#452815";
    ctx.textAlign = "center";
    ctx.font = '800 16px "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif';
    ctx.fillText("SQUIRREL WASH", 0, -5);
    ctx.font = '700 13px "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif';
    ctx.fillStyle = "#7f4f24";
    ctx.fillText("Pay in Nuts! 🌰", 0, 16);
    ctx.restore();

    // Lush green backyard grass
    const grass = ctx.createLinearGradient(0, 322, 0, h);
    grass.addColorStop(0, "#8ed06b");
    grass.addColorStop(1, "#69b34c");
    ctx.fillStyle = grass;
    ctx.fillRect(0, 322, w, h - 322);

    // Subtle grass tufts
    ctx.strokeStyle = "#4d9136";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    const tufts = [
      [75, 455],
      [210, 488],
      [705, 470],
      [815, 410],
      [140, 360],
    ];
    for (const [tx, ty] of tufts) {
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - 6, ty - 11);
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + 1, ty - 13);
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + 7, ty - 10);
      ctx.stroke();
    }
  }

  _drawCloud(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.beginPath();
    ctx.arc(-28, 6, 20, 0, Math.PI * 2);
    ctx.arc(0, -4, 26, 0, Math.PI * 2);
    ctx.arc(28, 6, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawWaitingQueue(ctx, queue, isStorefront = false) {
    ctx.save();
    if (isStorefront) {
      // Plush velvet salon waiting bench (room for up to 6 squirrels!)
      ctx.fillStyle = "#8a5a44";
      ctx.strokeStyle = "#3a251a";
      ctx.lineWidth = 3;
      ctx.fillRect(34, 402, 10, 20);
      ctx.strokeRect(34, 402, 10, 20);
      ctx.fillRect(202, 402, 10, 20);
      ctx.strokeRect(202, 402, 10, 20);

      ctx.fillStyle = "#ff8fab";
      this._roundRect(ctx, 20, 376, 206, 30, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      this._roundRect(ctx, 30, 381, 186, 8, 4);
      ctx.fill();

      ctx.fillStyle = "#2b4d63";
      ctx.font = '800 13px "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(
        queue.length > 0 ? `Salon Bench (${queue.length}/6)` : "Salon Bench",
        123,
        438,
      );

      queue.slice(0, 6).forEach((sq, idx) => {
        const sx = 204 - idx * 33;
        const sy = 362 + Math.sin(this.time * 3 + idx) * 2.5;
        this._drawMiniWaitingSquirrel(ctx, sq, sx, sy);
      });
    } else {
      // Wooden waiting log on the left (backyard starter)
      ctx.fillStyle = "#9c6644";
      ctx.strokeStyle = "#4f311c";
      ctx.lineWidth = 3;
      this._roundRect(ctx, 26, 378, 178, 30, 14);
      ctx.fill();
      ctx.stroke();

      // Log rings end
      ctx.fillStyle = "#ddb892";
      ctx.beginPath();
      ctx.ellipse(200, 393, 9, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#3f5e2a";
      ctx.font = '800 13px "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(
        queue.length > 0 ? `Waiting Line (${queue.length}/4)` : "Waiting Log",
        115,
        428,
      );

      // Draw up to 4 waiting mini squirrels on the log
      queue.slice(0, 4).forEach((sq, idx) => {
        const sx = 172 - idx * 42;
        const sy = 362 + Math.sin(this.time * 3 + idx) * 2.5;
        this._drawMiniWaitingSquirrel(ctx, sq, sx, sy);
      });
    }
    ctx.restore();
  }

  _drawMiniWaitingSquirrel(ctx, sq, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = sq.fur.outline;
    ctx.lineWidth = 2.2;

    // Fluffy tail
    ctx.fillStyle = sq.fur.tail;
    ctx.beginPath();
    ctx.ellipse(-12, -2, 8, 14, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Body + head
    ctx.fillStyle = sq.fur.body;
    ctx.beginPath();
    ctx.ellipse(2, 6, 10, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(5, -8, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ear
    ctx.beginPath();
    ctx.arc(1, -16, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye (bright white sclera on dark fur so black squirrels stay super expressive!)
    if (sq.fur.darkFur) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(9, -9, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#1f1916";
    ctx.beginPath();
    ctx.arc(9.5, -9, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Tiny mud / cheeto dust dot so you can tell they need a wash!
    ctx.fillStyle = sq.isRare ? "#ff6d00" : "#6c4829";
    ctx.beginPath();
    ctx.arc(1, 5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Little golden VIP star above rare squirrels waiting in line!
    if (sq.isRare) {
      ctx.fillStyle = "#ffd166";
      this._drawFourPointStar(ctx, 4, -26, 7);
    }
    ctx.restore();
  }

  _getEnterPose(rawT) {
    const t = Math.max(0, Math.min(1, rawT));
    if (t < 0.52) {
      // Walk / hop briskly across the backyard from the waiting log toward the tub
      const p = t / 0.52;
      const x = 175 + (305 - 175) * p;
      const bounce = Math.abs(Math.sin(p * Math.PI * 3)) * 18;
      const y = 372 - bounce;
      const scale = this.squirrelScale * (0.48 + 0.34 * p);
      return {
        x,
        y,
        scale,
        rotation: Math.sin(p * Math.PI * 6) * 0.08,
        insideTub: false,
      };
    }

    // Hop smoothly up and over the tub rim, splashing into the bathwater!
    const p = (t - 0.52) / 0.48;
    const x = 305 + (this.squirrelCenter.x - 305) * p;
    const baseLineY = 372 + (this.squirrelCenter.y - 372) * p;
    const arcHeight = Math.sin(p * Math.PI) * 145;
    const y = baseLineY - arcHeight;
    const scale = this.squirrelScale * (0.82 + 0.18 * p);
    return {
      x,
      y,
      scale,
      rotation: (1 - p) * 0.18,
      insideTub: p >= 0.62,
    };
  }

  _getExitPose(rawT) {
    const t = Math.max(0, Math.min(1, rawT));
    if (t < 0.32) {
      // Joyful celebration hops in the tub
      const p = t / 0.32;
      const hop = Math.abs(Math.sin(p * Math.PI * 2)) * 22;
      return {
        x: this.squirrelCenter.x,
        y: this.squirrelCenter.y - hop,
        scale: this.squirrelScale,
        rotation: Math.sin(p * Math.PI * 4) * 0.05,
        insideTub: true,
      };
    }

    if (t < 0.62) {
      // Hop out over the right rim of the tub onto the grass
      const p = (t - 0.32) / 0.3;
      const x = this.squirrelCenter.x + (665 - this.squirrelCenter.x) * p;
      const baseLineY = this.squirrelCenter.y + (378 - this.squirrelCenter.y) * p;
      const arc = Math.sin(p * Math.PI) * 140;
      const scale = this.squirrelScale * (1 - 0.32 * p);
      return {
        x,
        y: baseLineY - arc,
        scale,
        rotation: Math.sin(p * Math.PI) * 0.2,
        insideTub: p < 0.35,
      };
    }

    // Happy bouncy walk off-screen to the right
    const p = (t - 0.62) / 0.38;
    const x = 665 + (985 - 665) * p;
    const bounce = Math.abs(Math.sin(p * Math.PI * 3.5)) * 20;
    return {
      x,
      y: 378 - bounce,
      scale: this.squirrelScale * (0.68 - 0.14 * p),
      rotation: Math.sin(p * Math.PI * 7) * 0.08,
      insideTub: false,
    };
  }

  _drawTubBack(ctx, isStorefront = false) {
    const cx = this.squirrelCenter.x;
    const tubY = 362;
    ctx.save();

    // Ground shadow
    ctx.fillStyle = isStorefront ? "rgba(49, 86, 114, 0.2)" : "rgba(44, 87, 30, 0.25)";
    ctx.beginPath();
    ctx.ellipse(cx, 466, 200, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Claw feet (gleaming gold brass in Storefront Salon, worn bronze in backyard)
    this._drawClawFoot(ctx, cx - 134, 444, -1, isStorefront);
    this._drawClawFoot(ctx, cx + 134, 444, 1, isStorefront);

    // Back rim of tub
    ctx.fillStyle = isStorefront ? "#ffffff" : "#e3edf2";
    ctx.strokeStyle = "#485460";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, tubY - 12, 206, 38, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bath water surface
    ctx.fillStyle = isStorefront ? "#8fe0ff" : "#7fd1f7";
    ctx.beginPath();
    ctx.ellipse(cx, tubY - 6, 192, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawTubFront(ctx, isStorefront = false) {
    const cx = this.squirrelCenter.x;
    const tubY = 362;
    ctx.save();

    // Animated water ripples
    ctx.fillStyle = isStorefront ? "#74d4ff" : "#61c0ee";
    ctx.beginPath();
    ctx.moveTo(cx - 190, tubY - 4);
    for (let x = -190; x <= 190; x += 38) {
      const wy = Math.sin(this.time * 3 + x * 0.04) * 3;
      ctx.lineTo(cx + x, tubY - 2 + wy);
    }
    ctx.lineTo(cx + 190, tubY + 22);
    ctx.lineTo(cx - 190, tubY + 22);
    ctx.closePath();
    ctx.fill();

    // Front tub body (pristine sparkling porcelain in Salon, weathered patched tub in Backyard!)
    const tubGrad = ctx.createLinearGradient(cx, tubY - 12, cx, tubY + 96);
    if (isStorefront) {
      tubGrad.addColorStop(0, "#ffffff");
      tubGrad.addColorStop(0.75, "#f0f9ff");
      tubGrad.addColorStop(1, "#d5ebfa");
    } else {
      tubGrad.addColorStop(0, "#f7f5ee");
      tubGrad.addColorStop(0.75, "#e6e2d5");
      tubGrad.addColorStop(1, "#cfc9b8");
    }
    ctx.fillStyle = tubGrad;
    ctx.strokeStyle = "#485460";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 208, tubY - 10);
    ctx.quadraticCurveTo(cx, tubY + 24, cx + 208, tubY - 10);
    ctx.bezierCurveTo(cx + 194, tubY + 74, cx + 124, tubY + 96, cx, tubY + 96);
    ctx.bezierCurveTo(cx - 124, tubY + 96, cx - 194, tubY + 74, cx - 208, tubY - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isStorefront) {
      // Cute patchwork plate on the worn backyard tub
      ctx.save();
      ctx.translate(cx - 88, tubY + 46);
      ctx.rotate(0.14);
      ctx.fillStyle = "#b8c2cc";
      ctx.strokeStyle = "#485460";
      ctx.lineWidth = 2.5;
      this._roundRect(ctx, -22, -14, 44, 28, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5c6773";
      for (const [rx, ry] of [[-15, -8], [15, -8], [-15, 8], [15, 8]]) {
        ctx.beginPath();
        ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      // Subtle salon sparkle accent on pristine tub
      ctx.fillStyle = "#ffd166";
      this._drawFourPointStar(ctx, cx + 102, tubY + 42, 8);
    }

    // Rim highlight
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 178, tubY + 3);
    ctx.quadraticCurveTo(cx - 65, tubY + 20, cx + 40, tubY + 17);
    ctx.stroke();

    ctx.restore();
  }

  _drawClawFoot(ctx, x, y, dir, isStorefront = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = isStorefront ? "#f4c455" : "#b08968";
    ctx.strokeStyle = "#485460";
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

  _drawEmptyTubPrompt(ctx) {
    ctx.save();
    ctx.fillStyle = "#3a4552";
    ctx.font = '800 20px "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("Waiting for the next squirrel...", this.squirrelCenter.x, 265);
    ctx.restore();
  }

  _drawActiveSquirrel(ctx, session) {
    const stress = session.stress;
    const isBlowingHigh =
      this.pointer.down &&
      getCurrentStep(session)?.id === "dry" &&
      session.dryMode === "dryer_high";

    let expression = "normal";
    if (stress >= 65) {
      expression = "stressed";
    } else if (stress >= 35) {
      expression = "nervous";
    } else if (this.pointer.down && this.isPointerNearSquirrel()) {
      expression = "happy";
    }

    const shake =
      stress >= 65
        ? Math.sin(this.time * 48) * 5
        : isBlowingHigh
          ? Math.sin(this.time * 32) * 2.5
          : 0;
    const bob = Math.sin(this.time * 2.4) * 3;

    this._drawCartoonSquirrel(ctx, session.squirrel, session, {
      x: this.squirrelCenter.x + shake,
      y: this.squirrelCenter.y + bob,
      scale: this.squirrelScale,
      expression,
      isBlowingHigh,
    });
  }

  _drawCartoonSquirrel(ctx, squirrel, session, opts) {
    const {
      x,
      y,
      scale,
      expression = "normal",
      rotation = 0,
      isBlowingHigh = false,
      sparkleClean = false,
      finishedStyle = null,
      showRawDirt = false,
    } = opts;
    const fur = squirrel.fur;

    const wetProg = session ? getStepProgress(session, "wet") : 0;
    const dryProg = session ? getStepProgress(session, "dry") : 1;
    const styleProg = session ? getStepProgress(session, "style") : sparkleClean ? 1 : 0;
    const activeStyle = finishedStyle || (session ? session.styleMode : "comb");

    // Visual wetness factor (rises during wet, drops during dry)
    const wetness = session ? Math.max(0, wetProg * (1 - dryProg)) : 0;
    const combFluff = activeStyle === "comb" ? styleProg : 0;
    const gelAmount = activeStyle === "gel" ? styleProg : 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    // 1. Big bushy tail (expands extra fluffy when combed!)
    const tailScale = 1 + combFluff * 0.22 - wetness * 0.08;
    ctx.save();
    ctx.translate(-0.24 * scale, 0.2 * scale);
    ctx.scale(tailScale, tailScale);
    if (isBlowingHigh) {
      ctx.rotate(-0.12 + Math.sin(this.time * 25) * 0.06);
    }
    ctx.fillStyle = fur.tail;
    ctx.strokeStyle = fur.outline;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(0, 0.22 * scale);
    ctx.bezierCurveTo(
      -0.68 * scale,
      0.16 * scale,
      -0.78 * scale,
      -0.74 * scale,
      -0.22 * scale,
      -0.84 * scale,
    );
    ctx.bezierCurveTo(
      0.12 * scale,
      -0.9 * scale,
      0.16 * scale,
      -0.36 * scale,
      0.04 * scale,
      0.16 * scale,
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fluffy cloud puffs along tail when combed
    if (combFluff > 0.25) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
      ctx.beginPath();
      ctx.arc(-0.32 * scale, -0.46 * scale, 0.16 * scale * combFluff, 0, Math.PI * 2);
      ctx.arc(-0.42 * scale, -0.18 * scale, 0.14 * scale * combFluff, 0, Math.PI * 2);
      ctx.fill();
    }

    // Inner tail curl line
    ctx.strokeStyle = "rgba(255, 240, 220, 0.45)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-0.34 * scale, -0.34 * scale, 0.17 * scale, 1.8, 4.3);
    ctx.stroke();
    ctx.restore();

    // 2. Squirrel Torso
    ctx.fillStyle = fur.body;
    ctx.strokeStyle = fur.outline;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(0.02 * scale, 0.16 * scale, 0.36 * scale, 0.44 * scale, 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft light belly patch
    ctx.fillStyle = fur.belly;
    ctx.beginPath();
    ctx.ellipse(0.12 * scale, 0.2 * scale, 0.21 * scale, 0.31 * scale, 0.06, 0, Math.PI * 2);
    ctx.fill();

    // 3. Cute ears (flatten back if stressed/nervous!)
    const earTilt =
      expression === "stressed" || expression === "spooked"
        ? -0.58
        : expression === "nervous"
          ? -0.3
          : -0.12;
    this._drawEar(ctx, -0.08 * scale, -0.76 * scale, earTilt, scale, fur);
    this._drawEar(ctx, 0.18 * scale, -0.78 * scale, earTilt + 0.25, scale, fur);

    // 4. Head
    ctx.fillStyle = fur.body;
    ctx.strokeStyle = fur.outline;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(0.1 * scale, -0.48 * scale, 0.32 * scale, 0.29 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Snout & cute cheeks
    ctx.fillStyle = fur.belly;
    ctx.beginPath();
    ctx.ellipse(0.32 * scale, -0.4 * scale, 0.15 * scale, 0.11 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = fur.outline;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Little dark nose
    ctx.fillStyle = "#322018";
    ctx.beginPath();
    ctx.ellipse(0.43 * scale, -0.43 * scale, 0.05 * scale, 0.038 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheek
    ctx.fillStyle = "rgba(255, 130, 150, 0.42)";
    ctx.beginPath();
    ctx.ellipse(0.2 * scale, -0.35 * scale, 0.08 * scale, 0.05 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 5. Eyes & Mouth based on expression
    this._drawFace(ctx, scale, expression, fur);

    // 6. Cute paws resting near tummy
    ctx.fillStyle = fur.body;
    ctx.strokeStyle = fur.outline;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0.28 * scale, 0.08 * scale, 0.1 * scale, 0.07 * scale, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 7. Hair Gel spiky swoosh on head when styled with gel!
    if (gelAmount > 0.12) {
      ctx.save();
      ctx.translate(0.08 * scale, -0.76 * scale);
      ctx.scale(0.55 + gelAmount * 0.55, 0.45 + gelAmount * 0.65);
      ctx.fillStyle = fur.body;
      ctx.strokeStyle = fur.outline;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-26, 6);
      ctx.lineTo(-16, -26);
      ctx.lineTo(-2, -10);
      ctx.lineTo(14, -34);
      ctx.lineTo(22, -8);
      ctx.lineTo(36, -22);
      ctx.lineTo(28, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glossy blue gel sheen on spikes
      ctx.strokeStyle = "rgba(114, 239, 221, 0.85)";
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-12, -18);
      ctx.lineTo(12, -26);
      ctx.stroke();
      ctx.restore();
    }

    // 8. Wet glossy sheen overlay when wet
    if (wetness > 0.05) {
      ctx.fillStyle = `rgba(78, 168, 222, ${(wetness * 0.22).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0.02 * scale, 0.16 * scale, 0.35 * scale, 0.43 * scale, 0.04, 0, Math.PI * 2);
      ctx.ellipse(0.1 * scale, -0.48 * scale, 0.31 * scale, 0.28 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dripping water beads
      ctx.fillStyle = `rgba(116, 212, 255, ${(wetness * 0.85).toFixed(2)})`;
      for (let i = 0; i < 6; i++) {
        const dropY = ((this.time * 42 + i * 31) % 70) - 35;
        const dx = (-0.28 + i * 0.13) * scale;
        ctx.beginPath();
        ctx.arc(dx, dropY, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 9. Dirt patches & stuck leaves (fade away as zones are scrubbed!)
    if (session) {
      this._drawDirtAndLeaves(ctx, squirrel, session, scale);
      this._drawShampooAndBubbles(ctx, session, scale);
    } else if (showRawDirt) {
      this._drawDirtAndLeaves(ctx, squirrel, null, scale);
    }

    // 10. Clean sparkles when styled / finished
    if (styleProg > 0.45 || sparkleClean) {
      const alpha = sparkleClean ? 1 : (styleProg - 0.45) / 0.55;
      ctx.fillStyle = `rgba(255, 225, 105, ${alpha.toFixed(2)})`;
      const stars = [
        [-0.45, -0.68],
        [0.42, -0.72],
        [-0.58, 0.08],
        [0.48, -0.05],
      ];
      stars.forEach(([sx, sy], idx) => {
        const pulse = 0.7 + Math.sin(this.time * 5 + idx * 1.6) * 0.3;
        this._drawFourPointStar(ctx, sx * scale, sy * scale, 10 * pulse);
      });
    }

    // 11. Sweat drops & shock lines if stressed!
    if (expression === "stressed" || expression === "nervous") {
      ctx.fillStyle = "#56cfe1";
      ctx.strokeStyle = "#1d3557";
      ctx.lineWidth = 2;
      const dropBob = Math.sin(this.time * 12) * 4;
      ctx.beginPath();
      ctx.ellipse(-0.24 * scale, -0.58 * scale + dropBob, 5, 8, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (expression === "stressed") {
        ctx.strokeStyle = "#e63946";
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0.36 * scale, -0.82 * scale);
        ctx.lineTo(0.46 * scale, -0.94 * scale);
        ctx.moveTo(0.46 * scale, -0.68 * scale);
        ctx.lineTo(0.58 * scale, -0.74 * scale);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  _drawEar(ctx, x, y, tilt, scale, fur) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.fillStyle = fur.body;
    ctx.strokeStyle = fur.outline;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.1 * scale, 0.14 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fur.ear;
    ctx.beginPath();
    ctx.ellipse(0, 0.01 * scale, 0.05 * scale, 0.08 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawFace(ctx, scale, expression, fur = {}) {
    const ex = 0.2 * scale;
    const ey = -0.54 * scale;
    const blink = Math.sin(this.time * 1.1) > 0.97 && expression === "normal";
    const isDark = Boolean(fur.darkFur);

    ctx.strokeStyle = isDark ? "#f2f4f8" : "#2b1d17";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";

    if (expression === "happy" || blink) {
      // Happy squint arc eye
      ctx.beginPath();
      ctx.arc(ex, ey + 2, 0.065 * scale, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (expression === "stressed" || expression === "spooked") {
      // Wide startled cartoon eye
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex, ey, 0.085 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1f1916";
      ctx.beginPath();
      ctx.arc(ex + 2, ey, 0.032 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === "nervous") {
      // Nervous eye + worried brow
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex, ey, 0.072 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1f1916";
      ctx.beginPath();
      ctx.arc(ex + 1, ey + 1, 0.036 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ex - 9, ey - 13);
      ctx.lineTo(ex + 8, ey - 9);
      ctx.stroke();
    } else {
      // Cute shiny cartoon eye (with bright white sclera on dark fur)
      if (isDark) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ex, ey, 0.074 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#1f1916";
      ctx.beginPath();
      ctx.arc(ex + (isDark ? 1.5 : 0), ey, 0.056 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex + (isDark ? 3.5 : 2.5), ey - 2.5, 0.022 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth (drawn over snout belly patch)
    ctx.strokeStyle = isDark ? "#1a1a22" : "#2b1d17";
    if (expression === "stressed" || expression === "spooked") {
      ctx.fillStyle = "#e63946";
      ctx.beginPath();
      ctx.ellipse(0.32 * scale, -0.32 * scale, 0.055 * scale, 0.065 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expression === "nervous") {
      ctx.beginPath();
      ctx.moveTo(0.25 * scale, -0.33 * scale);
      ctx.quadraticCurveTo(0.31 * scale, -0.37 * scale, 0.37 * scale, -0.33 * scale);
      ctx.stroke();
    } else if (expression === "happy") {
      ctx.fillStyle = "#ff8fa3";
      ctx.beginPath();
      ctx.arc(0.31 * scale, -0.36 * scale, 0.065 * scale, 0.05 * Math.PI, 0.95 * Math.PI);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0.31 * scale, -0.36 * scale, 0.055 * scale, 0.1 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }

  _drawDirtAndLeaves(ctx, squirrel, session, scale) {
    // Mud spots (or bright Cheeto dust!) fade as their zone is scrubbed
    for (const spot of squirrel.dirtSpots) {
      const scrub = session ? session.zones.scrub[spot.zoneIndex] || 0 : 0;
      const remaining = Math.max(0, 1 - scrub);
      if (remaining <= 0.04) continue;

      ctx.save();
      ctx.globalAlpha = remaining * 0.9;
      if (spot.isCheetoDust) {
        ctx.fillStyle = spot.hueShift > 0.5 ? "#ff6d00" : "#ff9100";
      } else {
        ctx.fillStyle = spot.hueShift > 0.5 ? "#6b4423" : "#7f5539";
      }
      ctx.beginPath();
      ctx.ellipse(
        spot.x * scale,
        spot.y * scale,
        spot.radius * scale * (0.55 + remaining * 0.45),
        spot.radius * scale * 0.72 * (0.55 + remaining * 0.45),
        spot.hueShift * 3,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    }

    // Little stuck leaves vanish as scrubbed
    for (const leaf of squirrel.leaves) {
      const scrub = session ? session.zones.scrub[leaf.zoneIndex] || 0 : 0;
      const remaining = Math.max(0, 1 - scrub);
      if (remaining <= 0.08) continue;

      ctx.save();
      ctx.translate(leaf.x * scale, leaf.y * scale);
      ctx.rotate(leaf.angle);
      ctx.scale(remaining, remaining);
      ctx.fillStyle = leaf.color;
      ctx.strokeStyle = "#3b4d23";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawShampooAndBubbles(ctx, session, scale) {
    for (let i = 0; i < SQUIRREL_ZONES.length; i++) {
      const z = SQUIRREL_ZONES[i];
      const shampoo = session.zones.shampoo[i] || 0;
      const scrub = session.zones.scrub[i] || 0;
      const rinse = session.zones.rinse[i] || 0;

      const zx = z.x * scale;
      const zy = z.y * scale;

      // Creamy shampoo blobs (visible after shampooing, replaced by bubbles as scrubbed)
      const blobVis = shampoo * (1 - scrub * 0.85) * (1 - rinse);
      if (blobVis > 0.05) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.95, blobVis);
        ctx.fillStyle = "#fff9f0";
        ctx.strokeStyle = "#c8e7f5";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(zx, zy, 17 * blobVis, 12 * blobVis, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Rich foamy scrub bubbles (grow during scrub, wash away during rinse!)
      const bubbleVis = scrub * (1 - rinse);
      if (bubbleVis > 0.05) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.95, bubbleVis);
        const offsets = [
          [-14, -8, 12],
          [11, -10, 10],
          [0, 5, 14],
          [-10, 12, 9],
          [14, 9, 11],
        ];
        for (const [ox, oy, r] of offsets) {
          const br = r * (0.45 + bubbleVis * 0.65);
          ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
          ctx.strokeStyle = "rgba(130, 204, 245, 0.9)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(zx + ox, zy + oy, br, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Shine dot
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(zx + ox - br * 0.3, zy + oy - br * 0.3, br * 0.25, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  _drawHintRing(ctx, session) {
    const step = getCurrentStep(session);
    if (!step) return;
    const arr = session.zones[step.id];
    if (!arr) return;

    // Highlight the least-completed zone gently so kids see where to brush next
    let lowestIdx = -1;
    let lowestVal = 0.95;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] < lowestVal) {
        lowestVal = arr[i];
        lowestIdx = i;
      }
    }
    if (lowestIdx < 0) return;

    const z = SQUIRREL_ZONES[lowestIdx];
    const hx = this.squirrelCenter.x + z.x * this.squirrelScale;
    const hy = this.squirrelCenter.y + z.y * this.squirrelScale;
    const pulse = 1 + Math.sin(this.time * 5) * 0.14;

    ctx.save();
    ctx.strokeStyle = "rgba(255, 183, 3, 0.9)";
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(hx, hy, 28 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawToolAtPointer(ctx, stepId, dryMode, styleMode, equipment = {}) {
    const x = this.pointer.x;
    const y = this.pointer.y;
    const active = this.pointer.down;
    const hoseLevel = equipment.hoseLevel || 0;
    const soapLevel = equipment.scrubSoapLevel || 0;
    const towelLevel = equipment.towelLevel || 0;
    const dryerLevel = equipment.dryerLevel || 0;
    const stylerLevel = equipment.stylerLevel || 0;

    ctx.save();
    ctx.translate(x, y);

    if (stepId === "wet" || stepId === "rinse") {
      if (hoseLevel >= 2) {
        // Warm Spa Showerhead (gleaming chrome + gold ring!)
        ctx.rotate(active ? -0.35 : -0.1);
        ctx.fillStyle = "#e3edf7";
        ctx.strokeStyle = "#3a4552";
        ctx.lineWidth = 3;
        this._roundRect(ctx, -6, 0, 12, 28, 5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(-10, -10, 22, 12, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.ellipse(-12, -10, 15, 6, -0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (hoseLevel === 1) {
        // Garden Sprayer Hose Nozzle
        ctx.rotate(active ? -0.25 : 0);
        ctx.fillStyle = "#2ec4b6";
        ctx.strokeStyle = "#264653";
        ctx.lineWidth = 3;
        this._roundRect(ctx, -4, 2, 12, 24, 5);
        ctx.fill();
        ctx.stroke();
        this._roundRect(ctx, -26, -12, 34, 18, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd166";
        this._roundRect(ctx, -32, -14, 10, 22, 4);
        ctx.fill();
        ctx.stroke();
      } else {
        // Leaky worn watering can
        ctx.rotate(active ? -0.45 : -0.15);
        ctx.fillStyle = "#77a878";
        ctx.strokeStyle = "#3a4552";
        ctx.lineWidth = 3;
        this._roundRect(ctx, -18, -16, 36, 32, 6);
        ctx.fill();
        ctx.stroke();
        // Spout
        ctx.beginPath();
        ctx.moveTo(-18, 4);
        ctx.lineTo(-38, -10);
        ctx.lineTo(-34, -17);
        ctx.lineTo(-18, -5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Handle
        ctx.beginPath();
        ctx.arc(20, 0, 12, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
    } else if (stepId === "shampoo") {
      // Upgraded big glossy pump bottle vs worn starter bottle
      ctx.rotate(active ? -2.35 : -0.35);
      ctx.fillStyle = soapLevel >= 1 ? "#ffafcc" : "#90e0ef";
      ctx.strokeStyle = "#3a4552";
      ctx.lineWidth = 3;
      const bw = soapLevel >= 1 ? 34 : 28;
      const bh = soapLevel >= 1 ? 46 : 42;
      this._roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = soapLevel >= 1 ? "#ffffff" : "#ffd166";
      ctx.fillRect(-bw / 2 + 5, -6, bw - 10, 15);
      ctx.fillStyle = soapLevel >= 1 ? "#ffd166" : "#ff8fab";
      this._roundRect(ctx, -6, -bh / 2 - 9, 12, 10, 3);
      ctx.fill();
      ctx.stroke();
    } else if (stepId === "scrub") {
      // Fluffy Microfiber Suds Sponge vs Ragged Sponge
      ctx.rotate(active ? Math.sin(this.time * 24) * 0.22 : 0.1);
      ctx.fillStyle = soapLevel >= 1 ? "#72efdd" : "#ffe169";
      ctx.strokeStyle = soapLevel >= 1 ? "#2b5954" : "#5c3d22";
      ctx.lineWidth = 3;
      this._roundRect(ctx, -26, -17, 52, 34, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = soapLevel >= 1 ? "#ff8fab" : "#70b77e";
      this._roundRect(ctx, -26, -17, 52, 10, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = soapLevel >= 1 ? "#ffffff" : "#e9b44c";
      ctx.beginPath();
      ctx.arc(-10, 4, 3.5, 0, Math.PI * 2);
      ctx.arc(8, 2, 4, 0, Math.PI * 2);
      ctx.arc(14, 9, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stepId === "dry") {
      if (dryMode === "towel") {
        // Plush Spa Towel vs Tattered Towel
        ctx.rotate(active ? Math.sin(this.time * 18) * 0.18 : 0);
        ctx.fillStyle = towelLevel >= 1 ? "#7c6cf0" : "#72d6c9";
        ctx.strokeStyle = "#3a4552";
        ctx.lineWidth = 3;
        this._roundRect(ctx, -28, -20, 56, 40, 11);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = towelLevel >= 1 ? "#ffd166" : "#ffffff";
        ctx.fillRect(-26, 6, 52, 7);
      } else {
        // Whisper-Quiet Squirrel Dryer vs Hand-Me-Down Dryer
        const isQuiet = dryerLevel >= 1;
        const rattle = !isQuiet && active && dryMode === "dryer_high" ? Math.sin(this.time * 55) * 3 : 0;
        ctx.translate(rattle, 0);
        ctx.fillStyle = isQuiet ? "#72efdd" : "#ff8fab";
        ctx.strokeStyle = "#3a4552";
        ctx.lineWidth = 3;
        this._roundRect(ctx, -14, 6, 13, 24, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isQuiet
          ? "#56cfe1"
          : dryMode === "dryer_high"
            ? "#ff4d6d"
            : "#ff7597";
        ctx.beginPath();
        ctx.moveTo(-22, -12);
        ctx.lineTo(20, -9);
        ctx.lineTo(20, 10);
        ctx.lineTo(-22, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd166";
        this._roundRect(ctx, 18, -10, 10, 20, 3);
        ctx.fill();
        ctx.stroke();
      }
    } else if (stepId === "style") {
      if (styleMode === "comb") {
        // Pro Golden Salon Comb vs Old Missing-Tooth Comb
        ctx.rotate(active ? -0.35 + Math.sin(this.time * 16) * 0.15 : -0.2);
        ctx.fillStyle = stylerLevel >= 1 ? "#ffd166" : "#a29bfe";
        ctx.strokeStyle = "#3a4552";
        ctx.lineWidth = 2.8;
        this._roundRect(ctx, -26, -12, 52, 11, 5);
        ctx.fill();
        ctx.stroke();
        for (let tx = -20; tx <= 20; tx += 7) {
          if (stylerLevel === 0 && tx === 1) continue; // Missing tooth on starter comb!
          ctx.beginPath();
          ctx.moveTo(tx, -1);
          ctx.lineTo(tx, 14);
          ctx.stroke();
        }
      } else {
        // Sparkle Salon Gel vs Basic Gel Tube
        ctx.rotate(active ? -2.2 : -0.4);
        ctx.fillStyle = stylerLevel >= 1 ? "#72efdd" : "#48cae4";
        ctx.strokeStyle = "#3a4552";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-15, -23);
        ctx.lineTo(15, -23);
        ctx.lineTo(9, 18);
        ctx.lineTo(-9, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(-8, 18, 16, 7);
        ctx.strokeRect(-8, 18, 16, 7);
      }
    }

    ctx.restore();
  }

  _drawParticles(ctx) {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.kind === "bubble") {
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.strokeStyle = "#74c3f0";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === "star") {
        ctx.fillStyle = p.color;
        this._drawFourPointStar(ctx, p.x, p.y, p.r);
      } else if (p.kind === "wind") {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.r, p.y);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawFloatingTexts(ctx) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = '900 24px "Comic Sans MS", "Chalkboard SE", "Arial Rounded MT Bold", system-ui, sans-serif';
    for (const f of this.floatingTexts) {
      const alpha = Math.min(1, (f.life / f.maxLife) * 1.4);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 6;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }

  _drawFourPointStar(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.closePath();
    ctx.fill();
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
