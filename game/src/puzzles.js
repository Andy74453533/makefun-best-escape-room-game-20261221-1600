// puzzles.js — the lock chain and every click's consequence. The room answers
// in order: note → teapot key → drawer (crank + logbook) → winch raises the
// strongbox → dial from the tide chart → fuse + iron key → power, keypad
// (the carved year read backwards), iron key → dawn.

import { ITEMS, narrate, progressed, give, has, nextHint } from './state.js';
import { sfx } from './audio.js';

export const DIAL_CODE = [4, 1, 7];      // the midnight tide, 4.17 m, point dropped
export const KEYPAD_CODE = '3981';       // 1893 carved over the door, read backwards
export const CARVED_YEAR = '1893';
export const HINT_STALL_MS = 45000;      // hint wakes after 45 s without progress
export const HINT_COOLDOWN_MS = 25000;

function useOn(state, itemId, targetName, wrongLine) {
  if (state.selectedId && state.selectedId !== itemId) {
    narrate(state, `The ${ITEMS[state.selectedId].name.toLowerCase()} does nothing for ${targetName}.`);
    sfx.denied();
    return false;
  }
  if (state.selectedId === itemId) return true;
  if (has(state, itemId)) {
    narrate(state, wrongLine);
    return false;
  }
  return false;
}

// One click on a room hotspot. Returns true when something changed.
export function clickHotspot(state, id) {
  if (state.won) return false;
  switch (id) {
    case 'note':
      state.panel = 'note';
      if (!state.readNote) { state.readNote = true; progressed(state); }
      sfx.paper();
      return true;
    case 'poster':
      state.panel = 'poster';
      sfx.paper();
      return true;
    case 'clock':
      state.panel = 'clock';
      sfx.click();
      return true;
    case 'painting':
      narrate(state, 'A ship riding out weather like tonight’s. Someone has painted the lighthouse dark.');
      sfx.click();
      return true;
    case 'shelf':
      narrate(state, 'Lamp oil, spare wicks, a bottle labelled in a hand you almost recognise. Nothing that opens a door.');
      sfx.click();
      return true;
    case 'window':
      narrate(state, 'Rain needling the glass, waves shouldering the rocks — and across the yard, the tower standing dark. It must be lit.');
      sfx.click();
      return true;
    case 'rug':
      narrate(state, 'You lift the rug. Bare boards, a century of grit, no trapdoor. The keeper paced here, waiting out storms.');
      sfx.click();
      return true;
    case 'crates':
      narrate(state, 'Lamp oil and coiled rope, stencilled with the year the station was built. Heavy, and no help with locks.');
      sfx.click();
      return true;
    case 'stove': return clickStove(state);
    case 'desk':
      narrate(state, state.drawerOpen
        ? 'Ink, a pen worn to a stub, charts of a coast that wants you gone.'
        : 'Charts, ink, a cold cup — and one locked drawer.');
      sfx.click();
      return true;
    case 'drawer': return clickDrawer(state);
    case 'winch': return clickWinch(state);
    case 'hatch': return clickHatch(state);
    case 'fusebox': return clickFuseBox(state);
    case 'keypad': return clickKeypad(state);
    case 'door': return clickDoor(state);
    default: return false;
  }
}

function clickStove(state) {
  if (!state.tookBrassKey) {
    state.tookBrassKey = true;
    give(state, 'brassKey');
    state.selectedId = 'brassKey';
    narrate(state, 'Inside the teapot, where the tea stays warm: a small brass key. Of course.');
    sfx.pickup();
    progressed(state);
    return true;
  }
  narrate(state, 'The stove ticks as it cools. The teapot is empty now, and honest about it.');
  sfx.click();
  return true;
}

