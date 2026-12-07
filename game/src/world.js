// The game's rules and state, with no drawing and no browser in it:
// the three hotspots, the inventory (Kunci Kecil, Biji Kopi), the brew,
// and the serve that wins the game. activate() returns what happened,
// so the caller can play a sound and announce it without the world
// knowing about screens or sound.

import { DIALOGUE, HOTSPOTS } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_CLICK = 1;
export const EVENT_PICKUP = 2;
export const EVENT_UNLOCK = 4;
export const EVENT_BREW = 8;
export const EVENT_WIN = 16;

export function createWorld() {
  const state = {
    screen: 'title',
    selected: 0,
    hovered: -1,
    dialogue: DIALOGUE.intro,
    speaker: 'Aya',
    radioPlayed: false,
    keyTaken: false,
    drawerUnlocked: false,
    beansTaken: false,
    brewed: false,
    served: false,
    won: false,
    steps: 0,
    startedAt: 0,
    finishedAt: 0,
    elapsed: 0,
  };

  function inventory() {
    const items = [];
    if (state.keyTaken) items.push('key');
    if (state.beansTaken) items.push('beans');
    return items;
  }

  function reset() {
    state.screen = 'title';
    state.selected = 0;
    state.hovered = -1;
    state.dialogue = DIALOGUE.intro;
    state.radioPlayed = false;
    state.keyTaken = false;
    state.drawerUnlocked = false;
    state.beansTaken = false;
    state.brewed = false;
    state.served = false;
    state.won = false;
    state.steps = 0;
    state.startedAt = 0;
    state.finishedAt = 0;
    state.elapsed = 0;
  }

  function start() {
    reset();
    state.screen = 'play';
    state.startedAt = Date.now();
    state.dialogue = DIALOGUE.intro;
  }

  function win() {
    state.won = true;
    state.served = true;
    state.screen = 'win';
    state.finishedAt = Date.now();
    state.dialogue = DIALOGUE.win;
  }

  /** Activate a hotspot by id. Returns an event flag for sounds. */
  function activate(id) {
    if (state.screen !== 'play') return EVENT_NONE;
    state.steps += 1;
    if (id === 'kettle') {
      if (!state.keyTaken) {
        if (state.radioPlayed) {
          state.keyTaken = true;
          state.dialogue = DIALOGUE.keyFound;
          return EVENT_PICKUP;
        }
        state.dialogue = DIALOGUE.kettleCold;
        return EVENT_CLICK;
      }
      if (state.beansTaken && !state.brewed) {
        state.brewed = true;
        state.dialogue = DIALOGUE.brewReady;
        return EVENT_BREW;
      }
      state.dialogue = state.brewed ? DIALOGUE.brewed : DIALOGUE.kettleCold;
      return EVENT_CLICK;
    }
    if (id === 'radio') {
      if (!state.radioPlayed) {
        state.radioPlayed = true;
        state.dialogue = DIALOGUE.radioClue;
        return EVENT_CLICK;
      }
      state.dialogue = DIALOGUE.radioAgain;
      return EVENT_CLICK;
    }
    if (id === 'drawer') {
      if (!state.drawerUnlocked) {
        if (!state.keyTaken) {
          state.dialogue = DIALOGUE.drawerLocked;
          return EVENT_CLICK;
        }
        state.drawerUnlocked = true;
        state.beansTaken = true;
        state.dialogue = DIALOGUE.drawerOpen;
        return EVENT_UNLOCK;
      }
      state.dialogue = DIALOGUE.drawerEmpty;
      return EVENT_CLICK;
    }
    return EVENT_NONE;
  }

  /** Serve the brewed coffee to Pak Dedi. Only works once brewed. */
  function serve() {
    if (state.screen !== 'play') return EVENT_NONE;
    state.steps += 1;
    if (state.brewed) {
      win();
      return EVENT_WIN;
    }
    state.dialogue = DIALOGUE.dediWaiting;
    return EVENT_CLICK;
  }

  function activateSelected() {
    return activate(HOTSPOTS[state.selected].id);
  }

  function select(index) {
    state.selected = Math.max(0, Math.min(HOTSPOTS.length - 1, index));
  }

  function step(dt) {
    state.elapsed += dt;
  }

  return { state, inventory, reset, start, win, activate, serve, activateSelected, select, step };
}
