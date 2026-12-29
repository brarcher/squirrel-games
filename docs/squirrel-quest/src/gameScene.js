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
  drawChest,
  drawEnemySprite,
  drawHeroSprite,
  drawPickup,
  drawProjectile,
  drawSceneryProp,
  drawSpringShroom,
  drawStagePortal,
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
    this.shakeTimer = 0;

    this.input = {
      left: false,
      right: false,
      jumpPressed: false,
      swordPressed: false,
      bowPressed: false,
      potionPressed: false,
    };

    this.hero = this._createHeroRuntime();
    this.projectiles = [];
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
      x: 26,
      y: WORLD_CONFIG.groundY,
      vx: 0,
      vy: 0,
      w: 11,
      h: 18,
      facing: 1,
      onGround: true,
      coyoteTimer: 0,
      invulnTimer: 0,
      swordCooldown: 0,
      bowCooldown: 0,
      action: "idle", // "idle" | "walk" | "jump" | "attack" | "bow" | "potion"
      actionTimer: 0,
      actionDuration: 0.25,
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
    this.cameraX = 0;
    this.shakeTimer = 0;
    this.hero = this._createHeroRuntime();
    this.hero.y = stageData.groundY;
    this.projectiles = [];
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
  }

  clearInputs() {
    this.input.left = false;
    this.input.right = false;
    this.input.jumpPressed = false;
    this.input.swordPressed = false;
    this.input.bowPressed = false;
    this.input.potionPressed = false;
  }

  _addPopup(x, y, text, color = "#fff6b0") {
    this.popups.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
  }

  _emitHud() {
    if (!this.onHudUpdate || !this.questState || !this.stage) return;
    const progress = Math.max(
      0,
      Math.min(1, this.hero.x / Math.max(1, this.stage.portal.x)),
    );
    const miniboss = this.stage.enemies.find((e) => e.isMiniboss);
    const boss = this.stage.enemies.find((e) => e.isBoss);
    let activeBoss = null;
    if (boss && !boss.defeated && Math.abs(this.hero.x - boss.x) < 165) {
      activeBoss = {
        name: boss.name,
        hp: boss.hp,
        maxHp: boss.maxHp,
        tag: boss.state === "final" ? "FINAL FORM" : boss.state === "defense" ? "DEFENSE" : boss.state === "attack" ? "ATTACK" : "BOSS",
      };
    } else if (miniboss && !miniboss.defeated && Math.abs(this.hero.x - miniboss.x) < 150) {
      activeBoss = {
        name: miniboss.name,
        hp: miniboss.hp,
        maxHp: miniboss.maxHp,
        tag: miniboss.state === "glitch" ? "GLITCHING!" : "MINIBOSS",
      };
    }

    this.onHudUpdate({
      progress,
      minibossPos: this.stage.minibossMarkerX / this.stage.portal.x,
      bossPos: this.stage.bossMarkerX / this.stage.portal.x,
      minibossDefeated: Boolean(miniboss && miniboss.defeated),
      bossDefeated: Boolean(boss && boss.defeated),
      portalUnlocked: this.stage.portal.unlocked,
      bowCooldownPct:
        this.hero.bowCooldown > 0
          ? Math.min(1, this.hero.bowCooldown / getHeroBowCooldown(this.questState))
          : 0,
      activeBoss,
    });
  }

  update(dt) {
    if (!this.stage || !this.questState || this.paused || this.finished) return;

    this.time += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    this._updateHero(dt);
    this._updateEnemies(dt);
    this._updateProjectiles(dt);
    this._updatePickupsAndChests(dt);
    this._updatePopups(dt);

    // Smooth camera tracking ahead of hero
    const targetCam = Math.max(
      0,
      Math.min(this.stage.length - PW, this.hero.x - PW * 0.34),
    );
    this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 7.5);

    // Check Stage Exit Portal!
    const portal = this.stage.portal;
    if (portal.unlocked && Math.abs(this.hero.x - portal.x) < 12 && Math.abs(this.hero.y - portal.y) < 22) {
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

  _updateHero(dt) {
    const h = this.hero;
    const qs = this.questState;
    const prevY = h.y;

    if (h.invulnTimer > 0) h.invulnTimer = Math.max(0, h.invulnTimer - dt);
    if (h.swordCooldown > 0) h.swordCooldown = Math.max(0, h.swordCooldown - dt);
    if (h.bowCooldown > 0) h.bowCooldown = Math.max(0, h.bowCooldown - dt);

    // Horizontal movement
    const moveDir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    const speed = WORLD_CONFIG.heroSpeed * (qs.speedMul || 1);
    const slowForPotion = h.action === "potion" ? 0.35 : 1;
    h.vx = moveDir * speed * slowForPotion;
    if (moveDir !== 0 && h.action !== "attack") {
      h.facing = moveDir;
    }

    // Coyote-time jump
    if (h.onGround) {
      h.coyoteTimer = 0.1;
    } else {
      h.coyoteTimer = Math.max(0, h.coyoteTimer - dt);
    }

    if (this.input.jumpPressed) {
      this.input.jumpPressed = false;
      if (h.coyoteTimer > 0) {
        h.vy = WORLD_CONFIG.jumpVelocity;
        h.onGround = false;
        h.coyoteTimer = 0;
        this.sfx.playJump();
      }
    }

    // Combat & potion actions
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
      if (h.bowCooldown <= 0 && h.action !== "potion") {
        h.action = "bow";
        h.actionDuration = 0.28;
        h.actionTimer = 0;
        h.bowCooldown = getHeroBowCooldown(qs);
        h.bowShotFired = false;
        this.sfx.playBow();
      }
    }

    // Advance active action
    if (h.action === "attack" || h.action === "bow" || h.action === "potion") {
      h.actionTimer += dt;
      const prog = h.actionTimer / h.actionDuration;

      if (h.action === "attack" && prog >= 0.2 && prog <= 0.78) {
        this._checkHeroSwordHits();
      }
      if (h.action === "bow" && !h.bowShotFired && prog >= 0.35) {
        h.bowShotFired = true;
        this.projectiles.push({
          fromHero: true,
          kind: "arrow",
          x: h.x + h.facing * 9,
          y: h.y - 9,
          vx: h.facing * 175,
          vy: 0,
          damage: getHeroBowDamage(qs),
          life: 1.5,
        });
      }

      if (h.actionTimer >= h.actionDuration) {
        h.action = "idle";
        h.actionTimer = 0;
      }
    }

    // Physics integration
    h.x = Math.max(12, Math.min(this.stage.length - 14, h.x + h.vx * dt));
    h.vy += WORLD_CONFIG.gravity * dt;
    h.y += h.vy * dt;
    h.onGround = false;

    // One-way elevated mossy platforms (land cleanly from above!)
    if (h.vy >= 0) {
      for (const plat of this.stage.platforms) {
        if (
          h.x + 4 >= plat.x &&
          h.x - 4 <= plat.x + plat.w &&
          prevY <= plat.y + 2 &&
          h.y >= plat.y
        ) {
          h.y = plat.y;
          h.vy = 0;
          h.onGround = true;
          break;
        }
      }
    }

    // Safe continuous mossy ground
    if (h.y >= this.stage.groundY) {
      h.y = this.stage.groundY;
      h.vy = 0;
      h.onGround = true;
    }

    // Bouncy Spring Shrooms!
    for (const sp of this.stage.springs) {
      if (sp.bounceTimer > 0) sp.bounceTimer = Math.max(0, sp.bounceTimer - dt);
      if (
        h.vy >= -10 &&
        Math.abs(h.x - sp.x) < 10 &&
        h.y >= sp.y - 12 &&
        h.y <= sp.y + 2
      ) {
        h.vy = WORLD_CONFIG.springVelocity;
        h.onGround = false;
        sp.bounceTimer = 0.22;
        this.sfx.playSpring();
        this._addPopup(sp.x, sp.y - 18, "BOING!", "#fff59e");
      }
    }

    // Passive locomotion animation state when not attacking/drinking
    if (h.action !== "attack" && h.action !== "bow" && h.action !== "potion") {
      if (!h.onGround) h.action = "jump";
      else if (Math.abs(h.vx) > 2) h.action = "walk";
      else h.action = "idle";
    }
  }

  _checkHeroSwordHits() {
    const h = this.hero;
    const hitX1 = h.facing > 0 ? h.x + 2 : h.x - 24;
    const hitX2 = h.facing > 0 ? h.x + 24 : h.x - 2;
    const hitY1 = h.y - 18;
    const hitY2 = h.y + 2;

    // Also allow sword slash to pop open Treasure Chests!
    for (const ch of this.stage.chests) {
      if (!ch.opened && ch.x >= hitX1 - 6 && ch.x <= hitX2 + 6 && Math.abs(ch.y - h.y) < 18) {
        this._openChest(ch);
      }
    }

    for (const enemy of this.stage.enemies) {
      if (enemy.defeated || enemy.dying || h.swordHitIds.has(enemy.id)) continue;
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

  _damageEnemy(enemy, rawAttack, knockbackX) {
    if (enemy.defeated || enemy.dying) return;

    // Grassland Boss Defense Form heavily mitigates hits with metallic clang feedback!
    if (enemy.isBoss && enemy.state === "defense") {
      enemy.hp = Math.max(1, enemy.hp - 1);
      enemy.hurtTimer = 0.16;
      this.sfx.playShieldClang();
      this._addPopup(enemy.x, enemy.y - enemy.h - 4, "1 (GUARD!)", "#b8f4ff");
      return;
    }

    const dmg = calculateDamage(rawAttack, enemy.defense);
    enemy.hp = Math.max(0, enemy.hp - dmg);
    enemy.hurtTimer = 0.2;
    this.sfx.playHit();
    this._addPopup(enemy.x, enemy.y - enemy.h - 4, `-${dmg}`, "#fff6b0");

    // Knockback for normal mobs
    if (!enemy.isBoss && !enemy.isMiniboss) {
      enemy.x = Math.max(16, Math.min(this.stage.length - 20, enemy.x + knockbackX * 0.18));
    }

    // Grassland Boss enters dramatic Final Form once low on HP!
    if (enemy.isBoss && enemy.state !== "final" && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.32) {
      enemy.state = "final";
      enemy.stateTimer = 0;
      enemy.h = 40;
      this.shakeTimer = 0.35;
      this._addPopup(enemy.x, enemy.y - 44, "FINAL FORM!", "#9ceeff");
    }

    if (enemy.hp <= 0) {
      this._defeatEnemy(enemy);
    }
  }

  _defeatEnemy(enemy) {
    enemy.dying = true;
    enemy.deathTimer = 0;
    awardEnemyRewards(this.questState, enemy.xp, enemy.acorns);
    this.stageStats.enemiesDefeated += 1;
    this.stageStats.xpEarned += enemy.xp;
    this.stageStats.acornsEarned += enemy.acorns;

    if (enemy.isBoss) {
      enemy.state = "final";
      enemy.fallProgress = 0;
      this.shakeTimer = 0.45;
      this.sfx.playBossFall();
      this._addPopup(enemy.x, enemy.y - 36, `+${enemy.xp} XP!`, "#7dff9b");
    } else {
      this.sfx.playEnemyDefeat();
      this._addPopup(enemy.x, enemy.y - enemy.h - 10, `+${enemy.xp} XP`, "#9eeeff");
    }
  }

  _damageHero(rawAttack, pushDir) {
    const h = this.hero;
    if (h.invulnTimer > 0 || this.finished) return;

    const dmg = calculateDamage(rawAttack, this.questState.defense);
    this.questState.hp = Math.max(0, this.questState.hp - dmg);
    h.invulnTimer = WORLD_CONFIG.invulnDuration;
    h.vy = -72;
    h.x = Math.max(12, Math.min(this.stage.length - 14, h.x + pushDir * 12));
    this.shakeTimer = 0.2;
    this.sfx.playHeroHurt();
    this._addPopup(h.x, h.y - 22, `-${dmg}`, "#ff7b89");

    if (this.questState.hp <= 0) {
      this.finished = true;
      this._emitHud();
      if (this.onHeroDefeated) {
        this.onHeroDefeated({ ...this.stageStats });
      }
    }
  }

  _updateEnemies(dt) {
    const h = this.hero;
    const groundY = this.stage.groundY;

    for (const e of this.stage.enemies) {
      if (e.defeated) continue;
      if (e.hurtTimer > 0) e.hurtTimer = Math.max(0, e.hurtTimer - dt);

      if (e.dying) {
        e.deathTimer += dt;
        if (e.isBoss) {
          // Dramatic Final Form fall-over animation!
          e.fallProgress = Math.min(1, e.deathTimer / 1.15);
          if (e.deathTimer >= 1.6) {
            e.defeated = true;
            this.stage.portal.unlocked = true;
            this._addPopup(this.stage.portal.x, groundY - 30, "PORTAL OPEN!", "#7ceeff");
          }
        } else if (e.deathTimer >= 0.35) {
          e.defeated = true;
        }
        continue;
      }

      const distToHero = h.x - e.x;
      const absDist = Math.abs(distToHero);

      // Only awaken enemies within active screen range
      if (absDist > 185) continue;

      if (e.isMiniboss) {
        this._updateLostRobot(e, dt, distToHero, absDist, groundY);
      } else if (e.isBoss) {
        this._updateGrasslandBoss(e, dt, distToHero, absDist, groundY);
      } else if (e.kind === "flying") {
        // Acorn Bee figure-8 buzz!
        e.stateTimer += dt;
        e.facing = distToHero < 0 ? -1 : 1;
        e.x = e.homeX + Math.sin(e.stateTimer * 1.6) * e.patrolRange;
        e.y = e.homeY + Math.sin(e.stateTimer * 3.8) * 7;
      } else if (e.kind === "hopper") {
        // Grass Brick looms and hops!
        e.aiTimer -= dt;
        if (e.y >= groundY && e.aiTimer <= 0) {
          e.vy = -102;
          e.vx = (distToHero < 0 ? -1 : 1) * e.speed * 1.4;
          e.aiTimer = 1.6;
          e.state = "attack";
        }
        e.vy += WORLD_CONFIG.gravity * dt;
        e.x = Math.max(16, Math.min(this.stage.portal.x - 24, e.x + e.vx * dt));
        e.y += e.vy * dt;
        if (e.y >= groundY) {
          e.y = groundY;
          e.vy = 0;
          e.vx = 0;
          e.state = "patrol";
        }
      } else if (e.kind === "ranged_ground") {
        // Stump scuttles slowly and puffs spore orbs!
        e.facing = distToHero < 0 ? -1 : 1;
        e.attackCooldown -= dt;
        if (absDist < 120 && e.attackCooldown <= 0) {
          e.state = "attack";
          e.stateTimer = 0.35;
          e.attackCooldown = 2.4;
          this.projectiles.push({
            fromHero: false,
            kind: "spore",
            x: e.x + e.facing * 8,
            y: e.y - 9,
            vx: e.facing * 68,
            vy: 0,
            damage: e.attack,
            life: 2.0,
          });
        } else {
          if (e.stateTimer > 0) e.stateTimer -= dt;
          else e.state = "patrol";
          e.x += e.facing * e.speed * 0.55 * dt;
        }
        e.x = Math.max(16, Math.min(this.stage.portal.x - 24, e.x));
      } else {
        // Ground patrol & melee lunge (Sprout Slime, Grass Fiend, Rock, Evil Flower)
        e.facing = distToHero < 0 ? -1 : 1;
        const speedMul = absDist < 55 ? 1.25 : 0.85;
        e.state = absDist < 32 ? "attack" : "patrol";
        e.x += e.facing * e.speed * speedMul * dt;
        e.x = Math.max(16, Math.min(this.stage.portal.x - 24, e.x));
      }

      // Hero contact hitbox check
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

  _updateLostRobot(bot, dt, distToHero, absDist, groundY) {
    bot.stateTimer += dt;
    bot.facing = distToHero < 0 ? -1 : 1;

    if (bot.state === "hover") {
      // Hover above ground on sputtering jets
      bot.y = groundY - 22 + Math.sin(this.time * 4) * 3;
      const desiredX = this.hero.x + (distToHero < 0 ? 58 : -58);
      const clampedX = Math.max(bot.arenaMinX, Math.min(bot.arenaMaxX, desiredX));
      bot.x += Math.sign(clampedX - bot.x) * Math.min(Math.abs(clampedX - bot.x), bot.speed * dt);
      if (bot.stateTimer >= 2.0 && absDist < 145) {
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
          vx: bot.facing * 98,
          vy: 0,
          damage: bot.attack,
          life: 1.9,
        });
      }
      if (bot.stateTimer >= 1.1) {
        bot.blastCount = (bot.blastCount || 0) + 1;
        // Every 2 blasts, its partly functional jets glitch & dip low!
        if (bot.blastCount % 2 === 0) {
          bot.state = "glitch";
          this._addPopup(bot.x, bot.y - 32, "SPUTTERING!", "#fff580");
        } else {
          bot.state = "hover";
        }
        bot.stateTimer = 0;
      }
    } else if (bot.state === "glitch") {
      // Drops down to ground level for a clear melee opening!
      bot.y = Math.min(groundY, bot.y + 42 * dt);
      if (bot.stateTimer >= 2.3) {
        bot.state = "hover";
        bot.stateTimer = 0;
      }
    }
  }

  _updateGrasslandBoss(boss, dt, distToHero, absDist, groundY) {
    boss.stateTimer += dt;
    boss.facing = distToHero < 0 ? -1 : 1;
    boss.y = groundY;

    if (boss.state === "normal") {
      boss.x += boss.facing * boss.speed * 0.75 * dt;
      boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX, boss.x));
      if (boss.stateTimer >= 2.6) {
        boss.state = "attack";
        boss.stateTimer = 0;
        boss.volleyFired = false;
      }
    } else if (boss.state === "attack") {
      if (!boss.volleyFired && boss.stateTimer >= 0.55) {
        boss.volleyFired = true;
        // Fire 3 fanned crystal shards toward the squirrel!
        const angles = [-0.28, 0, 0.24];
        for (const a of angles) {
          const speed = 82;
          const vx = boss.facing * Math.cos(a) * speed;
          const vy = Math.sin(a) * speed;
          this.projectiles.push({
            fromHero: false,
            kind: "crystal",
            x: boss.x + boss.facing * 12,
            y: boss.y - 20,
            vx,
            vy,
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
      // Armored ring form holds steady for 2.1s, then opens back into normal form
      if (boss.stateTimer >= 2.1) {
        boss.state = "normal";
        boss.stateTimer = 0;
      }
    } else if (boss.state === "final") {
      // Tall winged spirit drifts slowly and fires rhythmic crystal shards
      boss.x += boss.facing * boss.speed * 0.6 * dt;
      boss.x = Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX, boss.x));
      boss.attackCooldown -= dt;
      if (boss.attackCooldown <= 0 && absDist < 175) {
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

  _updateProjectiles(dt) {
    const h = this.hero;
    const remaining = [];

    for (const p of this.projectiles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0 || p.x < 0 || p.x > this.stage.length || p.y > this.stage.groundY + 4) {
        continue;
      }

      let hit = false;
      if (p.fromHero) {
        for (const e of this.stage.enemies) {
          if (e.defeated || e.dying) continue;
          if (
            p.x >= e.x - e.w / 2 &&
            p.x <= e.x + e.w / 2 &&
            p.y >= e.y - e.h &&
            p.y <= e.y
          ) {
            this._damageEnemy(e, p.damage, Math.sign(p.vx) * 14);
            hit = true;
            break;
          }
        }
      } else {
        if (
          p.x >= h.x - 5 &&
          p.x <= h.x + 5 &&
          p.y >= h.y - 16 &&
          p.y <= h.y
        ) {
          this._damageHero(p.damage, Math.sign(p.vx) || -1);
          hit = true;
        }
      }

      if (!hit) remaining.push(p);
    }

    this.projectiles = remaining;
  }

  _openChest(chest) {
    if (chest.opened) return;
    chest.opened = true;
    this.sfx.playPickup();
    if (chest.reward === "potion") {
      this.questState.potions += 1;
      this.questState.acorns += 5;
      this.stageStats.acornsEarned += 5;
      this._addPopup(chest.x, chest.y - 16, "+1 Potion!", "#ffb3c1");
    } else {
      this.questState.acorns += 10;
      this.questState.xp += 18;
      this.stageStats.acornsEarned += 10;
      this.stageStats.xpEarned += 18;
      this._addPopup(chest.x, chest.y - 16, "+10 Acorns & XP!", "#fff1a8");
    }
  }

  _updatePickupsAndChests() {
    const h = this.hero;
    for (const p of this.stage.pickups) {
      if (p.collected) continue;
      if (Math.abs(h.x - p.x) < 10 && Math.abs(h.y - 8 - p.y) < 13) {
        p.collected = true;
        this.sfx.playPickup();
        if (p.type === "potion") {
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

    for (const ch of this.stage.chests) {
      if (ch.opened) continue;
      if (Math.abs(h.x - ch.x) < 11 && Math.abs(h.y - ch.y) < 14) {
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
    const groundY = this.stage.groundY;
    const blooms = [];

    pctx.clearRect(0, 0, PW, PH);

    // 1. Sunlit HD-2D Grassland sky + drifting pixel clouds
    pctx.fillStyle = "#fff5cc";
    pctx.fillRect(0, 0, PW, 28);
    pctx.fillStyle = "#bce9f7";
    pctx.fillRect(0, 28, PW, 32);
    pctx.fillStyle = "#7ccce6";
    pctx.fillRect(0, 60, PW, groundY - 60);

    // Bayer dither seam
    pctx.fillStyle = "#bce9f7";
    for (let x = 0; x < PW; x += 2) pctx.fillRect(x, 27, 1, 1);
    pctx.fillStyle = "#7ccce6";
    for (let x = 1; x < PW; x += 2) pctx.fillRect(x, 59, 1, 1);

    // Parallax clouds
    for (let i = 0; i < 4; i += 1) {
      const cx = Math.round(((i * 78 + this.time * 2 - camX * 0.14) % (PW + 40) + (PW + 40)) % (PW + 40) - 20);
      const cy = 12 + (i % 2) * 12;
      pctx.fillStyle = "#ffffff";
      pctx.fillRect(cx, cy, 20, 5);
      pctx.fillRect(cx + 4, cy - 3, 12, 4);
    }

    // Parallax rolling emerald hills
    for (let x = 0; x < PW; x += 1) {
      const wxFar = x + camX * 0.22;
      const hFar = Math.round(18 + Math.sin(wxFar * 0.032) * 8 + Math.cos(wxFar * 0.06) * 4);
      pctx.fillStyle = "#6bb384";
      pctx.fillRect(x, groundY - hFar, 1, hFar);

      const wxNear = x + camX * 0.45;
      const hNear = Math.round(10 + Math.sin(wxNear * 0.055 + 1.2) * 5);
      pctx.fillStyle = "#48995d";
      pctx.fillRect(x, groundY - hNear, 1, hNear);
    }

    // 2. Background scenery props
    for (const prop of this.stage.scenery) {
      const sx = prop.x - camX;
      if (sx < -24 || sx > PW + 24) continue;
      drawSceneryProp(pctx, prop, sx, prop.y);
    }

    // 3. Safe mossy Grassland ground
    pctx.fillStyle = "#5e3e28";
    pctx.fillRect(0, groundY, PW, PH - groundY);
    pctx.fillStyle = "#52c25e";
    pctx.fillRect(0, groundY, PW, 4);
    pctx.fillStyle = "#90f088";
    pctx.fillRect(0, groundY, PW, 1);
    pctx.fillStyle = "#2f6b3a";
    pctx.fillRect(0, groundY + 4, PW, 1);
    for (let gx = -(camX % 12); gx < PW; gx += 12) {
      pctx.fillStyle = "#4a2f1d";
      pctx.fillRect(gx + 2, groundY + 7, 4, 2);
      pctx.fillStyle = "#755035";
      pctx.fillRect(gx + 7, groundY + 11, 3, 2);
    }

    // 4. Elevated mossy platforms
    for (const plat of this.stage.platforms) {
      const sx = Math.round(plat.x - camX);
      if (sx + plat.w < -4 || sx > PW + 4) continue;
      pctx.fillStyle = "#1f1610";
      pctx.fillRect(sx - 1, plat.y - 1, plat.w + 2, plat.h + 2);
      pctx.fillStyle = "#62d46a";
      pctx.fillRect(sx, plat.y, plat.w, 2);
      pctx.fillStyle = "#90f088";
      pctx.fillRect(sx, plat.y, plat.w, 1);
      pctx.fillStyle = "#7d5536";
      pctx.fillRect(sx, plat.y + 2, plat.w, plat.h - 2);
    }

    // 5. Spring Shrooms, Chests, Pickups, & Stage Exit Portal
    for (const sp of this.stage.springs) {
      const sx = sp.x - camX;
      if (sx < -16 || sx > PW + 16) continue;
      drawSpringShroom(pctx, sx, sp.y, sp.bounceTimer);
    }
    for (const ch of this.stage.chests) {
      const sx = ch.x - camX;
      if (sx < -16 || sx > PW + 16) continue;
      drawChest(pctx, sx, ch.y, ch.opened, blooms);
    }
    for (const p of this.stage.pickups) {
      if (p.collected) continue;
      const sx = p.x - camX;
      if (sx < -12 || sx > PW + 12) continue;
      drawPickup(pctx, p, sx, p.y, this.time, blooms);
    }

    const portalSx = this.stage.portal.x - camX;
    if (portalSx > -24 && portalSx < PW + 24) {
      drawStagePortal(
        pctx,
        portalSx,
        this.stage.portal.y,
        this.stage.portal.unlocked,
        this.time,
        blooms,
      );
    }

    // 6. Enemies, Miniboss & 4-Form Grassland Boss
    for (const e of this.stage.enemies) {
      if (e.defeated) continue;
      const sx = e.x - camX;
      if (sx < -44 || sx > PW + 44) continue;
      drawEnemySprite(pctx, e, sx, e.y, this.time, blooms);

      // Tiny overhead pixel HP bar for damaged normal mobs
      if (!e.isBoss && !e.isMiniboss && !e.dying && e.hp < e.maxHp) {
        const bw = 14;
        const bx = Math.round(sx - bw / 2);
        const by = Math.round(e.y - e.h - 5);
        pctx.fillStyle = "#1f1610";
        pctx.fillRect(bx - 1, by - 1, bw + 2, 4);
        pctx.fillStyle = "#ff5c72";
        pctx.fillRect(bx, by, Math.max(1, Math.round((e.hp / e.maxHp) * bw)), 2);
      }
    }

    // 7. Hero Scarf Squirrel!
    const heroSx = this.hero.x - camX;
    pctx.fillStyle = "rgba(25, 45, 30, 0.32)";
    pctx.fillRect(Math.round(heroSx - 5), groundY, 11, 1);
    drawHeroSprite(
      pctx,
      heroSx,
      this.hero.y,
      {
        facing: this.hero.facing,
        action: this.hero.action,
        actionProgress: this.hero.actionDuration > 0 ? this.hero.actionTimer / this.hero.actionDuration : 0,
        invulnTimer: this.hero.invulnTimer,
      },
      this.time,
      blooms,
    );

    // 8. Projectiles (Arrows, Spores, Plasma, Boss Crystals)
    for (const proj of this.projectiles) {
      const sx = proj.x - camX;
      if (sx < -12 || sx > PW + 12) continue;
      drawProjectile(pctx, proj, sx, proj.y, blooms);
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

    // Warm sunlit diagonal HD god-rays scrolling smoothly with parallax
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 3; i += 1) {
      const rx = ((i * 340 - camX * 1.1) % 1020 + 1020) % 1020 - 80;
      const rayGrad = ctx.createLinearGradient(rx, 0, rx + 110, H * 0.85);
      rayGrad.addColorStop(0, "rgba(255, 246, 185, 0.24)");
      rayGrad.addColorStop(1, "rgba(255, 246, 185, 0)");
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 120, 0);
      ctx.lineTo(rx + 250, H);
      ctx.lineTo(rx + 95, H);
      ctx.closePath();
      ctx.fill();
    }

    // Additive bloom halos queued by sprites & projectiles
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

    // Subtle HD-2D atmospheric edge vignette
    ctx.save();
    const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.65);
    vig.addColorStop(0, "rgba(18, 22, 34, 0)");
    vig.addColorStop(1, "rgba(18, 22, 34, 0.22)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // Floating crisp RPG damage, XP, & heal popups
    ctx.font = '800 18px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    for (const pop of this.popups) {
      const pxX = (pop.x - camX) * SCALE;
      const pxY = pop.y * SCALE;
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