function clickDrawer(state) {
  if (state.drawerOpen) {
    narrate(state, 'The drawer holds only pencil shavings and a smell of cedar now.');
    sfx.click();
    return true;
  }
  if (!has(state, 'brassKey')) {
    narrate(state, 'Locked. A small keyhole, polished bright by years of thumbs.');
    sfx.denied();
    return true;
  }
  if (!useOn(state, 'brassKey', 'the drawer', 'The brass key would fit. Select it, then click the drawer.')) return true;
  state.drawerOpen = true;
  give(state, 'crank');
  give(state, 'logbook');
  state.selectedId = 'logbook';
  narrate(state, 'The drawer slides open: an iron crank handle, and the keeper’s logbook. You take both.');
  sfx.keyTurn();
  setTimeout(() => sfx.drawer(), 180);
  progressed(state);
  return true;
}

function clickWinch(state) {
  if (!state.crankFitted) {
    if (!has(state, 'crank')) {
      narrate(state, 'A winch over the dumbwaiter shaft. Its crank handle is missing — the square socket stares at you.');
      sfx.denied();
      return true;
    }
    if (!useOn(state, 'crank', 'the winch', 'The crank would fit that socket. Select it, then click the winch.')) return true;
    state.crankFitted = true;
    narrate(state, 'The crank seats into the socket with a clunk. One more click to haul.');
    sfx.keyTurn();
    progressed(state);
    return true;
  }
  if (!state.strongboxUp) {
    state.strongboxUp = true;
    narrate(state, 'You haul, ratchet by ratchet, until a strongbox rises out of the shaft and settles in the hatch. Three dials. No keyhole.');
    sfx.ratchet();
    progressed(state);
    return true;
  }
  narrate(state, 'The winch has given up everything the shaft was hiding.');
  sfx.click();
  return true;
}

function clickHatch(state) {
  if (!state.strongboxUp) {
    narrate(state, 'The dumbwaiter shaft drops into blackness. A rope runs up to the winch wheel — something heavy hangs below.');
    sfx.click();
    return true;
  }
  if (state.strongboxOpen) {
    narrate(state, 'The strongbox stands open and empty, smelling of machine oil.');
    sfx.click();
    return true;
  }
  state.panel = 'dial';
  narrate(state, 'Three brass dials. The logbook and the tide chart between them know this number.');
  sfx.click();
  return true;
}

// Turn one dial wheel by delta (+1 / -1); checks the combination.
export function turnDial(state, index, delta) {
  if (state.strongboxOpen) return;
  state.dials[index] = (state.dials[index] + delta + 10) % 10;
  sfx.dialTick();
  if (state.dials.every((d, i) => d === DIAL_CODE[i])) {
    state.strongboxOpen = true;
    give(state, 'fuse');
    give(state, 'ironKey');
    state.selectedId = 'fuse';
    narrate(state, 'Four-one-seven. The lid springs: a glass fuse and a heavy iron key, laid in oilcloth like cutlery.');
    sfx.dialOpen();
    progressed(state);
    setTimeout(() => { if (state.panel === 'dial') state.panel = null; }, 900);
  }
}

function clickFuseBox(state) {
  if (state.powerOn) {
    narrate(state, 'The fuse hums, the keypad glows, the cabin feels less like a held breath.');
    sfx.click();
    return true;
  }
  if (!has(state, 'fuse')) {
    narrate(state, 'The fuse is a blackened thread of glass. Whatever it fed — the keypad, by the look of the wiring — is dead.');
    sfx.denied();
    return true;
  }
  if (!useOn(state, 'fuse', 'the fuse box', 'You have a spare fuse. Select it, then click the fuse box.')) return true;
  state.powerOn = true;
  state.inventory = state.inventory.filter((i) => i !== 'fuse');
  state.selectedId = 'ironKey';
  narrate(state, 'The new fuse seats. Somewhere in the walls a hum starts, and the keypad beside the door wakes up amber.');
  sfx.fuseIn();
  progressed(state);
  return true;
}

function clickKeypad(state) {
  if (state.keypadBolt) {
    narrate(state, 'The keypad shows a steady green. Its bolt is drawn; the key’s bolt remains.');
    sfx.click();
    return true;
  }
  if (!state.powerOn) {
    narrate(state, 'Dead plastic. No power, no code, no bolt moving. The fuse box beside it tells the story.');
    sfx.denied();
    return true;
  }
  state.panel = 'keypad';
  narrate(state, 'Four digits. The year over the door, read the way the sea reads it — if the logbook is to be believed.');
  sfx.click();
  return true;
}

