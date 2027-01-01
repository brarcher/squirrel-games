/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

import { WORLD_CONFIG } from "./constants.js";
import {
  awardEnemyRewards,
  calculateDamage,
  drinkHealingPotion,
  getHeroBowCooldown,
  getHeroBowDamage,
  getHeroSwordDamage,
} from "./state.js";
import {
  drawBreakableWall,
  drawBubbleVent,
  drawBurnableWood,
  drawChest,
  drawDeadBareTree,
  drawElevator,
  drawEnemySprite,
  drawFallingLavaRock,
  drawGhostBlock,
  drawHangingIcicle,
  drawHeroSprite,
  drawHotSpringPool,
  drawHotWaterJet,
  drawIceBlockWall,
  drawLadder,
  drawLavaZone,
  drawOneWayWall,
  drawPickup,
  drawProjectile,
  drawQuagmireBog,
  drawSceneryProp,
  drawSecretRoomBackdrop,
  drawShallowBog,
  drawSnowdrift,
  drawSolidBlock,
  drawSpikes,
  drawSpringShroom,
  drawStagePortal,
  drawSwampCypress,
  drawTallPineTree,
  drawTempleBackdrop,
  drawTempleDoor,
  drawThinIceTile,
  drawTntPad,
  drawUnstableFloor,
  drawWallLantern,
  drawWaterZone,
} from "./sprites.js";

const PW = WORLD_CONFIG.pixelWidth;
const PH = WORLD_CONFIG.pixelHeight;
const SCALE = WORLD_CONFIG.scale;

export class GrasslandGameScene {
  constructor(canvas, { sfx, onHudUpdate, onStageComplete, onHeroDefeated }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.sfx = sfx;
    this.onHudUpdate = onHudUpdate;
    this.onStageComplete = onStageComplete;
    this.onHeroDefeated = onHeroDefeated;

    this.pixCanvas = document.createElement("canvas");
    this.pixCanvas.width = PW;
    this.pixCanvas.height = PH;
    this.pctx = this.pixCanvas.getContext("2d");

    this.questState = null;
    this.stage = null;
    this.paused = false;
    this.finished = false;
    this.time = 0;
    this.cameraX = 0;
    this.cameraY = 0;
    this.shakeTimer = 0;

    this.input = {
      left: false,
      right: false,
      up: false,
      down: false,
      jumpPressed: false,
      swordPressed: false,
      bowPressed: false,
      potionPressed: false,
    };

    this.hero = this._createHeroRuntime();
    this.projectiles = [];
    this.fallingRocks = [];
    this.lavaRockSpawnTimer = 1.8;
    this.popups = [];
    this.stageStats = {
      enemiesDefeated: 0,
      xpEarned: 0,
      acornsEarned: 0,
      potionsUsed: 0,
    };
  }

  _createHeroRuntime() {
    return {
      x: 28,
      y: WORLD_CONFIG.groundY,
      lastSafeX: 28,
      lastSafeY: WORLD_CONFIG.groundY,
      vx: 0,
      vy: 0,
      knockbackVx: 0,
      knockbackTimer: 0,
      w: 10,
      h: 17,
      facing: 1,
      onGround: true,
      onLadder: false,
      ladderStepTimer: 0,
      hasC4: false,
      hasFireArrows: false,
      quagmireDepth: 0,
      quagmireSfxCd: 0,
      coyoteTimer: 0,
      invulnTimer: 0,
      swordCooldown: 0,
      bowCooldown: 0,
      action: "idle",
      actionTimer: 0,
      actionDuration: 0.25,
      dying: false,
      deathTimer: 0,
      swordHitIds: new Set(),
      bowShotFired: false,
    };
  }

  loadStage(questState, stageData) {
    this.questState = questState;
    this.stage = stageData;
    this.paused = false;
    this.finished = false;
    this.time = 0;
    this.shakeTimer = 0;
    this.hero = this._createHeroRuntime();
    this.hero.x = stageData.heroStartX ?? 28;
    this.hero.y = stageData.heroStartY ?? stageData.groundY;
    this.hero.lastSafeX = this.hero.x;
    this.hero.lastSafeY = this.hero.y;

    if (stageData.underwater || stageData.multiFloor) {
      const minCamY = stageData.worldMinY ?? WORLD_CONFIG.worldMinY;
      const maxCamY = (stageData.worldMaxY ?? WORLD_CONFIG.worldMaxY) - PH;
      this.cameraX = Math.max(0, Math.min(stageData.length - PW, this.hero.x - PW * 0.36));
      this.cameraY = Math.max(minCamY, Math.min(maxCamY, this.hero.y - PH * 0.62));
    } else {
      this.cameraX = 0;
      this.cameraY = 0;
    }

    this.projectiles = [];
    this.fallingRocks = [];
    this.lavaRockSpawnTimer = 1.6;
    this.popups = [];
    this.stageStats = {
      enemiesDefeated: 0,
      xpEarned: 0,
      acornsEarned: 0,
      potionsUsed: 0,
    };
    this._emitHud();
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
  }

  triggerJump() {
    this.input.jumpPressed = true;
  }

  triggerSword() {
    this.input.swordPressed = true;
  }

  triggerBow() {
    this.input.bowPressed = true;
  }

  triggerPotion() {
    this.input.potionPressed = true;
  }

  setMoveInput(dir, active) {
    if (dir === "left") this.input.left = active;
    if (dir === "right") this.input.right = active;
    if (dir === "up") this.input.up = active;
    if (dir === "down") this.input.down = active;
  }

  clearInputs() {
    this.input.left = false;
    this.input.right = false;
    this.input.up = false;
    this.input.down = false;
    this.input.jumpPressed = false;
    this.input.swordPressed = false;
    this.input.bowPressed = false;
    this.input.potionPressed = false;
  }

  _addPopup(x, y, text, color = "#fff6b0") {
    this.popups.push({ x, y, text, color, life: 1.05, maxLife: 1.05 });
  }

  _isOverFloorGap(x) {
    for (const gap of this.stage.floorGaps || []) {
      if (x >= gap.x && x <= gap.x + gap.w) return true;
    }
    return false;
  }

  /** Returns all currently solid rectangles (terrain + closed doors + breakable walls + unstable earth + elevators). */
  _getActiveSolids() {
    const list = [...(this.stage.solids || [])];
    for (const door of this.stage.doors || []) {
      if (!door.open || door.openProgress < 0.85) {
        const curH = Math.max(0, door.h * (1 - (door.openProgress || 0)));
        if (curH > 1) {
          list.push({ x: door.x, y: door.y, w: door.w, h: curH });
        }
      }
    }
    for (const bw of this.stage.breakableWalls || []) {
      if (!bw.broken) {
        list.push({ x: bw.x, y: bw.y, w: bw.w, h: bw.h });
      }
    }
    for (const uf of this.stage.unstableFloors || []) {
      if (uf.state !== "fallen") {
        list.push({ x: uf.x, y: uf.y, w: uf.w, h: uf.h || 12 });
      }
    }
    for (const ti of this.stage.thinIceTiles || []) {
      if (ti.state !== "fallen") {
        list.push({ x: ti.x, y: ti.y, w: ti.w, h: ti.h || 6, isThinIce: true });
      }
    }
    for (const el of this.stage.elevators || []) {
      list.push({ x: el.x, y: el.y, w: el.w, h: el.h || 6, isElevator: true });
    }
    for (const bw of this.stage.burnableWoods || []) {
      if (bw.state !== "ash") {
        list.push({ x: bw.x, y: bw.y, w: bw.w, h: bw.h, isBurnableWood: true });
      }
    }
    for (const dtTree of this.stage.deadTrees || []) {
      if (dtTree.state !== "ash") {
        list.push({
          x: dtTree.trunkX,
          y: dtTree.y - dtTree.h,
          w: dtTree.trunkW,
          h: dtTree.h,
          isDeadTree: true,
        });
      }
    }
    return list;
  }

  _emitHud() {
    if (!this.onHudUpdate || !this.questState || !this.stage) return;
    const progress = Math.max(
      0,
      Math.min(1, this.hero.x / Math.max(1, this.stage.portal.x)),
    );
    const minibosses = this.stage.enemies.filter((e) => e.isMiniboss);
    const activeMiniboss = minibosses.find((e) => e.active && !e.defeated && !e.dying);
    const allMinibossesDefeated = minibosses.length > 0 && minibosses.every((e) => e.defeated);
    const boss = this.stage.enemies.find((e) => e.isBoss);
    let activeBoss = null;
    if (boss && boss.active && !boss.defeated && !boss.dying) {
      let bossTag = "BOSS";
      if (boss.type === "chad_frog") {
        bossTag =
          boss.state === "tongue"
            ? "TONGUE WHIP!"
            : boss.state === "leap"
              ? "BELLY FLOP!"
              : boss.state === "bubbles"
                ? "BUBBLE VOLLEY!"
                : boss.hp <= boss.maxHp * 0.45
                  ? "PEAK CHAD! (FIRE ARROWS)"
                  : "FIRE ARROWS ONLY";
      } else if (boss.type === "borealis_dragon") {
        bossTag =
          boss.state === "breath"
            ? "AURORA BREATH!"
            : boss.state === "swoop"
              ? "GLACIER SWOOP!"
              : boss.state === "barrage"
                ? "ICICLE BARRAGE!"
                : boss.state === "slam"
                  ? "TAIL SLAM!"
                  : boss.hp <= boss.maxHp * 0.45
                    ? "BOREALIS FURY"
                    : "FROST DRAGON";
      } else if (boss.type === "squirrel_god") {
        bossTag =
          boss.state === "cleave"
            ? "SPORE CLEAVE!"
            : boss.state === "volley"
              ? "SPORE VOLLEY!"
              : boss.state === "dash"
                ? "SHADOW LANCE!"
                : boss.state === "leap_slam"
                  ? "SPORE SLAM!"
                  : boss.hp <= boss.maxHp * 0.45
                    ? "INFECTED FURY"
                    : "SQUIRREL GOD";
      } else if (boss.type === "big_rock") {
        bossTag =
          boss.state === "windup" || boss.state === "slam"
            ? "QUAKE ERUPTION!"
            : boss.state === "charge_prep" || boss.state === "charge"
              ? "MAGMA RUSH!"
              : boss.state === "toss"
                ? "BOULDER BARRAGE!"
                : boss.hp <= boss.maxHp * 0.55
                  ? "ENRAGED TITAN"
                  : "MAGMA TITAN";
      } else if (boss.type === "gulper") {
        bossTag =
          boss.state === "suction"
            ? "VORTEX SUCTION!"
            : boss.state === "charge"
              ? "JAW RUSH!"
              : "LEVIATHAN";
      } else if (boss.type === "sausage_assassin") {
        bossTag =
          boss.state === "slash"
            ? "CLEAVER SLASH"
            : boss.state === "throw"
              ? "CLEAVER THROW"
              : boss.enraged
                ? "SIZZLING!"
                : "BOSS";
      } else if (boss.state === "final") {
        bossTag = "FINAL FORM";
      } else if (boss.state === "defense") {
        bossTag = "DEFENSE";
      } else if (boss.state === "attack") {
        bossTag = "ATTACK";
      }
      activeBoss = {
        kind: "boss",
        name: boss.name,
        hp: boss.hp,
        maxHp: boss.maxHp,
        tag: bossTag,
      };
    } else if (activeMiniboss) {
      let miniTag = "MINIBOSS";
      if (activeMiniboss.type === "snapping_turtle") {
        miniTag =
          activeMiniboss.state === "snap"
            ? "BEAK SNAP!"
            : activeMiniboss.state === "spit"
              ? "BOG VOLLEY!"
              : activeMiniboss.state === "shell"
                ? "SHELL SLIDE!"
                : "MOSS RUINS GUARDIAN";
      } else if (activeMiniboss.type === "frosthorn_yeti") {
        miniTag =
          activeMiniboss.state === "stomp"
            ? "ICICLE STOMP!"
            : activeMiniboss.state === "roll"
              ? "BOULDER ROLL!"
              : activeMiniboss.state === "breath"
                ? "FROST BREATH!"
                : "MOUNTAIN YETI";
      } else if (activeMiniboss.type === "wiggle_worm") {
        miniTag =
          activeMiniboss.state === "whirlwind"
            ? "WIGGLE WHIRLWIND!"
            : activeMiniboss.state === "uppercut"
              ? "SEISMIC UPPERCUT!"
              : activeMiniboss.state === "jab"
                ? "HAYMAKER JAB!"
                : `PHASE ${activeMiniboss.phase || 1} OF 3`;
      } else if (activeMiniboss.type === "bigback_lava_worm") {
        miniTag = activeMiniboss.state === "charge" ? "MAGMA CHARGE!" : "LAVA WORM";
      } else if (activeMiniboss.type === "zap_barnacle") {
        miniTag =
          activeMiniboss.state === "zap"
            ? "ZAP BEAM!"
            : activeMiniboss.state === "charge"
              ? "CHARGING!"
              : "MINIBOSS";
      } else if (activeMiniboss.type === "king_acid_spitter") {
        miniTag =
          activeMiniboss.state === "volley"
            ? "ACID VOLLEY!"
            : activeMiniboss.state === "slam"
              ? "ROYAL LEAP!"
              : "MINIBOSS";
      } else if (activeMiniboss.state === "glitch") {
        miniTag = "GLITCHING!";
      }
      activeBoss = {
        kind: "miniboss",
        name: activeMiniboss.name,
        hp: activeMiniboss.hp,
        maxHp: activeMiniboss.maxHp,
        tag: miniTag,
      };
    }

    this.onHudUpdate({
      progress,
      underwater: Boolean(this.stage.underwater),
      hasFireArrows: Boolean(this.hero.hasFireArrows),
      minibossPos: this.stage.minibossMarkerX / this.stage.portal.x,
      bossPos: this.stage.bossMarkerX / this.stage.portal.x,
      minibossDefeated: allMinibossesDefeated,
      bossDefeated: Boolean(boss && boss.defeated),
      bossCleared: Boolean(boss && (boss.dying || boss.defeated)),
      heroDying: Boolean(this.hero && this.hero.dying),
      portalUnlocked: this.stage.portal.unlocked,
      bowCooldownPct:
        this.hero.bowCooldown > 0
          ? Math.min(1, this.hero.bowCooldown / getHeroBowCooldown(this.questState))
          : 0,
      activeBoss,
    });
  }

