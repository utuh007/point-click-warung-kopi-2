// Keyboard and pointer input for Warung Kopi Senja.
// Mouse: click a hotspot (or Pak Dedi to serve), hover highlights it.
// Keyboard: 1/2/3 select a hotspot, Enter activates it, Space starts,
// R restarts after winning. One-shot presses are queued as flags and
// taken once by the loop, so a press between frames is never lost.

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;

export function createInput(canvas, toLogical) {
  let actions = 0;
  let selectedKey = -1;
  let hovered = -1;
  let clicked = null;
  let mouseX = -1;
  let mouseY = -1;

  function logicalPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    return toLogical(x, y);
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Digit1') selectedKey = 0;
    else if (event.code === 'Digit2') selectedKey = 1;
    else if (event.code === 'Digit3') selectedKey = 2;
    else if (event.code === 'Enter' || event.code === 'Space') {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (event.code === 'KeyR') {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else return;
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    const point = logicalPoint(event);
    mouseX = point.x;
    mouseY = point.y;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = logicalPoint(event);
    mouseX = point.x;
    mouseY = point.y;
    clicked = { x: point.x, y: point.y };
  });

  canvas.addEventListener('pointerleave', () => {
    hovered = -1;
    mouseX = -1;
    mouseY = -1;
  });

  return {
    mouse() {
      return { x: mouseX, y: mouseY };
    },
    takeSelectedKey() {
      const taken = selectedKey;
      selectedKey = -1;
      return taken;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClick() {
      const taken = clicked;
      clicked = null;
      return taken;
    },
    setHovered(index) {
      hovered = index;
    },
    hovered() {
      return hovered;
    },
  };
}
