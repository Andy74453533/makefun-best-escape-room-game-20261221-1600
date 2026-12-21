// shots.js — ?shot=cover|dial|keypad|escape stages the real game at four
// honest moments for screenshots: same state, same renderers, no mock-ups.

import { give } from './state.js';

export function stageShot(state, shot) {
  if (!shot) return false;
  // Freeze the clocks so a screenshot is a composed moment, not a blur.
  state.startedAt = performance.now() - 4 * 60 * 1000 - 37000;
  state.lastProgressAt = performance.now();
  if (shot === 'cover') {
    // Mid-game: drawer beaten, strongbox hauled up, inventory in hand,
    // keypad still dead on the wall, door bolts red.
    state.readNote = true;
    state.tookBrassKey = true;
    state.drawerOpen = true;
    state.drawerSlide = 1;
    state.crankFitted = true;
    state.strongboxUp = true;
    state.boxRise = 1;
    give(state, 'brassKey');
    give(state, 'crank');
    give(state, 'logbook');
    state.selectedId = 'logbook';
    state.hoverId = 'door';
    state.narration = 'Three locks hold the iron door. The strongbox is up — its dials want a number the room already knows.';
    return true;
  }
  if (shot === 'dial') {
    state.readNote = true;
    state.tookBrassKey = true;
    state.drawerOpen = true;
    state.drawerSlide = 1;
    state.crankFitted = true;
    state.strongboxUp = true;
    state.boxRise = 1;
    state.dials = [4, 1, 2];
    give(state, 'brassKey');
    give(state, 'crank');
    give(state, 'logbook');
    state.panel = 'dial';
    state.narration = 'Three brass dials. The logbook and the tide chart between them know this number.';
    return true;
  }
  if (shot === 'keypad') {
    state.readNote = true;
    state.tookBrassKey = true;
    state.drawerOpen = true;
    state.drawerSlide = 1;
    state.crankFitted = true;
    state.strongboxUp = true;
    state.boxRise = 1;
    state.strongboxOpen = true;
    state.dials = [4, 1, 7];
    state.powerOn = true;
    give(state, 'brassKey');
    give(state, 'crank');
    give(state, 'logbook');
    give(state, 'ironKey');
    state.selectedId = 'ironKey';
    state.keypadEntry = '39';
    state.panel = 'keypad';
    state.narration = 'Power hums, the keypad glows. The year over the door, read the way the sea reads it…';
    return true;
  }
  if (shot === 'escape') {
    state.readNote = true;
    state.tookBrassKey = true;
    state.drawerOpen = true;
    state.drawerSlide = 1;
    state.crankFitted = true;
    state.strongboxUp = true;
    state.boxRise = 1;
    state.strongboxOpen = true;
    state.dials = [4, 1, 7];
    state.powerOn = true;
    state.keypadBolt = true;
    state.doorUnlocked = true;
    state.doorOpen = true;
    state.doorSwing = 1;
    state.won = true;
    state.elapsed = 277;
    give(state, 'brassKey');
    give(state, 'crank');
    give(state, 'logbook');
    state.panel = 'win';
    state.narration = 'The iron door swings wide on the first grey light. Across the yard the tower waits. Time to light it.';
    return true;
  }
  return false;
}
