import test from "node:test";
import assert from "node:assert/strict";

import { SQUIRREL_ZONES, WASH_STEPS } from "../src/constants.js";
import {
  applyToolAt,
  awardWashCompletion,
  createInitialGameState,
  createWashSession,
  generateSquirrel,
  getCurrentStep,
  getStepProgress,
  getTotalNutValue,
  refillShampooFree,
  sanitizeLoadedState,
  updateSessionStress,
} from "../src/state.js";
import { clearSavedGame, hasSavedGame, loadSavedGame, saveGame } from "../src/storage.js";

function makeDeterministicRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test("completes all 6 wash steps in order and awards nuts", () => {
  const rng = makeDeterministicRng(7);
  const gameState = createInitialGameState();
  const squirrel = generateSquirrel(rng);
  const session = createWashSession(squirrel);

  session.styleMode = squirrel.preferredStyle;

  for (let stepIdx = 0; stepIdx < WASH_STEPS.length; stepIdx++) {
    assert.equal(getCurrentStep(session).id, WASH_STEPS[stepIdx].id);
    let completed = false;
    for (let tick = 0; tick < 80 && !completed; tick++) {
      for (const zone of SQUIRREL_ZONES) {
        const res = applyToolAt(session, gameState, zone.x, zone.y, 0.2);
        if (res.stepCompleted) {
          completed = true;
          break;
        }
      }
    }
    assert.equal(completed, true, `Step ${WASH_STEPS[stepIdx].id} should complete`);
  }

  assert.equal(session.completed, true);
  assert.equal(session.chosenStyle, squirrel.preferredStyle);
  assert.equal(gameState.supplies.shampooUses, gameState.supplies.maxShampooUses - 1);

  const reward = awardWashCompletion(gameState, session, rng);
  assert.equal(reward.matchedStyle, true);
  assert.equal(reward.nutValueEarned, squirrel.dirtLevel.baseNuts + 1);
  assert.equal(getTotalNutValue(gameState.wealth.nuts), reward.nutValueEarned);
  assert.equal(gameState.stats.squirrelsWashed, 1);
});

test("high hair dryer raises stress, warns, calms when stopped/slowed, and spooks if ignored", () => {
  const rng = makeDeterministicRng(13);
  const squirrel = generateSquirrel(rng);
  const session = createWashSession(squirrel);
  session.stepIndex = 4; // dry step
  session.dryMode = "dryer_high";

  // Blow on High until warning triggers
  let lastState = null;
  for (let i = 0; i < 40; i++) {
    lastState = updateSessionStress(session, true, 0.1);
  }
  assert.ok(session.stress >= 65, "Stress should reach warning threshold on High dryer");
  assert.equal(lastState.status, "warning");
  assert.equal(session.spooked, false);

  // Switch to Low (or stop) -> squirrel calms back down and stays!
  session.dryMode = "dryer_low";
  const stressBeforeCalm = session.stress;
  for (let i = 0; i < 20; i++) {
    lastState = updateSessionStress(session, true, 0.1);
  }
  assert.ok(session.stress < stressBeforeCalm, "Stress should decrease on Low dryer");
  assert.equal(session.spooked, false);

  // Now hold High continuously past max + grace timer -> squirrel leaves unpaid
  session.dryMode = "dryer_high";
  let spookedNow = false;
  for (let i = 0; i < 120; i++) {
    const res = updateSessionStress(session, true, 0.1);
    if (res.spookedNow) {
      spookedNow = true;
      break;
    }
  }
  assert.equal(spookedNow, true);
  assert.equal(session.spooked, true);
});

test("shampoo supply blocks gently when empty and refills cleanly", () => {
  const gameState = createInitialGameState();
  gameState.supplies.shampooUses = 0;
  const session = createWashSession(generateSquirrel(makeDeterministicRng(99)));
  session.stepIndex = 1; // shampoo step

  const blocked = applyToolAt(session, gameState, 0, 0, 0.2);
  assert.equal(blocked.needsShampooRefill, true);
  assert.equal(getStepProgress(session, "shampoo"), 0);

  refillShampooFree(gameState);
  assert.equal(gameState.supplies.shampooUses, gameState.supplies.maxShampooUses);

  const afterRefill = applyToolAt(session, gameState, 0, 0, 0.2);
  assert.equal(afterRefill.needsShampooRefill, false);
  assert.equal(afterRefill.shampooUsed, true);
});

test("single-slot local storage save/load round-trips safely", () => {
  const mem = createMemoryStorage();
  assert.equal(hasSavedGame(mem), false);

  const state = createInitialGameState();
  state.wealth.nuts.acorn = 5;
  state.wealth.nuts.walnut = 2;
  state.wealth.cashCents = 125;
  state.stats.squirrelsWashed = 3;

  assert.equal(saveGame(state, mem), true);
  assert.equal(hasSavedGame(mem), true);

  const loaded = loadSavedGame(mem);
  assert.equal(loaded.stats.squirrelsWashed, 3);
  assert.equal(loaded.wealth.cashCents, 125);
  assert.equal(getTotalNutValue(loaded.wealth.nuts), 11);

  const sanitizedBad = sanitizeLoadedState({ wealth: { cashCents: -50, nuts: { acorn: -3 } } });
  assert.equal(sanitizedBad.wealth.cashCents, 0);
  assert.equal(sanitizedBad.wealth.nuts.acorn, 0);

  clearSavedGame(mem);
  assert.equal(hasSavedGame(mem), false);
});