// One keypad press: '0'..'9', 'clear', or 'enter'.
export function pressKeypad(state, key) {
  if (state.keypadBolt || !state.powerOn) return;
  if (key === 'clear') {
    state.keypadEntry = '';
    sfx.click();
    return;
  }
  if (key === 'enter') {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.keypadBolt = true;
      state.keypadEntry = '';
      narrate(state, 'Green. Deep in the door, a bolt slides home with a sound like a book closing. One lock left.');
      sfx.bolt();
      progressed(state);
      setTimeout(() => { if (state.panel === 'keypad') state.panel = null; }, 800);
    } else {
      state.keypadShake = 1;
      state.keypadEntry = '';
      narrate(state, 'Red, and a buzz that goes through your teeth. Not that order of digits.');
      sfx.denied();
    }
    return;
  }
  if (state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    sfx.beep(Number(key));
    if (state.keypadEntry.length === 4) pressKeypad(state, 'enter');
  }
}

function clickDoor(state) {
  if (state.doorOpen) return true;
  if (state.doorUnlocked && state.keypadBolt) {
    state.doorOpen = true;
    state.won = true;
    state.elapsed = Math.floor((performance.now() - state.startedAt) / 1000);
    narrate(state, 'The iron door swings wide on the first grey light. Across the yard the tower waits. Time to light it.');
    sfx.creak();
    setTimeout(() => sfx.win(), 500);
    progressed(state);
    setTimeout(() => { state.panel = 'win'; }, 1400);
    return true;
  }
  if (!state.doorUnlocked && has(state, 'ironKey')) {
    if (!useOn(state, 'ironKey', 'the door', 'The iron key belongs in this door. Select it, then click the door.')) return true;
    state.doorUnlocked = true;
    state.inventory = state.inventory.filter((i) => i !== 'ironKey');
    state.selectedId = null;
    narrate(state, state.keypadBolt
      ? 'The iron key turns like it has been waiting all night. Both bolts are drawn — click the door.'
      : 'The iron key turns and its bolt draws back. The keypad’s bolt still holds the door fast.');
    sfx.keyTurn();
    progressed(state);
    return true;
  }
  const held = [];
  if (!state.keypadBolt) held.push(state.powerOn ? 'the keypad bolt' : 'the keypad bolt (dead, for now)');
  if (!state.doorUnlocked) held.push('the key bolt');
  narrate(state, `Iron, cold, and honest about it: ${held.join(' and ')} still hold${held.length === 1 ? 's' : ''} it. Carved over the lintel: ${CARVED_YEAR}.`);
  sfx.denied();
  return true;
}

// Clicking an inventory slot selects the item; the logbook opens when read.
export function clickInventory(state, itemId) {
  if (itemId === 'logbook' && state.selectedId === 'logbook') {
    state.panel = 'logbook';
    sfx.paper();
    return;
  }
  state.selectedId = state.selectedId === itemId ? null : itemId;
  narrate(state, `${ITEMS[itemId].name}. ${ITEMS[itemId].blurb}`);
  sfx.click();
}

export function hintAvailable(state, now = performance.now()) {
  return !state.won && now - state.lastProgressAt >= HINT_STALL_MS && now >= state.hintReadyAt;
}

export function askHint(state) {
  const now = performance.now();
  if (!hintAvailable(state, now)) {
    const wait = Math.max(0, Math.ceil((HINT_STALL_MS - (now - state.lastProgressAt)) / 1000));
    narrate(state, wait > 0
      ? 'The room is still teaching you. A hint will come if you stall.'
      : 'One hint at a time. Let that one settle.');
    sfx.click();
    return;
  }
  state.hintsUsed++;
  state.hintReadyAt = now + HINT_COOLDOWN_MS;
  state.lastProgressAt = now - HINT_STALL_MS + HINT_COOLDOWN_MS;
  narrate(state, `Hint: ${nextHint(state)}`);
  sfx.paper();
}
