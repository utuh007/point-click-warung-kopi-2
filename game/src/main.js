// Boot and the one loop: input is read every frame, the world advances,
// and the renderer paints what is there. The game moves between three
// screens: title, play and win.
//
// ?seed=N fixes the random pattern. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { FIELD, HOTSPOTS, DEDI } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BREW, EVENT_CLICK, EVENT_PICKUP, EVENT_UNLOCK, EVENT_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const audio = createAudio();
void createRandom(seed);

function pointInRect(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
}

function toLogical(deviceX, deviceY) {
  const view = renderer.view;
  return { x: (deviceX - view.x) / view.scale, y: (deviceY - view.y) / view.scale };
}

function playEvent(event) {
  if (event & EVENT_WIN) audio.win();
  else if (event & EVENT_BREW) audio.brew();
  else if (event & EVENT_UNLOCK) audio.unlock();
  else if (event & EVENT_PICKUP) audio.pickup();
  else if (event & EVENT_CLICK) audio.click();
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    // Fixed time, so the shot is deterministic: same seed, same frame.
    renderer.draw(world.state, scene.screen, 0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, toLogical);
  let screen = SCREEN_TITLE;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.start();
    screen = SCREEN_PLAY;
    announce('Warung Kopi Senja. Cari kunci, buka laci, seduh kopi.');
  }

  function restart() {
    world.start();
    screen = SCREEN_PLAY;
    announce('Warung Kopi Senja. Cari kunci, buka laci, seduh kopi.');
  }

  function handleClick(point) {
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_WIN) {
      restart();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    // Pak Dedi first: serving is the win, and he stands apart from the hotspots.
    if (pointInRect(point, DEDI)) {
      playEvent(world.serve());
      screen = world.state.screen;
      announce(world.state.dialogue);
      return;
    }
    for (let index = 0; index < HOTSPOTS.length; index += 1) {
      if (pointInRect(point, HOTSPOTS[index])) {
        world.select(index);
        playEvent(world.activate(HOTSPOTS[index].id));
        announce(world.state.dialogue);
        return;
      }
    }
  }

  function handleActions() {
    const selectedKey = input.takeSelectedKey();
    if (selectedKey >= 0 && screen === SCREEN_PLAY) world.select(selectedKey);
    const actions = input.takeActions();
    if (actions & ACTION_RESTART && screen === SCREEN_WIN) restart();
    else if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_WIN) restart();
      else if (screen === SCREEN_PLAY) {
        playEvent(world.activateSelected());
        announce(world.state.dialogue);
      }
    }
    const click = input.takeClick();
    if (click) handleClick(click);
  }

  function updateHover() {
    if (screen !== SCREEN_PLAY) {
      input.setHovered(-1);
      world.state.hovered = -1;
      return;
    }
    const mouse = input.mouse();
    if (mouse.x < 0) {
      input.setHovered(-1);
      world.state.hovered = -1;
      return;
    }
    let hovered = -1;
    for (let index = 0; index < HOTSPOTS.length; index += 1) {
      if (pointInRect(mouse, HOTSPOTS[index])) hovered = index;
    }
    input.setHovered(hovered);
    world.state.hovered = hovered;
    canvas.style.cursor = hovered >= 0 || (world.state.brewed && pointInRect(mouse, DEDI)) ? 'pointer' : 'default';
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    handleActions();
    updateHover();
    world.step(dt);
    renderer.draw(world.state, screen, now / 1000);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  announce('Warung Kopi Senja. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
