// The screenshot scenes behind ?shot=start|play|end. Each one stages a
// real game state (no fake frame, no borrowed image), so the frame is
// what a short game really looks like, and the same seed always gives
// the same frame.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    // Mid-puzzle: the radio clue heard, the key collected, the drawer
    // still locked, Aya's key dialogue visible, one inventory slot full.
    world.state.screen = 'play';
    world.state.radioPlayed = true;
    world.state.keyTaken = true;
    world.state.selected = 2;
    world.state.dialogue = 'Aya: "Kunci kecil itu! Di balik teko — dapat! Sekarang buka lacinya."';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // Won: both inventory objects collected, coffee brewed and served.
    world.state.screen = 'win';
    world.state.radioPlayed = true;
    world.state.keyTaken = true;
    world.state.drawerUnlocked = true;
    world.state.beansTaken = true;
    world.state.brewed = true;
    world.state.won = true;
    world.state.served = true;
    world.state.dialogue = 'Pak Dedi: "Terima kasih! Kopi Senja tersaji — nikmat sekali."';
    return { screen: SCREEN_WIN };
  }
  world.state.screen = 'title';
  return { screen: SCREEN_TITLE };
}