  _updateCamera(dt) {
    // Smooth 2D camera tracking (full 2D follow underwater, 3-floor Mine, & Snowy Peaks mountain slopes!)
    const targetCamX = Math.max(
      0,
      Math.min(this.stage.length - PW, this.hero.x - PW * 0.36),
    );
    let targetCamY = 0;
    const minCamY = this.stage.worldMinY ?? WORLD_CONFIG.worldMinY;
    const maxCamY = (this.stage.worldMaxY ?? WORLD_CONFIG.worldMaxY) - PH;
    if (
      this.stage.underwater ||
      this.stage.multiFloor ||
      this.stage.theme === "snowy_peaks" ||
      this.stage.theme === "swamp"
    ) {
      const yAnchor =
        this.stage.theme === "swamp" ? 0.78 : this.stage.theme === "snowy_peaks" ? 0.68 : 0.58;
      targetCamY = Math.max(minCamY, Math.min(maxCamY, this.hero.y - PH * yAnchor));
    } else if (this.hero.y > this.stage.groundY + 12) {
      // Smoothly pan down into the underground secret chamber!
      targetCamY = Math.min(maxCamY, this.hero.y - PH * 0.72);
    } else if (this.hero.y < this.stage.groundY - 38) {
      // Smoothly pan up when bouncing onto high sky platforms or scaling the Forest climbing tower!
      targetCamY = Math.max(minCamY, this.hero.y - PH * 0.56);
    }

    this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 8.0);
    this.cameraY += (targetCamY - this.cameraY) * Math.min(1, dt * 6.5);
  }

  _triggerHeroDefeat(pushDir = 0) {
    const h = this.hero;
    if (this.finished || h.dying) return;
    h.dying = true;
    h.deathTimer = 0;
    h.action = "ko";
    h.invulnTimer = 0;
    h.onLadder = false;
    h.knockbackTimer = 0;
    h.knockbackVx = 0;
    const dir = pushDir || -h.facing || -1;
    h.vx = dir * 24;
    h.vy = this.stage && this.stage.underwater ? -14 : Math.min(h.vy || 0, -44);
    h.onGround = false;
    this.shakeTimer = Math.max(this.shakeTimer || 0, 0.28);
    if (typeof this.clearInputs === "function") this.clearInputs();
    if (this.sfx && typeof this.sfx.playHeroDefeat === "function") {
      this.sfx.playHeroDefeat();
    }
    this._emitHud();
  }

  _updateHeroDying(dt) {
    const h = this.hero;
    h.deathTimer += dt;
    h.action = "ko";

    const maxHeroX = this.stage.maxHeroX ?? this.stage.length - 12;
    const halfW = (h.w || 10) / 2;
    const activeSolids = this._getActiveSolids();

    // Gentle horizontal recoil glide with quick settling friction
    if (Math.abs(h.vx) > 0.5) {
      const nextX = Math.max(12, Math.min(maxHeroX, h.x + h.vx * dt));
      let blockedX = false;
      for (const s of activeSolids) {
        if (nextX + halfW > s.x && nextX - halfW < s.x + s.w && h.y > s.y + 2 && h.y - (h.h || 17) < s.y + s.h - 2) {
          blockedX = true;
          break;
        }
      }
      if (!blockedX) {
        h.x = nextX;
      } else {
        h.vx = 0;
      }
      h.vx *= Math.pow(0.04, dt);
    } else {
      h.vx = 0;
    }

    // Settle smoothly onto the floor/seabed beneath Pip so KO pose always rests on solid ground
    const prevY = h.y;
    const grav = this.stage.underwater ? 75 : 460;
    const maxVy = this.stage.underwater ? 32 : 260;
    h.vy = Math.min(maxVy, h.vy + grav * dt);
    h.y += h.vy * dt;

    let landed = false;
    if (h.vy >= 0) {
      for (const s of activeSolids) {
        if (h.x + halfW > s.x && h.x - halfW < s.x + s.w && prevY <= s.y + 4 && h.y >= s.y) {
          h.y = s.y;
          h.vy = 0;
          landed = true;
          break;
        }
      }
      if (!landed) {
        for (const p of this.stage.platforms || []) {
          if (h.x + halfW > p.x && h.x - halfW < p.x + p.w && prevY <= p.y + 4 && h.y >= p.y) {
            h.y = p.y;
            h.vy = 0;
            landed = true;
            break;
          }
        }
      }
      if (!landed && !this.stage.noSurfaceGround && !this._isOverFloorGap(h.x) && h.y >= this.stage.groundY && prevY <= this.stage.groundY + 6) {
        h.y = this.stage.groundY;
        h.vy = 0;
        landed = true;
      }
    }
    const maxWorldY = (this.stage.worldMaxY ?? WORLD_CONFIG.worldMaxY) - 6;
    if (h.y > maxWorldY) {
      h.y = maxWorldY;
      h.vy = 0;
      landed = true;
    }
    h.onGround = landed;
  }

  update(dt) {
    if (!this.stage || !this.questState || this.paused || this.finished) return;

    this.time += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    // Let Pip's KO recoil, fall-over, and dizzy stars beat play out (~1.85s) before showing the Defeat dialog!
    if (this.hero.dying) {
      this._updateHeroDying(dt);
      this._updatePopups(dt);
      this._updateCamera(dt);
      this._emitHud();
      if (this.hero.deathTimer >= 1.85) {
        this.finished = true;
        this._emitHud();
        if (this.onHeroDefeated) {
          this.onHeroDefeated({ ...this.stageStats });
        }
      }
      return;
    }

    this._updateDoors(dt);
    this._updateMineMechanics(dt);
    this._updateSnowyPeaksMechanics(dt);
    this._updateSwampMechanics(dt);
    this._updateHero(dt);
    this._checkZoneTriggers();
    this._updateEnemies(dt);
    this._updateProjectiles(dt);
    this._updateFallingLavaRocks(dt);
    this._updatePickupsAndChests();
    this._updatePopups(dt);
    this._updateCamera(dt);

    // Check Stage Exit Portal (appears & unlocks after Stage Boss falls over!)
    const portal = this.stage.portal;
    if (
      portal.unlocked &&
      portal.visible !== false &&
      Math.abs(this.hero.x - portal.x) < 12 &&
      Math.abs(this.hero.y - portal.y) < 22
    ) {
      this.finished = true;
      this.sfx.playPortal();
      this._emitHud();
      if (this.onStageComplete) {
        this.onStageComplete({ ...this.stageStats });
      }
      return;
    }

    this._emitHud();
  }

  _updateDoors(dt) {
    // Check Ocean Monster Ambush completion -> unlock ambush doors!
    const az = this.stage.ambushZone;
    if (az && az.entered && !az.cleared) {
      const remaining = this.stage.enemies.some((e) => e.ambushGroup && !e.defeated);
      if (!remaining) {
        az.cleared = true;
        this.shakeTimer = 0.25;
        this.sfx.playPortal();
        this._addPopup(this.hero.x, this.hero.y - 24, "AMBUSH CLEARED!", "#7dff9b");
        for (const door of this.stage.doors || []) {
          if (door.unlockOnAmbush) {
            door.open = true;
          }
        }
      }
    }

    for (const door of this.stage.doors || []) {
      if (!door.open && door.unlockOnEnemyId) {
        const target = this.stage.enemies.find((e) => e.id === door.unlockOnEnemyId);
        if (target && target.defeated) {
          door.open = true;
          this.shakeTimer = 0.25;
          this.sfx.playPortal();
          this._addPopup(door.x, door.y - 8, "DOOR OPEN!", "#fff1a8");
        }
      }
      if (door.open && door.openProgress < 1) {
        door.openProgress = Math.min(1, door.openProgress + dt * 1.4);
      } else if (!door.open && door.openProgress > 0) {
        door.openProgress = Math.max(0, door.openProgress - dt * 3.8);
      }
    }
  }

  _checkZoneTriggers() {
    const h = this.hero;

    // 0. Ocean Monster Ambush Chamber -> doors lock behind Pip & ambush monsters pour in!
    const az = this.stage.ambushZone;
    if (
      az &&
      !az.entered &&
      h.x > az.x + 12 &&
      h.x < az.x + az.w - 12 &&
      h.y > az.y + 8 &&
      h.y <= az.y + az.h + 4
    ) {
      az.entered = true;
      this.shakeTimer = 0.26;
      for (const door of this.stage.doors || []) {
        if (door.closeOnZone === "ambush") {
          door.open = false;
        }
      }
      for (const e of this.stage.enemies) {
        if (e.ambushGroup && !e.defeated) {
          e.active = true;
        }
      }
      this._addPopup(h.x, h.y - 26, "AMBUSH! DEFEAT ALL FOES!", "#ff9eb0");
    }

    // 1. Stone Temple / Wood Fort / Ocean Sanctuary / Frozen Mountain Tunnel entry trigger -> Miniboss spawns!
    const tz = this.stage.templeZone;
    const tzFloorY = tz
      ? (tz.floorY ?? (tz.y != null && tz.h != null ? tz.y + tz.h : this.stage.groundY))
      : this.stage.groundY;
    const inTemple = this.stage.underwater
      ? tz && h.x > tz.x + 12 && h.x < tz.x + tz.w - 12 && h.y > tz.y + 8 && h.y <= tz.y + tz.h + 4
      : tz &&
        h.x > tz.x + 12 &&
        h.x < tz.x + tz.w &&
        h.y <= tzFloorY + 4 &&
        (tz.ceilY == null || h.y > tz.ceilY);
    if (tz && !tz.entered && inTemple) {
      tz.entered = true;
      for (const door of this.stage.doors || []) {
        if (door.closeOnZone === "temple") {
          door.open = false;
        }
      }
      const bot = this.stage.enemies.find((e) => e.id === "temple_miniboss");
      if (bot && !bot.defeated) {
        bot.active = true;
        this.shakeTimer = 0.22;
        this._addPopup(bot.x, bot.y - 30, `${bot.name.toUpperCase()}!`, "#7ceeff");
      }
    }

    // 1b. Stage 5 Multi-Encounter Miniboss Arenas (3x Wiggle Worm encounters in strict order!)
    for (const mz of this.stage.minibossZones || []) {
      if (
        !mz.entered &&
        h.x > mz.x + 8 &&
        h.x < mz.x + mz.w - 8 &&
        h.y > mz.y + 6 &&
        h.y <= mz.y + mz.h + 6
      ) {
        mz.entered = true;
        const mb = this.stage.enemies.find((e) => e.id === mz.enemyId);
        if (mb && !mb.defeated) {
          mb.active = true;
          this.shakeTimer = 0.25;
          const banner =
            mb.phase === 3
              ? "WIGGLE WORM'S LAST STAND!"
              : mb.phase === 2
                ? "THE WIGGLE WORM IS BACK!"
                : "WIGGLE WORM · PHASE 1!";
          this._addPopup(mb.x, mb.y - 34, banner, "#ffbe4d");
        }
      }
    }

    // 2. Boss Arena entry trigger -> Stage Boss spawns!
    const bz = this.stage.bossZone;
    if (
      bz &&
      !bz.entered &&
      h.x > bz.x + 14 &&
      h.x < bz.x + bz.w &&
      h.y >= bz.y &&
      h.y <= bz.y + bz.h + 8
    ) {
      bz.entered = true;
      for (const door of this.stage.doors || []) {
        if (door.closeOnZone === "boss") {
          door.open = false;
        }
      }
      const boss = this.stage.enemies.find((e) => e.id === "stage_boss");
      if (boss && !boss.defeated) {
        boss.active = true;
        this.shakeTimer = 0.3;
        this._addPopup(boss.x, boss.y - 34, `${boss.name.toUpperCase()}!`, "#ff9eb0");
      }
    }
  }

  _updateMineMechanics(dt) {
    const h = this.hero;
    const halfW = h.w / 2;

    // 1. Breakable wall hurt flashes & C4 auto-plant + countdown blast!
    for (const bw of this.stage.breakableWalls || []) {
      if (bw.hurtTimer > 0) bw.hurtTimer = Math.max(0, bw.hurtTimer - dt);
      if (bw.broken || bw.kind !== "c4") continue;

      if (!bw.c4Planted) {
        const outlineX = bw.outlineX ?? bw.x - 12;
        const floorY = bw.y + bw.h;
        if (
          h.hasC4 &&
          Math.abs(h.x - outlineX) <= 18 &&
          Math.abs(h.y - floorY) <= 26
        ) {
          bw.c4Planted = true;
          bw.c4Timer = WORLD_CONFIG.c4Delay || 2.2;
          bw.lastBeepSec = Math.ceil(bw.c4Timer) + 1;
          if (typeof this.sfx.playTntTick === "function") this.sfx.playTntTick();
          this._addPopup(outlineX, floorY - 26, "C4 PLANTED! STEP BACK!", "#ffe28a");
        }
      } else {
        bw.c4Timer = Math.max(0, bw.c4Timer - dt);
        const sec = Math.ceil(bw.c4Timer);
        if (sec > 0 && sec < bw.lastBeepSec) {
          bw.lastBeepSec = sec;
          if (typeof this.sfx.playTntTick === "function") this.sfx.playTntTick();
          this._addPopup(bw.x, bw.y + bw.h - 24, `C4: ${sec}...`, "#ff9b24");
        }
        if (bw.c4Timer <= 0) {
          bw.broken = true;
          this.shakeTimer = 0.45;
          if (typeof this.sfx.playExplosion === "function") this.sfx.playExplosion();
          this._addPopup(bw.x + bw.w / 2, bw.y + bw.h - 28, "BOOM! PATH OPEN!", "#fff6b0");
        }
      }
    }

    // 2. Mine Elevators (activate on hero entry, ride smoothly up, pause at top, descend automatically!)
    const elevSpd = WORLD_CONFIG.elevatorSpeed || 48;
    for (const el of this.stage.elevators || []) {
      const heroOnEl =
        h.onGround &&
        h.x + halfW > el.x + 1 &&
        h.x - halfW < el.x + el.w - 1 &&
        Math.abs(h.y - el.y) <= 4;

      if (el.state === "idle_bottom" && heroOnEl) {
        el.state = "rising";
        if (typeof this.sfx.playElevator === "function") this.sfx.playElevator();
      } else if (el.state === "rising") {
        const prevY = el.y;
        el.y = Math.max(el.yTop, el.y - elevSpd * dt);
        const dy = el.y - prevY;
        if (heroOnEl) {
          h.y += dy;
          h.vy = 0;
        }
        if (el.y <= el.yTop) {
          el.y = el.yTop;
          el.state = "paused_top";
          el.pauseTimer = el.trap ? 0.5 : 1.7;
        }
      } else if (el.state === "paused_top") {
        el.pauseTimer -= dt;
        if (el.pauseTimer <= 0) {
          el.state = "lowering";
        }
      } else if (el.state === "lowering") {
        const prevY = el.y;
        el.y = Math.min(el.yBottom, el.y + elevSpd * 0.85 * dt);
        const dy = el.y - prevY;
        if (heroOnEl) {
          h.y += dy;
        }
        if (el.y >= el.yBottom) {
          el.y = el.yBottom;
          el.state = "idle_bottom";
        }
      }
    }

    // 3. TNT Surfaces (one-time 5-second fuse triggered by Pip OR baddies -> 50 HP blast to Pip & baddies!)
    const tntDelay = WORLD_CONFIG.tntDelay || 5.0;
    const tntDamage = WORLD_CONFIG.tntDamage || 50;
    for (const pad of this.stage.tntPads || []) {
      const floorY = pad.y + pad.h;
      if (pad.state === "armed") {
        const heroOnPad =
          h.x + halfW > pad.x + 1 &&
          h.x - halfW < pad.x + pad.w - 1 &&
          Math.abs(h.y - floorY) <= 8;
        const enemyOnPad = (this.stage.enemies || []).some(
          (e) =>
            e.active &&
            !e.defeated &&
            !e.dying &&
            e.x + (e.w || 14) * 0.45 > pad.x + 1 &&
            e.x - (e.w || 14) * 0.45 < pad.x + pad.w - 1 &&
            Math.abs(e.y - floorY) <= 8,
        );
        if (heroOnPad || enemyOnPad) {
          pad.state = "counting";
          pad.timer = tntDelay;
          pad.lastBeepSec = Math.ceil(tntDelay) + 1;
          if (typeof this.sfx.playTntTick === "function") this.sfx.playTntTick();
          this._addPopup(pad.x + pad.w / 2, pad.y - 14, "TNT! 5s!", "#ff6959");
        }
      } else if (pad.state === "counting") {
        pad.timer = Math.max(0, pad.timer - dt);
        const sec = Math.ceil(pad.timer);
        if (sec > 0 && sec < pad.lastBeepSec) {
          pad.lastBeepSec = sec;
          if (typeof this.sfx.playTntTick === "function") this.sfx.playTntTick();
          this._addPopup(pad.x + pad.w / 2, pad.y - 14, `TNT ${sec}...`, "#ffe28a");
        }
        if (pad.timer <= 0) {
          // One-time detonation — never recharges once spent!
          pad.state = "spent";
          pad.timer = 0;
          this.shakeTimer = 0.45;
          if (typeof this.sfx.playExplosion === "function") this.sfx.playExplosion();
          const cx = pad.x + pad.w / 2;
          const heightAboveFloor = floorY - h.y;
          this._addPopup(cx, pad.y - 20, "TNT BOOM!", "#ff6959");

          // Damage nearby baddies in the TNT blast zone!
          for (const e of this.stage.enemies || []) {
            if (!e.active || e.defeated || e.dying) continue;
            const eHoriz = e.x >= pad.x - 18 && e.x <= pad.x + pad.w + 18;
            const eHeight = floorY - e.y;
            if (eHoriz && eHeight <= 24 && eHeight >= -10) {
              e.hp = Math.max(0, e.hp - tntDamage);
              e.hurtTimer = 0.25;
              this._addPopup(e.x, e.y - (e.h || 14) - 6, `-${tntDamage}`, "#ff9b24");
              if (e.hp <= 0) {
                this._defeatEnemy(e);
              }
            }
          }

          // Safe if Pip is on a platform above, jumped ~1/2 jump upward (> 14px), or moved away horizontally!
          const inHorizBlast = h.x >= pad.x - 16 && h.x <= pad.x + pad.w + 16;
          const inVertBlast = heightAboveFloor <= 14 && heightAboveFloor >= -10;
          if (!this.finished && !h.dying && inHorizBlast && inVertBlast) {
            // Flat 50 HP TNT blast damage!
            const pushDir = h.x < cx ? -1 : 1;
            this.questState.hp = Math.max(0, this.questState.hp - tntDamage);
            h.invulnTimer = WORLD_CONFIG.invulnDuration;
            h.vy = -108;
            h.knockbackVx = pushDir * 76;
            h.knockbackTimer = 0.24;
            this._addPopup(h.x, h.y - 26, `-${tntDamage} HP!`, "#ff5964");
            if (this.questState.hp <= 0) {
              this._triggerHeroDefeat(pushDir);
            }
          }
        }
      }
    }

    // 4. Unstable Crumbling Earth (shakes and falls away in 2.0s once stepped on!)
    const crumbleDelay = WORLD_CONFIG.unstableEarthDelay || 2.0;
    const unstableList = this.stage.unstableFloors || [];
    for (let i = 0; i < unstableList.length; i += 1) {
      const uf = unstableList[i];
      if (uf.state === "solid") {
        const standingOn =
          h.onGround &&
          h.x + halfW > uf.x + 1 &&
          h.x - halfW < uf.x + uf.w - 1 &&
          Math.abs(h.y - uf.y) <= 4;
        if (standingOn) {
          // Trigger the entire unstable bridge in a crisp left-to-right collapse wave
          // starting from the left side where Pip enters and completing at ~2.0s!
          if (typeof this.sfx.playEarthCrumble === "function") this.sfx.playEarthCrumble();
          this.shakeTimer = 0.22;
          this._addPopup(uf.x + uf.w / 2, uf.y - 16, "FLOOR CRUMBLING!", "#ffbe4d");
          const orderedByLeft = [...unstableList].sort((a, b) => a.x - b.x);
          const stepDelay = 0.1;
          const maxWaveSpan = Math.max(0, (orderedByLeft.length - 1) * stepDelay);
          for (let j = 0; j < orderedByLeft.length; j += 1) {
            const tile = orderedByLeft[j];
            if (tile.state === "solid") {
              tile.state = "shaking";
              tile.timer = Math.max(0.4, crumbleDelay - maxWaveSpan + j * stepDelay);
            }
          }
        }
      } else if (uf.state === "shaking") {
        uf.timer -= dt;
        if (uf.timer <= 0) {
          uf.state = "fallen";
          uf.fallOffset = 0;
          if (i === 0 && typeof this.sfx.playEarthCrumble === "function") {
            this.sfx.playEarthCrumble();
          }
        }
      } else if (uf.state === "fallen") {
        uf.fallOffset = (uf.fallOffset || 0) + 150 * dt;
      }
    }
  }

  /**
   * Stage 6 (The Snowy Peaks) interactive alpine mechanics:
   * 1. Individual Thin Ice tiles (ONLY the specific tile Pip walks on cracks & falls; untouched tiles stay solid!)
   * 2. Healing Hot-Spring Pool (+HP regeneration with sparkles when Pip enters the warm water!)
   * 3. Tall Hot Water Jet (boosts Pip cleanly back up from the underground hot spring to level ground!)
   * 4. Bouncy Snowdrifts
   * 5. Wiggling / Falling Hanging Icicles (triggered by Pip underneath or Frosthorn Yeti stomp!)
   */
  _updateSnowyPeaksMechanics(dt) {
    if (!this.stage || this.stage.theme !== "snowy_peaks") return;
    const h = this.hero;
    const qs = this.questState;
    const halfW = (h.w || 10) / 2;

    // Decay breakable glacier ice block hit flashes
    for (const bw of this.stage.breakableWalls || []) {
      if (bw.flashTimer > 0) bw.flashTimer = Math.max(0, bw.flashTimer - dt);
    }

    // 1. Individual Thin Ice tiles over the Hot-Spring Vault
    const thinDelay = WORLD_CONFIG.thinIceDelay || 0.28;
    for (const ti of this.stage.thinIceTiles || []) {
      if (ti.state === "solid") {
        const standingOn =
          h.onGround &&
          h.x + halfW > ti.x + 1 &&
          h.x - halfW < ti.x + ti.w - 1 &&
          Math.abs(h.y - ti.y) <= 4;
        if (standingOn) {
          ti.state = "cracking";
          ti.timer = thinDelay;
          if (typeof this.sfx.playIcicleCrack === "function") this.sfx.playIcicleCrack();
        }
      } else if (ti.state === "cracking") {
        ti.timer -= dt;
        if (ti.timer <= 0) {
          ti.state = "fallen";
          ti.fallOffset = 0;
          if (typeof this.sfx.playIceShatter === "function") this.sfx.playIceShatter();
        }
      } else if (ti.state === "fallen") {
        ti.fallOffset = (ti.fallOffset || 0) + 165 * dt;
      }
    }

    // 2. Steaming Healing Hot-Spring Pool (+HP when Pip enters the warm water!)
    let inHotSpring = false;
    for (const pool of this.stage.hotSpringPools || []) {
      if (
        h.x + halfW > pool.x + 2 &&
        h.x - halfW < pool.x + pool.w - 2 &&
        h.y >= pool.y - 10 &&
        h.y <= pool.y + 8
      ) {
        inHotSpring = true;
        if (qs.hp < qs.maxHp) {
          this.hotSpringHealAcc = (this.hotSpringHealAcc || 0) + (WORLD_CONFIG.hotSpringHealRate || 18) * dt;
          if (!this.inHotSpringLast) {
            if (typeof this.sfx.playPotion === "function") this.sfx.playPotion();
            this._addPopup(h.x, h.y - 22, "WARM SPRING +HP!", "#7dff9b");
          }
          if (this.hotSpringHealAcc >= 1) {
            const gain = Math.floor(this.hotSpringHealAcc);
            this.hotSpringHealAcc -= gain;
            const before = qs.hp;
            qs.hp = Math.min(qs.maxHp, qs.hp + gain);
            if (qs.hp > before && qs.hp === qs.maxHp) {
              this._addPopup(h.x, h.y - 22, "FULL HP!", "#7dff9b");
            }
          }
        }
        break;
      }
    }
    this.inHotSpringLast = inHotSpring;

    // 3. Tall Hot Water Jet boosting Pip cleanly back up to level ground!
    if (this.hotJetSfxCd > 0) this.hotJetSfxCd = Math.max(0, this.hotJetSfxCd - dt);
    for (const jet of this.stage.hotWaterJets || []) {
      const topY = jet.topY ?? jet.y - 72;
      if (
        h.x + halfW >= jet.x + 2 &&
        h.x - halfW <= jet.x + (jet.w || 28) - 2 &&
        h.y <= jet.y + 4 &&
        h.y >= topY - 4
      ) {
        h.vy = Math.min(h.vy, WORLD_CONFIG.hotJetVelocity || -245);
        h.onGround = false;
        h.onLadder = false;
        if ((this.hotJetSfxCd || 0) <= 0) {
          this.hotJetSfxCd = 0.55;
          if (typeof this.sfx.playSteamVent === "function") this.sfx.playSteamVent();
          this._addPopup(jet.x + (jet.w || 28) / 2, jet.y - 22, "HOT JET!", "#8beeff");
        }
      }
    }

    // 4. Bouncy Fluffy Snowdrifts
    for (const drift of this.stage.snowdrifts || []) {
      if (drift.bounceTimer > 0) drift.bounceTimer = Math.max(0, drift.bounceTimer - dt);
      if (
        h.vy >= -10 &&
        h.x + halfW >= drift.x &&
        h.x - halfW <= drift.x + (drift.w || 22) &&
        h.y >= drift.y - 10 &&
        h.y <= drift.y + 3
      ) {
        h.vy = WORLD_CONFIG.snowdriftVelocity || -215;
        h.onGround = false;
        drift.bounceTimer = 0.3;
        this.sfx.playSpring();
        this._addPopup(drift.x + (drift.w || 22) / 2, drift.y - 18, "BOING!", "#e0fbff");
      }
    }

    // 5. Wiggling & Falling Hanging Icicles
    const solids = this._getActiveSolids();
    for (const ic of this.stage.icicles || []) {
      if (ic.state === "hanging") {
        if (Math.abs(h.x - ic.x) < 28 && h.y > ic.y && h.y - ic.y < 110) {
          ic.state = "wiggling";
          ic.timer = 0.45;
          if (typeof this.sfx.playIcicleCrack === "function") this.sfx.playIcicleCrack();
        }
      } else if (ic.state === "wiggling") {
        ic.timer -= dt;
        if (ic.timer <= 0) {
          ic.state = "falling";
          ic.vy = 24;
        }
      } else if (ic.state === "falling") {
        ic.vy += 320 * dt;
        ic.y += ic.vy * dt;
        // Check Hero hit
        if (
          Math.abs(ic.x - h.x) < halfW + 4 &&
          ic.y + 10 >= h.y - h.h &&
          ic.y <= h.y
        ) {
          this._damageHero(WORLD_CONFIG.icicleDamage || 10, h.x < ic.x ? -1 : 1);
          ic.state = "shattered";
          ic.respawnTimer = ic.tunnelIcicle ? 4.2 : 0;
          if (typeof this.sfx.playIceShatter === "function") this.sfx.playIceShatter();
          continue;
        }
        // Check Enemy hit (kids can bait icicles onto baddies below!)
        for (const e of this.stage.enemies) {
          if (!e.active || e.defeated || e.dying || e.isMiniboss || e.isBoss) continue;
          if (
            Math.abs(ic.x - e.x) < e.w / 2 + 4 &&
            ic.y + 10 >= e.y - e.h &&
            ic.y <= e.y
          ) {
            this._damageEnemy(e, 18, 0);
            ic.state = "shattered";
            if (typeof this.sfx.playIceShatter === "function") this.sfx.playIceShatter();
            break;
          }
        }
        if (ic.state === "shattered") continue;
        // Hit solid floor
        const hitFloor = solids.some(
          (s) => ic.x >= s.x && ic.x <= s.x + s.w && ic.y + 10 >= s.y && ic.y <= s.y + s.h,
        );
        if (hitFloor || ic.y > (this.stage.worldMaxY ?? 295)) {
          ic.state = "shattered";
          ic.respawnTimer = ic.tunnelIcicle ? 4.2 : 0;
          if (typeof this.sfx.playIceShatter === "function") this.sfx.playIceShatter();
        }
      } else if (ic.state === "shattered" && ic.tunnelIcicle) {
        ic.respawnTimer = Math.max(0, (ic.respawnTimer || 0) - dt);
        if (ic.respawnTimer <= 0) {
          ic.state = "hanging";
          ic.y = ic.homeY;
          ic.vy = 0;
        }
      }
    }
  }

  _updateSwampMechanics(dt) {
    const h = this.hero;

    // 1. Burning Swamp Wood Barricades & Dry Trees -> crumble cleanly to ash!
    for (const bw of this.stage.burnableWoods || []) {
      if (bw.state === "burning") {
        bw.burnTimer = (bw.burnTimer || 0) + dt;
        if (bw.burnTimer >= (bw.burnDuration || WORLD_CONFIG.woodBurnDuration || 2.5)) {
          bw.state = "ash";
          this.shakeTimer = Math.max(this.shakeTimer || 0, 0.14);
          this._addPopup(bw.x + bw.w / 2, bw.baseY - 14, "ASH!", "#c9d4b4");
        }
      }
    }

    // 2. Slow-burning Bare Dead Swamp Trees -> fire spreads up trunk until tree collapses to ash!
    for (const dtTree of this.stage.deadTrees || []) {
      if (dtTree.state === "burning") {
        dtTree.burnTimer = (dtTree.burnTimer || 0) + dt;
        if (dtTree.burnTimer >= (dtTree.burnDuration || WORLD_CONFIG.deadTreeBurnDuration || 5.0)) {
          dtTree.state = "ash";
          this.shakeTimer = Math.max(this.shakeTimer || 0, 0.2);
          this._addPopup(dtTree.x, dtTree.y - 24, "TREE TURNED TO ASH!", "#c9d4b4");
          // Any chests or pickups perched on this tree's branches fall down to the ground!
          const branches = dtTree.branches || [];
          for (const ch of this.stage.chests || []) {
            const onBranch = branches.some(
              (br) => ch.x >= br.x - 4 && ch.x <= br.x + br.w + 4 && Math.abs(ch.y - br.y) <= 8,
            );
            if (onBranch && ch.y < dtTree.y) {
              ch.falling = true;
              ch.vy = 0;
              ch.fallTargetY = dtTree.y;
            }
          }
          for (const pk of this.stage.pickups || []) {
            if (pk.collected) continue;
            const onBranch = branches.some(
              (br) => pk.x >= br.x - 4 && pk.x <= br.x + br.w + 4 && pk.y <= br.y + 4 && pk.y >= br.y - 20,
            );
            if (onBranch && pk.y < dtTree.y - 10) {
              pk.falling = true;
              pk.vy = 0;
              pk.fallTargetY = dtTree.y - 10;
            }
          }
        }
      }
    }

    // 2b. Gravity fall for chests/pickups dropped from burned-down swamp trees!
    for (const ch of this.stage.chests || []) {
      if (!ch.falling) continue;
      ch.vy = Math.min(260, (ch.vy || 0) + WORLD_CONFIG.gravity * dt);
      ch.y += ch.vy * dt;
      const targetY = ch.fallTargetY ?? this.stage.groundY;
      if (ch.y >= targetY) {
        ch.y = targetY;
        ch.vy = 0;
        ch.falling = false;
        this.shakeTimer = Math.max(this.shakeTimer || 0, 0.12);
        if (typeof this.sfx.playHit === "function") this.sfx.playHit();
      }
    }
    for (const pk of this.stage.pickups || []) {
      if (!pk.falling || pk.collected) continue;
      pk.vy = Math.min(260, (pk.vy || 0) + WORLD_CONFIG.gravity * dt);
      pk.y += pk.vy * dt;
      const targetY = pk.fallTargetY ?? this.stage.groundY - 10;
      if (pk.y >= targetY) {
        pk.y = targetY;
        pk.vy = 0;
        pk.falling = false;
      }
    }

    // 3. Sinking Quagmire Bog (pulls Pip down & slows walk speed, NEVER drowns, jump pops Pip up!)
    const maxSink = WORLD_CONFIG.quagmireMaxSink || 10;
    const sinkRate = WORLD_CONFIG.quagmireSinkRate || 4.8;
    const inQuagmire = (this.stage.quagmires || []).some(
      (q) => h.x >= q.x + 2 && h.x <= q.x + q.w - 2 && Math.abs(h.y - q.y) <= 4,
    );
    if (h.quagmireSfxCd > 0) h.quagmireSfxCd = Math.max(0, h.quagmireSfxCd - dt);
    if (inQuagmire && h.onGround) {
      const prevDepth = h.quagmireDepth || 0;
      h.quagmireDepth = Math.min(maxSink, prevDepth + sinkRate * dt);
      if (prevDepth < 0.8 && h.quagmireDepth >= 0.8 && h.quagmireSfxCd <= 0) {
        h.quagmireSfxCd = 0.65;
        if (typeof this.sfx.playMudSquelch === "function") this.sfx.playMudSquelch();
        this._addPopup(h.x, h.y - 22, "QUAGMIRE! JUMP!", "#a9ff68");
      }
    } else if (!inQuagmire) {
      h.quagmireDepth = 0;
    }

    // 4. Fire Arrow Burn DoT ticking on ignited foes!
    const tickInterval = WORLD_CONFIG.fireBurnTickInterval || 1.0;
    const burnDmg = WORLD_CONFIG.fireBurnDamage || 7;
    for (const e of this.stage.enemies || []) {
      if ((e.immuneFlash || 0) > 0) e.immuneFlash = Math.max(0, e.immuneFlash - dt);
      if (!e.active || e.defeated || e.dying || !(e.burnTimer > 0)) continue;
      e.burnTimer = Math.max(0, e.burnTimer - dt);
      e.burnTickTimer = (e.burnTickTimer || 0) + dt;
      if (e.burnTickTimer >= tickInterval) {
        e.burnTickTimer -= tickInterval;
        e.hp = Math.max(0, e.hp - burnDmg);
        e.hurtTimer = Math.max(e.hurtTimer || 0, 0.12);
        this._addPopup(e.x, e.y - e.h - 8, `-${burnDmg} 🔥`, "#ff9b38");
        if (e.hp <= 0) {
          this._defeatEnemy(e);
        }
      }
    }
  }

  _updateHero(dt) {
    const h = this.hero;
    const qs = this.questState;
    const isOcean = Boolean(this.stage.underwater);
    const prevX = h.x;
    const prevY = h.y;
    const halfW = h.w / 2;

    if (h.invulnTimer > 0) h.invulnTimer = Math.max(0, h.invulnTimer - dt);
    if (h.swordCooldown > 0) h.swordCooldown = Math.max(0, h.swordCooldown - dt);
    if (h.bowCooldown > 0) h.bowCooldown = Math.max(0, h.bowCooldown - dt);
    if (h.knockbackTimer > 0) {
      h.knockbackTimer = Math.max(0, h.knockbackTimer - dt);
    } else {
      h.knockbackVx = 0;
    }

    // Horizontal movement (with gentle slippery glacier ice glide, blizzard breeze & quagmire drag!)
    const moveDir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    const baseSpeed = isOcean ? WORLD_CONFIG.swimSpeed : WORLD_CONFIG.heroSpeed;
    const maxSink = WORLD_CONFIG.quagmireMaxSink || 10;
    const minQuagFactor = WORLD_CONFIG.quagmireMinSpeedFactor || 0.28;
    const quagFrac = Math.max(0, Math.min(1, (h.quagmireDepth || 0) / maxSink));
    const quagSlow = 1 - quagFrac * (1 - minQuagFactor);
    const speed = baseSpeed * (qs.speedMul || 1) * quagSlow;
    const slowForPotion = h.action === "potion" ? 0.35 : 1;
    const onIce =
      h.onGround &&
      (this.stage.icePatches || []).some(
        (ip) => h.x >= ip.x - 2 && h.x <= ip.x + ip.w + 2 && Math.abs(h.y - ip.y) <= 4,
      );
    h.onIce = onIce;

    if (h.knockbackTimer > 0) {
      h.vx = h.knockbackVx;
    } else if (onIce) {
      const targetVx = moveDir * speed * 1.12 * slowForPotion;
      const rate = moveDir !== 0 ? (WORLD_CONFIG.iceAccel || 185) : (WORLD_CONFIG.iceFriction || 75);
      const diff = targetVx - (h.vx || 0);
      const step = Math.sign(diff) * Math.min(Math.abs(diff), rate * dt);
      h.vx = (h.vx || 0) + step;
      if (moveDir === 0 && Math.abs(h.vx) > 22 && (this.iceSlideSfxCd || 0) <= 0) {
        this.iceSlideSfxCd = 0.65;
        if (typeof this.sfx.playIceSlide === "function") this.sfx.playIceSlide();
      }
    } else {
      h.vx = moveDir * speed * slowForPotion;
    }
    if (this.iceSlideSfxCd > 0) this.iceSlideSfxCd = Math.max(0, this.iceSlideSfxCd - dt);

    // Gentle alpine tailwind breeze during Blizzard Summit Ascent (helps clear icy jumps!)
    if (this.stage.blizzardZones && this.stage.blizzardZones.length > 0 && h.knockbackTimer <= 0) {
      const bz = this.stage.blizzardZones.find((z) => h.x >= z.x && h.x <= z.x + z.w);
      if (bz && (!h.onGround || moveDir !== 0)) {
        h.vx += (WORLD_CONFIG.blizzardWindSpeed || 16) * bz.intensity * (h.onGround ? 0.45 : 0.9);
      }
    }

    if (moveDir !== 0 && h.action !== "attack" && h.knockbackTimer <= 0) {
      h.facing = moveDir;
    }

    // Climbable Iron/Mine Ladders (skip if top of ladder is still sealed by an unbroken breakable floor!)
    const overlapLadder = (this.stage.ladders || []).find((lad) => {
      const inBounds =
        h.x >= lad.x - 4 &&
        h.x <= lad.x + (lad.w || 12) + 4 &&
        h.y >= lad.topY - 2 &&
        h.y <= lad.bottomY + 4;
      if (!inBounds) return false;
      const blockedByCap = (this.stage.breakableWalls || []).some(
        (bw) =>
          !bw.broken &&
          lad.x + (lad.w || 12) / 2 >= bw.x &&
          lad.x + (lad.w || 12) / 2 <= bw.x + bw.w &&
          Math.abs(bw.y - lad.topY) <= 6 &&
          h.y <= bw.y + 4,
      );
      return !blockedByCap;
    });
    if (overlapLadder && (this.input.up || this.input.down)) {
      h.onLadder = true;
      h.onGround = false;
      h.vy = 0;
    } else if (!overlapLadder) {
      h.onLadder = false;
    }

    // Jump (land coyote-time) OR Quagmire Hop-Up Escape OR Mario-style Underwater Swim Kick OR Ladder Hop!
    if (h.onGround) h.coyoteTimer = 0.1;
    else h.coyoteTimer = Math.max(0, h.coyoteTimer - dt);

    if (this.input.jumpPressed) {
      this.input.jumpPressed = false;
      if (overlapLadder && moveDir === 0) {
        h.onLadder = true;
        h.vy = -WORLD_CONFIG.ladderClimbSpeed;
      } else if (h.onLadder && moveDir !== 0) {
        h.onLadder = false;
        h.vy = WORLD_CONFIG.jumpVelocity * 0.88;
        this.sfx.playJump();
      } else if (isOcean) {
        h.vy = WORLD_CONFIG.swimVelocity;
        h.onGround = false;
        h.coyoteTimer = 0;
        if (typeof this.sfx.playSwimKick === "function") {
          this.sfx.playSwimKick();
        } else {
          this.sfx.playJump();
        }
      } else if ((h.quagmireDepth || 0) > 0.5 && h.coyoteTimer > 0) {
        // Jumping inside the Sinking Quagmire pulls Pip up partway — takes a few jumps when fully sunk!
        const lift = WORLD_CONFIG.quagmireJumpLift || 4.6;
        h.quagmireDepth = Math.max(0, h.quagmireDepth - lift);
        if (typeof this.sfx.playMudSquelch === "function") {
          this.sfx.playMudSquelch();
        } else {
          this.sfx.playJump();
        }
        if (h.quagmireDepth > 0.5) {
          h.vy = WORLD_CONFIG.jumpVelocity * 0.36;
          h.onGround = false;
          h.coyoteTimer = 0;
        } else {
          h.quagmireDepth = 0;
          h.vy = WORLD_CONFIG.jumpVelocity * 0.92;
          h.onGround = false;
          h.coyoteTimer = 0;
          this.sfx.playJump();
        }
      } else if (h.coyoteTimer > 0) {
        h.vy = WORLD_CONFIG.jumpVelocity;
        h.onGround = false;
        h.coyoteTimer = 0;
        this.sfx.playJump();
      }
    }

    // Potion, Sword, Bow actions
    if (this.input.potionPressed) {
      this.input.potionPressed = false;
      if (h.action !== "potion") {
        const res = drinkHealingPotion(qs);
        if (res.used) {
          h.action = "potion";
          h.actionDuration = 0.55;
          h.actionTimer = 0;
          this.stageStats.potionsUsed += 1;
          this.sfx.playPotion();
          this._addPopup(h.x, h.y - 22, `+${res.healed} HP`, "#7dff9b");
        } else if (qs.potions <= 0) {
          this._addPopup(h.x, h.y - 22, "No Potions!", "#ffb3c1");
        } else {
          this._addPopup(h.x, h.y - 22, "Full HP!", "#fff1a8");
        }
      }
    }

    if (this.input.swordPressed) {
      this.input.swordPressed = false;
      if (h.swordCooldown <= 0 && h.action !== "potion") {
        h.action = "attack";
        h.actionDuration = 0.28;
        h.actionTimer = 0;
        h.swordCooldown = WORLD_CONFIG.swordCooldown;
        h.swordHitIds.clear();
        this.sfx.playSword();
      }
    }

    if (this.input.bowPressed) {
      this.input.bowPressed = false;
      if (isOcean) {
        // Arrows don't work underwater — sword-only combat in Stage 3!
        this._addPopup(h.x, h.y - 22, "No Bow Underwater!", "#7ceeff");
      } else if (h.bowCooldown <= 0 && h.action !== "potion") {
        h.action = "bow";
        h.actionDuration = 0.28;
        h.actionTimer = 0;
        h.bowCooldown = getHeroBowCooldown(qs);
        h.bowShotFired = false;
        if (h.hasFireArrows && typeof this.sfx.playFireArrow === "function") {
          this.sfx.playFireArrow();
        } else {
          this.sfx.playBow();
        }
      }
    }

    if (h.action === "attack" || h.action === "bow" || h.action === "potion") {
      h.actionTimer += dt;
      const prog = h.actionTimer / h.actionDuration;
      if (h.action === "attack" && prog >= 0.2 && prog <= 0.78) {
        this._checkHeroSwordHits();
      }
      if (h.action === "bow" && !h.bowShotFired && prog >= 0.35) {
        h.bowShotFired = true;
        const isFire = Boolean(h.hasFireArrows);
        const dmg = isFire
          ? Math.round(getHeroBowDamage(qs) * (WORLD_CONFIG.fireArrowDamageMul || 1.45))
          : getHeroBowDamage(qs);
        this.projectiles.push({
          fromHero: true,
          kind: isFire ? "fire_arrow" : "arrow",
          isFireArrow: isFire,
          x: h.x + h.facing * 9,
          y: h.y - 9,
          vx: h.facing * (isFire ? 195 : 180),
          vy: 0,
          damage: dmg,
          life: 1.5,
        });
      }
      if (h.actionTimer >= h.actionDuration) {
        h.action = "idle";
        h.actionTimer = 0;
      }
    }

    const activeSolids = this._getActiveSolids();

    // --- HORIZONTAL PHYSICS + SOLID & ONE-WAY WALL COLLISION ---
    const maxHeroX = this.stage.maxHeroX || this.stage.length - 14;
    h.x = Math.max(12, Math.min(maxHeroX, h.x + h.vx * dt));

    for (const s of activeSolids) {
      if (s.isElevator) continue;
      if (h.y > s.y + 2 && h.y - h.h < s.y + s.h - 2) {
        if (h.x + halfW > s.x && h.x - halfW < s.x + s.w) {
          if (prevX + halfW <= s.x + 2) {
            h.x = s.x - halfW;
          } else if (prevX - halfW >= s.x + s.w - 2) {
            h.x = s.x + s.w + halfW;
          }
        }
      }
    }

    // One-way walls (e.g., Temple entrance & Boss Arena seal: pass left->right, blocked right->left!)
    for (const wall of this.stage.oneWayWalls || []) {
      if (h.y > wall.y + 1 && h.y - h.h < wall.y + wall.h - 1) {
        if (wall.allowDir === 1 && h.x < prevX) {
          const rightEdge = wall.x + wall.w;
          if (prevX - halfW >= rightEdge - 2 && h.x - halfW < rightEdge) {
            h.x = rightEdge + halfW;
          }
        }
      }
    }

    // --- VERTICAL PHYSICS + LADDER, SOLID, PLATFORM & GROUND COLLISION ---
    if (h.onLadder && overlapLadder) {
      const climbDir = (this.input.down ? 1 : 0) - (this.input.up ? 1 : 0);
      h.vy = climbDir * (WORLD_CONFIG.ladderClimbSpeed || 54);
      h.y = Math.max(overlapLadder.topY - 2, Math.min(overlapLadder.bottomY, h.y + h.vy * dt));
      if (climbDir !== 0) {
        h.ladderStepTimer = (h.ladderStepTimer || 0) - dt;
        if (h.ladderStepTimer <= 0) {
          h.ladderStepTimer = 0.22;
          if (typeof this.sfx.playLadderStep === "function") this.sfx.playLadderStep();
        }
      }
      if (h.y <= overlapLadder.topY - 1 && this.input.up) {
        h.y = overlapLadder.topY - 2;
        h.vy = 0;
        h.onGround = true;
      } else {
        h.onGround = false;
      }
    } else {
      if (isOcean) {
        h.vy = Math.min(WORLD_CONFIG.maxSinkSpeed, h.vy + WORLD_CONFIG.swimGravity * dt);
      } else {
        h.vy += WORLD_CONFIG.gravity * dt;
      }

      // Underwater Bubble Vent upward currents!
      for (const bv of this.stage.bubbleVents || []) {
        const colH = bv.height || 74;
        if (Math.abs(h.x - bv.x) < 12 && h.y <= bv.y + 4 && h.y >= bv.y - colH) {
          h.vy = Math.min(h.vy, WORLD_CONFIG.bubbleBoostVelocity * 0.72);
          h.onGround = false;
        }
      }

      h.y += h.vy * dt;
      h.onGround = false;

      for (const s of activeSolids) {
        if (h.x + halfW > s.x + 1 && h.x - halfW < s.x + s.w - 1) {
          const snapTol = s.isElevator ? 8 : 3;
          if (h.vy >= 0 && prevY <= s.y + snapTol && h.y >= s.y) {
            h.y = s.y;
            h.vy = 0;
            h.onGround = true;
          } else if (!s.isElevator && h.vy < 0 && prevY - h.h >= s.y + s.h - 3 && h.y - h.h < s.y + s.h) {
            h.y = s.y + s.h + h.h;
            h.vy = 0;
          }
        }
      }

      // One-way jump-through platforms (also covers Secret Room return cap & non-ash dead tree branches!)
      if (h.vy >= 0 && !this.input.down) {
        for (const plat of this.stage.platforms) {
          if (plat.deadTreeId) {
            const parentTree = (this.stage.deadTrees || []).find((t) => t.id === plat.deadTreeId);
            if (parentTree && parentTree.state === "ash") continue;
          }
          if (
            h.x + halfW >= plat.x &&
            h.x - halfW <= plat.x + plat.w &&
            prevY <= plat.y + 3 &&
            h.y >= plat.y
          ) {
            h.y = plat.y;
            h.vy = 0;
            h.onGround = true;
            break;
          }
        }
      }

      // Surface ground (solid everywhere on land stages except over floorGaps)
      if (
        !this.stage.noSurfaceGround &&
        !this._isOverFloorGap(h.x) &&
        h.vy >= 0 &&
        prevY <= this.stage.groundY + 4 &&
        h.y >= this.stage.groundY
      ) {
        h.y = this.stage.groundY;
        h.vy = 0;
        h.onGround = true;
      }
    }

    // Record last safe land touched (for Forest Water, Volcano Lava & Alpine Ravine recovery!)
    if (h.onGround && !this._isOverWater(h.x) && !this._isOverLava(h.x)) {
      const overGhost = (this.stage.ghostBlocks || []).some(
        (gb) => h.x >= gb.x && h.x <= gb.x + gb.w,
      );
      const overThinIce = (this.stage.thinIceTiles || []).some(
        (ti) => h.x >= ti.x && h.x <= ti.x + ti.w && Math.abs(h.y - ti.y) <= 4,
      );
      if (!overGhost && !overThinIce) {
        h.lastSafeX = h.x;
        h.lastSafeY = h.y;
      }
    }

    // Forest Water Hazard: deals flat 5 damage & teleports hero back to the last land they touched!
    for (const wz of this.stage.waterZones || []) {
      if (h.x + halfW > wz.x + 2 && h.x - halfW < wz.x + wz.w - 2 && h.y >= wz.y + 1) {
        this._handleWaterFall(wz);
        break;
      }
    }

    // Volcano Lava Hazard: deals 15 damage & teleports hero back to the last land they touched!
    for (const lz of this.stage.lavaZones || []) {
      if (h.x + halfW > lz.x + 2 && h.x - halfW < lz.x + lz.w - 2 && h.y >= lz.y + 1) {
        this._handleLavaFall(lz);
        break;
      }
    }

    // Safety floor clamp in case anything ever drops deep
    const maxY = this.stage.worldMaxY ?? WORLD_CONFIG.worldMaxY;
    if (h.y > maxY) {
      h.x = h.lastSafeX;
      h.y = h.lastSafeY;
      h.vy = 0;
      h.onGround = true;
    }

    // Bouncy Spring Shrooms, Forest Glowshroom Pads & Volcano Steam Vents!
    for (const sp of this.stage.springs) {
      if (sp.bounceTimer > 0) sp.bounceTimer = Math.max(0, sp.bounceTimer - dt);
      if (
        h.vy >= -12 &&
        Math.abs(h.x - sp.x) < 10 &&
        h.y >= sp.y - 12 &&
        h.y <= sp.y + 3
      ) {
        h.vy = sp.velocity || WORLD_CONFIG.springVelocity;
        h.onGround = false;
        h.onLadder = false;
        sp.bounceTimer = 0.24;
        if (sp.style === "steam_vent" && typeof this.sfx.playSteamVent === "function") {
          this.sfx.playSteamVent();
          this._addPopup(sp.x, sp.y - 18, "WHOOSH!", "#fff5c2");
        } else {
          this.sfx.playSpring();
          this._addPopup(sp.x, sp.y - 18, "BOING!", "#fff59e");
        }
      }
    }

    // Spikes Hazard: deals damage & bounces hero back (OR respawns before Trap Elevator for ceiling trap spikes!)
    for (const sp of this.stage.spikes || []) {
      const spTop = sp.ceiling ? sp.y : sp.y - sp.h;
      const spBot = sp.ceiling ? sp.y + sp.h : sp.y;
      if (
        h.x + halfW > sp.x + 1 &&
        h.x - halfW < sp.x + sp.w - 1 &&
        h.y > spTop &&
        h.y - h.h < spBot
      ) {
        if (sp.ghost) {
          if (!sp.revealed) {
            sp.revealed = true;
            this._addPopup(sp.x + sp.w / 2, sp.y - 16, "GHOST SPIKES!", "#7cf5cb");
          }
          continue;
        }
        if (sp.trapRespawnX != null) {
          // Trap Elevator ceiling spikes -> 5 damage + respawn right before entering the elevator!
          h.x = sp.trapRespawnX;
          h.y = sp.trapRespawnY ?? h.lastSafeY;
          h.vx = 0;
          h.vy = 0;
          h.knockbackVx = 0;
          h.knockbackTimer = 0;
          h.onGround = true;
          for (const el of this.stage.elevators || []) {
            if (el.trap) {
              el.y = el.yBottom;
              el.state = "idle_bottom";
            }
          }
          if (h.invulnTimer <= 0) {
            const dmg = WORLD_CONFIG.spikeDamage || 5;
            this.questState.hp = Math.max(0, this.questState.hp - dmg);
            h.invulnTimer = WORLD_CONFIG.invulnDuration;
            this.shakeTimer = 0.25;
            this.sfx.playHeroHurt();
            this._addPopup(h.x, h.y - 24, `TRAP! -${dmg}`, "#ff7b89");
            if (this.questState.hp <= 0) {
              this._triggerHeroDefeat(-h.facing);
            }
          }
          break;
        }
        const safeDir = sp.safeDir || -1;
        // Always bounce back toward safety so hero can NEVER damage-boost past boundary spikes!
        h.vy = isOcean ? -94 : -124;
        h.knockbackVx = safeDir * (isOcean ? 68 : 86);
        h.knockbackTimer = 0.26;
        h.onGround = false;
        h.x = Math.max(12, Math.min(maxHeroX, h.x + safeDir * 6));
        if (h.invulnTimer <= 0) {
          this._damageHero(WORLD_CONFIG.spikeDamage, safeDir, true);
        } else {
          this.sfx.playJump();
        }
        break;
      }
    }

    if (h.action !== "attack" && h.action !== "bow" && h.action !== "potion" && !h.dying) {
      if (h.onLadder) h.action = Math.abs(h.vy) > 2 ? "walk" : "idle";
      else if (!h.onGround) h.action = "jump";
      else if (Math.abs(h.vx) > 2) h.action = "walk";
      else h.action = "idle";
    }
  }

  _isOverWater(x) {
    for (const wz of this.stage.waterZones || []) {
      if (x >= wz.x && x <= wz.x + wz.w) return true;
    }
    return false;
  }

  _isOverLava(x) {
    for (const lz of this.stage.lavaZones || []) {
      if (x >= lz.x && x <= lz.x + lz.w) return true;
    }
    return false;
  }

  _handleLavaFall(lz) {
    const h = this.hero;
    if (this.finished || h.dying) return;
    if (typeof this.sfx.playLavaSplash === "function") {
      this.sfx.playLavaSplash();
    } else {
      this.sfx.playHeroHurt();
    }
    this._addPopup(h.x, lz.y - 8, "SCORCH!", "#ff9b38");

    // Teleport hero cleanly back to the last safe land they touched
    h.x = h.lastSafeX;
    h.y = h.lastSafeY;
    h.vx = 0;
    h.vy = 0;
    h.knockbackVx = 0;
    h.knockbackTimer = 0;
    h.onGround = true;
    h.onLadder = false;

    // Deal exact 15 lava damage + brief invulnerability for soft-edge recovery
    const dmg = WORLD_CONFIG.lavaDamage || 15;
    this.questState.hp = Math.max(0, this.questState.hp - dmg);
    h.invulnTimer = WORLD_CONFIG.invulnDuration;
    this.shakeTimer = 0.28;
    this._addPopup(h.x, h.y - 22, `-${dmg}`, "#ff7a45");

    if (this.questState.hp <= 0) {
      this._triggerHeroDefeat(-h.facing);
    }
  }

  _handleWaterFall(wz) {
    const h = this.hero;
    if (this.finished || h.dying) return;
    if (typeof this.sfx.playWaterSplash === "function") {
      this.sfx.playWaterSplash();
    } else {
      this.sfx.playHeroHurt();
    }
    this._addPopup(h.x, wz.y - 8, "SPLASH!", "#7ceeff");

    // Teleport hero cleanly back to the last safe land they touched
    h.x = h.lastSafeX;
    h.y = h.lastSafeY;
    h.vx = 0;
    h.vy = 0;
    h.knockbackVx = 0;
    h.knockbackTimer = 0;
    h.onGround = true;

    // Deal exact 5 water damage + brief invulnerability for soft-edge safety
    const dmg = WORLD_CONFIG.waterDamage || 5;
    this.questState.hp = Math.max(0, this.questState.hp - dmg);
    h.invulnTimer = WORLD_CONFIG.invulnDuration;
    this.shakeTimer = 0.22;
    this._addPopup(h.x, h.y - 22, `-${dmg}`, "#7ceeff");

    if (this.questState.hp <= 0) {
      this._triggerHeroDefeat(-h.facing);
    }
  }

  _checkHeroSwordHits() {
    const h = this.hero;
    const hitX1 = h.facing > 0 ? h.x + 2 : h.x - 24;
    const hitX2 = h.facing > 0 ? h.x + 24 : h.x - 2;
    const hitY1 = h.y - 18;
    const hitY2 = h.y + 2;

    // Sword-breakable Mineable Walls (checks both ahead AND directly underfoot for floor covers!)
    const wallX1 = Math.min(hitX1, h.x - 10);
    const wallX2 = Math.max(hitX2, h.x + 10);
    const wallY2 = h.y + 10;
    for (const bw of this.stage.breakableWalls || []) {
      const isSwordBreakable = bw.kind === "mineable" || bw.style === "ice_block";
      if (bw.broken || !isSwordBreakable || h.swordHitIds.has(bw.id)) continue;
      if (wallX1 <= bw.x + bw.w && wallX2 >= bw.x && hitY1 <= bw.y + bw.h && wallY2 >= bw.y) {
        h.swordHitIds.add(bw.id);
        bw.hp = Math.max(0, (bw.hp || 1) - 1);
        bw.hurtTimer = 0.18;
        bw.flashTimer = 0.16;
        if (bw.hp <= 0) {
          bw.broken = true;
          this.shakeTimer = 0.2;
          if (bw.style === "ice_block" && typeof this.sfx.playIceShatter === "function") {
            this.sfx.playIceShatter();
            this._addPopup(bw.x + bw.w / 2, bw.y + 6, "SHATTER!", "#8beeff");
          } else {
            if (typeof this.sfx.playWallBreak === "function") this.sfx.playWallBreak();
            else this.sfx.playHit();
            this._addPopup(bw.x + bw.w / 2, bw.y + 6, "SMASH!", "#ffbe4d");
          }
        } else {
          if (bw.style === "ice_block" && typeof this.sfx.playIcicleCrack === "function") {
            this.sfx.playIcicleCrack();
            this._addPopup(bw.x + bw.w / 2, bw.y + 6, "CRACK!", "#e0fbff");
          } else {
            this.sfx.playHit();
            this._addPopup(bw.x + bw.w / 2, bw.y + 6, "CRACK!", "#ffe28a");
          }
        }
      }
    }

    for (const ch of this.stage.chests) {
      if (!ch.opened && ch.x >= hitX1 - 8 && ch.x <= hitX2 + 8 && Math.abs(ch.y - h.y) < 18) {
        this._openChest(ch);
      }
    }

    for (const enemy of this.stage.enemies) {
      if (!enemy.active || enemy.defeated || enemy.dying || h.swordHitIds.has(enemy.id)) continue;
      const ex1 = enemy.x - enemy.w / 2;
      const ex2 = enemy.x + enemy.w / 2;
      const ey1 = enemy.y - enemy.h;
      const ey2 = enemy.y;
      if (hitX1 <= ex2 && hitX2 >= ex1 && hitY1 <= ey2 && hitY2 >= ey1) {
        h.swordHitIds.add(enemy.id);
        this._damageEnemy(enemy, getHeroSwordDamage(this.questState), h.facing * 44);
      }
    }
  }

  _damageEnemy(enemy, rawAttack, knockbackX, isFireArrow = false) {
    if (!enemy.active || enemy.defeated || enemy.dying) return;

    // Stage 7 Boss Chad Frog can ONLY be damaged by Fire Arrows!
    if (enemy.fireArrowOnly && !isFireArrow) {
      enemy.immuneFlash = 0.42;
      enemy.hurtTimer = 0.1;
      this.sfx.playShieldClang();
      this._addPopup(enemy.x, enemy.y - enemy.h - 6, "IMMUNE! USE FIRE ARROWS!", "#ffe07a");
      return;
    }

    if (enemy.isBoss && enemy.state === "defense") {
      enemy.hp = Math.max(1, enemy.hp - 1);
      enemy.hurtTimer = 0.16;
      this.sfx.playShieldClang();
      this._addPopup(enemy.x, enemy.y - enemy.h - 4, "1 (GUARD!)", "#b8f4ff");
      return;
    }

    if (enemy.kind === "swim_puffer" && enemy.state === "puffed") {
      // Spiky puffed-up Puffer Mine resists melee hits until it unpuffs!
      enemy.hp = Math.max(0, enemy.hp - 1);
      enemy.hurtTimer = 0.16;
      this.sfx.playShieldClang();
      this._addPopup(enemy.x, enemy.y - enemy.h - 4, "-1 (SPIKY!)", "#ffe07a");
      if (enemy.hp <= 0) {
        this._defeatEnemy(enemy);
      }
      return;
    }

    const dmg = calculateDamage(rawAttack, enemy.defense);
    enemy.hp = Math.max(0, enemy.hp - dmg);
    enemy.hurtTimer = 0.2;
    this.sfx.playHit();
    this._addPopup(enemy.x, enemy.y - enemy.h - 4, isFireArrow ? `-${dmg} 🔥` : `-${dmg}`, isFireArrow ? "#ffca3a" : "#fff6b0");

    if (isFireArrow && enemy.hp > 0) {
      enemy.burnTimer = WORLD_CONFIG.fireBurnDuration || 5.0;
      enemy.burnTickTimer = 0;
    }

    if (enemy.kind === "mimic" && enemy.state === "disguised") {
      enemy.state = "attack";
      this._addPopup(enemy.x, enemy.y - 22, "MIMIC!", "#ffe082");
    }

    if (enemy.kind === "swim_puffer" && enemy.hp > 0) {
      // When attacked, Puffer Mine puffs up spiky for a few moments before unpuffing!
      enemy.state = "puffed";
      enemy.puffTimer = 2.4;
      enemy.w = 24;
      enemy.h = 24;
      this._addPopup(enemy.x, enemy.y - 26, "PUFF!", "#ffe07a");
    }

    if (!enemy.isBoss && !enemy.isMiniboss) {
      const nextX = Math.max(16, Math.min(this.stage.length - 20, enemy.x + knockbackX * 0.16));
      if (!this.stage.underwater || this._isWaterPointClear(nextX, enemy.y, enemy.w / 2, enemy.h)) {
        enemy.x = nextX;
      }
    }

    if (
      enemy.type === "grassland_boss" &&
      enemy.state !== "final" &&
      enemy.hp > 0 &&
      enemy.hp <= enemy.maxHp * 0.32
    ) {
      enemy.state = "final";
      enemy.stateTimer = 0;
      enemy.h = 40;
      this.shakeTimer = 0.35;
      this._addPopup(enemy.x, enemy.y - 44, "FINAL FORM!", "#9ceeff");
    } else if (
      enemy.type === "sausage_assassin" &&
      !enemy.enraged &&
      enemy.hp > 0 &&
      enemy.hp <= enemy.maxHp * 0.35
    ) {
      enemy.enraged = true;
      this.shakeTimer = 0.3;
      this._addPopup(enemy.x, enemy.y - 46, "SIZZLING FURY!", "#ff9eb0");
    } else if (
      enemy.type === "chad_frog" &&
      !enemy.enraged &&
      enemy.hp > 0 &&
      enemy.hp <= enemy.maxHp * 0.45
    ) {
      enemy.enraged = true;
      this.shakeTimer = 0.34;
      if (typeof this.sfx.playFrogCroak === "function") this.sfx.playFrogCroak();
      this._addPopup(enemy.x, enemy.y - 46, "PEAK CHAD!", "#a9ff68");
    }

    if (enemy.hp <= 0) {
      this._defeatEnemy(enemy);
    }
  }

  _defeatEnemy(enemy) {
    enemy.dying = true;
    enemy.deathTimer = 0;
    enemy.burnTimer = 0;
    awardEnemyRewards(this.questState, enemy.xp, enemy.acorns);
    this.stageStats.enemiesDefeated += 1;
    this.stageStats.xpEarned += enemy.xp;
    this.stageStats.acornsEarned += enemy.acorns;

    if (enemy.isBoss) {
      enemy.state = "final";
      enemy.fallProgress = 0;
      enemy.victoryJinglePlayed = false;
      if (
        enemy.type === "sausage_assassin" ||
        enemy.type === "gulper" ||
        enemy.type === "big_rock" ||
        enemy.type === "squirrel_god" ||
        enemy.type === "borealis_dragon" ||
        enemy.type === "chad_frog"
      ) {
        enemy.persistDefeated = true;
      }
      if (enemy.type === "chad_frog") {
        enemy.y = enemy.homeY;
        enemy.inAir = false;
        enemy.tongueExtend = 0;
        enemy.puffSac = 0;
      }
      this.shakeTimer = 0.45;
      this.sfx.playBossFall();
      this._addPopup(enemy.x, enemy.y - 36, `+${enemy.xp} XP!`, "#7dff9b");
    } else if (
      enemy.type === "king_acid_spitter" ||
      enemy.type === "zap_barnacle" ||
      enemy.type === "bigback_lava_worm" ||
      enemy.type === "wiggle_worm" ||
      enemy.type === "frosthorn_yeti" ||
      enemy.type === "snapping_turtle"
    ) {
      enemy.state = "defeated";
      enemy.fallProgress = 0;
      enemy.persistDefeated = true;
      enemy.vx = 0;
      enemy.vy = 0;
      enemy.y = enemy.homeY;
      this.shakeTimer = 0.3;
      this.sfx.playEnemyDefeat();
      this._addPopup(
        enemy.x,
        enemy.y - 30,
        `+${enemy.xp} XP!`,
        enemy.type === "snapping_turtle"
          ? "#a9ff68"
          : enemy.type === "frosthorn_yeti"
            ? "#8beeff"
            : enemy.type === "wiggle_worm" || enemy.type === "bigback_lava_worm"
              ? "#ffca3a"
              : enemy.type === "zap_barnacle"
                ? "#7ceeff"
                : "#86ff70",
      );
    } else {
      this.sfx.playEnemyDefeat();
      this._addPopup(enemy.x, enemy.y - enemy.h - 10, `+${enemy.xp} XP`, "#9eeeff");
    }
  }

  _damageHero(rawAttack, pushDir, skipImpulse = false) {
    const h = this.hero;
    if (h.invulnTimer > 0 || this.finished || h.dying) return;

    const dmg = calculateDamage(rawAttack, this.questState.defense);
    this.questState.hp = Math.max(0, this.questState.hp - dmg);
    h.invulnTimer = WORLD_CONFIG.invulnDuration;
    if (!skipImpulse) {
      h.vy = -78;
      h.knockbackVx = pushDir * 68;
      h.knockbackTimer = 0.18;
    }
    this.shakeTimer = 0.2;
    this.sfx.playHeroHurt();
    this._addPopup(h.x, h.y - 22, `-${dmg}`, "#ff7b89");

    if (this.questState.hp <= 0) {
      this._triggerHeroDefeat(pushDir);
    }
  }

  /** Finds supporting surface Y under a ground enemy at x (including stopped elevators at that floor!). */
  _getSupportYForEnemy(x, currentY) {
    const hasGround = !this.stage.noSurfaceGround && !this._isOverFloorGap(x);
    let bestY = hasGround ? this.stage.groundY : currentY;
    let found = hasGround;
    for (const s of this.stage.solids || []) {
      const walkable =
        s.style === "grass_hill" ||
        s.style === "forest_cliff" ||
        s.style === "forest_boss" ||
        s.style === "coral_rock" ||
        s.style === "volcanic_rock" ||
        s.style === "lava_brick" ||
        s.style === "boss_obsidian" ||
        s.style === "mine_rock" ||
        s.style === "mine_boss" ||
        s.style === "snow_ground" ||
        s.style === "snow_vault_floor" ||
        s.style === "moss_ground";
      if (walkable && x >= s.x + 2 && x <= s.x + s.w - 2) {
        if (Math.abs(s.y - currentY) <= 16 && (!found || s.y < bestY)) {
          bestY = s.y;
          found = true;
        }
      }
    }
    for (const el of this.stage.elevators || []) {
      const stopped = el.state === "idle_bottom" || el.state === "paused_top";
      if (stopped && x >= el.x - 6 && x <= el.x + el.w + 6 && Math.abs(el.y - currentY) <= 16) {
        if (!found || el.y < bestY) {
          bestY = el.y;
          found = true;
        }
      }
    }
    return bestY;
  }

  _isBlockedForNormalMob(x, enemy = null) {
    if (x < 16 || x > this.stage.portal.x - 36) return true;
    if (enemy && enemy.arenaMinX != null && x < enemy.arenaMinX) return true;
    if (enemy && enemy.arenaMaxX != null && x > enemy.arenaMaxX) return true;
    if (this.stage.underwater && enemy) {
      const ey = enemy.y - enemy.h / 2;
      for (const s of this._getActiveSolids()) {
        if (x + enemy.w / 2 > s.x && x - enemy.w / 2 < s.x + s.w && ey > s.y && ey < s.y + s.h) {
          return true;
        }
      }
      return false;
    }
    if (this.stage.theme === "swamp" && enemy && enemy.kind !== "swamp_mosquito" && enemy.kind !== "swamp_wisp") {
      const eyMid = enemy.y - Math.max(4, enemy.h * 0.5);
      for (const bw of this.stage.burnableWoods || []) {
        if (bw.state !== "ash" && x + enemy.w * 0.45 > bw.x && x - enemy.w * 0.45 < bw.x + bw.w) {
          return true;
        }
      }
      for (const dtTree of this.stage.deadTrees || []) {
        if (
          dtTree.state !== "ash" &&
          x + enemy.w * 0.45 > dtTree.trunkX &&
          x - enemy.w * 0.45 < dtTree.trunkX + dtTree.trunkW
        ) {
          return true;
        }
      }
      const hitStepWall = (this.stage.solids || []).some(
        (s) => x + enemy.w * 0.35 > s.x && x - enemy.w * 0.35 < s.x + s.w && eyMid > s.y + 4 && eyMid < s.y + s.h,
      );
      if (hitStepWall) return true;
      const onMoss = (this.stage.solids || []).some(
        (s) =>
          s.style === "moss_ground" &&
          x >= s.x + 2 &&
          x <= s.x + s.w - 2 &&
          Math.abs(s.y - enemy.y) <= 14,
      );
      if (!onMoss) return true;
    }
    if (this.stage.theme === "snowy_peaks" && enemy && enemy.kind !== "flying" && enemy.kind !== "snow_wisp") {
      const eyMid = enemy.y - Math.max(4, enemy.h * 0.5);
      for (const bw of this.stage.breakableWalls || []) {
        if (!bw.broken && x + enemy.w * 0.45 > bw.x && x - enemy.w * 0.45 < bw.x + bw.w && eyMid > bw.y && eyMid < bw.y + bw.h) {
          return true;
        }
      }
      // Keep ground mobs on solid snow terraces and out of steep cliff drops or walls
      const hitStepWall = (this.stage.solids || []).some(
        (s) => x + enemy.w * 0.35 > s.x && x - enemy.w * 0.35 < s.x + s.w && eyMid > s.y + 4 && eyMid < s.y + s.h,
      );
      if (hitStepWall) return true;
      const onSnow = (this.stage.solids || []).some(
        (s) =>
          (s.style === "snow_ground" || s.style === "snow_vault_floor") &&
          x >= s.x + 2 &&
          x <= s.x + s.w - 2 &&
          Math.abs(s.y - enemy.y) <= 14,
      );
      if (!onSnow) return true;
    }
    if (this.stage.multiFloor && enemy && enemy.kind !== "flying" && enemy.kind !== "mine_floater") {
      // Block walking through unbroken vertical breakable walls, closed doors, or solid vertical walls
      const eyMid = enemy.y - Math.max(4, enemy.h * 0.5);
      for (const bw of this.stage.breakableWalls || []) {
        if (!bw.broken && x + enemy.w * 0.45 > bw.x && x - enemy.w * 0.45 < bw.x + bw.w && eyMid > bw.y && eyMid < bw.y + bw.h) {
          return true;
        }
      }
      // Allow walking cleanly across floors AND seamlessly onto/across any elevator stopped at the top OR bottom!
      const onSolid = (this.stage.solids || []).some(
        (s) =>
          (s.style === "mine_rock" || s.style === "mine_boss") &&
          x >= s.x - 1 &&
          x <= s.x + s.w + 1 &&
          Math.abs(s.y - enemy.y) <= 16,
      );
      const onStoppedElevator = (this.stage.elevators || []).some(
        (el) =>
          (el.state === "idle_bottom" || el.state === "paused_top") &&
          x >= el.x - 6 &&
          x <= el.x + el.w + 6 &&
          Math.abs(el.y - enemy.y) <= 16,
      );
      if (!onSolid && !onStoppedElevator) return true;
    }
    if (
      this._isOverFloorGap(x) ||
      this._isOverWater(x) ||
      (typeof this._isOverLava === "function" && this._isOverLava(x))
    ) {
      return true;
    }
    // Keep normal mobs out of the Stone Temple / Wooden Arena / Lava Dome / Mine Arenas and Boss Arena!
    // (Enemies are allowed to walk freely through spikes; only the hero takes spike damage.)
    const tz = this.stage.templeZone;
    if (tz && x >= tz.x - 10 && x <= tz.x + tz.w + 10) return true;
    for (const mz of this.stage.minibossZones || []) {
      if (enemy && Math.abs(enemy.y - (mz.y + mz.h)) < 40 && x >= mz.x - 10 && x <= mz.x + mz.w + 10) {
        return true;
      }
    }
    const bz = this.stage.bossZone;
    if (bz && (!enemy || Math.abs(enemy.y - (bz.y + bz.h)) < 50) && x >= bz.x - 10) return true;
    return false;
  }

  _isWaterPointClear(x, y, halfW = 7, h = 12) {
    for (const s of this._getActiveSolids()) {
      if (x + halfW > s.x && x - halfW < s.x + s.w && y > s.y && y - h < s.y + s.h) {
        return false;
      }
    }
    return true;
  }

  _updateEnemies(dt) {
    const h = this.hero;
    const groundY = this.stage.groundY;

    for (const e of this.stage.enemies) {
      if (e.defeated || !e.active) continue;
      if (e.hurtTimer > 0) e.hurtTimer = Math.max(0, e.hurtTimer - dt);

      if (e.dying) {
        e.deathTimer += dt;
        if (e.isBoss) {
          e.fallProgress = Math.min(1, e.deathTimer / 1.15);
          if (!e.victoryJinglePlayed && e.deathTimer >= 0.55) {
            e.victoryJinglePlayed = true;
            this.sfx.playBossVictory();
          }
          if (e.deathTimer >= 1.6) {
            e.fallProgress = 1;
            e.dying = false;
            e.defeated = true;
            this.stage.portal.visible = true;
            this.stage.portal.unlocked = true;
            this.sfx.playPortal();
            this._addPopup(this.stage.portal.x, this.stage.portal.y - 30, "PORTAL APPEARED!", "#7ceeff");
          }
        } else if (
          e.type === "king_acid_spitter" ||
          e.type === "zap_barnacle" ||
          e.type === "bigback_lava_worm" ||
          e.type === "wiggle_worm" ||
          e.type === "frosthorn_yeti" ||
          e.type === "snapping_turtle"
        ) {
          e.y = e.homeY;
          e.fallProgress = Math.min(1, e.deathTimer / 0.72);
          if (e.deathTimer >= 0.85) {
            e.fallProgress = 1;
            e.dying = false;
            e.defeated = true;
          }
        } else if (e.deathTimer >= 0.35) {
          e.defeated = true;
        }
        continue;
      }

      const distToHero = h.x - e.x;
      const absDist = Math.abs(distToHero);

      if (
        !e.isBoss &&
        !e.isMiniboss &&
        !e.ambushGroup &&
        (absDist > 195 || (this.stage.multiFloor && Math.abs(h.y - e.y) > 95))
      ) {
        continue;
      }

      if (e.isMiniboss) {
        if (e.type === "snapping_turtle") {
          this._updateSnappingTurtle(e, dt, distToHero, absDist, e.homeY);
        } else if (e.type === "frosthorn_yeti") {
          this._updateFrosthornYeti(e, dt, distToHero, absDist, e.homeY);
        } else if (e.type === "wiggle_worm") {
          this._updateWiggleWorm(e, dt, distToHero, absDist, e.homeY);
        } else if (e.type === "bigback_lava_worm") {
          this._updateBigbackLavaWorm(e, dt, distToHero, absDist, e.homeY);
        } else if (e.type === "zap_barnacle") {
          this._updateZapBarnacle(e, dt, distToHero, absDist, e.homeY);
        } else if (e.type === "king_acid_spitter") {
          this._updateKingAcidSpitter(e, dt, distToHero, absDist, e.homeY);
        } else {
          this._updateLostRobot(e, dt, distToHero, absDist, groundY);
        }
      } else if (e.isBoss) {
        if (e.type === "chad_frog") {
          this._updateChadFrog(e, dt, distToHero, absDist, e.homeY);
        } else if (e.type === "borealis_dragon") {
          this._updateBorealisDragon(e, dt, distToHero, absDist, e.homeY);
        } else if (e.type === "squirrel_god") {
          this._updateSquirrelGod(e, dt, distToHero, absDist, e.homeY);
        } else if (e.type === "big_rock") {
          this._updateBigRock(e, dt, distToHero, absDist, e.homeY);
        } else if (e.type === "gulper") {
          this._updateGulper(e, dt, distToHero, absDist, e.homeY);
        } else if (e.type === "sausage_assassin") {
          this._updateSausageAssassin(e, dt, distToHero, absDist, e.homeY);
        } else {
          this._updateGrasslandBoss(e, dt, distToHero, absDist, e.homeY);
        }
      } else if (e.kind === "swamp_axolotl") {
        // Evil Axolotl: waddles through the bog & spits arcing mud globs when spotting Pip!
        e.stateTimer += dt;
        e.attackCooldown -= dt;
        if (absDist < 115 && Math.abs(h.y - e.y) < 34 && e.attackCooldown <= 0) {
          e.facing = distToHero < 0 ? -1 : 1;
          e.state = "attack";
          e.stateTimer = 0;
          e.attackCooldown = 2.15;
          this.projectiles.push({
            fromHero: false,
            kind: "mud_glob",
            x: e.x + e.facing * 10,
            y: e.y - 8,
            vx: e.facing * 82,
            vy: -56,
            gravity: 165,
            damage: e.attack - 2,
            life: 2.0,
          });
        } else if (e.stateTimer > 0.45) {
          e.state = "patrol";
          if (!e.patrolDir) e.patrolDir = -1;
          const nx = e.x + e.patrolDir * e.speed * dt;
          if (Math.abs(nx - e.homeX) > (e.patrolRange || 32) || this._isBlockedForNormalMob(nx, e)) {
            e.patrolDir *= -1;
          } else {
            e.x = nx;
          }
          e.facing = e.patrolDir;
        }
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "swamp_fungi") {
        // Living Fungi: sways along bog floor & puffs toxic spore bursts when Pip nears!
        e.stateTimer += dt;
        e.attackCooldown -= dt;
        if (absDist < 72 && Math.abs(h.y - e.y) < 38 && e.attackCooldown <= 0) {
          e.state = "attack";
          e.stateTimer = 0;
          e.attackCooldown = 2.4;
          for (const dir of [-1, 1]) {
            this.projectiles.push({
              fromHero: false,
              kind: "spore",
              x: e.x + dir * 6,
              y: e.y - 16,
              vx: dir * 56,
              vy: -34,
              gravity: 95,
              damage: e.attack - 2,
              life: 1.6,
            });
          }
        } else if (e.stateTimer > 0.7) {
          e.state = "patrol";
          if (!e.patrolDir) e.patrolDir = -1;
          const nx = e.x + e.patrolDir * e.speed * dt;
          if (Math.abs(nx - e.homeX) > (e.patrolRange || 24) || this._isBlockedForNormalMob(nx, e)) {
            e.patrolDir *= -1;
          } else {
            e.x = nx;
          }
          e.facing = e.patrolDir;
        }
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "swamp_skeleton") {
        // Bog Skeleton: patrols mossy ground & hurls high-arcing spinning bones!
        e.stateTimer += dt;
        e.attackCooldown -= dt;
        if (absDist < 126 && Math.abs(h.y - e.y) < 44 && e.attackCooldown <= 0) {
          e.facing = distToHero < 0 ? -1 : 1;
          e.state = "attack";
          e.stateTimer = 0;
          e.attackCooldown = 2.25;
          this.projectiles.push({
            fromHero: false,
            kind: "bone_spin",
            x: e.x + e.facing * 8,
            y: e.y - 16,
            vx: e.facing * 88,
            vy: -76,
            gravity: 175,
            damage: e.attack - 2,
            life: 2.1,
          });
        } else if (e.stateTimer > 0.42) {
          e.state = "patrol";
          if (!e.patrolDir) e.patrolDir = -1;
          const nx = e.x + e.patrolDir * e.speed * dt;
          if (Math.abs(nx - e.homeX) > (e.patrolRange || 30) || this._isBlockedForNormalMob(nx, e)) {
            e.patrolDir *= -1;
          } else {
            e.x = nx;
          }
          e.facing = e.patrolDir;
        }
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "swamp_mosquito") {
        // Swamp Mosquito: darts & swoops down over the quagmire & marshes!
        e.stateTimer += dt;
        e.facing = distToHero < 0 ? -1 : 1;
        if (absDist < 118 && Math.abs(h.y - e.y) < 62) {
          e.state = "attack";
          const dx = h.x - e.x;
          const dy = h.y - 10 - e.y;
          const len = Math.max(1, Math.hypot(dx, dy));
          e.x += (dx / len) * e.speed * 0.95 * dt;
          e.y += (dy / len) * e.speed * 0.65 * dt;
        } else {
          e.state = "patrol";
          e.x = e.homeX + Math.sin(this.time * 1.9 + e.homeX * 0.08) * (e.patrolRange || 36);
          e.y = e.homeY + Math.sin(this.time * 3.8 + e.homeX) * 8;
        }
      } else if (e.kind === "swamp_gator") {
        // Bog Gator: stalks shallow bog water & lunges forward snapping its hinged jaws!
        e.stateTimer += dt;
        const aggro = absDist < 74 && Math.abs(h.y - e.y) < 28;
        e.state = aggro ? "attack" : "patrol";
        if (aggro) {
          e.facing = distToHero < 0 ? -1 : 1;
          const nx = e.x + e.facing * e.speed * 1.55 * dt;
          if (!this._isBlockedForNormalMob(nx, e)) e.x = nx;
        } else {
          if (!e.patrolDir) e.patrolDir = -1;
          const nx = e.x + e.patrolDir * e.speed * dt;
          if (Math.abs(nx - e.homeX) > (e.patrolRange || 36) || this._isBlockedForNormalMob(nx, e)) {
            e.patrolDir *= -1;
          } else {
            e.x = nx;
          }
          e.facing = e.patrolDir;
        }
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "swamp_wisp") {
        // Marsh Will-o'-Wisp: floats above bog waters & fires eerie emerald marsh orbs!
        e.stateTimer += dt;
        e.facing = distToHero < 0 ? -1 : 1;
        e.x = e.homeX + Math.sin(this.time * 1.4 + e.homeX * 0.1) * Math.min(28, e.patrolRange || 26);
        e.y = e.homeY + Math.sin(this.time * 2.5 + e.homeX) * 7;
        e.attackCooldown -= dt;
        if (absDist < 135 && Math.abs(h.y - e.y) < 62 && e.attackCooldown <= 0) {
          e.attackCooldown = 2.3;
          e.state = "attack";
          e.stateTimer = 0;
          const dx = h.x - e.x;
          const dy = h.y - 10 - (e.y - 8);
          const len = Math.max(1, Math.hypot(dx, dy));
          this.projectiles.push({
            fromHero: false,
            kind: "marsh_orb",
            x: e.x + e.facing * 6,
            y: e.y - 8,
            vx: (dx / len) * 82,
            vy: (dy / len) * 82,
            damage: e.attack - 2,
            life: 2.3,
          });
        } else if (e.stateTimer > 0.45) {
          e.state = "patrol";
        }
      } else if (e.kind === "frost_slime") {
        e.stateTimer += dt;
        const close = absDist < 42 && Math.abs(h.y - e.y) < 28;
        e.state = close && Math.sin(this.time * 4) > 0 ? "spike" : "hop";
        if (!e.patrolDir) e.patrolDir = -1;
        const nx = e.x + e.patrolDir * e.speed * (e.state === "spike" ? 0.5 : 1) * dt;
        if (Math.abs(nx - e.homeX) > (e.patrolRange || 26) || this._isBlockedForNormalMob(nx, e)) {
          e.patrolDir *= -1;
        } else {
          e.x = nx;
        }
        e.facing = e.patrolDir;
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "snow_roller" || e.kind === "snow_brawler") {
        e.stateTimer += dt;
        e.attackCooldown -= dt;
        if (absDist < 120 && Math.abs(h.y - e.y) < 42 && e.attackCooldown <= 0) {
          e.facing = distToHero < 0 ? -1 : 1;
          e.state = e.kind === "snow_roller" ? "toss" : "throw";
          e.stateTimer = 0;
          e.attackCooldown = e.kind === "snow_roller" ? 2.3 : 2.1;
          this.projectiles.push({
            fromHero: false,
            kind: "snowball",
            x: e.x + e.facing * 8,
            y: e.y - 12,
            vx: e.facing * (e.kind === "snow_roller" ? 86 : 94),
            vy: -68,
            gravity: 165,
            damage: e.attack - 2,
            life: 2.0,
          });
        } else if (e.stateTimer > 0.35) {
          e.state = "patrol";
          if (!e.patrolDir) e.patrolDir = -1;
          const nx = e.x + e.patrolDir * e.speed * dt;
          if (Math.abs(nx - e.homeX) > (e.patrolRange || 26) || this._isBlockedForNormalMob(nx, e)) {
            e.patrolDir *= -1;
          } else {
            e.x = nx;
          }
          e.facing = e.patrolDir;
        }
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "slide_penguin") {
        e.stateTimer += dt;
        const canSpotHero = h.y >= e.y - 24 && h.y <= e.y + 68;
        if (e.state !== "slide" && absDist < 105 && canSpotHero && e.stateTimer >= 0.85) {
          e.state = "slide";
          e.stateTimer = 0;
          e.slideBounced = false;
          e.vy = 0;
          e.facing = distToHero < 0 ? -1 : 1;
          if (typeof this.sfx.playIceSlide === "function") this.sfx.playIceSlide();
        }

        // Helper: find highest walkable floor at or below `yRef` at `px`
        const findSnowFloorBelow = (px, yRef) => {
          let best = !this.stage.noSurfaceGround && !this._isOverFloorGap(px) ? this.stage.groundY : null;
          if (best != null && best < yRef - 2) best = null;
          for (const s of this.stage.solids || []) {
            if (
              (s.style === "snow_ground" || s.style === "snow_vault_floor") &&
              px >= s.x - 1 &&
              px <= s.x + s.w + 1 &&
              s.y >= yRef - 2
            ) {
              if (best == null || s.y < best) best = s.y;
            }
          }
          return best;
        };

        // Helper: returns true if moving horizontally to `px` runs into an upward ledge, ice block, or arena wall
        const hitsUpwardLedgeOrWall = (px, dir) => {
          if (px < 18 || px > this.stage.portal.x - 36) return true;
          const tz = this.stage.templeZone;
          if (tz && px >= tz.x - 10 && px <= tz.x + tz.w + 10) return true;
          const bz = this.stage.bossZone;
          if (bz && Math.abs(e.y - (bz.y + bz.h)) < 56 && px >= bz.x - 10) return true;
          const probeX = px + dir * Math.max(4, e.w * 0.42);
          const eyTop = e.y - Math.max(6, e.h * 0.7);
          const eyLow = e.y - 2;
          for (const bw of this.stage.breakableWalls || []) {
            if (!bw.broken && probeX >= bw.x && probeX <= bw.x + bw.w && eyLow > bw.y && eyTop < bw.y + bw.h) {
              return true;
            }
          }
          for (const s of this.stage.solids || []) {
            // Upward step or solid wall higher than the penguin's feet!
            if (probeX >= s.x && probeX <= s.x + s.w && s.y < e.y - 2 && eyTop < s.y + s.h) {
              return true;
            }
          }
          return false;
        };

        if (e.state === "slide") {
          const dir = e.facing || -1;
          const nx = e.x + dir * e.speed * 2.35 * dt;
          const floorAtNext = findSnowFloorBelow(nx, e.y);
          const overDeepPit = floorAtNext == null || floorAtNext - e.y > 54;

          if (hitsUpwardLedgeOrWall(nx, dir)) {
            // Cannot ride UP a ledge: bounce back the opposite direction once, then stand back up!
            if (!e.slideBounced && e.stateTimer < 1.05) {
              e.slideBounced = true;
              e.facing = -dir;
              e.x += e.facing * 2;
              if (typeof this.sfx.playIceSlide === "function") this.sfx.playIceSlide();
            } else {
              e.state = "waddle";
              e.stateTimer = 0;
              e.vy = 0;
              e.homeX = e.x;
              e.homeY = e.y;
            }
          } else if (overDeepPit) {
            // Avoid sliding into bottomless pits or open vault holes
            e.state = "waddle";
            e.stateTimer = 0;
            e.vy = 0;
            e.homeX = e.x;
            e.homeY = e.y;
          } else {
            e.x = nx;
            if (floorAtNext > e.y + 0.5) {
              // Drop smoothly off the ledge while continuing the belly-slide toward Pip!
              e.vy = Math.min(240, (e.vy || 0) + 460 * dt);
              e.y += e.vy * dt;
              if (e.y >= floorAtNext) {
                e.y = floorAtNext;
                e.vy = 0;
                e.homeX = e.x;
                e.homeY = e.y;
              }
            } else {
              e.y = floorAtNext;
              e.vy = 0;
            }

            // Finish slide once duration expires and penguin is firmly on snow ground
            if (e.stateTimer >= 1.35 && e.vy === 0) {
              e.state = "waddle";
              e.stateTimer = 0;
              e.homeX = e.x;
              e.homeY = e.y;
            }
          }
        } else {
          if (!e.patrolDir) e.patrolDir = -1;
          const nx = e.x + e.patrolDir * e.speed * 0.75 * dt;
          if (Math.abs(nx - e.homeX) > (e.patrolRange || 24) || this._isBlockedForNormalMob(nx, e)) {
            e.patrolDir *= -1;
          } else {
            e.x = nx;
          }
          e.facing = e.patrolDir;
          e.y = this._getSupportYForEnemy(e.x, e.y);
        }
      } else if (e.kind === "frost_wisp") {
        e.stateTimer += dt;
        e.facing = distToHero < 0 ? -1 : 1;
        e.x = e.homeX + Math.sin(this.time * 1.5 + e.homeX * 0.1) * Math.min(28, e.patrolRange || 26);
        e.y = e.homeY + Math.sin(this.time * 2.4 + e.homeX) * 7;
        e.attackCooldown -= dt;
        if (absDist < 130 && Math.abs(h.y - e.y) < 58 && e.attackCooldown <= 0) {
          e.attackCooldown = 2.2;
          e.state = "cast";
          e.stateTimer = 0;
          const dx = h.x - e.x;
          const dy = h.y - 10 - (e.y - 8);
          const len = Math.max(1, Math.hypot(dx, dy));
          this.projectiles.push({
            fromHero: false,
            kind: "frost_bolt",
            x: e.x + e.facing * 6,
            y: e.y - 8,
            vx: (dx / len) * 92,
            vy: (dy / len) * 92,
            damage: e.attack - 2,
            life: 2.2,
          });
        } else if (e.stateTimer > 0.4) {
          e.state = "float";
        }
      } else if (e.kind === "glacier_ram") {
        e.stateTimer += dt;
        if (e.state === "paw") {
          e.facing = distToHero < 0 ? -1 : 1;
          if (e.stateTimer >= 0.45) {
            e.state = "charge";
            e.stateTimer = 0;
          }
        } else if (e.state === "charge") {
          const nx = e.x + e.facing * e.speed * 2.6 * dt;
          if (
            Math.abs(nx - e.homeX) > (e.patrolRange || 32) + 34 ||
            this._isBlockedForNormalMob(nx, e) ||
            e.stateTimer >= 0.95
          ) {
            e.state = "patrol";
            e.stateTimer = 0;
          } else {
            e.x = nx;
          }
        } else {
          if (absDist < 96 && Math.abs(h.y - e.y) < 28 && e.stateTimer >= 1.0) {
            e.state = "paw";
            e.stateTimer = 0;
            e.facing = distToHero < 0 ? -1 : 1;
          } else {
            if (!e.patrolDir) e.patrolDir = -1;
            const nx = e.x + e.patrolDir * e.speed * 0.75 * dt;
            if (Math.abs(nx - e.homeX) > (e.patrolRange || 28) || this._isBlockedForNormalMob(nx, e)) {
              e.patrolDir *= -1;
            } else {
              e.x = nx;
            }
            e.facing = e.patrolDir;
          }
        }
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "mine_skitter" || e.kind === "mine_miner" || e.kind === "mine_beetle") {
        e.stateTimer += dt;
        const aggro = absDist < 68 && Math.abs(h.y - e.y) < 34;
        e.state = aggro ? "attack" : "patrol";
        if (aggro) {
          e.facing = distToHero < 0 ? -1 : 1;
          const mult = e.kind === "mine_skitter" ? 1.45 : e.kind === "mine_beetle" ? 1.3 : 1.2;
          const nx = e.x + e.facing * e.speed * mult * dt;
          if (!this._isBlockedForNormalMob(nx, e)) e.x = nx;
        } else {
          if (!e.patrolDir) e.patrolDir = -1;
          const nx = e.x + e.patrolDir * e.speed * dt;
          if (Math.abs(nx - e.homeX) > (e.patrolRange || 36) || this._isBlockedForNormalMob(nx, e)) {
            e.patrolDir *= -1;
          } else {
            e.x = nx;
          }
          e.facing = e.patrolDir;
        }
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "mine_floater") {
        // Hovering cavern fungal jellyfish that gently bobs & puffs orange spore orbs!
        e.stateTimer += dt;
        e.facing = distToHero < 0 ? -1 : 1;
        e.x = e.homeX + Math.sin(this.time * 1.4 + e.homeX * 0.1) * Math.min(28, e.patrolRange || 26);
        e.y = e.homeY + Math.sin(this.time * 2.6 + e.homeX) * 8;
        e.attackCooldown -= dt;
        if (absDist < 120 && Math.abs(h.y - e.y) < 48 && e.attackCooldown <= 0) {
          e.attackCooldown = 2.35;
          e.state = "attack";
          const dx = h.x - e.x;
          const dy = h.y - 10 - (e.y - 8);
          const len = Math.max(1, Math.hypot(dx, dy));
          this.projectiles.push({
            fromHero: false,
            kind: "spore_orb",
            x: e.x,
            y: e.y - 8,
            vx: (dx / len) * 62,
            vy: (dy / len) * 62,
            damage: e.attack,
            life: 2.2,
          });
        } else if (e.attackCooldown < 1.9) {
          e.state = "patrol";
        }
      } else if (e.kind === "lava_crawler") {
        e.stateTimer += dt;
        const lunge = absDist < 60 && Math.abs(h.y - e.y) < 28;
        e.state = lunge ? "attack" : "patrol";
        if (lunge) {
          e.facing = distToHero < 0 ? -1 : 1;
          const nx = e.x + e.facing * e.speed * 1.45 * dt;
          if (!this._isBlockedForNormalMob(nx, e)) e.x = nx;
        } else {
          if (!e.patrolDir) e.patrolDir = -1;
          const nx = e.x + e.patrolDir * e.speed * dt;
          if (Math.abs(nx - e.homeX) > (e.patrolRange || 34) || this._isBlockedForNormalMob(nx, e)) {
            e.patrolDir *= -1;
          } else {
            e.x = nx;
          }
          e.facing = e.patrolDir;
        }
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "lava_slam") {
        e.stateTimer += dt;
        e.attackCooldown -= dt;
        if (absDist < 54 && Math.abs(h.y - e.y) < 32 && e.attackCooldown <= 0) {
          e.state = "attack";
          e.attackCooldown = 1.9;
          e.stateTimer = 0;
        } else if (e.state === "attack" && e.stateTimer > 0.55) {
          e.state = "patrol";
        }
        if (e.state !== "attack") {
          if (!e.patrolDir) e.patrolDir = -1;
          const nx = e.x + e.patrolDir * e.speed * dt;
          if (Math.abs(nx - e.homeX) > (e.patrolRange || 26) || this._isBlockedForNormalMob(nx, e)) {
            e.patrolDir *= -1;
          } else {
            e.x = nx;
          }
          e.facing = e.patrolDir;
        }
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "lava_hopper") {
        // Bounces high out of lava pools on a rhythmic arc!
        e.stateTimer += dt;
        const arc = Math.abs(Math.sin(e.stateTimer * 2.4));
        e.y = e.homeY - arc * 46;
        e.x = e.homeX + Math.sin(e.stateTimer * 1.2) * (e.patrolRange || 10);
        e.facing = distToHero < 0 ? -1 : 1;
        e.state = arc > 0.6 ? "attack" : "patrol";
      } else if (e.kind === "rock_ambush") {
        e.x = e.homeX;
        e.y = e.homeY;
        e.facing = distToHero < 0 ? -1 : 1;
        e.state = absDist < 62 && Math.abs(h.y - e.y) < 40 ? "attack" : "patrol";
      } else if (e.kind === "ranged_fire") {
        e.facing = distToHero < 0 ? -1 : 1;
        e.attackCooldown -= dt;
        if (absDist < 120 && e.attackCooldown <= 0) {
          e.attackCooldown = 2.1;
          e.state = "attack";
          if (typeof this.sfx.playFireball === "function") this.sfx.playFireball();
          this.projectiles.push({
            fromHero: false,
            kind: "fireball",
            x: e.x + e.facing * 8,
            y: e.y - 11,
            vx: e.facing * 64,
            vy: -78,
            damage: e.attack,
            life: 2.2,
          });
        } else if (e.attackCooldown < 1.7) {
          e.state = "patrol";
        }
        if (absDist > 52) {
          const nx = e.x + Math.sin(this.time * 1.8 + e.homeX) * e.speed * 0.4 * dt;
          if (!this._isBlockedForNormalMob(nx, e)) e.x = nx;
        }
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "shell_slider") {
        e.stateTimer += dt;
        if (e.state === "spin") {
          const nx = e.x + e.facing * e.speed * 2.1 * dt;
          if (this._isBlockedForNormalMob(nx, e) || Math.abs(nx - e.homeX) > (e.patrolRange || 34) + 18) {
            e.facing *= -1;
            e.state = "patrol";
            e.stateTimer = 0;
          } else {
            e.x = nx;
          }
          if (e.stateTimer > 1.35) {
            e.state = "patrol";
            e.stateTimer = 0;
          }
        } else {
          if (absDist < 76 && Math.abs(h.y - e.y) < 28 && e.stateTimer > 1.0) {
            e.facing = distToHero < 0 ? -1 : 1;
            e.state = "spin";
            e.stateTimer = 0;
          } else {
            if (!e.patrolDir) e.patrolDir = -1;
            const nx = e.x + e.patrolDir * e.speed * 0.75 * dt;
            if (Math.abs(nx - e.homeX) > (e.patrolRange || 30) || this._isBlockedForNormalMob(nx, e)) {
              e.patrolDir *= -1;
            } else {
              e.x = nx;
            }
            e.facing = e.patrolDir;
          }
        }
        e.y = this._getSupportYForEnemy(e.x, e.y);
      } else if (e.kind === "swim_chaser") {
        e.stateTimer += dt;
        const dyHero = h.y - e.y;
        const totalDist = Math.hypot(distToHero, dyHero);
        if (totalDist < 130) {
          e.facing = distToHero < 0 ? -1 : 1;
          e.state = totalDist < 36 ? "attack" : "patrol";
          const nx = e.x + (distToHero / Math.max(1, totalDist)) * e.speed * dt;
          const ny = e.y + (dyHero / Math.max(1, totalDist)) * (e.speed * 0.72) * dt;
          if (this._isWaterPointClear(nx, e.y, e.w / 2, e.h)) e.x = nx;
          if (this._isWaterPointClear(e.x, ny, e.w / 2, e.h)) e.y = ny;
        } else {
          const tx = e.homeX + Math.sin(e.stateTimer * 1.5) * e.patrolRange;
          const ty = e.homeY + Math.sin(e.stateTimer * 3.1) * 6;
          e.facing = tx >= e.x ? 1 : -1;
          if (this._isWaterPointClear(tx, ty, e.w / 2, e.h)) {
            e.x = tx;
            e.y = ty;
          }
        }
      } else if (e.kind === "swim_patrol") {
        e.stateTimer += dt;
        const nextX = e.homeX + Math.sin(e.stateTimer * 1.1) * e.patrolRange;
        const nextY = e.homeY + Math.sin(e.stateTimer * 2.4) * 5;
        e.facing = nextX >= e.x ? 1 : -1;
        e.state = absDist < 38 ? "attack" : "patrol";
        if (this._isWaterPointClear(nextX, nextY, e.w / 2, e.h)) {
          e.x = nextX;
          e.y = nextY;
        }
      } else if (e.kind === "swim_dasher") {
        e.stateTimer += dt;
        const dyAbs = Math.abs(h.y - e.y);
        if (absDist < 120 && dyAbs < 38) {
          e.facing = distToHero < 0 ? -1 : 1;
          e.state = "attack";
          const nx = e.x + e.facing * e.speed * 1.65 * dt;
          const ny = e.y + Math.sign(h.y - e.y) * Math.min(Math.abs(h.y - e.y), 24 * dt);
          if (this._isWaterPointClear(nx, e.y, e.w / 2, e.h)) e.x = nx;
          if (this._isWaterPointClear(e.x, ny, e.w / 2, e.h)) e.y = ny;
        } else {
          e.state = "patrol";
          const nx = e.homeX + Math.sin(e.stateTimer * 1.4) * e.patrolRange;
          const ny = e.homeY + Math.sin(e.stateTimer * 2.0) * 4;
          e.facing = nx >= e.x ? 1 : -1;
          if (this._isWaterPointClear(nx, ny, e.w / 2, e.h)) {
            e.x = nx;
            e.y = ny;
          }
        }
      } else if (e.kind === "swim_vertical") {
        e.stateTimer += dt;
        e.facing = distToHero < 0 ? -1 : 1;
        const nx = e.homeX + Math.sin(e.stateTimer * 0.9) * 10;
        const ny = e.homeY + Math.sin(e.stateTimer * 2.1) * (e.patrolRange || 18);
        if (this._isWaterPointClear(nx, ny, e.w / 2, e.h)) {
          e.x = nx;
          e.y = ny;
        }
      } else if (e.kind === "swim_puffer") {
        e.stateTimer += dt;
        if (e.state === "puffed") {
          e.w = 24;
          e.h = 24;
          e.puffTimer = Math.max(0, (e.puffTimer || 0) - dt);
          const bobY = e.y + Math.sin(e.stateTimer * 5) * 6 * dt;
          if (this._isWaterPointClear(e.x, bobY, 10, 22)) e.y = bobY;
          if (e.puffTimer <= 0) {
            e.state = "patrol";
            e.w = 16;
            e.h = 16;
          }
        } else {
          e.w = 16;
          e.h = 16;
          const dyHero = h.y - e.y;
          const totalDist = Math.hypot(distToHero, dyHero);
          if (totalDist < 165) {
            // Actively seek Pip out through the water!
            e.facing = distToHero < 0 ? -1 : 1;
            const nx = e.x + (distToHero / Math.max(1, totalDist)) * e.speed * dt;
            const ny = e.y + (dyHero / Math.max(1, totalDist)) * (e.speed * 0.85) * dt;
            if (this._isWaterPointClear(nx, e.y, 8, 16)) e.x = nx;
            if (this._isWaterPointClear(e.x, ny, 8, 16)) e.y = ny;
          } else {
            const tx = e.homeX + Math.sin(e.stateTimer * 1.1) * (e.patrolRange || 18);
            const ty = e.homeY + Math.sin(e.stateTimer * 2.2) * 5;
            e.facing = tx >= e.x ? 1 : -1;
            if (this._isWaterPointClear(tx, ty, 8, 16)) {
              e.x = tx;
              e.y = ty;
            }
          }
        }
      } else if (e.kind === "seafloor_crawler") {
        e.stateTimer += dt;
        if (!e.patrolDir) e.patrolDir = -1;
        const nextX = e.x + e.patrolDir * e.speed * dt;
        const outOfRange = Math.abs(nextX - e.homeX) > (e.patrolRange || 36);
        if (outOfRange || this._isBlockedForNormalMob(nextX, e)) {
          e.patrolDir *= -1;
        } else {
          e.x = nextX;
        }
        e.facing = e.patrolDir;
        e.y = e.homeY;
        e.state = absDist < 34 ? "attack" : "patrol";
      } else if (e.kind === "seafloor_chomper") {
        e.facing = distToHero < 0 ? -1 : 1;
        e.x = e.homeX;
        e.y = e.homeY;
        e.state = absDist < 48 && Math.abs(h.y - e.y) < 36 ? "attack" : "patrol";
      } else if (e.kind === "flying") {
        e.stateTimer += dt;
        e.facing = distToHero < 0 ? -1 : 1;
        e.x = e.homeX + Math.sin(e.stateTimer * 1.6) * e.patrolRange;
        e.y = e.homeY + Math.sin(e.stateTimer * 3.8) * 7;
      } else if (e.kind === "swooper") {
        e.facing = distToHero < 0 ? -1 : 1;
        if (e.state === "perch") {
          if (absDist < 115 && Math.abs(h.y - e.y) < 88) {
            e.state = "swoop";
            e.stateTimer = 0;
          }
        } else {
          e.stateTimer += dt;
          e.x = e.homeX + Math.sin(e.stateTimer * 2.1) * (e.patrolRange || 32);
          e.y = e.homeY + Math.sin(e.stateTimer * 3.0) * 14 + 6;
        }
      } else if (e.kind === "mimic") {
        e.facing = distToHero < 0 ? -1 : 1;
        if (e.state === "disguised") {
          if (absDist < 52 && Math.abs(h.y - e.y) < 28) {
            e.state = "attack";
            e.vy = -88;
            this._addPopup(e.x, e.y - 22, "MIMIC!", "#ffe082");
          }
        } else {
          const floorY = this._getSupportYForEnemy(e.x, e.y);
          e.aiTimer -= dt;
          if (e.y >= floorY && e.aiTimer <= 0) {
            e.vy = -96;
            e.vx = e.facing * e.speed * 1.45;
            e.aiTimer = 1.25;
          }
          e.vy += WORLD_CONFIG.gravity * dt;
          const nextX = e.x + e.vx * dt;
          if (!this._isBlockedForNormalMob(nextX, e)) {
            e.x = nextX;
          }
          e.y += e.vy * dt;
          const landY = this._getSupportYForEnemy(e.x, e.y);
          if (e.y >= landY) {
            e.y = landY;
            e.vy = 0;
            e.vx = 0;
          }
        }
      } else if (e.kind === "hopper") {
        const floorY = this._getSupportYForEnemy(e.x, e.y);
        e.aiTimer -= dt;
        if (e.y >= floorY && e.aiTimer <= 0) {
          e.vy = -100;
          e.vx = (distToHero < 0 ? -1 : 1) * e.speed * 1.4;
          e.aiTimer = 1.6;
          e.state = "attack";
        }
        e.vy += WORLD_CONFIG.gravity * dt;
        const nextX = e.x + e.vx * dt;
        if (!this._isBlockedForNormalMob(nextX, e)) {
          e.x = nextX;
        }
        e.y += e.vy * dt;
        const landY = this._getSupportYForEnemy(e.x, e.y);
        if (e.y >= landY) {
          e.y = landY;
          e.vy = 0;
          e.vx = 0;
          e.state = "patrol";
        }
      } else if (e.kind === "ranged_ground" || e.kind === "ranged_acid") {
        const isAcid = e.kind === "ranged_acid";
        e.facing = distToHero < 0 ? -1 : 1;
        e.attackCooldown -= dt;
        if (absDist < 130 && e.attackCooldown <= 0) {
          e.state = "attack";
          e.stateTimer = 0.38;
          e.attackCooldown = isAcid ? 2.15 : 2.4;
          this.projectiles.push({
            fromHero: false,
            kind: isAcid ? "acid" : "spore",
            x: e.x + e.facing * 9,
            y: e.y - 10,
            vx: e.facing * (isAcid ? 76 : 68),
            vy: isAcid ? -64 : 0,
            damage: e.attack,
            life: 2.1,
          });
        } else {
          if (e.stateTimer > 0) e.stateTimer -= dt;
          else e.state = "patrol";
          const nextX = e.x + e.facing * e.speed * 0.55 * dt;
          if (!this._isBlockedForNormalMob(nextX, e)) {
            e.x = nextX;
            e.y = this._getSupportYForEnemy(e.x, e.y);
          }
        }
      } else {
        e.facing = distToHero < 0 ? -1 : 1;
        const speedMul = absDist < 55 ? 1.25 : 0.85;
        e.state = absDist < 32 ? "attack" : "patrol";
        const nextX = e.x + e.facing * e.speed * speedMul * dt;
        if (!this._isBlockedForNormalMob(nextX, e)) {
          e.x = nextX;
          e.y = this._getSupportYForEnemy(e.x, e.y);
        }
      }

      // Hero contact check (disguised Mimic wakes first before dealing contact damage)
      if (e.kind === "mimic" && e.state === "disguised") continue;
      const hx1 = h.x - 5;
      const hx2 = h.x + 5;
      const hy1 = h.y - 15;
      const hy2 = h.y;
      const ex1 = e.x - e.w / 2 + 2;
      const ex2 = e.x + e.w / 2 - 2;
      const ey1 = e.y - e.h + 2;
      const ey2 = e.y;
      if (hx1 < ex2 && hx2 > ex1 && hy1 < ey2 && hy2 > ey1) {
        this._damageHero(e.attack, h.x < e.x ? -1 : 1);
      }
    }
  }

  _updateZapBarnacle(zap, dt, distToHero, absDist, arenaFloorY) {
    zap.stateTimer += dt;
    zap.facing = zap.wallMount === "right" ? -1 : distToHero < 0 ? -1 : 1;
    zap.x = zap.homeX;
    zap.y = arenaFloorY;
    if (zap.state !== "sway" && zap.state !== "charge" && zap.state !== "zap") {
      zap.state = "sway";
      zap.stateTimer = 0;
    }

    if (zap.wallMount === "right") {
      // Mounted above the right exit door: sway -> brief charge telegraph -> full-arena horizontal lightning beam!
      if (zap.state === "sway") {
        if (zap.stateTimer >= 1.45) {
          zap.state = "charge";
          zap.stateTimer = 0;
        }
      } else if (zap.state === "charge") {
        if (zap.stateTimer >= 0.65) {
          zap.state = "zap";
          zap.stateTimer = 0;
          if (typeof this.sfx.playElectricZap === "function") {
            this.sfx.playElectricZap();
          }
          this.shakeTimer = Math.max(this.shakeTimer || 0, 0.22);
        }
      } else if (zap.state === "zap") {
        // Horizontal lightning beam shoots ALL THE WAY across the Miniboss Sanctuary to the left wall!
        const beamLeft = zap.arenaMinX ?? zap.x - 240;
        const beamRight = zap.x - Math.round((zap.w || 40) / 2) + 4;
        const cy = zap.y - Math.round((zap.h || 46) / 2);
        const beamTop = cy - 16;
        const beamBottom = cy + 16;
        const h = this.hero;
        if (
          h.x + h.w / 2 > beamLeft &&
          h.x - h.w / 2 < beamRight &&
          h.y > beamTop &&
          h.y - h.h < beamBottom
        ) {
          this._damageHero(zap.attack, -1);
        }
        if (zap.stateTimer >= 0.9) {
          zap.state = "sway";
          zap.stateTimer = 0;
        }
      }
      return;
    }

    if (zap.state === "sway") {
      if (zap.stateTimer >= 1.75 && absDist < 235) {
        zap.state = "zap";
        zap.stateTimer = 0;
        zap.shotsFired = 0;
      }
    } else if (zap.state === "zap") {
      if (!zap.shotsFired && zap.stateTimer >= 0.42) {
        zap.shotsFired = 1;
        if (typeof this.sfx.playElectricZap === "function") {
          this.sfx.playElectricZap();
        }
        const aimAngle = Math.atan2(this.hero.y - 8 - (zap.y - 26), this.hero.x - zap.x);
        const spreads = [-0.26, 0, 0.26];
        for (const off of spreads) {
          const ang = aimAngle + off;
          const spd = 82;
          this.projectiles.push({
            fromHero: false,
            kind: "zap",
            x: zap.x,
            y: zap.y - 26,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            damage: zap.attack,
            life: 2.5,
          });
        }
      }
      if (zap.stateTimer >= 1.35) {
        zap.state = "sway";
        zap.stateTimer = 0;
      }
    }
  }

  _updateGulper(boss, dt, distToHero, absDist, arenaFloorY) {
    boss.stateTimer += dt;
    const baseY = arenaFloorY - 8 + Math.sin(this.time * 2.2) * 8;
    if (boss.state !== "loom" && boss.state !== "suction" && boss.state !== "charge") {
      boss.state = "loom";
      boss.stateTimer = 0;
    }

    if (boss.state === "loom") {
      boss.facing = distToHero < 0 ? -1 : 1;
      boss.y += (baseY - boss.y) * Math.min(1, dt * 4);
      const desiredX = this.hero.x + (distToHero < 0 ? 78 : -78);
      const clampedX = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX, desiredX));
      boss.x += Math.sign(clampedX - boss.x) * Math.min(Math.abs(clampedX - boss.x), boss.speed * dt);
      if (boss.stateTimer >= 2.1) {
        boss.cycle = (boss.cycle || 0) + 1;
        if (boss.cycle % 2 === 1) {
          boss.state = "suction";
          boss.suctionDir = boss.facing;
          this._addPopup(boss.x, boss.y - 46, "VORTEX SUCTION!", "#7ceeff");
        } else {
          boss.state = "charge";
          boss.chargeDir = boss.facing;
          this._addPopup(boss.x, boss.y - 46, "JAW RUSH!", "#ff9eb0");
        }
        boss.stateTimer = 0;
      }
    } else if (boss.state === "suction") {
      // Lock facing direction during suction so swimming behind Gulper escapes the vortex!
      const dir = boss.suctionDir || boss.facing || -1;
      boss.facing = dir;
      boss.y += (baseY - boss.y) * Math.min(1, dt * 3);

      // Pull Pip along an angled 2D vector toward Gulper's gaping mouth ONLY when in front (directly or slightly above/below)
      const mouthX = boss.x + dir * 16;
      const mouthY = boss.y - 17;
      const heroCx = this.hero.x;
      const heroCy = this.hero.y - 8;
      const forwardDist = (heroCx - mouthX) * dir;
      const verticalAbove = mouthY - heroCy; // > 0 when Pip is above the mouth
      const maxAbove = 34 + forwardDist * 0.3;
      const maxBelow = 24 + forwardDist * 0.18;

      if (
        forwardDist > 4 &&
        forwardDist < 185 &&
        verticalAbove <= maxAbove &&
        verticalAbove >= -maxBelow
      ) {
        const dx = mouthX - heroCx;
        const dy = mouthY - heroCy;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          const pullSpeed = 42;
          const nextHeroX = this.hero.x + (dx / dist) * pullSpeed * dt;
          const nextHeroY = this.hero.y + (dy / dist) * pullSpeed * dt;
          if (this._isWaterPointClear(nextHeroX, this.hero.y, this.hero.w / 2, this.hero.h)) {
            this.hero.x = nextHeroX;
          }
          if (this._isWaterPointClear(this.hero.x, nextHeroY, this.hero.w / 2, this.hero.h)) {
            this.hero.y = nextHeroY;
          }
        }
      }
      if (boss.stateTimer >= 1.85) {
        boss.state = "loom";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "charge") {
      const dir = boss.chargeDir || boss.facing || -1;
      boss.facing = dir;
      const lungeSpeed = boss.speed * 2.05;
      boss.x = Math.max(
        boss.arenaMinX,
        Math.min(boss.arenaMaxX, boss.x + dir * lungeSpeed * dt),
      );
      const targetY = Math.max(arenaFloorY - 96, Math.min(arenaFloorY, this.hero.y));
      boss.y += Math.sign(targetY - boss.y) * Math.min(Math.abs(targetY - boss.y), 38 * dt);
      if (boss.stateTimer >= 1.15) {
        boss.state = "loom";
        boss.stateTimer = 0;
      }
    }
  }

  _updateKingAcidSpitter(king, dt, distToHero, absDist, arenaFloorY) {
    king.stateTimer += dt;
    king.facing = distToHero < 0 ? -1 : 1;
    if (king.state !== "glide" && king.state !== "volley" && king.state !== "slam") {
      king.state = "glide";
      king.stateTimer = 0;
    }

    if (king.state === "glide") {
      king.y = arenaFloorY;
      const desiredX = this.hero.x + (distToHero < 0 ? 58 : -58);
      const clampedX = Math.max(king.arenaMinX, Math.min(king.arenaMaxX, desiredX));
      king.x += Math.sign(clampedX - king.x) * Math.min(Math.abs(clampedX - king.x), king.speed * dt);
      if (king.stateTimer >= 1.85 && absDist < 185) {
        king.state = "volley";
        king.stateTimer = 0;
        king.shotsFired = 0;
      }
    } else if (king.state === "volley") {
      king.y = arenaFloorY;
      const shotTimes = [0.32, 0.68, 1.04];
      while (king.shotsFired < shotTimes.length && king.stateTimer >= shotTimes[king.shotsFired]) {
        const idx = king.shotsFired;
        king.shotsFired += 1;
        this.projectiles.push({
          fromHero: false,
          kind: "acid",
          x: king.x + king.facing * 18,
          y: king.y - 18,
          vx: king.facing * (66 + idx * 18),
          vy: -68 - idx * 14,
          damage: king.attack,
          life: 2.2,
        });
      }
      if (king.stateTimer >= 1.55) {
        king.volleyCount = (king.volleyCount || 0) + 1;
        if (king.volleyCount % 2 === 0) {
          king.state = "slam";
          king.vy = -126;
          king.vx = king.facing * 42;
          this._addPopup(king.x, king.y - 40, "ROYAL LEAP!", "#86ff70");
        } else {
          king.state = "glide";
        }
        king.stateTimer = 0;
      }
    } else if (king.state === "slam") {
      king.vy += WORLD_CONFIG.gravity * dt;
      king.x = Math.max(king.arenaMinX, Math.min(king.arenaMaxX, king.x + king.vx * dt));
      king.y += king.vy * dt;
      if (king.y >= arenaFloorY) {
        king.y = arenaFloorY;
        king.vy = 0;
        king.vx = 0;
        this.shakeTimer = 0.22;
        king.state = "glide";
        king.stateTimer = 0;
      }
    }
  }

  /**
   * 3-Phase Recurring Miniboss AI for Wiggle Worm:
   * - Phase 1: Stalk + Haymaker Jab
   * - Phase 2 (+HP, +1 move): Adds True Boxing Uppercut launching a rising seismic wave
   * - Phase 3 (+HP, +1 move): Adds Spinning Wiggle Whirlwind across the arena!
   */
  _updateWiggleWorm(worm, dt, distToHero, absDist, arenaFloorY) {
    worm.stateTimer += dt;
    worm.y = arenaFloorY;
    const phase = worm.phase || 1;
    const minX = worm.arenaMinX ?? worm.homeX - 70;
    const maxX = worm.arenaMaxX ?? worm.homeX + 70;

    if (
      worm.state !== "stalk" &&
      worm.state !== "jab" &&
      worm.state !== "uppercut" &&
      worm.state !== "whirlwind"
    ) {
      worm.state = "stalk";
      worm.stateTimer = 0;
    }

    if (worm.state === "stalk") {
      worm.facing = distToHero < 0 ? -1 : 1;
      const moveSpd = worm.speed * (phase === 3 ? 1.25 : phase === 2 ? 1.12 : 1.0);
      worm.x = Math.max(minX, Math.min(maxX, worm.x + worm.facing * moveSpd * dt));

      const waitLimit = phase === 3 ? 0.95 : phase === 2 ? 1.15 : 1.3;
      if ((absDist < 42 && worm.stateTimer >= 0.55) || worm.stateTimer >= waitLimit) {
        worm.moveIdx = ((worm.moveIdx || 0) + 1) % phase;
        if (phase >= 3 && worm.moveIdx === 2) {
          worm.state = "whirlwind";
          worm.spinDir = worm.facing;
          this._addPopup(worm.x, worm.y - 34, "WIGGLE WHIRLWIND!", "#ff9b24");
        } else if (phase >= 2 && worm.moveIdx === 1) {
          worm.state = "uppercut";
          worm.waveFired = false;
          this._addPopup(worm.x, worm.y - 34, "SEISMIC UPPERCUT!", "#ffe28a");
        } else {
          worm.state = "jab";
          worm.jabDir = worm.facing;
          worm.punchSfxPlayed = false;
        }
        worm.stateTimer = 0;
      }
    } else if (worm.state === "jab") {
      if (!worm.punchSfxPlayed && worm.stateTimer >= 0.14) {
        worm.punchSfxPlayed = true;
        if (typeof this.sfx.playWormPunch === "function") this.sfx.playWormPunch();
      }
      if (worm.stateTimer >= 0.12 && worm.stateTimer <= 0.42) {
        const dir = worm.jabDir || worm.facing;
        worm.x = Math.max(minX, Math.min(maxX, worm.x + dir * worm.speed * 2.1 * dt));
      }
      if (worm.stateTimer >= 0.62) {
        worm.state = "stalk";
        worm.stateTimer = 0;
      }
    } else if (worm.state === "uppercut") {
      if (!worm.waveFired && worm.stateTimer >= 0.36) {
        worm.waveFired = true;
        this.shakeTimer = 0.22;
        if (typeof this.sfx.playWormPunch === "function") this.sfx.playWormPunch();
        this.projectiles.push({
          fromHero: false,
          kind: "seismic_wave",
          groundSkim: true,
          x: worm.x + worm.facing * 16,
          y: arenaFloorY - 2,
          vx: worm.facing * (phase >= 3 ? 116 : 98),
          vy: 0,
          damage: worm.attack,
          life: 2.0,
        });
      }
      if (worm.stateTimer >= 0.88) {
        worm.state = "stalk";
        worm.stateTimer = 0;
      }
    } else if (worm.state === "whirlwind") {
      const spd = worm.speed * 2.55;
      const nx = worm.x + (worm.spinDir || worm.facing) * spd * dt;
      if (nx <= minX) {
        worm.x = minX;
        worm.spinDir = 1;
      } else if (nx >= maxX) {
        worm.x = maxX;
        worm.spinDir = -1;
      } else {
        worm.x = nx;
      }
      worm.facing = worm.spinDir || worm.facing;
      if (worm.stateTimer >= 1.55) {
        worm.state = "stalk";
        worm.stateTimer = 0;
      }
    }
  }

  /**
   * Stage 5 Boss AI — The Squirrel God of Infection (4 distinct, rotating attacks!):
   * 1. Spore Broadsword Cleave (`cleave`): overhead raise -> wide glowing yellow arc that
   *    deals damage continuously for the entire duration the yellow arc is on screen!
   * 2. Infection Spore Volley (`volley`): charges blade tip and unleashes a multi-orb spore fan!
   * 3. Shadow Lance Dash (`dash`): telegraphed high-speed broadsword charge across the Boss Lair,
   *    dropping trailing spore sparks!
   * 4. Fungal Leap Slam (`leap_slam`): leaps high over Pip, plunges broadsword into the cavern floor,
   *    unleashing twin ground-skimming shockwaves + arcing infected spore bombs!
   */
  /**
   * Stage 6 Frozen Mountain Tunnel Miniboss — Frosthorn Yeti:
   * Rotates cleanly through 3 signature moves:
   * 1. Icicle Stomp: pounds the tunnel floor, shaking hanging tunnel icicles loose & firing twin ice waves!
   * 2. Boulder Roll: bowls a giant ground-skimming snowball across the tunnel!
   * 3. Frost Breath: unleashes a spread of sparkling frost bolts forward!
   */
  _updateFrosthornYeti(yeti, dt, distToHero, absDist, arenaFloorY) {
    yeti.stateTimer += dt;
    yeti.y = arenaFloorY;
    const minX = yeti.arenaMinX ?? yeti.homeX - 72;
    const maxX = yeti.arenaMaxX ?? yeti.homeX + 72;

    if (
      yeti.state !== "stalk" &&
      yeti.state !== "stomp" &&
      yeti.state !== "roll" &&
      yeti.state !== "breath"
    ) {
      yeti.state = "stalk";
      yeti.stateTimer = 0;
    }

    if (yeti.state === "stalk") {
      yeti.facing = distToHero < 0 ? -1 : 1;
      yeti.x = Math.max(minX, Math.min(maxX, yeti.x + yeti.facing * yeti.speed * dt));
      if (yeti.stateTimer >= 1.15) {
        const order = ["stomp", "roll", "breath"];
        const idx = (yeti.cycleIdx || 0) % order.length;
        yeti.cycleIdx = (idx + 1) % order.length;
        yeti.state = order[idx];
        yeti.stateTimer = 0;
        yeti.moveFired = false;
        if (yeti.state === "stomp") {
          this._addPopup(yeti.x, yeti.y - 38, "ICICLE STOMP!", "#8beeff");
        } else if (yeti.state === "roll") {
          this._addPopup(yeti.x, yeti.y - 38, "BOULDER ROLL!", "#f7fcff");
        } else {
          this._addPopup(yeti.x, yeti.y - 38, "FROST BREATH!", "#6cf7c8");
        }
      }
    } else if (yeti.state === "stomp") {
      if (!yeti.moveFired && yeti.stateTimer >= 0.42) {
        yeti.moveFired = true;
        this.shakeTimer = 0.35;
        if (typeof this.sfx.playYetiRoar === "function") this.sfx.playYetiRoar();
        // Shake all hanging tunnel icicles loose!
        for (const ic of this.stage.icicles || []) {
          if (ic.tunnelIcicle && ic.state === "hanging") {
            ic.state = "wiggling";
            ic.timer = 0.38;
          }
        }
        // Twin short ground ice waves
        for (const dir of [-1, 1]) {
          this.projectiles.push({
            fromHero: false,
            kind: "ice_wave",
            groundSkim: true,
            x: yeti.x + dir * 16,
            y: arenaFloorY - 2,
            vx: dir * 92,
            vy: 0,
            damage: yeti.attack - 2,
            life: 1.6,
          });
        }
      }
      if (yeti.stateTimer >= 0.95) {
        yeti.state = "stalk";
        yeti.stateTimer = 0;
      }
    } else if (yeti.state === "roll") {
      yeti.facing = distToHero < 0 ? -1 : 1;
      if (!yeti.moveFired && yeti.stateTimer >= 0.38) {
        yeti.moveFired = true;
        if (typeof this.sfx.playIceSlide === "function") this.sfx.playIceSlide();
        this.projectiles.push({
          fromHero: false,
          kind: "snowball",
          large: true,
          groundSkim: true,
          x: yeti.x + yeti.facing * 16,
          y: arenaFloorY - 6,
          vx: yeti.facing * 114,
          vy: 0,
          damage: yeti.attack,
          life: 2.2,
        });
      }
      if (yeti.stateTimer >= 0.85) {
        yeti.state = "stalk";
        yeti.stateTimer = 0;
      }
    } else if (yeti.state === "breath") {
      yeti.facing = distToHero < 0 ? -1 : 1;
      if (!yeti.moveFired && yeti.stateTimer >= 0.35) {
        yeti.moveFired = true;
        if (typeof this.sfx.playSnowGust === "function") this.sfx.playSnowGust();
        for (const angle of [-0.22, 0, 0.2]) {
          this.projectiles.push({
            fromHero: false,
            kind: "frost_bolt",
            x: yeti.x + yeti.facing * 14,
            y: arenaFloorY - 18,
            vx: yeti.facing * Math.cos(angle) * 98,
            vy: Math.sin(angle) * 98,
            damage: yeti.attack - 2,
            life: 1.8,
          });
        }
      }
      if (yeti.stateTimer >= 0.92) {
        yeti.state = "stalk";
        yeti.stateTimer = 0;
      }
    }
  }

  /**
   * Stage 6 Borealis Mountain Summit Boss — Borealis Frost Dragon:
   * Strictly rotates through 4 distinct attacks (enrages below 45% HP in BOREALIS FURY):
   * 1. Aurora Frost Breath: sweeping beam hitbox in front + piercing frost bolts!
   * 2. Glacier Swoop: takes flight across the summit dropping crystalline icicle spears!
   * 3. Icicle Barrage: hovers and summons 5 (7 enraged) icicle spears raining across the peak!
   * 4. Crystal Tail Slam: slams articulated crystal tail into the peak, firing twin ground ice waves!
   */
  _updateBorealisDragon(boss, dt, distToHero, absDist, arenaFloorY) {
    boss.stateTimer += dt;
    const minX = boss.arenaMinX ?? boss.homeX - 110;
    const maxX = boss.arenaMaxX ?? boss.homeX + 90;

    if (!boss.enraged && boss.hp > 0 && boss.hp <= boss.maxHp * 0.45) {
      boss.enraged = true;
      this.shakeTimer = 0.38;
      if (typeof this.sfx.playYetiRoar === "function") this.sfx.playYetiRoar();
      this._addPopup(boss.x, boss.y - 44, "BOREALIS FURY!", "#6cf7c8");
    }
    const pace = boss.enraged ? 1.24 : 1.0;

    if (
      boss.state !== "stalk" &&
      boss.state !== "breath" &&
      boss.state !== "swoop" &&
      boss.state !== "barrage" &&
      boss.state !== "slam"
    ) {
      boss.state = "stalk";
      boss.stateTimer = 0;
    }

    if (boss.state === "stalk") {
      boss.y += (arenaFloorY - boss.y) * Math.min(1, dt * 8);
      if (Math.abs(boss.y - arenaFloorY) < 1) boss.y = arenaFloorY;
      boss.facing = distToHero < 0 ? -1 : 1;
      boss.x = Math.max(minX, Math.min(maxX, boss.x + boss.facing * boss.speed * 0.78 * pace * dt));

      const readyTime = absDist < 62 ? 0.7 / pace : 1.05 / pace;
      if (boss.stateTimer >= readyTime) {
        const order = ["breath", "swoop", "barrage", "slam"];
        const idx = (boss.cycleIdx || 0) % order.length;
        boss.cycleIdx = (idx + 1) % order.length;
        const nextMove = order[idx];

        boss.state = nextMove;
        boss.stateTimer = 0;
        boss.moveFired = false;
        if (nextMove === "breath") {
          boss.breathDir = boss.facing;
          this._addPopup(boss.x, boss.y - 44, "AURORA BREATH!", "#6cf7c8");
        } else if (nextMove === "swoop") {
          boss.swoopDir = boss.facing;
          boss.swoopDropTimer = 0.18;
          this._addPopup(boss.x, boss.y - 44, "GLACIER SWOOP!", "#8beeff");
        } else if (nextMove === "barrage") {
          this._addPopup(boss.x, boss.y - 44, "ICICLE BARRAGE!", "#e0fbff");
        } else {
          this._addPopup(boss.x, boss.y - 44, "CRYSTAL TAIL SLAM!", "#b58cff");
        }
      }
    } else if (boss.state === "breath") {
      boss.y = arenaFloorY;
      const dir = boss.breathDir || boss.facing;
      boss.facing = dir;
      if (boss.stateTimer >= 0.42) {
        if (!boss.moveFired) {
          boss.moveFired = true;
          if (typeof this.sfx.playSnowGust === "function") this.sfx.playSnowGust();
          // Also fire 2 fast aurora frost bolts extending past the beam!
          for (const vy of [-14, 6]) {
            this.projectiles.push({
              fromHero: false,
              kind: "frost_bolt",
              x: boss.x + dir * 22,
              y: boss.y - 22,
              vx: dir * (boss.enraged ? 124 : 108),
              vy,
              damage: boss.attack - 2,
              life: 2.0,
            });
          }
        }
        // Continuous active beam hitbox while Aurora Breath is drawn (46px forward)!
        const h = this.hero;
        const halfW = (h.w || 10) / 2;
        const bx1 = dir > 0 ? boss.x + 12 : boss.x - 62;
        const bx2 = dir > 0 ? boss.x + 62 : boss.x - 12;
        const by1 = boss.y - 32;
        const by2 = boss.y - 10;
        if (h.x + halfW >= bx1 && h.x - halfW <= bx2 && h.y >= by1 && h.y - (h.h || 17) <= by2) {
          this._damageHero(boss.attack, dir);
        }
      }
      if (boss.stateTimer >= 1.05 / pace) {
        boss.state = "stalk";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "swoop") {
      // Lift skyward and swoop rapidly across the Borealis Summit, dropping icicle spears!
      const targetY = boss.stateTimer < 1.0 ? arenaFloorY - 34 : arenaFloorY;
      boss.y += (targetY - boss.y) * Math.min(1, dt * 7);
      if (boss.stateTimer >= 0.22 && boss.stateTimer <= 1.05) {
        const dir = boss.swoopDir || boss.facing;
        const nx = boss.x + dir * boss.speed * 2.9 * pace * dt;
        if (nx <= minX) {
          boss.x = minX;
          boss.swoopDir = 1;
          boss.facing = 1;
        } else if (nx >= maxX) {
          boss.x = maxX;
          boss.swoopDir = -1;
          boss.facing = -1;
        } else {
          boss.x = nx;
          boss.facing = dir;
        }
        boss.swoopDropTimer = (boss.swoopDropTimer || 0) - dt;
        if (boss.swoopDropTimer <= 0) {
          boss.swoopDropTimer = boss.enraged ? 0.22 : 0.28;
          if (typeof this.sfx.playIcicleCrack === "function") this.sfx.playIcicleCrack();
          this.projectiles.push({
            fromHero: false,
            kind: "icicle_spear",
            x: boss.x,
            y: boss.y - 8,
            vx: 0,
            vy: 96,
            gravity: 160,
            damage: boss.attack - 2,
            life: 1.8,
          });
        }
      }
      if (boss.stateTimer >= 1.32 / pace) {
        boss.y = arenaFloorY;
        boss.state = "stalk";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "barrage") {
      // Hover slightly and summon glowing icicle spears raining across the summit!
      boss.y += (arenaFloorY - 12 - boss.y) * Math.min(1, dt * 7);
      boss.facing = distToHero < 0 ? -1 : 1;
      if (!boss.moveFired && boss.stateTimer >= 0.36) {
        boss.moveFired = true;
        if (typeof this.sfx.playIceShatter === "function") this.sfx.playIceShatter();
        const count = boss.enraged ? 7 : 5;
        const span = Math.max(80, maxX - minX);
        for (let i = 0; i < count; i += 1) {
          const sx = minX + 10 + (span * i) / Math.max(1, count - 1);
          this.projectiles.push({
            fromHero: false,
            kind: "icicle_spear",
            x: sx,
            y: arenaFloorY - 74 - (i % 2) * 14,
            vx: 0,
            vy: 74,
            gravity: 145,
            damage: boss.attack - 1,
            life: 2.2,
          });
        }
      }
      if (boss.stateTimer >= 0.98 / pace) {
        boss.y = arenaFloorY;
        boss.state = "stalk";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "slam") {
      boss.y = arenaFloorY;
      boss.facing = distToHero < 0 ? -1 : 1;
      if (!boss.moveFired && boss.stateTimer >= 0.38) {
        boss.moveFired = true;
        this.shakeTimer = 0.42;
        if (typeof this.sfx.playYetiRoar === "function") this.sfx.playYetiRoar();
        else if (typeof this.sfx.playBossSlam === "function") this.sfx.playBossSlam();
        // Twin ground-skimming crystalline ice shockwaves racing left & right!
        for (const dir of [-1, 1]) {
          this.projectiles.push({
            fromHero: false,
            kind: "ice_wave",
            groundSkim: true,
            x: boss.x + dir * 18,
            y: arenaFloorY - 2,
            vx: dir * (boss.enraged ? 118 : 98),
            vy: 0,
            damage: boss.attack,
            life: 2.4,
          });
        }
      }
      if (boss.stateTimer >= 0.92 / pace) {
        boss.state = "stalk";
        boss.stateTimer = 0;
      }
    }
  }

  _updateSquirrelGod(boss, dt, distToHero, absDist, arenaFloorY) {
    boss.stateTimer += dt;
    if (boss.slamImpactTimer > 0) {
      boss.slamImpactTimer = Math.max(0, boss.slamImpactTimer - dt);
    }
    const minX = boss.arenaMinX ?? boss.homeX - 96;
    const maxX = boss.arenaMaxX ?? boss.homeX + 96;

    if (!boss.enraged && boss.hp > 0 && boss.hp <= boss.maxHp * 0.45) {
      boss.enraged = true;
      this.shakeTimer = 0.35;
      this._addPopup(boss.x, boss.y - 46, "INFECTED FURY!", "#ff9b24");
    }
    const pace = boss.enraged ? 1.25 : 1.0;

    if (
      boss.state !== "stalk" &&
      boss.state !== "cleave" &&
      boss.state !== "volley" &&
      boss.state !== "dash" &&
      boss.state !== "leap_slam"
    ) {
      boss.state = "stalk";
      boss.stateTimer = 0;
    }

    if (boss.state === "stalk") {
      boss.y = arenaFloorY;
      boss.facing = distToHero < 0 ? -1 : 1;
      boss.x = Math.max(minX, Math.min(maxX, boss.x + boss.facing * boss.speed * pace * dt));

      // Rotate cleanly through ALL 4 distinct attacks regardless of close vs far range!
      const readyTime = absDist < 54 ? 0.65 / pace : 1.05 / pace;
      if (boss.stateTimer >= readyTime) {
        const order = ["cleave", "volley", "dash", "leap_slam"];
        const idx = (boss.cycleIdx || 0) % order.length;
        boss.cycleIdx = (idx + 1) % order.length;
        const nextMove = order[idx];

        boss.state = nextMove;
        boss.stateTimer = 0;
        if (nextMove === "cleave") {
          boss.cleaveDir = boss.facing;
          boss.cleaveSfxDone = false;
          this._addPopup(boss.x, boss.y - 44, "SPORE CLEAVE!", "#fff5b8");
        } else if (nextMove === "volley") {
          boss.volleyWavesFired = 0;
          this._addPopup(boss.x, boss.y - 44, "SPORE VOLLEY!", "#ffe28a");
        } else if (nextMove === "dash") {
          boss.dashDir = boss.facing;
          boss.dashDropTimer = 0;
          this._addPopup(boss.x, boss.y - 44, "SHADOW LANCE!", "#ff9b24");
        } else if (nextMove === "leap_slam") {
          boss.vy = -195;
          boss.slamTargetX = Math.max(minX + 12, Math.min(maxX - 12, this.hero.x));
          boss.slamLanded = false;
          boss.slamImpactTimer = 0;
          this._addPopup(boss.x, boss.y - 44, "SPORE SLAM!", "#ff9b24");
        }
      }
    } else if (boss.state === "cleave") {
      boss.y = arenaFloorY;
      const dir = boss.cleaveDir || boss.facing;
      // Overhead broadsword raise (0..0.42s) -> active glowing yellow cleave arc (0.42..0.92s)!
      if (boss.stateTimer >= 0.42) {
        if (!boss.cleaveSfxDone) {
          boss.cleaveSfxDone = true;
          this.shakeTimer = 0.25;
          this.sfx.playSword();
          // Also sends a short ground spore burst wave on enraged cleaves!
          if (boss.enraged) {
            this.projectiles.push({
              fromHero: false,
              kind: "spore_orb",
              x: boss.x + dir * 24,
              y: arenaFloorY - 10,
              vx: dir * 112,
              vy: 0,
              damage: boss.attack,
              life: 1.8,
            });
          }
        }
        // CONTINUOUS hitbox for the ENTIRE time the yellow cleave arc is visible on screen!
        // Matches the drawn arc (extends 48px in front of boss, from y - 48 down to y)!
        const h = this.hero;
        const heroHalfW = (h.w || 10) / 2;
        const heroH = h.h || 17;
        const arcMinX = dir > 0 ? boss.x - 4 : boss.x - 48;
        const arcMaxX = dir > 0 ? boss.x + 48 : boss.x + 4;
        const arcTopY = boss.y - 48;
        const arcBotY = boss.y + 2;
        if (
          h.x + heroHalfW >= arcMinX &&
          h.x - heroHalfW <= arcMaxX &&
          h.y >= arcTopY &&
          h.y - heroH <= arcBotY
        ) {
          this._damageHero(boss.attack + 2, dir);
        }
      }
      if (boss.stateTimer >= 0.42 && boss.stateTimer <= 0.68) {
        boss.x = Math.max(minX, Math.min(maxX, boss.x + dir * boss.speed * 1.45 * dt));
      }
      if (boss.stateTimer >= 0.92 / pace) {
        boss.state = "stalk";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "volley") {
      boss.y = arenaFloorY;
      boss.facing = distToHero < 0 ? -1 : 1;
      const fireTimes = boss.enraged ? [0.32, 0.68] : [0.34];
      while (
        (boss.volleyWavesFired || 0) < fireTimes.length &&
        boss.stateTimer >= fireTimes[boss.volleyWavesFired || 0]
      ) {
        const wave = boss.volleyWavesFired || 0;
        boss.volleyWavesFired = wave + 1;
        if (typeof this.sfx.playFireball === "function") this.sfx.playFireball();
        const angles = wave === 0 ? [-0.36, -0.14, 0.06, 0.24] : [-0.26, 0, 0.22];
        const spd = boss.enraged ? 108 : 94;
        for (const a of angles) {
          this.projectiles.push({
            fromHero: false,
            kind: "spore_orb",
            x: boss.x + boss.facing * 22,
            y: boss.y - 18,
            vx: boss.facing * Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            damage: boss.attack,
            life: 2.3,
          });
        }
      }
      if (boss.stateTimer >= (boss.enraged ? 1.08 : 0.95) / pace) {
        boss.state = "stalk";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "dash") {
      boss.y = arenaFloorY;
      if (boss.stateTimer >= 0.28 && boss.stateTimer <= 0.95) {
        const dir = boss.dashDir || boss.facing;
        const nx = boss.x + dir * boss.speed * 3.1 * pace * dt;
        if (nx <= minX) {
          boss.x = minX;
          boss.dashDir = 1;
          boss.facing = 1;
        } else if (nx >= maxX) {
          boss.x = maxX;
          boss.dashDir = -1;
          boss.facing = -1;
        } else {
          boss.x = nx;
          boss.facing = dir;
        }
        // Leave trailing glowing spore embers behind the Shadow Lance charge!
        boss.dashDropTimer = (boss.dashDropTimer || 0) - dt;
        if (boss.dashDropTimer <= 0) {
          boss.dashDropTimer = 0.2;
          this.projectiles.push({
            fromHero: false,
            kind: "spore_orb",
            x: boss.x - dir * 10,
            y: arenaFloorY - 12,
            vx: -dir * 18,
            vy: -56,
            gravity: 165,
            damage: boss.attack - 2,
            life: 1.5,
          });
        }
      }
      if (boss.stateTimer >= 1.12 / pace) {
        boss.state = "stalk";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "leap_slam") {
      if (!boss.slamLanded) {
        // Leap high above the Boss Lair while tracking horizontally over Pip!
        const dxTarget = (boss.slamTargetX ?? this.hero.x) - boss.x;
        boss.x = Math.max(minX, Math.min(maxX, boss.x + Math.sign(dxTarget) * Math.min(Math.abs(dxTarget), 120 * dt)));
        boss.vy += 420 * dt;
        boss.y += boss.vy * dt;
        if (boss.y >= arenaFloorY) {
          boss.y = arenaFloorY;
          boss.vy = 0;
          boss.slamLanded = true;
          boss.slamImpactTimer = 0.35;
          boss.stateTimer = 0;
          this.shakeTimer = 0.4;
          if (typeof this.sfx.playBossSlam === "function") this.sfx.playBossSlam();
          else this.sfx.playSword();

          // Twin ground-skimming shockwaves racing LEFT and RIGHT across the Boss Lair!
          for (const dir of [-1, 1]) {
            this.projectiles.push({
              fromHero: false,
              kind: "seismic_wave",
              groundSkim: true,
              x: boss.x + dir * 14,
              y: arenaFloorY - 2,
              vx: dir * (boss.enraged ? 114 : 96),
              vy: 0,
              damage: boss.attack,
              life: 2.2,
            });
          }
          // 3 arcing infected spore bombs bursting outward from impact!
          for (const vx of [-58, 0, 58]) {
            this.projectiles.push({
              fromHero: false,
              kind: "spore_orb",
              x: boss.x,
              y: arenaFloorY - 14,
              vx,
              vy: -118,
              gravity: 210,
              damage: boss.attack - 1,
              life: 2.0,
            });
          }
        }
      } else {
        boss.y = arenaFloorY;
        if (boss.stateTimer >= 0.48 / pace) {
          boss.state = "stalk";
          boss.stateTimer = 0;
        }
      }
    }
  }

  _updateSausageAssassin(boss, dt, distToHero, absDist, arenaFloorY) {
    boss.stateTimer += dt;
    boss.facing = distToHero < 0 ? -1 : 1;
    boss.y = arenaFloorY;
    const speedBoost = boss.enraged ? 1.28 : 1.0;

    if (boss.state !== "strut" && boss.state !== "slash" && boss.state !== "throw") {
      boss.state = "strut";
      boss.stateTimer = 0;
    }

    if (boss.state === "strut") {
      boss.x += boss.facing * boss.speed * speedBoost * dt;
      boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX, boss.x));
      if (absDist < 54 && boss.stateTimer >= 0.75) {
        boss.state = "slash";
        boss.stateTimer = 0;
        boss.lungeDir = boss.facing;
      } else if (boss.stateTimer >= (boss.enraged ? 1.55 : 2.15)) {
        boss.state = "throw";
        boss.stateTimer = 0;
        boss.cleaverThrown = false;
      }
    } else if (boss.state === "slash") {
      if (boss.stateTimer >= 0.24 && boss.stateTimer <= 0.72) {
        boss.x += (boss.lungeDir || boss.facing) * boss.speed * 2.15 * speedBoost * dt;
        boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX, boss.x));
      }
      if (boss.stateTimer >= 0.95) {
        boss.state = "strut";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "throw") {
      if (!boss.cleaverThrown && boss.stateTimer >= 0.36) {
        boss.cleaverThrown = true;
        const speed = boss.enraged ? 112 : 96;
        const spread = boss.enraged ? [-16, 0] : [0];
        for (const vy of spread) {
          this.projectiles.push({
            fromHero: false,
            kind: "cleaver",
            x: boss.x + boss.facing * 16,
            y: boss.y - 24,
            vx: boss.facing * speed,
            vy,
            damage: boss.attack,
            life: 2.3,
          });
        }
      }
      if (boss.stateTimer >= (boss.enraged ? 0.9 : 1.15)) {
        boss.state = "strut";
        boss.stateTimer = 0;
      }
    }
  }

  _updateLostRobot(bot, dt, distToHero, absDist, groundY) {
    bot.stateTimer += dt;
    bot.facing = distToHero < 0 ? -1 : 1;

    if (bot.state === "hover") {
      bot.y = groundY - 22 + Math.sin(this.time * 4) * 3;
      const desiredX = this.hero.x + (distToHero < 0 ? 54 : -54);
      const clampedX = Math.max(bot.arenaMinX, Math.min(bot.arenaMaxX, desiredX));
      bot.x += Math.sign(clampedX - bot.x) * Math.min(Math.abs(clampedX - bot.x), bot.speed * dt);
      if (bot.stateTimer >= 1.9 && absDist < 155) {
        bot.state = "blast";
        bot.stateTimer = 0;
        bot.shotFired = false;
      }
    } else if (bot.state === "blast") {
      bot.y = groundY - 20 + Math.sin(this.time * 5) * 2;
      if (!bot.shotFired && bot.stateTimer >= 0.45) {
        bot.shotFired = true;
        this.projectiles.push({
          fromHero: false,
          kind: "plasma",
          x: bot.x + bot.facing * 14,
          y: bot.y - 12,
          vx: bot.facing * 96,
          vy: 0,
          damage: bot.attack,
          life: 1.9,
        });
      }
      if (bot.stateTimer >= 1.05) {
        bot.blastCount = (bot.blastCount || 0) + 1;
        if (bot.blastCount % 2 === 0) {
          bot.state = "glitch";
          this._addPopup(bot.x, bot.y - 32, "SPUTTERING!", "#fff580");
        } else {
          bot.state = "hover";
        }
        bot.stateTimer = 0;
      }
    } else if (bot.state === "glitch") {
      bot.y = Math.min(groundY, bot.y + 42 * dt);
      if (bot.stateTimer >= 2.3) {
        bot.state = "hover";
        bot.stateTimer = 0;
      }
    }
  }

  _updateGrasslandBoss(boss, dt, distToHero, absDist, arenaFloorY) {
    boss.stateTimer += dt;
    boss.facing = distToHero < 0 ? -1 : 1;
    boss.y = arenaFloorY;

    if (boss.state === "normal") {
      boss.x += boss.facing * boss.speed * 0.78 * dt;
      boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX, boss.x));
      if (boss.stateTimer >= 2.6) {
        boss.state = "attack";
        boss.stateTimer = 0;
        boss.volleyFired = false;
      }
    } else if (boss.state === "attack") {
      if (!boss.volleyFired && boss.stateTimer >= 0.55) {
        boss.volleyFired = true;
        const angles = [-0.28, 0, 0.24];
        for (const a of angles) {
          const speed = 84;
          this.projectiles.push({
            fromHero: false,
            kind: "crystal",
            x: boss.x + boss.facing * 12,
            y: boss.y - 20,
            vx: boss.facing * Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            damage: boss.attack,
            life: 2.2,
          });
        }
      }
      if (boss.stateTimer >= 2.0) {
        boss.state = "defense";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "defense") {
      if (boss.stateTimer >= 2.1) {
        boss.state = "normal";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "final") {
      boss.x += boss.facing * boss.speed * 0.62 * dt;
      boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX, boss.x));
      boss.attackCooldown -= dt;
      if (boss.attackCooldown <= 0 && absDist < 190) {
        boss.attackCooldown = 1.65;
        this.projectiles.push({
          fromHero: false,
          kind: "crystal",
          x: boss.x + boss.facing * 14,
          y: boss.y - 24,
          vx: boss.facing * 92,
          vy: 0,
          damage: boss.attack,
          life: 2.0,
        });
      }
    }
  }

  /** Stage 4 Miniboss: Bigback Lava Worm slithers and charges across the central island! */
  _updateBigbackLavaWorm(worm, dt, distToHero, absDist, arenaFloorY) {
    worm.stateTimer += dt;
    worm.y = arenaFloorY;
    const minX = worm.arenaMinX ?? worm.homeX - 48;
    const maxX = worm.arenaMaxX ?? worm.homeX + 48;

    if (worm.state === "charge") {
      const nextX = worm.x + worm.facing * worm.speed * 1.95 * dt;
      if (nextX <= minX || nextX >= maxX || worm.stateTimer >= 1.15) {
        worm.x = Math.max(minX, Math.min(maxX, nextX));
        worm.state = "slither";
        worm.stateTimer = 0;
        worm.facing = distToHero < 0 ? -1 : 1;
      } else {
        worm.x = nextX;
      }
    } else {
      worm.facing = distToHero < 0 ? -1 : 1;
      const nx = worm.x + worm.facing * worm.speed * 0.65 * dt;
      worm.x = Math.max(minX, Math.min(maxX, nx));
      if (worm.stateTimer >= 1.85 && absDist < 140) {
        worm.state = "charge";
        worm.stateTimer = 0;
        worm.facing = distToHero < 0 ? -1 : 1;
        this.shakeTimer = 0.14;
        if (typeof this.sfx.playLavaSplash === "function") this.sfx.playLavaSplash();
        this._addPopup(worm.x, worm.y - 26, "CHARGE!", "#ffca3a");
      }
    }
  }

  /** Stage 4 Boss: Big Rock cycles through Quake Eruption, Magma Boulder Barrage, and Magma Fist Rush! */
  _updateBigRock(boss, dt, distToHero, absDist, arenaFloorY) {
    boss.stateTimer += dt;
    boss.y = arenaFloorY;
    const minX = boss.arenaMinX ?? boss.homeX - 64;
    const maxX = boss.arenaMaxX ?? boss.homeX + 64;
    const enraged = boss.hp <= boss.maxHp * 0.55;

    if (boss.state === "normal") {
      boss.facing = distToHero < 0 ? -1 : 1;
      const moveSpeed = boss.speed * (enraged ? 1.45 : 1.15);
      boss.x = Math.max(minX, Math.min(maxX, boss.x + boss.facing * moveSpeed * dt));
      if (boss.stateTimer >= (enraged ? 0.78 : 1.15)) {
        const cycle = ["windup", "toss", "charge_prep"];
        boss.patternIdx = ((boss.patternIdx ?? -1) + 1) % cycle.length;
        boss.state = cycle[boss.patternIdx];
        boss.stateTimer = 0;
        boss.actionFired = false;
        if (boss.state === "windup") {
          this._addPopup(boss.x, boss.y - 42, "QUAKE ERUPTION!", "#ffca3a");
        } else if (boss.state === "charge_prep") {
          boss.chargeDir = distToHero < 0 ? -1 : 1;
          boss.facing = boss.chargeDir;
          this._addPopup(boss.x, boss.y - 42, "MAGMA RUSH!", "#ff7a45");
        } else if (boss.state === "toss") {
          this._addPopup(boss.x, boss.y - 42, "BOULDER BARRAGE!", "#ffca3a");
        }
      }
    } else if (boss.state === "windup") {
      boss.facing = distToHero < 0 ? -1 : 1;
      if (boss.stateTimer >= (enraged ? 0.42 : 0.54)) {
        boss.state = "slam";
        boss.stateTimer = 0;
        this.shakeTimer = 0.38;
        if (typeof this.sfx.playBossSlam === "function") {
          this.sfx.playBossSlam();
        } else {
          this.sfx.playBossFall();
        }
        // 1. Fast ground-hugging quake shockwaves left & right!
        for (const dir of [-1, 1]) {
          this.projectiles.push({
            fromHero: false,
            kind: "quake_wave",
            x: boss.x + dir * 18,
            y: arenaFloorY - 3,
            vx: dir * (enraged ? 142 : 115),
            vy: 0,
            damage: boss.attack,
            life: 2.2,
            groundSkim: true,
          });
        }
        // 2. Erupting fan of high-arcing magma boulders raining across the arena (keeps platform campers moving!)
        const fanSpeeds = enraged ? [-86, -34, 34, 86] : [-68, 0, 68];
        for (const vx of fanSpeeds) {
          this.projectiles.push({
            fromHero: false,
            kind: "lava_boulder",
            x: boss.x,
            y: boss.y - 34,
            vx,
            vy: enraged ? -156 : -144,
            damage: boss.attack - 2,
            life: 2.8,
          });
        }
      }
    } else if (boss.state === "slam") {
      if (boss.stateTimer >= (enraged ? 0.36 : 0.44)) {
        boss.state = "normal";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "toss") {
      boss.facing = distToHero < 0 ? -1 : 1;
      if (!boss.actionFired && boss.stateTimer >= 0.28) {
        boss.actionFired = true;
        if (typeof this.sfx.playFireball === "function") this.sfx.playFireball();
        // Multi-arc magma boulder spread covering short, mid, and far ranges!
        const arcs = enraged
          ? [
              { vx: 54, vy: -112 },
              { vx: 88, vy: -124 },
              { vx: 122, vy: -108 },
              { vx: 148, vy: -92 },
            ]
          : [
              { vx: 60, vy: -112 },
              { vx: 98, vy: -122 },
              { vx: 132, vy: -98 },
            ];
        for (const arc of arcs) {
          this.projectiles.push({
            fromHero: false,
            kind: "lava_boulder",
            x: boss.x + boss.facing * 20,
            y: boss.y - 24,
            vx: boss.facing * arc.vx,
            vy: arc.vy,
            damage: boss.attack,
            life: 2.8,
          });
        }
      }
      if (boss.stateTimer >= (enraged ? 0.65 : 0.8)) {
        boss.state = "normal";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "charge_prep") {
      boss.facing = boss.chargeDir || (distToHero < 0 ? -1 : 1);
      if (boss.stateTimer >= (enraged ? 0.3 : 0.4)) {
        boss.state = "charge";
        boss.stateTimer = 0;
        if (typeof this.sfx.playLavaSplash === "function") this.sfx.playLavaSplash();
      }
    } else if (boss.state === "charge") {
      const dir = boss.chargeDir || boss.facing || -1;
      const rushSpeed = boss.speed * (enraged ? 3.5 : 3.0);
      const nextX = boss.x + dir * rushSpeed * dt;
      const hitWall = nextX <= minX || nextX >= maxX;
      boss.x = Math.max(minX, Math.min(maxX, nextX));
      if (hitWall || boss.stateTimer >= 0.85) {
        this.shakeTimer = 0.25;
        if (typeof this.sfx.playRockShatter === "function") this.sfx.playRockShatter();
        // Fireball splash when Big Rock brakes / slams into the arena edge!
        for (const fdir of [-1, 1]) {
          this.projectiles.push({
            fromHero: false,
            kind: "fireball",
            x: boss.x + fdir * 14,
            y: boss.y - 16,
            vx: fdir * (enraged ? 82 : 68),
            vy: -94,
            damage: boss.attack - 2,
            life: 2.0,
          });
        }
        boss.state = "normal";
        boss.stateTimer = 0;
      }
    }
  }

  /** Stage 7 Miniboss: Snapping Turtle inside Moss-Block Ruins (Lumber -> Beak Snap / Bog Volley / Shell Slide!). */
  _updateSnappingTurtle(mb, dt, distToHero, absDist, arenaFloorY) {
    mb.stateTimer += dt;
    mb.y = arenaFloorY;
    const minX = mb.arenaMinX ?? mb.homeX - 96;
    const maxX = mb.arenaMaxX ?? mb.homeX + 54;
    const h = this.hero;
    const heroElevated = h.y < arenaFloorY - 12;

    if (mb.state !== "lumber" && mb.state !== "snap" && mb.state !== "spit" && mb.state !== "shell") {
      mb.state = "lumber";
      mb.stateTimer = 0;
    }

    if (mb.state === "lumber") {
      mb.facing = distToHero < 0 ? -1 : 1;
      if (absDist > 26) {
        mb.x = Math.max(minX, Math.min(maxX, mb.x + mb.facing * mb.speed * dt));
      }
      const lumberWait = heroElevated ? 0.88 : 1.22;
      if (mb.stateTimer >= lumberWait) {
        mb.attackIndex = (mb.attackIndex || 0) + 1;
        mb.stateTimer = 0;
        mb.snapHitDone = false;
        mb.spitFired = false;
        const cycle = mb.attackIndex % 3;
        if (heroElevated && (mb.consecutiveSpits || 0) < 2) {
          // Punish platform campers directly with an aimed Bog Volley!
          mb.state = "spit";
          mb.consecutiveSpits = (mb.consecutiveSpits || 0) + 1;
          if (typeof this.sfx.playTurtleSnap === "function") this.sfx.playTurtleSnap();
          this._addPopup(mb.x, mb.y - 30, "BOG VOLLEY!", "#a9ff68");
        } else if (cycle === 1 && absDist < 84 && !heroElevated) {
          mb.state = "snap";
          mb.consecutiveSpits = 0;
          if (typeof this.sfx.playTurtleSnap === "function") this.sfx.playTurtleSnap();
          this._addPopup(mb.x, mb.y - 30, "BEAK SNAP!", "#a9ff68");
        } else if (cycle === 2) {
          mb.state = "spit";
          mb.consecutiveSpits = (mb.consecutiveSpits || 0) + 1;
          if (typeof this.sfx.playTurtleSnap === "function") this.sfx.playTurtleSnap();
          this._addPopup(mb.x, mb.y - 30, "BOG VOLLEY!", "#a9ff68");
        } else {
          mb.state = "shell";
          mb.consecutiveSpits = 0;
          mb.chargeDir = distToHero < 0 ? -1 : 1;
          mb.facing = mb.chargeDir;
          this._addPopup(mb.x, mb.y - 30, "SHELL SLIDE!", "#ffe07a");
        }
      }
    } else if (mb.state === "spit") {
      // Aimed 3-glob Swamp Bog Volley that reaches high onto BOTH floating platforms!
      mb.facing = distToHero < 0 ? -1 : 1;
      if (!mb.spitFired && mb.stateTimer >= 0.34) {
        mb.spitFired = true;
        if (typeof this.sfx.playMudSquelch === "function") this.sfx.playMudSquelch();
        const mouthX = mb.x + mb.facing * 16;
        const mouthY = mb.y - 19;
        const dx = h.x - mouthX;
        const dy = h.y - 9 - mouthY;
        const len = Math.max(1, Math.hypot(dx, dy));
        const aimVx = (dx / len) * 116;
        const aimVy = (dy / len) * 116;

        // 1. Direct aimed shot straight at Pip's current position (hits platform campers head-on!)
        this.projectiles.push({
          fromHero: false,
          kind: "mud_glob",
          x: mouthX,
          y: mouthY,
          vx: aimVx,
          vy: aimVy,
          gravity: 38,
          damage: mb.attack - 2,
          life: 2.3,
        });
        // 2. Higher lobbed arc catching jumps above the platform!
        this.projectiles.push({
          fromHero: false,
          kind: "mud_glob",
          x: mouthX,
          y: mouthY - 2,
          vx: aimVx * 0.92,
          vy: aimVy - 48,
          gravity: 135,
          damage: mb.attack - 2,
          life: 2.4,
        });
        // 3. Slightly wider sweeping arc across the platform lip / floor!
        this.projectiles.push({
          fromHero: false,
          kind: "mud_glob",
          x: mouthX,
          y: mouthY,
          vx: aimVx * 0.72 + mb.facing * 18,
          vy: aimVy - 24,
          gravity: 105,
          damage: mb.attack - 2,
          life: 2.4,
        });
      }
      if (mb.stateTimer >= 0.88) {
        mb.state = "lumber";
        mb.stateTimer = 0;
      }
    } else if (mb.state === "snap") {
      // Extend neck forward & snap hinged beak!
      if (mb.stateTimer >= 0.25 && mb.stateTimer <= 0.65) {
        mb.x = Math.max(minX, Math.min(maxX, mb.x + mb.facing * mb.speed * 1.15 * dt));
        const reachX1 = mb.facing > 0 ? mb.x + 8 : mb.x - 34;
        const reachX2 = mb.facing > 0 ? mb.x + 34 : mb.x - 8;
        if (
          !mb.snapHitDone &&
          h.x + 5 >= reachX1 &&
          h.x - 5 <= reachX2 &&
          h.y > mb.y - 24 &&
          h.y - h.h < mb.y
        ) {
          mb.snapHitDone = true;
          this._damageHero(mb.attack, mb.facing);
        }
      }
      if (mb.stateTimer >= 0.92) {
        mb.state = "lumber";
        mb.stateTimer = 0;
      }
    } else if (mb.state === "shell") {
      const dir = mb.chargeDir || mb.facing || -1;
      const nx = mb.x + dir * mb.speed * 3.1 * dt;
      if (nx <= minX || nx >= maxX) {
        mb.x = Math.max(minX, Math.min(maxX, nx));
        mb.chargeDir = -dir;
        mb.facing = mb.chargeDir;
        this.shakeTimer = Math.max(this.shakeTimer || 0, 0.16);
        if (typeof this.sfx.playTurtleSnap === "function") this.sfx.playTurtleSnap();
        // Wall-impact launches 2 upward mud-splash globs threatening the elevated platforms!
        for (const arc of [
          { vx: mb.chargeDir * 56, vy: -116 },
          { vx: mb.chargeDir * 98, vy: -96 },
        ]) {
          this.projectiles.push({
            fromHero: false,
            kind: "mud_glob",
            x: mb.x + mb.chargeDir * 8,
            y: mb.y - 12,
            vx: arc.vx,
            vy: arc.vy,
            gravity: 155,
            damage: mb.attack - 3,
            life: 2.2,
          });
        }
      } else {
        mb.x = nx;
      }
      if (mb.stateTimer >= 1.45) {
        mb.state = "lumber";
        mb.stateTimer = 0;
      }
    }
  }

  /** Stage 7 Boss: Chad Frog (Fire Arrows ONLY! Rotates Tongue Whip, Gap-Closing Belly-Flop, & Toxic Bubble Volley!). */
  _updateChadFrog(boss, dt, distToHero, absDist, arenaFloorY) {
    boss.stateTimer += dt;
    const minX = boss.arenaMinX ?? boss.homeX - 160;
    const maxX = boss.arenaMaxX ?? boss.homeX + 64;
    const enraged = boss.hp <= boss.maxHp * 0.45;
    const h = this.hero;

    if (
      boss.state !== "stalk" &&
      boss.state !== "tongue" &&
      boss.state !== "leap" &&
      boss.state !== "bubbles"
    ) {
      boss.state = "stalk";
      boss.stateTimer = 0;
    }

    if (boss.state === "stalk") {
      boss.y = arenaFloorY;
      boss.inAir = false;
      boss.tongueExtend = 0;
      boss.puffSac = 0;
      boss.facing = distToHero < 0 ? -1 : 1;
      // Stride confidently toward Pip to pressure distance campers!
      if (absDist > 54) {
        boss.x = Math.max(minX, Math.min(maxX, boss.x + boss.facing * boss.speed * (enraged ? 1.25 : 0.95) * dt));
      }
      if (boss.stateTimer >= (enraged ? 0.95 : 1.32)) {
        boss.attackIndex = (boss.attackIndex || 0) + 1;
        boss.stateTimer = 0;
        boss.actionFired = false;
        const cycle = boss.attackIndex % 3;
        if (cycle === 1 && absDist <= 132) {
          boss.state = "tongue";
          boss.facing = distToHero < 0 ? -1 : 1;
          if (typeof this.sfx.playFrogCroak === "function") this.sfx.playFrogCroak();
          this._addPopup(boss.x, boss.y - 46, "TONGUE WHIP!", "#ff85b3");
        } else if (cycle === 2) {
          boss.state = "bubbles";
          boss.facing = distToHero < 0 ? -1 : 1;
          if (typeof this.sfx.playFrogCroak === "function") this.sfx.playFrogCroak();
          this._addPopup(boss.x, boss.y - 46, "BUBBLE VOLLEY!", "#a9ff68");
        } else {
          boss.state = "leap";
          boss.inAir = true;
          boss.leapStartX = boss.x;
          boss.leapTargetX = Math.max(minX, Math.min(maxX, h.x));
          boss.leapDur = enraged ? 0.82 : 0.96;
          boss.facing = boss.leapTargetX < boss.x ? -1 : 1;
          if (typeof this.sfx.playFrogCroak === "function") this.sfx.playFrogCroak();
          this._addPopup(boss.x, boss.y - 46, "BELLY FLOP!", "#ffe07a");
        }
      }
    } else if (boss.state === "tongue") {
      boss.y = arenaFloorY;
      boss.inAir = false;
      const windup = enraged ? 0.28 : 0.36;
      const strikeEnd = windup + 0.36;
      const total = strikeEnd + 0.26;
      if (boss.stateTimer < windup) {
        boss.tongueExtend = 0;
      } else if (boss.stateTimer < strikeEnd) {
        const p = (boss.stateTimer - windup) / (strikeEnd - windup);
        const ext = Math.sin(p * Math.PI) * 104;
        boss.tongueExtend = ext;
        if (ext > 12) {
          const tx1 = boss.facing > 0 ? boss.x + 4 : boss.x - 4 - ext;
          const tx2 = boss.facing > 0 ? boss.x + 4 + ext : boss.x - 4;
          const ty = boss.y - 26;
          if (h.x + 5 >= tx1 && h.x - 5 <= tx2 && h.y >= ty - 5 && h.y - h.h <= ty + 6) {
            this._damageHero(boss.attack, boss.facing);
          }
        }
      } else {
        boss.tongueExtend = 0;
      }
      if (boss.stateTimer >= total) {
        boss.tongueExtend = 0;
        boss.state = "stalk";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "leap") {
      // Gap-closing Belly-Flop directly onto Pip's position + twin mud shockwaves!
      const dur = boss.leapDur || 0.92;
      const t = Math.min(1, boss.stateTimer / dur);
      boss.x = (boss.leapStartX ?? boss.x) + ((boss.leapTargetX ?? boss.x) - (boss.leapStartX ?? boss.x)) * t;
      boss.y = arenaFloorY - Math.sin(t * Math.PI) * 58;
      boss.inAir = t < 0.96;
      if (t >= 1) {
        boss.y = arenaFloorY;
        boss.inAir = false;
        this.shakeTimer = 0.36;
        if (typeof this.sfx.playBossSlam === "function") {
          this.sfx.playBossSlam();
        } else {
          this.sfx.playBossFall();
        }
        for (const dir of [-1, 1]) {
          this.projectiles.push({
            fromHero: false,
            kind: "mud_wave",
            x: boss.x + dir * 20,
            y: arenaFloorY - 4,
            vx: dir * (enraged ? 136 : 112),
            vy: 0,
            damage: boss.attack - 1,
            life: 2.2,
            groundSkim: true,
          });
        }
        boss.state = "stalk";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "bubbles") {
      boss.y = arenaFloorY;
      boss.inAir = false;
      boss.facing = distToHero < 0 ? -1 : 1;
      const chargeTime = enraged ? 0.34 : 0.44;
      if (boss.stateTimer < chargeTime) {
        boss.puffSac = (boss.stateTimer / chargeTime) * 4;
      } else {
        boss.puffSac = 0;
        if (!boss.actionFired) {
          boss.actionFired = true;
          if (typeof this.sfx.playMudSquelch === "function") this.sfx.playMudSquelch();
          // Spreading bouncing Toxic Bubble Volley covering both bog floor & elevated platforms!
          const shots = enraged
            ? [
                { vx: 72, vy: -96 },
                { vx: 98, vy: -76 },
                { vx: 124, vy: -52 },
                { vx: 146, vy: -28 },
                { vx: 112, vy: -10 },
              ]
            : [
                { vx: 78, vy: -86 },
                { vx: 108, vy: -54 },
                { vx: 134, vy: -18 },
              ];
          for (const s of shots) {
            this.projectiles.push({
              fromHero: false,
              kind: "bog_bubble",
              x: boss.x + boss.facing * 14,
              y: boss.y - 26,
              vx: boss.facing * s.vx,
              vy: s.vy,
              gravity: 135,
              bounces: 2,
              damage: boss.attack - 2,
              life: 3.0,
            });
          }
        }
      }
      if (boss.stateTimer >= chargeTime + 0.5) {
        boss.puffSac = 0;
        boss.state = "stalk";
        boss.stateTimer = 0;
      }
    }
  }

  /** Slowly falling volcanic lava rocks from background volcanoes (blocked by roofed Lava Brick dome!). */
  _updateFallingLavaRocks(dt) {
    if (!this.stage.fallingLavaRocks) return;
    const h = this.hero;
    const tz = this.stage.templeZone;
    const boss = this.stage.enemies.find((e) => e.isBoss);
    const bossActive = Boolean(boss && boss.active && !boss.defeated && !boss.dying);

    // Don't rain lava rocks while deep inside the underground vault
    const underground = h.y > this.stage.groundY + 18;
    if (!underground) {
      this.lavaRockSpawnTimer -= dt;
      const maxRocks = bossActive ? 4 : 3;
      if (this.lavaRockSpawnTimer <= 0 && this.fallingRocks.length < maxRocks) {
        this.lavaRockSpawnTimer = bossActive
          ? 1.35 + Math.random() * 0.75
          : 2.4 + Math.random() * 1.3;
        // Pick an X in the visible sky that gives Pip a fair chance to dodge!
        let rx = this.cameraX + 18 + Math.random() * (PW - 36);
        if (Math.abs(rx - h.x) < 16) {
          rx += rx < h.x ? -22 : 22;
        }
        rx = Math.max(24, Math.min(this.stage.length - 30, rx));
        const overDome = tz && tz.blocksFallingRocks && rx >= tz.x - 4 && rx <= tz.x + tz.w + 4;
        this.fallingRocks.push({
          x: rx,
          y: this.cameraY - 14,
          vx: (Math.random() - 0.5) * 8,
          vy: WORLD_CONFIG.lavaRockFallSpeed || 32,
          floorY: overDome ? tz.y : this.stage.groundY,
          shatterTimer: 0,
        });
      }
    }

    const kept = [];
    for (const r of this.fallingRocks) {
      if (r.shatterTimer > 0) {
        r.shatterTimer -= dt;
        if (r.shatterTimer > 0) kept.push(r);
        continue;
      }
      r.x += r.vx * dt;
      r.y += r.vy * dt;

      // Check hero hit (fair tight hitbox)
      if (
        !this.finished &&
        Math.abs(r.x - h.x) < 8 &&
        r.y + 4 >= h.y - h.h &&
        r.y - 4 <= h.y
      ) {
        r.shatterTimer = 0.35;
        if (typeof this.sfx.playRockShatter === "function") this.sfx.playRockShatter();
        this._damageHero(WORLD_CONFIG.lavaRockDamage || 8, r.x < h.x ? 1 : -1);
        kept.push(r);
        continue;
      }

      // Check landing on platforms or roof/ground
      let hitSurface = false;
      if (r.y >= r.floorY - 2) {
        r.y = r.floorY - 2;
        hitSurface = true;
      } else {
        for (const p of this.stage.platforms || []) {
          if (r.x >= p.x && r.x <= p.x + p.w && r.y >= p.y - 3 && r.y <= p.y + 4) {
            r.y = p.y - 2;
            hitSurface = true;
            break;
          }
        }
      }

      if (hitSurface) {
        r.shatterTimer = 0.35;
        if (Math.abs(r.x - h.x) < 120 && typeof this.sfx.playRockShatter === "function") {
          this.sfx.playRockShatter();
        }
      }
      kept.push(r);
    }
    this.fallingRocks = kept;
  }

  _updateProjectiles(dt) {
    const h = this.hero;
    const solids = this._getActiveSolids();
    const remaining = [];

    for (const p of this.projectiles) {
      if (p.kind === "acid" || p.kind === "fireball" || p.kind === "lava_boulder") {
        p.vy += (p.kind === "lava_boulder" ? 210 : 170) * dt;
      } else if (p.gravity) {
        p.vy += p.gravity * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0 || p.x < 0 || p.x > this.stage.length) continue;

      // Stage 7 Fire Arrows ignite Burnable Swamp Wood & Bare Dead Swamp Trees!
      if (p.fromHero && p.isFireArrow) {
        let ignited = false;
        for (const bw of this.stage.burnableWoods || []) {
          if (bw.state === "ash") continue;
          if (p.x >= bw.x - 2 && p.x <= bw.x + bw.w + 2 && p.y >= bw.y - 4 && p.y <= bw.baseY) {
            if (bw.state === "intact") {
              bw.state = "burning";
              bw.burnTimer = 0;
              if (typeof this.sfx.playWoodBurn === "function") this.sfx.playWoodBurn();
              this._addPopup(bw.x + bw.w / 2, bw.y - 4, "IGNITED!", "#ff9b38");
            }
            ignited = true;
            break;
          }
        }
        if (ignited) continue;

        for (const dtTree of this.stage.deadTrees || []) {
          if (dtTree.state === "ash") continue;
          if (
            p.x >= dtTree.trunkX - 3 &&
            p.x <= dtTree.trunkX + dtTree.trunkW + 3 &&
            p.y >= dtTree.y - dtTree.h &&
            p.y <= dtTree.y
          ) {
            if (dtTree.state === "intact") {
              dtTree.state = "burning";
              dtTree.burnTimer = 0;
              if (typeof this.sfx.playWoodBurn === "function") this.sfx.playWoodBurn();
              this._addPopup(dtTree.x, dtTree.y - 30, "SLOW BURN...", "#ff9b38");
            }
            ignited = true;
            break;
          }
        }
        if (ignited) continue;
      }

      // Stop projectiles hitting solid walls/doors (bouncing bog_bubbles bounce off floor slabs!)
      let blocked = false;
      if (!p.groundSkim) {
        for (const s of solids) {
          if (p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h) {
            if (p.bounces > 0 && p.vy > 0 && p.y <= s.y + 8) {
              p.y = s.y - 1;
              p.vy = -Math.max(46, Math.abs(p.vy) * 0.85);
              p.bounces -= 1;
            } else {
              blocked = true;
            }
            break;
          }
        }
      }
      if (blocked) continue;

      let hit = false;
      if (p.fromHero) {
        for (const e of this.stage.enemies) {
          if (!e.active || e.defeated || e.dying) continue;
          if (
            p.x >= e.x - e.w / 2 &&
            p.x <= e.x + e.w / 2 &&
            p.y >= e.y - e.h &&
            p.y <= e.y
          ) {
            this._damageEnemy(e, p.damage, Math.sign(p.vx) * 14, Boolean(p.isFireArrow));
            hit = true;
            break;
          }
        }
      } else if (
        p.x >= h.x - 5 &&
        p.x <= h.x + 5 &&
        p.y >= h.y - 16 &&
        p.y <= h.y
      ) {
        this._damageHero(p.damage, Math.sign(p.vx) || -1);
        hit = true;
      }

      if (!hit) remaining.push(p);
    }

    this.projectiles = remaining;
  }

  _openChest(chest) {
    if (chest.opened) return;
    chest.opened = true;
    this.sfx.playPickup();
    if (chest.reward === "potion_bundle") {
      this.questState.potions += 2;
      this.questState.acorns += 8;
      this.stageStats.acornsEarned += 8;
      this._addPopup(chest.x, chest.y - 20, "+2 Potions!", "#ffb3c1");
    } else if (chest.reward === "potion") {
      this.questState.potions += 1;
      this.questState.acorns += 5;
      this.stageStats.acornsEarned += 5;
      this._addPopup(chest.x, chest.y - 20, "+1 Potion!", "#ffb3c1");
    } else {
      this.questState.acorns += 10;
      this.questState.xp += 18;
      this.stageStats.acornsEarned += 10;
      this.stageStats.xpEarned += 18;
      this._addPopup(chest.x, chest.y - 20, "+10 Acorns & XP!", "#fff1a8");
    }
  }

  _updatePickupsAndChests() {
    const h = this.hero;
    for (const p of this.stage.pickups) {
      if (p.collected) continue;
      const rx = p.type === "c4" || p.type === "fire_arrows" ? 24 : 10;
      const ry = p.type === "c4" || p.type === "fire_arrows" ? 42 : 13;
      if (Math.abs(h.x - p.x) < rx && Math.abs(h.y - 8 - p.y) < ry) {
        p.collected = true;
        if (p.type === "fire_arrows") {
          h.hasFireArrows = true;
          if (typeof this.sfx.playFireArrow === "function") this.sfx.playFireArrow();
          else this.sfx.playPickup();
          this._addPopup(p.x, p.y - 16, "FIRE ARROWS UNLOCKED!", "#ffca3a");
        } else {
          this.sfx.playPickup();
          if (p.type === "c4") {
            h.hasC4 = true;
            this._addPopup(p.x, p.y - 14, "GOT C4!", "#ffe28a");
          } else if (p.type === "potion") {
            this.questState.potions += 1;
            this._addPopup(p.x, p.y - 10, "+1 Potion", "#ffb3c1");
          } else {
            this.questState.acorns += 5;
            this.questState.xp += 10;
            this.stageStats.acornsEarned += 5;
            this.stageStats.xpEarned += 10;
            this._addPopup(p.x, p.y - 10, "+5 Acorns", "#fff1a8");
          }
        }
      }
    }

    for (const ch of this.stage.chests) {
      if (ch.opened) continue;
      if (Math.abs(h.x - ch.x) < 14 && Math.abs(h.y - ch.y) < 16) {
        this._openChest(ch);
      }
    }
  }

  _updatePopups(dt) {
    const kept = [];
    for (const pop of this.popups) {
      pop.life -= dt;
      pop.y -= 14 * dt;
      if (pop.life > 0) kept.push(pop);
    }
    this.popups = kept;
  }

  /* ==================== HD-2D RENDERING ==================== */

  render() {
    if (!this.stage || !this.questState) return;
    const pctx = this.pctx;
    const camX = Math.round(this.cameraX);
    const camY = Math.round(this.cameraY);
    const groundY = this.stage.groundY;
    const groundScreenY = groundY - camY;
    const blooms = [];

    const isForest = this.stage.theme === "forest";
    const isOcean = this.stage.theme === "ocean";
    const isVolcano = this.stage.theme === "volcano";
    const isMine = this.stage.theme === "mine";
    const isSnow = this.stage.theme === "snowy_peaks";
    const isSwamp = this.stage.theme === "swamp";

    pctx.clearRect(0, 0, PW, PH);

    // 1. Sky / Underwater / Volcano / Dark Mine / Snowy Peaks / Dreary Swamp Parallax Background
    const skyShift = Math.round(-camY * 0.25);
    if (isSwamp) {
      // Dreary olive-teal twilight bog sky bands
      pctx.fillStyle = "#0e1a19";
      pctx.fillRect(0, 0, PW, PH);
      pctx.fillStyle = "#162925";
      pctx.fillRect(0, Math.max(0, 26 + Math.round(skyShift * 0.5)), PW, PH);
      pctx.fillStyle = "#203831";
      pctx.fillRect(0, Math.max(0, 62 + Math.round(skyShift * 0.5)), PW, PH);
      pctx.fillStyle = "#2c473b";
      pctx.fillRect(0, Math.max(0, 98 + Math.round(skyShift * 0.5)), PW, PH);

      // Hazy misty moon peeking through swamp clouds
      const moonX = Math.round(PW * 0.78 - (camX * 0.02) % 36);
      const moonY = 22 + Math.round(skyShift * 0.2);
      pctx.fillStyle = "#c9d9be";
      pctx.fillRect(moonX - 6, moonY - 5, 12, 10);
      pctx.fillRect(moonX - 5, moonY - 6, 10, 12);
      pctx.fillStyle = "#e8f2db";
      pctx.fillRect(moonX - 4, moonY - 4, 8, 8);
      blooms.push({
        x: moonX,
        y: moonY,
        r: 36,
        inner: "rgba(195, 225, 185, 0.28)",
        outer: "rgba(110, 160, 120, 0)",
      });

      // Far parallax gnarled swamp cypress treeline silhouettes (keyed by world index so heights stay fixed!)
      const treeStep = 44;
      const treeOff = Math.floor(camX * 0.18);
      const baseTree = Math.floor(treeOff / treeStep);
      const shiftX = ((treeOff % treeStep) + treeStep) % treeStep;
      for (let i = -1; i < Math.ceil(PW / treeStep) + 2; i += 1) {
        const wIdx = baseTree + i;
        const tx = i * treeStep - shiftX;
        const hIdx = (((wIdx * 7) % 3) + 3) % 3;
        const th = 54 + hIdx * 12;
        pctx.fillStyle = "#13221f";
        pctx.fillRect(tx + 12, PH - th, 8, th);
        pctx.fillRect(tx + 2, PH - th - 8, 28, 12);
        pctx.fillStyle = "#1a2e28";
        pctx.fillRect(tx + 5, PH - th + 4, 2, 12 + hIdx * 3);
        pctx.fillRect(tx + 22, PH - th + 4, 2, 10 + hIdx * 4);
      }

      // Drifting low marsh fog ribbons across the bog horizon
      for (let i = 0; i < 5; i += 1) {
        const fx = Math.round(
          (((i * 74 + this.time * (3.5 + (i % 2) * 1.5) - camX * 0.3) % (PW + 72)) + (PW + 72)) % (PW + 72) - 36,
        );
        const fy = 86 + (i % 3) * 14 + Math.round(skyShift * 0.4);
        pctx.fillStyle = "rgba(155, 195, 165, 0.11)";
        pctx.fillRect(fx, fy, 52, 6);
        pctx.fillRect(fx + 8, fy - 2, 34, 3);
      }

      // Eerie pale-lime marsh fireflies drifting in the mist
      for (let i = 0; i < 10; i += 1) {
        const fx = Math.round(
          (((i * 41 + Math.sin(this.time * 0.8 + i) * 9 - camX * 0.5) % (PW + 16)) + (PW + 16)) % (PW + 16) - 8,
        );
        const fy = Math.round(32 + ((i * 21) % 76) + Math.cos(this.time * 1.4 + i) * 5);
        pctx.fillStyle = i % 2 === 0 ? "#a9ff68" : "#d9ffe6";
        pctx.fillRect(fx, fy, 1, 1);
      }
    } else if (isSnow) {
      // Crisp Arctic Twilight Sky bands
      pctx.fillStyle = "#0c1b36";
      pctx.fillRect(0, 0, PW, PH);
      pctx.fillStyle = "#193a66";
      pctx.fillRect(0, Math.max(0, 26 + Math.round(skyShift * 0.5)), PW, PH);
      pctx.fillStyle = "#2c618f";
      pctx.fillRect(0, Math.max(0, 62 + Math.round(skyShift * 0.5)), PW, PH);
      pctx.fillStyle = "#5693bd";
      pctx.fillRect(0, Math.max(0, 96 + Math.round(skyShift * 0.5)), PW, PH);

      // Waving Northern Lights (Aurora Borealis!)
      for (let rx = 0; rx < PW; rx += 6) {
        const wave = Math.sin(rx * 0.05 + this.time * 1.4 - camX * 0.004) * 5;
        pctx.fillStyle = "rgba(108, 247, 200, 0.22)";
        pctx.fillRect(rx, Math.round(8 + wave), 6, 12);
        pctx.fillStyle = "rgba(181, 140, 255, 0.16)";
        pctx.fillRect(rx, Math.round(16 - wave * 0.7), 6, 8);
      }

      // Far parallax snow-capped mountain range (keyed by world peak index so heights stay fixed!)
      const peakStep = 64;
      const peakOff = Math.floor(camX * 0.16);
      const basePeak = Math.floor(peakOff / peakStep);
      const shiftX = ((peakOff % peakStep) + peakStep) % peakStep;
      for (let i = -1; i < Math.ceil(PW / peakStep) + 2; i += 1) {
        const worldPeakIdx = basePeak + i;
        const mx = i * peakStep - shiftX;
        const hIdx = (((worldPeakIdx * 11) % 3) + 3) % 3;
        const peakTop = 26 + hIdx * 11;
        pctx.fillStyle = "#22466b";
        pctx.beginPath();
        pctx.moveTo(mx, PH + 16);
        pctx.lineTo(mx + 32, peakTop);
        pctx.lineTo(mx + 64, PH + 16);
        pctx.closePath();
        pctx.fill();
        pctx.fillStyle = "#d9effa";
        pctx.beginPath();
        pctx.moveTo(mx + 22, peakTop + 16);
        pctx.lineTo(mx + 32, peakTop);
        pctx.lineTo(mx + 42, peakTop + 16);
        pctx.closePath();
        pctx.fill();
      }
    } else if (isMine) {
      // Deep dark subterranean cavern stone backdrop
      pctx.fillStyle = "#0e0d15";
      pctx.fillRect(0, 0, PW, PH);

      // Subtle layered underground rock brick strata (parallax!)
      pctx.fillStyle = "#161422";
      const brickOffX = Math.floor(camX * 0.45) % 32;
      const brickOffY = Math.floor(camY * 0.45) % 20;
      for (let rx = -brickOffX; rx < PW + 32; rx += 32) {
        for (let ry = -brickOffY; ry < PH + 20; ry += 20) {
          pctx.fillRect(rx + ((Math.floor((ry + brickOffY) / 20) % 2) * 12), ry, 24, 9);
        }
      }

      // Vertical mine timber support pillars receding in the dark cavern background
      const beamSpacing = 66;
      const beamOff = Math.floor(camX * 0.72) % beamSpacing;
      for (let bx = -beamOff; bx < PW + beamSpacing; bx += beamSpacing) {
        pctx.fillStyle = "#201715";
        pctx.fillRect(bx, 0, 8, PH);
        pctx.fillStyle = "#2f211c";
        pctx.fillRect(bx + 2, 0, 3, PH);
      }

      // Warm glowing cavern wall lanterns lighting the dark tunnels!
      for (const l of this.stage.lanterns || []) {
        const lx = l.x - camX;
        const ly = l.y - camY;
        if (lx < -24 || lx > PW + 24 || ly < -24 || ly > PH + 24) continue;
        drawWallLantern(pctx, lx, ly, this.time, blooms);
      }

      // Subtle drifting glowing orange infection spore motes in the mine air
      for (let i = 0; i < 16; i += 1) {
        const sx = Math.round(
          (((i * 37 + Math.sin(this.time * 0.8 + i) * 9 - camX * 0.55) % (PW + 16)) + (PW + 16)) %
            (PW + 16) -
            8,
        );
        const sy = Math.round(
          (((i * 23 + Math.cos(this.time * 0.7 + i * 1.4) * 6 - camY * 0.45) % PH) + PH) % PH,
        );
        pctx.fillStyle = i % 3 === 0 ? "#ffe28a" : "#e85d1a";
        pctx.fillRect(sx, sy, 1, 1);
      }
    } else if (isVolcano) {
      // Deep ember-twilight caldera sky bands
      pctx.fillStyle = "#190c17";
      pctx.fillRect(0, 0, PW, PH);
      pctx.fillStyle = "#3d1620";
      pctx.fillRect(0, Math.max(0, 26 + skyShift), PW, PH);
      pctx.fillStyle = "#75281c";
      pctx.fillRect(0, Math.max(0, 62 + skyShift), PW, PH);
      pctx.fillStyle = "#ad441e";
      pctx.fillRect(0, Math.max(0, 96 + skyShift), PW, PH);

      // Drifting volcanic ash clouds
      pctx.fillStyle = "#4d2027";
      for (let i = 0; i < 6; i += 1) {
        const cx = Math.round(
          (((i * 58 + this.time * 1.4 - camX * 0.05) % (PW + 68)) + (PW + 68)) % (PW + 68) - 34,
        );
        const cy = 10 + (i % 3) * 10 + Math.round(skyShift * 0.35);
        pctx.fillRect(cx, cy, 34, 5);
        pctx.fillRect(cx + 6, cy - 3, 20, 4);
      }

      // Two giant parallax active volcanoes in the background ("Volcano in background")!
      const peaks = [
        { wx: 96, w: 138, topY: 26, craterW: 24 },
        { wx: 288, w: 166, topY: 16, craterW: 30 },
      ];
      for (const p of peaks) {
        const vx = (((p.wx - camX * 0.08) % 380) + 380) % 380 - 60;
        const vy = p.topY + Math.round(skyShift * 0.35);
        pctx.fillStyle = "#261016";
        pctx.beginPath();
        pctx.moveTo(vx - p.w / 2, PH + 10);
        pctx.lineTo(vx - p.craterW / 2, vy);
        pctx.lineTo(vx + p.craterW / 2, vy);
        pctx.lineTo(vx + p.w / 2, PH + 10);
        pctx.closePath();
        pctx.fill();

        // Glowing crater rim & trickling lava streams down slope
        pctx.fillStyle = "#ff7a1f";
        pctx.fillRect(Math.round(vx - p.craterW / 2 + 2), vy, p.craterW - 4, 3);
        pctx.fillStyle = "#e3391e";
        pctx.fillRect(Math.round(vx - 3), vy + 2, 2, 18);
        pctx.fillStyle = "#ff7a1f";
        pctx.fillRect(Math.round(vx - 4), vy + 18, 2, 14);
        pctx.fillStyle = "#e3391e";
        pctx.fillRect(Math.round(vx + 4), vy + 3, 2, 12);

        const pulse = 0.36 + 0.18 * Math.sin(this.time * 2.8 + p.wx);
        blooms.push({
          x: vx,
          y: vy,
          r: 34,
          inner: `rgba(255, 130, 35, ${pulse})`,
          outer: "rgba(255, 60, 15, 0)",
        });

        // Rising crater smoke plumes & ember sparks
        for (let s = 0; s < 4; s += 1) {
          const sp = (this.time * 0.32 + s * 0.25) % 1;
          const sx = Math.round(vx + Math.sin(sp * 5 + s) * 8);
          const sy = Math.round(vy - 4 - sp * 26);
          pctx.save();
          pctx.globalAlpha = (1 - sp) * 0.42;
          pctx.fillStyle = "#542a2e";
          pctx.fillRect(sx - 5, sy - 3, Math.round(10 + sp * 6), 5);
          pctx.restore();
          if (sp < 0.45) {
            pctx.fillStyle = "#ffca3a";
            pctx.fillRect(Math.round(vx + Math.sin(s * 3 + this.time * 5) * 6), Math.round(vy - 2 - sp * 22), 2, 2);
          }
        }
      }

      // Midground jagged obsidian caldera ridges
      pctx.fillStyle = "#1c0d12";
      for (let i = 0; i < 10; i += 1) {
        const rx = (((i * 36 - camX * 0.22) % 360) + 360) % 360 - 40;
        const rh = 24 + (i % 3) * 12;
        pctx.beginPath();
        pctx.moveTo(rx - 22, PH + 8);
        pctx.lineTo(rx, PH - rh);
        pctx.lineTo(rx + 26, PH + 8);
        pctx.closePath();
        pctx.fill();
      }

      // Rising ambient glowing embers
      for (let i = 0; i < 14; i += 1) {
        const ex = Math.round(
          (((i * 31 - camX * 0.35 + Math.sin(this.time + i) * 7) % (PW + 16)) + (PW + 16)) % (PW + 16) - 8,
        );
        const ey = Math.round(PH - ((this.time * 11 + i * 19) % PH));
        pctx.fillStyle = i % 3 === 0 ? "#fff7b8" : "#ff7a1f";
        pctx.fillRect(ex, ey, 1, 1);
      }
    } else if (isOcean) {
      // Layered sunlit turquoise -> deep reef blue underwater depth bands!
      pctx.fillStyle = "#2b89ab";
      pctx.fillRect(0, 0, PW, PH);
      pctx.fillStyle = "#1d6b8f";
      pctx.fillRect(0, Math.max(0, 22 + skyShift), PW, PH);
      pctx.fillStyle = "#144f73";
      pctx.fillRect(0, Math.max(0, 52 + skyShift), PW, PH);
      pctx.fillStyle = "#0d3654";
      pctx.fillRect(0, Math.max(0, 92 + skyShift), PW, PH);

      // Far parallax underwater coral reef arches & seabed ridges
      for (let x = 0; x < PW; x += 1) {
        const wxFar = x + camX * 0.22;
        const hFar = Math.round(28 + Math.sin(wxFar * 0.036) * 11 + Math.cos(wxFar * 0.08) * 5);
        pctx.fillStyle = "#11405e";
        pctx.fillRect(x, PH - hFar, 1, hFar);

        const wxNear = x + camX * 0.4;
        const hNear = Math.round(16 + Math.sin(wxNear * 0.065 + 1.4) * 7);
        pctx.fillStyle = "#0a2a42";
        pctx.fillRect(x, PH - hNear, 1, hNear);
      }

      // Gently swaying background kelp stalks
      const kelpStep = 46;
      const kelpOff = Math.floor(camX * 0.35);
      for (let i = -1; i < Math.ceil(PW / kelpStep) + 2; i += 1) {
        const kx = i * kelpStep - (kelpOff % kelpStep);
        const kh = 26 + ((i * 13 + 100) % 24);
        for (let seg = 0; seg < kh; seg += 4) {
          const sway = Math.round(Math.sin(this.time * 1.9 + i + seg * 0.14) * 2);
          pctx.fillStyle = "#124e59";
          pctx.fillRect(kx + sway, PH - seg - 4, 3, 4);
        }
      }

      // Ambient drifting underwater micro-bubbles
      for (let i = 0; i < 16; i += 1) {
        const bx = Math.round(
          (((i * 31 + Math.sin(this.time * 1.3 + i) * 7 - camX * 0.5) % (PW + 16)) + (PW + 16)) %
            (PW + 16) -
            8,
        );
        const by = Math.round(
          (((i * 19 - this.time * (14 + (i % 4) * 4) - camY * 0.45) % PH) + PH) % PH,
        );
        pctx.fillStyle = i % 3 === 0 ? "#c8f8ff" : "#6edbf2";
        pctx.fillRect(bx, by, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
      }
    } else if (isForest) {
      // Deep twilight-emerald woodland sky bands
      pctx.fillStyle = "#274c52";
      pctx.fillRect(0, 0, PW, PH);
      pctx.fillStyle = "#1c363d";
      pctx.fillRect(0, Math.max(0, 26 + skyShift), PW, PH);
      pctx.fillStyle = "#14242b";
      pctx.fillRect(0, Math.max(0, 60 + skyShift), PW, PH);

      // Far parallax giant forest tree trunks & canopy silhouettes ("trees in the background")
      const farSpacing = 34;
      const farOff = Math.floor(camX * 0.22);
      for (let i = -1; i < Math.ceil(PW / farSpacing) + 2; i += 1) {
        const tx = i * farSpacing - (farOff % farSpacing);
        const tw = 9 + ((i * 7 + 100) % 5);
        pctx.fillStyle = "#183035";
        pctx.fillRect(tx, 0, tw, PH);
        pctx.fillStyle = "#1e3c40";
        pctx.fillRect(tx + 1, 0, 2, PH);
      }

      // Mid-ground parallax forest tree trunks, roots & overhanging canopy foliage
      const midSpacing = 54;
      const midOff = Math.floor(camX * 0.42);
      for (let i = -1; i < Math.ceil(PW / midSpacing) + 2; i += 1) {
        const tx = i * midSpacing - (midOff % midSpacing);
        const tw = 12 + ((i * 11 + 100) % 6);
        pctx.fillStyle = "#102126";
        pctx.fillRect(tx, 0, tw, PH);
        pctx.fillStyle = "#193338";
        pctx.fillRect(tx + 1, 0, 3, PH);
        // Leafy canopy clumps across the upper sky
        const cy = 6 + ((i * 13 + 100) % 12) + Math.round(skyShift * 0.4);
        pctx.fillStyle = "#153636";
        pctx.fillRect(tx - 12, Math.max(-16, cy - 10), tw + 24, 16);
        pctx.fillStyle = "#1d4a44";
        pctx.fillRect(tx - 8, Math.max(-12, cy - 6), tw + 16, 8);
      }

      // Distant misty woodland hills
      for (let x = 0; x < PW; x += 1) {
        const wxNear = x + camX * 0.38;
        const hNear = Math.round(14 + Math.sin(wxNear * 0.045) * 6 + Math.cos(wxNear * 0.09) * 3);
        pctx.fillStyle = "#173330";
        pctx.fillRect(x, groundScreenY - hNear, 1, hNear);
      }

      // Drifting bioluminescent emerald/cyan forest fireflies!
      for (let i = 0; i < 12; i += 1) {
        const fx = Math.round(
          (((i * 37 + Math.sin(this.time * 0.9 + i) * 10 - camX * 0.55) % (PW + 20)) + (PW + 20)) %
            (PW + 20) -
            10,
        );
        const fy = Math.round(18 + ((i * 23) % 72) + Math.cos(this.time * 1.6 + i * 1.3) * 5 - camY * 0.3);
        if (fy >= 2 && fy < PH - 8) {
          const pulse = 0.55 + Math.sin(this.time * 3.5 + i * 1.7) * 0.45;
          pctx.fillStyle = i % 2 === 0 ? "#8ef7b4" : "#80eeff";
          pctx.fillRect(fx, fy, 1, 1);
          if (pulse > 0.72) {
            blooms.push({
              x: fx,
              y: fy,
              r: 10,
              inner: i % 2 === 0 ? "rgba(130, 255, 175, 0.36)" : "rgba(115, 240, 255, 0.34)",
              outer: "rgba(115, 240, 255, 0)",
            });
          }
        }
      }
    } else {
      // Sunlit Grassland sky bands (shift gently with vertical camera)
      pctx.fillStyle = "#fff5cc";
      pctx.fillRect(0, 0, PW, Math.max(0, 28 + skyShift));
      pctx.fillStyle = "#bce9f7";
      pctx.fillRect(0, Math.max(0, 28 + skyShift), PW, 34);
      pctx.fillStyle = "#7ccce6";
      pctx.fillRect(0, Math.max(0, 62 + skyShift), PW, PH);

      // Parallax fluffy pixel clouds
      for (let i = 0; i < 6; i += 1) {
        const cx = Math.round(
          (((i * 68 + this.time * 2 - camX * 0.14) % (PW + 44)) + (PW + 44)) % (PW + 44) - 22,
        );
        const cy = 10 + (i % 3) * 11 + skyShift;
        pctx.fillStyle = "#ffffff";
        pctx.fillRect(cx, cy, 22, 6);
        pctx.fillRect(cx + 4, cy - 3, 14, 4);
      }

      // Parallax rolling emerald hills
      for (let x = 0; x < PW; x += 1) {
        const wxFar = x + camX * 0.22;
        const hFar = Math.round(18 + Math.sin(wxFar * 0.032) * 8 + Math.cos(wxFar * 0.06) * 4);
        pctx.fillStyle = "#6bb384";
        pctx.fillRect(x, groundScreenY - hFar, 1, hFar);

        const wxNear = x + camX * 0.45;
        const hNear = Math.round(10 + Math.sin(wxNear * 0.055 + 1.2) * 5);
        pctx.fillStyle = "#48995d";
        pctx.fillRect(x, groundScreenY - hNear, 1, hNear);
      }
    }

    // 2. Temple / Wooden Arena / Lava Dome / Ocean Sanctuary / Frozen Mountain Tunnel backdrop
    if (this.stage.templeZone) {
      const tz = this.stage.templeZone;
      if (tz.x + tz.w > camX - 48 && tz.x < camX + PW + 48) {
        if (tz.style === "mountain_tunnel") {
          // Towering snow-capped mountain mass carved open into a Frozen Tunnel!
          const tx = tz.x - camX;
          const floorSy = tz.floorY - camY;
          const ceilSy = tz.ceilY - camY;
          const peakSy = tz.peakY - camY;
          pctx.fillStyle = "#2b4361";
          pctx.beginPath();
          pctx.moveTo(tx - 38, floorSy + 36);
          pctx.lineTo(tx + 28, peakSy + 18);
          pctx.lineTo(tx + tz.w * 0.5, peakSy);
          pctx.lineTo(tx + tz.w - 24, peakSy + 22);
          pctx.lineTo(tx + tz.w + 38, floorSy + 36);
          pctx.closePath();
          pctx.fill();
          pctx.fillStyle = "#d9effa";
          pctx.beginPath();
          pctx.moveTo(tx + 54, peakSy + 36);
          pctx.lineTo(tx + tz.w * 0.5, peakSy);
          pctx.lineTo(tx + tz.w - 54, peakSy + 38);
          pctx.closePath();
          pctx.fill();
          // Interior carved ice tunnel backdrop + subtle frost crystal veins
          pctx.fillStyle = "#10233d";
          pctx.fillRect(tx, ceilSy, tz.w, floorSy - ceilSy);
          for (let gx = 28; gx < tz.w - 24; gx += 48) {
            pctx.fillStyle = "rgba(139, 238, 255, 0.25)";
            pctx.fillRect(tx + gx, ceilSy + 18, 12, 2);
            pctx.fillStyle = "rgba(108, 247, 200, 0.2)";
            pctx.fillRect(tx + gx + 14, ceilSy + 40, 16, 2);
          }
        } else {
          drawTempleBackdrop(pctx, tz, camX, camY, this.time, blooms);
        }
      }
    }

    // 3. Tall Background Alpine Pine Trees, Swamp Cypress Trees & Scenery Props
    for (const pine of this.stage.pines || []) {
      const sx = pine.x - camX;
      if (sx < -32 || sx > PW + 32) continue;
      drawTallPineTree(pctx, sx, pine.y - camY, pine.h || 58);
    }
    for (const cyp of this.stage.cypressTrees || []) {
      const sx = cyp.x - camX;
      if (sx < -36 || sx > PW + 36) continue;
      drawSwampCypress(pctx, cyp, sx, cyp.y - camY);
    }
    for (const prop of this.stage.scenery) {
      const sx = prop.x - camX;
      if (sx < -24 || sx > PW + 24) continue;
      drawSceneryProp(pctx, prop, sx, prop.y - camY);
    }

    // 4. Surface ground (mossy grassland, twilight forest, or magma-cracked volcanic basalt!)
    if (!this.stage.noSurfaceGround) {
      for (let x = 0; x < PW; x += 1) {
        const worldX = x + camX;
        if (this._isOverFloorGap(worldX)) continue;
        if (isVolcano) {
          pctx.fillStyle = "#24191c";
          pctx.fillRect(x, groundScreenY, 1, PH - groundScreenY + 20);
          pctx.fillStyle = "#3d2c30";
          pctx.fillRect(x, groundScreenY, 1, 5);
          pctx.fillStyle = "#75575d";
          pctx.fillRect(x, groundScreenY, 1, 2);
          if (worldX % 18 >= 4 && worldX % 18 <= 8) {
            pctx.fillStyle = worldX % 18 === 6 ? "#ff7a1f" : "#e3391e";
            pctx.fillRect(x, groundScreenY + 7, 1, 1);
          }
        } else {
          pctx.fillStyle = isForest ? "#291e1a" : "#5e3e28";
          pctx.fillRect(x, groundScreenY, 1, PH - groundScreenY + 20);
          pctx.fillStyle = isForest ? "#2d7d4e" : "#52c25e";
          pctx.fillRect(x, groundScreenY, 1, 4);
          pctx.fillStyle = isForest ? "#62d482" : "#90f088";
          pctx.fillRect(x, groundScreenY, 1, 1);
          pctx.fillStyle = isForest ? "#1b4a33" : "#2f6b3a";
          pctx.fillRect(x, groundScreenY + 4, 1, 1);
        }
      }
    }

    // 4b. Shimmering Forest Water Zones & Bubbling Volcano Lava Pools!
    for (const wz of this.stage.waterZones || []) {
      const sx = wz.x - camX;
      if (sx + wz.w < -4 || sx > PW + 4) continue;
      drawWaterZone(pctx, wz, sx, wz.y - camY, this.time, blooms);
    }
    for (const lz of this.stage.lavaZones || []) {
      const sx = lz.x - camX;
      if (sx + lz.w < -4 || sx > PW + 4) continue;
      drawLavaZone(pctx, lz, sx, lz.y - camY, this.time, blooms);
    }

    // Draw underground secret room cavity right on top of deep soil
    if (this.stage.secretRoom) {
      const sr = this.stage.secretRoom;
      if (sr.x + sr.w > camX - 20 && sr.x < camX + PW + 20) {
        if (sr.style === "hot_spring") {
          pctx.fillStyle = "#112842";
          pctx.fillRect(sr.x - camX, sr.y - camY, sr.w, sr.h + 10);
          pctx.fillStyle = "rgba(86, 230, 216, 0.14)";
          pctx.fillRect(sr.x - camX + 6, sr.y - camY + 6, sr.w - 12, sr.h - 10);
        } else {
          drawSecretRoomBackdrop(pctx, sr, camX, camY, this.time, blooms);
        }
      }
    }

    // 5. Solid blocks (hills, cliffs, coral cave walls, volcanic rock, Lava Bricks, Snow terrain)
    for (const b of this.stage.solids || []) {
      const sx = b.x - camX;
      const sy = b.y - camY;
      if (sx + b.w < -4 || sx > PW + 4 || sy + b.h < -4 || sy > PH + 4) continue;
      drawSolidBlock(pctx, b, sx, sy);
    }

    // 5b. Stage 6 Slippery Glacier Ice Overlays, Healing Hot-Spring Pools & Hot Water Jets!
    for (const ip of this.stage.icePatches || []) {
      const sx = Math.round(ip.x - camX);
      const sy = Math.round(ip.y - camY);
      if (sx + ip.w < -4 || sx > PW + 4 || sy < -8 || sy > PH + 8) continue;
      pctx.fillStyle = "#47c4eb";
      pctx.fillRect(sx, sy - 1, ip.w, 4);
      pctx.fillStyle = "#8beeff";
      pctx.fillRect(sx, sy - 1, ip.w, 2);
      pctx.fillStyle = "#ffffff";
      for (let gx = 5; gx < ip.w - 5; gx += 14) {
        pctx.fillRect(sx + gx, sy - 1, 5, 1);
      }
    }
    for (const pool of this.stage.hotSpringPools || []) {
      const sx = pool.x - camX;
      if (sx + pool.w < -8 || sx > PW + 8) continue;
      drawHotSpringPool(pctx, pool, sx, pool.y - camY, this.time, blooms);
    }
    for (const jet of this.stage.hotWaterJets || []) {
      const sx = jet.x - camX;
      if (sx + (jet.w || 28) < -8 || sx > PW + 8) continue;
      drawHotWaterJet(pctx, jet, sx, jet.y - camY, (jet.topY ?? jet.y - 72) - camY, this.time, blooms);
    }

    // 6. One-way walls, sliding Doors, Ghost Blocks, Breakable Walls/Ice, Unstable Earth, Thin Ice, Elevators, TNT & Ladders
    for (const wall of this.stage.oneWayWalls || []) {
      const sx = wall.x - camX;
      if (sx + wall.w < -4 || sx > PW + 4) continue;
      drawOneWayWall(pctx, wall, sx, wall.y - camY, this.time, blooms);
    }
    for (const door of this.stage.doors || []) {
      const sx = door.x - camX;
      if (sx + door.w < -4 || sx > PW + 4) continue;
      drawTempleDoor(pctx, door, sx, door.y - camY, this.time, blooms);
    }
    for (const gb of this.stage.ghostBlocks || []) {
      const sx = gb.x - camX;
      if (sx + gb.w < -4 || sx > PW + 4) continue;
      drawGhostBlock(pctx, gb, sx, gb.y - camY, this.time, blooms);
    }
    for (const ti of this.stage.thinIceTiles || []) {
      const sx = ti.x - camX;
      if (sx + ti.w < -8 || sx > PW + 8) continue;
      drawThinIceTile(pctx, ti, sx, ti.y - camY, this.time);
    }
    for (const lad of this.stage.ladders || []) {
      const sx = lad.x - camX;
      if (sx + (lad.w || 12) < -4 || sx > PW + 4) continue;
      drawLadder(pctx, lad, sx, lad.topY - camY, lad.bottomY - camY);
    }
    for (const bw of this.stage.breakableWalls || []) {
      if (bw.broken) continue;
      const sx = bw.x - camX;
      const sy = bw.y - camY;
      if (sx + bw.w < -24 || sx > PW + 24 || sy + bw.h < -12 || sy > PH + 12) continue;
      if (bw.style === "ice_block") {
        drawIceBlockWall(pctx, bw, sx, sy, blooms);
      } else {
        drawBreakableWall(pctx, bw, sx, sy, this.time, blooms);
      }
    }
    for (const uf of this.stage.unstableFloors || []) {
      const sx = uf.x - camX;
      const sy = uf.y - camY;
      if (sx + uf.w < -8 || sx > PW + 8) continue;
      drawUnstableFloor(pctx, uf, sx, sy, this.time);
    }
    for (const el of this.stage.elevators || []) {
      const sx = el.x - camX;
      if (sx + el.w < -8 || sx > PW + 8) continue;
      drawElevator(pctx, el, sx, el.y - camY, this.time, blooms);
    }
    for (const pad of this.stage.tntPads || []) {
      const sx = pad.x - camX;
      const sy = pad.y - camY;
      if (sx + pad.w < -8 || sx > PW + 8 || sy < -16 || sy > PH + 16) continue;
      drawTntPad(pctx, pad, sx, sy, this.time, blooms);
    }
    for (const drift of this.stage.snowdrifts || []) {
      const sx = drift.x - camX;
      if (sx + (drift.w || 22) < -8 || sx > PW + 8) continue;
      drawSnowdrift(pctx, drift, sx, drift.y - camY);
    }
    for (const ic of this.stage.icicles || []) {
      const sx = ic.x - camX;
      if (sx < -10 || sx > PW + 10) continue;
      drawHangingIcicle(pctx, ic, sx, ic.y - camY, this.time, blooms);
    }
    for (const bog of this.stage.shallowBogs || []) {
      const sx = bog.x - camX;
      if (sx + bog.w < -8 || sx > PW + 8) continue;
      drawShallowBog(pctx, bog, sx, bog.y - camY, this.time);
    }
    for (const bw of this.stage.burnableWoods || []) {
      const sx = bw.x - camX;
      if (sx + bw.w < -16 || sx > PW + 16) continue;
      drawBurnableWood(pctx, bw, sx, bw.y - camY, this.time, blooms);
    }
    for (const dtTree of this.stage.deadTrees || []) {
      const sx = dtTree.x - camX;
      if (sx < -60 || sx > PW + 60) continue;
      drawDeadBareTree(pctx, dtTree, sx, dtTree.y - camY, this.time, blooms);
    }

    // 7. Elevated jump-through platforms (mossy, forest, volcanic basalt, mine timber, snowy/ice, swamp, or secret return cap)
    for (const plat of this.stage.platforms) {
      let deadTreeParent = null;
      if (plat.deadTreeId) {
        deadTreeParent = (this.stage.deadTrees || []).find((t) => t.id === plat.deadTreeId);
        if (deadTreeParent && deadTreeParent.state === "ash") continue;
      }
      const sx = Math.round(plat.x - camX);
      const sy = Math.round(plat.y - camY);
      if (sx + plat.w < -4 || sx > PW + 4 || sy < -12 || sy > PH + 12) continue;
      if (plat.style === "ghost_return") {
        drawGhostBlock(pctx, { x: plat.x, y: plat.y, w: plat.w, h: plat.h }, sx, sy, this.time, blooms);
      } else if (plat.style === "dead_branch") {
        const charred = deadTreeParent && deadTreeParent.state === "burning";
        pctx.fillStyle = "#1f1610";
        pctx.fillRect(sx - 1, sy - 1, plat.w + 2, plat.h + 2);
        pctx.fillStyle = charred ? "#332922" : "#4f4034";
        pctx.fillRect(sx, sy, plat.w, plat.h);
        pctx.fillStyle = charred ? "#626866" : "#6e5a49";
        pctx.fillRect(sx + 1, sy, Math.max(2, plat.w - 2), 2);
      } else if (plat.style === "moss" || isSwamp) {
        pctx.fillStyle = "#18211b";
        pctx.fillRect(sx - 1, sy - 1, plat.w + 2, plat.h + 2);
        pctx.fillStyle = "#3e6e40";
        pctx.fillRect(sx, sy, plat.w, 2);
        pctx.fillStyle = "#699c58";
        pctx.fillRect(sx, sy, plat.w, 1);
        pctx.fillStyle = "#384232";
        pctx.fillRect(sx, sy + 2, plat.w, plat.h - 2);
      } else if (plat.style === "snow_arch") {
        pctx.fillStyle = "#131c2b";
        pctx.fillRect(sx - 1, sy - 1, plat.w + 2, plat.h + 2);
        pctx.fillStyle = "#3a5373";
        pctx.fillRect(sx, sy, plat.w, plat.h);
        pctx.fillStyle = "#f7fcff";
        pctx.fillRect(sx, sy, plat.w, 3);
        pctx.fillStyle = "#47c4eb";
        pctx.fillRect(sx, sy + plat.h - 2, plat.w, 2);
      } else if (plat.style === "ice" || plat.style === "snow" || isSnow) {
        const icy = plat.style === "ice";
        pctx.fillStyle = "#131c2b";
        pctx.fillRect(sx - 1, sy - 1, plat.w + 2, plat.h + 2);
        pctx.fillStyle = icy ? "#1f78ab" : "#3a5373";
        pctx.fillRect(sx, sy, plat.w, plat.h);
        pctx.fillStyle = icy ? "#8beeff" : "#f7fcff";
        pctx.fillRect(sx, sy, plat.w, 2);
      } else if (plat.style === "mine_wood" || isMine) {
        pctx.fillStyle = "#120f17";
        pctx.fillRect(sx - 1, sy - 1, plat.w + 2, plat.h + 2);
        pctx.fillStyle = "#663c24";
        pctx.fillRect(sx, sy, plat.w, plat.h);
        pctx.fillStyle = "#a3683e";
        pctx.fillRect(sx, sy, plat.w, 2);
        pctx.fillStyle = "#8b98b0";
        for (let rx = 4; rx < plat.w - 3; rx += 12) {
          pctx.fillRect(sx + rx, sy + 1, 1, 2);
        }
      } else if (plat.style === "volcanic" || isVolcano) {
        pctx.fillStyle = "#160d0c";
        pctx.fillRect(sx - 1, sy - 1, plat.w + 2, plat.h + 2);
        pctx.fillStyle = "#4d4349";
        pctx.fillRect(sx, sy, plat.w, plat.h);
        pctx.fillStyle = "#7a6d75";
        pctx.fillRect(sx, sy, plat.w, 2);
        pctx.fillStyle = "#ff7a1f";
        pctx.fillRect(sx + 3, sy + plat.h - 2, Math.max(2, plat.w - 6), 1);
      } else {
        pctx.fillStyle = "#1f1610";
        pctx.fillRect(sx - 1, sy - 1, plat.w + 2, plat.h + 2);
        pctx.fillStyle = isForest ? "#3ea666" : "#62d46a";
        pctx.fillRect(sx, sy, plat.w, 2);
        pctx.fillStyle = isForest ? "#7ef0a2" : "#90f088";
        pctx.fillRect(sx, sy, plat.w, 1);
        pctx.fillStyle = isForest ? "#5c3b28" : "#7d5536";
        pctx.fillRect(sx, sy + 2, plat.w, plat.h - 2);
      }
    }

    // 8. Bubble Vents, Spikes, Spring Shrooms / Steam Vents, Chests, Pickups, & Portal
    for (const bv of this.stage.bubbleVents || []) {
      const sx = bv.x - camX;
      if (sx < -20 || sx > PW + 20) continue;
      drawBubbleVent(pctx, sx, bv.y - camY, this.time, blooms, bv.height || 74);
    }
    for (const sp of this.stage.spikes || []) {
      const sx = sp.x - camX;
      if (sx + sp.w < -8 || sx > PW + 8) continue;
      drawSpikes(pctx, sp, sx, sp.y - camY, this.time, blooms);
    }
    for (const sp of this.stage.springs) {
      const sx = sp.x - camX;
      if (sx < -16 || sx > PW + 16) continue;
      drawSpringShroom(pctx, sx, sp.y - camY, sp.bounceTimer, sp.style || "red", blooms);
    }
    for (const ch of this.stage.chests) {
      const sx = ch.x - camX;
      if (sx < -20 || sx > PW + 20) continue;
      drawChest(pctx, sx, ch.y - camY, ch.opened, blooms, ch.style || "wood");
    }
    for (const p of this.stage.pickups) {
      if (p.collected) continue;
      const sx = p.x - camX;
      if (sx < -12 || sx > PW + 12) continue;
      drawPickup(pctx, p, sx, p.y - camY, this.time, blooms);
    }

    if (this.stage.portal.visible !== false) {
      const portalSx = this.stage.portal.x - camX;
      if (portalSx > -24 && portalSx < PW + 24) {
        drawStagePortal(
          pctx,
          portalSx,
          this.stage.portal.y - camY,
          this.stage.portal.unlocked,
          this.time,
          blooms,
        );
      }
    }

    // 9. Active Enemies, Minibosses, & Stage Bosses (plus persistent defeated forms!)
    for (const e of this.stage.enemies) {
      if (!e.active || (e.defeated && !e.persistDefeated)) continue;
      const sx = e.x - camX;
      const sy = e.y - camY;
      const margin = e.isMiniboss || e.isBoss ? 84 : 44;
      if (sx < -margin || sx > PW + margin) continue;
      drawEnemySprite(pctx, e, sx, sy, this.time, blooms);

      if (!e.isBoss && !e.isMiniboss && !e.dying && !e.defeated && e.hp < e.maxHp) {
        const bw = 14;
        const bx = Math.round(sx - bw / 2);
        const by = Math.round(sy - e.h - 5);
        pctx.fillStyle = "#1f1610";
        pctx.fillRect(bx - 1, by - 1, bw + 2, 4);
        pctx.fillStyle = "#ff5c72";
        pctx.fillRect(bx, by, Math.max(1, Math.round((e.hp / e.maxHp) * bw)), 2);
      }
    }

    // 9b. Slowly Falling Volcano Lava Rocks!
    for (const rock of this.fallingRocks) {
      const sx = rock.x - camX;
      if (sx < -16 || sx > PW + 16) continue;
      drawFallingLavaRock(pctx, rock, sx, rock.y - camY, rock.floorY - camY, this.time, blooms);
    }

    // 10. Hero Scarf Squirrel (Scuba Suit underwater, Winter Beanie on Snowy Peaks, Fire Arrows & Quagmire sink in Swamp!)
    const heroSx = this.hero.x - camX;
    const heroSy = this.hero.y + Math.round(this.hero.quagmireDepth || 0) - camY;
    drawHeroSprite(
      pctx,
      heroSx,
      heroSy,
      {
        facing: this.hero.facing,
        action: this.hero.dying ? "ko" : this.hero.action,
        actionProgress: this.hero.actionDuration > 0 ? this.hero.actionTimer / this.hero.actionDuration : 0,
        invulnTimer: this.hero.invulnTimer,
        underwater: isOcean,
        winter: Boolean(this.stage.winterHero),
        fireArrows: Boolean(this.hero.hasFireArrows),
        koTimer: this.hero.deathTimer || 0,
      },
      this.time,
      blooms,
    );

    // 10b. Stage 7 Sinking Quagmire Bog foreground lip (drawn over Pip's lower feet as he sinks — head ALWAYS above!)
    for (const q of this.stage.quagmires || []) {
      const sx = q.x - camX;
      if (sx + q.w < -12 || sx > PW + 12) continue;
      drawQuagmireBog(pctx, q, sx, q.y - camY, this.time, blooms);
    }

    // 11. Projectiles
    for (const proj of this.projectiles) {
      const sx = proj.x - camX;
      if (sx < -12 || sx > PW + 12) continue;
      drawProjectile(pctx, proj, sx, proj.y - camY, blooms);
    }

    // 12. Snowy Peaks Progressive Snowfall & Driving Alpine Blizzard Wind Streaks!
    let snowBlizzIntensity = 0;
    if (isSnow) {
      const viewCenterX = camX + PW * 0.5;
      for (const bz of this.stage.blizzardZones || []) {
        if (viewCenterX >= bz.x - 40 && viewCenterX <= bz.x + bz.w + 40) {
          snowBlizzIntensity = Math.max(snowBlizzIntensity, bz.intensity || 0.5);
        }
      }
      // Pause snowfall inside the underground Hot-Spring Vault or Frozen Mountain Tunnel interior
      const tz = this.stage.templeZone;
      const sr = this.stage.secretRoom;
      const inTunnel =
        tz &&
        tz.style === "mountain_tunnel" &&
        this.hero.x >= tz.x + 8 &&
        this.hero.x <= tz.x + tz.w - 8 &&
        this.hero.y > tz.ceilY;
      const inVault =
        sr &&
        sr.style === "hot_spring" &&
        this.hero.x >= sr.x &&
        this.hero.x <= sr.x + sr.w &&
        this.hero.y > sr.surfaceY + 12;

      if (!inTunnel && !inVault) {
        const flakeCount = Math.round(24 + snowBlizzIntensity * 46);
        const windDx = 12 + snowBlizzIntensity * 68;
        const fallDy = 18 + snowBlizzIntensity * 32;
        for (let i = 0; i < flakeCount; i += 1) {
          const seed = i * 37.3 + (i % 5) * 19.1;
          const speedMul = 0.72 + (i % 4) * 0.18;
          const fx =
            (((seed * 11.7 + this.time * windDx * speedMul - camX * (0.45 + (i % 3) * 0.18)) % (PW + 16)) +
              (PW + 16)) %
              (PW + 16) -
            8;
          const fy =
            (((seed * 7.3 + this.time * fallDy * speedMul - camY * 0.45) % (PH + 12)) + (PH + 12)) % (PH + 12) - 6;
          pctx.fillStyle = i % 3 === 0 ? "#dff6ff" : "#ffffff";
          const sz = snowBlizzIntensity > 0.45 && i % 4 === 0 ? 2 : 1;
          pctx.fillRect(Math.round(fx), Math.round(fy), sz, sz);
        }

        // Translucent blowing alpine wind streaks during the Blizzard Summit Ascent!
        if (snowBlizzIntensity > 0.15) {
          const streakCount = Math.round(4 + snowBlizzIntensity * 10);
          pctx.fillStyle = `rgba(215, 245, 255, ${(0.14 + snowBlizzIntensity * 0.24).toFixed(2)})`;
          for (let i = 0; i < streakCount; i += 1) {
            const len = Math.round(14 + snowBlizzIntensity * 22 + (i % 3) * 6);
            const sx =
              (((i * 53 + this.time * (95 + snowBlizzIntensity * 120) - camX * 0.7) % (PW + len + 20)) +
                (PW + len + 20)) %
                (PW + len + 20) -
              len;
            const sy = Math.round(((i * 29 + this.time * (14 + snowBlizzIntensity * 18)) % PH + PH) % PH);
            pctx.fillRect(Math.round(sx), sy, len, 1);
            if (snowBlizzIntensity > 0.55) {
              pctx.fillRect(Math.round(sx + 4), sy + 1, Math.max(4, len - 8), 1);
            }
          }
        }
      }
    }

    // ==================== HD-2D COMPOSITE & LIGHTING PASS ====================
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const shakeX = this.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;
    const shakeY = this.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(this.pixCanvas, 0, 0, PW, PH, shakeX, shakeY, W, H);

    // Sunlit / Forest Canopy / Underwater Caustic / Aurora Borealis / Misty Swamp HD god-rays (disabled inside Mine!)
    const inSnowVault =
      isSnow &&
      this.stage.secretRoom &&
      this.hero.x >= this.stage.secretRoom.x &&
      this.hero.x <= this.stage.secretRoom.x + this.stage.secretRoom.w &&
      this.hero.y > this.stage.secretRoom.surfaceY + 12;
    const surfaceVis = isMine
      ? 0
      : isOcean
        ? 0.78
        : isSwamp
          ? 0.55
          : isSnow
            ? inSnowVault
              ? 0
              : 0.72
            : Math.max(0, 1 - camY / 45);
    ctx.globalCompositeOperation = "screen";
    if (surfaceVis > 0.05) {
      for (let i = 0; i < 3; i += 1) {
        const rx = (((i * 340 - camX * 1.1) % 1020) + 1020) % 1020 - 80;
        const rayGrad = ctx.createLinearGradient(rx, 0, rx + 110, H * 0.85);
        if (isOcean) {
          rayGrad.addColorStop(0, "rgba(110, 240, 255, 0.16)");
          rayGrad.addColorStop(1, "rgba(70, 185, 225, 0)");
        } else if (isSwamp) {
          rayGrad.addColorStop(0, `rgba(145, 200, 140, ${0.12 * surfaceVis})`);
          rayGrad.addColorStop(1, "rgba(85, 130, 95, 0)");
        } else if (isSnow) {
          rayGrad.addColorStop(0, `rgba(118, 245, 220, ${0.15 * surfaceVis})`);
          rayGrad.addColorStop(0.55, `rgba(145, 195, 255, ${0.08 * surfaceVis})`);
          rayGrad.addColorStop(1, "rgba(120, 200, 255, 0)");
        } else if (isForest) {
          rayGrad.addColorStop(0, `rgba(128, 240, 200, ${0.14 * surfaceVis})`);
          rayGrad.addColorStop(1, "rgba(128, 240, 200, 0)");
        } else {
          rayGrad.addColorStop(0, `rgba(255, 246, 185, ${0.24 * surfaceVis})`);
          rayGrad.addColorStop(1, "rgba(255, 246, 185, 0)");
        }
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 120, 0);
        ctx.lineTo(rx + 250, H);
        ctx.lineTo(rx + 95, H);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Additive HD bloom halos
    for (const b of blooms) {
      const bx = b.x * SCALE + shakeX;
      const by = b.y * SCALE + shakeY;
      const br = b.r * (SCALE * 0.45);
      const grad = ctx.createRadialGradient(bx, by, 2, bx, by, br);
      grad.addColorStop(0, b.inner);
      grad.addColorStop(1, b.outer);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Subtle HD-2D atmospheric vignette (deeper cozy lantern-lit darkness in Mine, dreary fog in Swamp!)
    ctx.save();
    const vig = ctx.createRadialGradient(W / 2, H / 2, W * (isMine ? 0.22 : 0.28), W / 2, H / 2, W * 0.65);
    vig.addColorStop(0, "rgba(18, 22, 34, 0)");
    vig.addColorStop(
      1,
      isMine ? "rgba(8, 7, 16, 0.48)" : isSwamp ? "rgba(10, 20, 16, 0.36)" : "rgba(18, 22, 34, 0.24)",
    );
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // Gentle pre-dialog dim as Pip's KO beat settles right before the Game Over dialog fades in
    if (this.hero.dying && this.hero.deathTimer >= 1.35) {
      const dimAlpha = Math.min(1, (this.hero.deathTimer - 1.35) / 0.5) * 0.36;
      ctx.fillStyle = `rgba(10, 14, 24, ${dimAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Floating crisp RPG popups
    ctx.font = '800 18px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    for (const pop of this.popups) {
      const pxX = (pop.x - camX) * SCALE;
      const pxY = (pop.y - camY) * SCALE;
      ctx.globalAlpha = Math.min(1, pop.life / (pop.maxLife * 0.5));
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#1f1610";
      ctx.strokeText(pop.text, pxX, pxY);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pxX, pxY);
    }
    ctx.restore();
  }
}
