// state.js — the whole game state in one object, plus the item catalogue and
// the hint ladder. No drawing and no input here: puzzles.js mutates this,
// the renderers only read it.

// Every carryable thing. `icon` names the little drawing inventory.js makes.
export const ITEMS = {
  brassKey: { name: 'Small brass key', short: 'brass key', icon: 'key-brass', blurb: 'Warm from the teapot. It fits a small lock.' },
  crank:    { name: 'Iron crank handle', short: 'crank', icon: 'crank', blurb: 'A square socket on one end. Something here turns.' },
  logbook:  { name: "Keeper's logbook", short: 'logbook', icon: 'book', blurb: 'Click it again to read the last entries.' },
  fuse:     { name: 'Glass fuse', short: 'fuse', icon: 'fuse', blurb: 'A spare fuse, intact. The fuse box by the door is dead.' },
  ironKey:  { name: 'Iron door key', short: 'iron key', icon: 'key-iron', blurb: 'Heavy, cold, and shaped for the big door.' },
};

// The three locks on the iron door, in the order the room teaches them.
export const LOCKS = [
  { id: 'drawer',  label: 'Desk drawer',   how: 'small brass key' },
  { id: 'strongbox', label: 'Strongbox dial', how: 'three-number dial' },
  { id: 'door',    label: 'Iron door',     how: 'keypad bolt + iron key' },
];

export function freshState() {
  return {
    startedAt: performance.now(),
    elapsed: 0,              // seconds, frozen when the door opens
    won: false,
    // progress flags, roughly in chain order
    readNote: false,
    tookBrassKey: false,
    drawerOpen: false,
    crankFitted: false,
    strongboxUp: false,      // winch has raised it into the hatch
    strongboxOpen: false,
    powerOn: false,          // fuse replaced
    keypadBolt: false,       // keypad code accepted
    doorUnlocked: false,     // iron key turned
    doorOpen: false,
    // inventory: item ids in pickup order; selectedId is the one in hand
    inventory: [],
    selectedId: null,
    // interaction chrome
    panel: null,             // 'note' | 'poster' | 'logbook' | 'clock' | 'keypad' | 'dial' | 'help' | 'win'
    hoverId: null,
    narration: 'The storm has sealed the keeper’s cabin. Three locks hold the iron door — and the light must be lit by dawn.',
    narrationAt: 0,
    // keypad / dial working values
    keypadEntry: '',
    keypadShake: 0,
    dials: [0, 0, 0],
    dialShake: 0,
    // hint system: a hint is offered only once the room has stalled
    lastProgressAt: performance.now(),
    hintReadyAt: 0,
    hintsUsed: 0,
    // animation clocks (seconds, advanced by main.js)
    t: 0,
    doorSwing: 0,            // 0 shut … 1 wide open
    boxRise: 0,              // 0 down the shaft … 1 in the hatch
    drawerSlide: 0,
    lightning: 0,            // flash strength, decays
    nextLightning: 6,
    muted: false,
  };
}

// Say something in the narration bar (and to screen readers via main.js).
export function narrate(state, text) {
  state.narration = text;
  state.narrationAt = state.t;
}

// Mark real progress: resets the stall timer that gates the hint button.
export function progressed(state) {
  state.lastProgressAt = performance.now();
}

export function give(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function has(state, itemId) {
  return state.inventory.includes(itemId);
}

// The next unsolved step, used by the hint button. Each line points at the
// clue, never at the answer itself.
export function nextHint(state) {
  if (!state.readNote) return 'Something is pinned to the wall above the desk. Read it first.';
  if (!state.tookBrassKey) return '“Where the tea stays warm.” Look at the stove.';
  if (!state.drawerOpen) return 'Select the brass key in your inventory, then click the desk drawer.';
  if (!state.crankFitted) return 'The logbook mentions a winch. The crank fits the wheel beside the hatch.';
  if (!state.strongboxUp) return 'Turn the winch wheel again to haul the strongbox up.';
  if (!state.strongboxOpen) return 'The logbook says the strongbox takes the midnight tide. The tide chart is on the wall.';
  if (!state.powerOn) return 'The fuse box beside the door is dead. You are carrying its cure.';
  if (!state.keypadBolt) return 'The door code is carved over the door — but the logbook says to read it the way the sea reads it.';
  if (!state.doorUnlocked) return 'One bolt left. Select the iron key and click the door.';
  if (!state.doorOpen) return 'Both bolts are drawn. Click the door and step into the dawn.';
  return 'You are out. The light is lit.';
}

// How many of the three locks are beaten, for the top bar pips.
export function locksBeaten(state) {
  let n = 0;
  if (state.drawerOpen) n++;
  if (state.strongboxOpen) n++;
  if (state.doorUnlocked && state.keypadBolt) n++;
  return n;
}
