// Drawing only: the world's state and the current screen in, pixels out.
// The 1280x720 playfield is scaled to fit the window and centred, the
// margin filled with the backdrop colour. All art is drawn procedurally
// on the canvas — no images, no fonts from the network.
import { AYA, DEDI, FIELD, FONT, FONT_SANS, HOTSPOTS, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function ellipse(context, x, y, rx, ry) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fill();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, font) {
    context.font = `${size}px ${font || FONT}`;
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function drawSky(time) {
    const gradient = context.createLinearGradient(0, 0, 0, 380);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(0.55, PALETTE.skyMid);
    gradient.addColorStop(1, PALETTE.skyLow);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, 380);
    // Low sun, glowing over the rooftops.
    context.fillStyle = PALETTE.sunGlow;
    ellipse(context, 210, 300, 86, 86);
    context.fillStyle = PALETTE.sun;
    ellipse(context, 210, 300, 58, 58);
    // A few early stars and drifting clouds.
    context.fillStyle = 'rgba(255,255,255,0.7)';
    const stars = [[420, 70], [520, 110], [700, 55], [860, 95], [1080, 60], [1180, 130], [330, 140]];
    for (const [sx, sy] of stars) ellipse(context, sx, sy, 2.5, 2.5);
    context.fillStyle = 'rgba(255,190,150,0.35)';
    ellipse(context, 520 + Math.sin(time * 0.2) * 8, 150, 90, 22);
    ellipse(context, 950, 120, 110, 24);
    ellipse(context, 1150, 190, 70, 18);
    // Distant rooftops.
    context.fillStyle = '#241533';
    context.fillRect(0, 330, FIELD.width, 50);
    context.fillStyle = '#2e1a40';
    for (let x = 0; x < FIELD.width; x += 130) {
      context.beginPath();
      context.moveTo(x, 330);
      context.lineTo(x + 65, 285);
      context.lineTo(x + 130, 330);
      context.closePath();
      context.fill();
      context.fillStyle = '#ffd166';
      context.fillRect(x + 52, 305, 14, 14);
      context.fillStyle = '#2e1a40';
    }
  }

  function drawStringLights(time) {
    context.strokeStyle = '#1a1026';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, 40);
    context.quadraticCurveTo(640, 130, FIELD.width, 40);
    context.stroke();
    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12;
      const x = t * FIELD.width;
      const y = 40 + Math.sin(t * Math.PI) * 78;
      const glow = 0.65 + 0.35 * Math.sin(time * 2 + i * 1.3);
      context.fillStyle = `rgba(255,209,102,${glow})`;
      ellipse(context, x, y + 14, 11, 11);
      context.fillStyle = '#ff9e5e';
      ellipse(context, x, y + 14, 5, 5);
    }
  }

  function drawStall() {
    // Back wall and wooden posts.
    context.fillStyle = PALETTE.wall;
    context.fillRect(0, 380, FIELD.width, 100);
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(80, 200, 26, 280);
    context.fillRect(1174, 200, 26, 280);
    // Roof.
    context.fillStyle = PALETTE.roof;
    context.beginPath();
    context.moveTo(50, 210);
    context.lineTo(640, 130);
    context.lineTo(1230, 210);
    context.lineTo(1230, 235);
    context.lineTo(50, 235);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.roofEdge;
    context.fillRect(50, 228, 1180, 10);
    // Sign board on the roof fascia.
    context.fillStyle = '#2b1a10';
    roundRect(context, 430, 158, 420, 52, 10);
    context.fill();
    context.fillStyle = PALETTE.gold;
    context.strokeStyle = PALETTE.gold;
    context.lineWidth = 2;
    roundRect(context, 430, 158, 420, 52, 10);
    context.stroke();
    text('WARUNG KOPI SENJA', 640, 194, 30, PALETTE.gold, 'center', FONT_SANS);
    // Shelves with cups and jars.
    context.fillStyle = PALETTE.shelf;
    context.fillRect(110, 320, 300, 14);
    context.fillRect(950, 320, 220, 14);
    context.fillStyle = '#e8b04b';
    for (let i = 0; i < 4; i += 1) {
      context.fillRect(130 + i * 62, 288, 34, 32);
      context.fillStyle = '#c98a2e';
      context.fillRect(130 + i * 62, 288, 34, 8);
      context.fillStyle = '#e8b04b';
    }
    context.fillStyle = '#7fb069';
    ellipse(context, 360, 300, 16, 20);
    context.fillStyle = '#e76f51';
    ellipse(context, 990, 300, 12, 16);
    // Counter.
    context.fillStyle = PALETTE.counterTop;
    context.fillRect(70, 460, 1140, 22);
    context.fillStyle = PALETTE.counter;
    context.fillRect(70, 482, 1140, 98);
    context.fillStyle = PALETTE.woodLight;
    for (let x = 90; x < 1200; x += 110) context.fillRect(x, 482, 6, 98);
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(70, 482, 1140, 8);
  }

  function drawKettle(state, time) {
    const hot = HOTSPOTS[0];
    // Stove flame under the kettle.
    context.fillStyle = '#ff7b2f';
    ellipse(context, hot.x + 85, hot.y + 118, 34, 12);
    context.fillStyle = '#ffd166';
    ellipse(context, hot.x + 85, hot.y + 116, 20, 8);
    // Brass kettle body.
    context.fillStyle = '#c98a2e';
    ellipse(context, hot.x + 85, hot.y + 78, 62, 48);
    context.fillStyle = '#e8b04b';
    ellipse(context, hot.x + 85, hot.y + 70, 52, 38);
    context.fillStyle = '#8a5a1d';
    context.fillRect(hot.x + 68, hot.y + 18, 34, 16);
    // Spout and handle.
    context.strokeStyle = '#c98a2e';
    context.lineWidth = 14;
    context.beginPath();
    context.moveTo(hot.x + 140, hot.y + 70);
    context.lineTo(hot.x + 168, hot.y + 38);
    context.stroke();
    context.lineWidth = 8;
    context.beginPath();
    context.arc(hot.x + 22, hot.y + 70, 26, Math.PI * 0.6, Math.PI * 1.5);
    context.stroke();
    // Steam, stronger once the coffee is brewing.
    const puffs = state.brewed ? 5 : 3;
    for (let i = 0; i < puffs; i += 1) {
      const phase = (time * 0.7 + i / puffs) % 1;
      const alpha = 0.55 * (1 - phase);
      context.fillStyle = `rgba(255,255,255,${alpha})`;
      ellipse(context, hot.x + 85 + Math.sin(phase * 9 + i) * 10, hot.y + 20 - phase * 55, 9 + phase * 8, 7 + phase * 6);
    }
    // The key glints behind the kettle until it is taken.
    if (state.radioPlayed && !state.keyTaken) {
      const blink = 0.6 + 0.4 * Math.sin(time * 4);
      context.fillStyle = `rgba(242,201,76,${blink})`;
      ellipse(context, hot.x + 150, hot.y + 108, 10, 10);
      text('✦', hot.x + 150, hot.y + 114, 20, '#fff3e0', 'center');
    }
  }

  function drawRadio(state, time) {
    const hot = HOTSPOTS[1];
    context.fillStyle = '#6b3a1d';
    roundRect(context, hot.x, hot.y + 12, hot.width, hot.height - 12, 10);
    context.fill();
    context.fillStyle = '#8a5a33';
    roundRect(context, hot.x + 10, hot.y + 22, hot.width - 20, hot.height - 32, 6);
    context.fill();
    // Dial and speaker grille.
    context.fillStyle = '#ffd166';
    ellipse(context, hot.x + 42, hot.y + 52, 20, 20);
    context.fillStyle = '#1e1024';
    ellipse(context, hot.x + 42, hot.y + 52, 13, 13);
    context.fillStyle = '#2b1a10';
    for (let i = 0; i < 4; i += 1) context.fillRect(hot.x + 78 + i * 20, hot.y + 38, 10, 30);
    // Antenna, wobbling when the radio plays its clue.
    context.strokeStyle = '#d9b8a3';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(hot.x + 150, hot.y + 14);
    context.lineTo(hot.x + 168, hot.y - 22 + (state.radioPlayed ? Math.sin(time * 3) * 4 : 0));
    context.stroke();
    context.fillStyle = '#f2c94c';
    ellipse(context, hot.x + 168, hot.y - 22, 5, 5);
    if (state.radioPlayed) {
      text('♪', hot.x + 185, hot.y + 30, 26, PALETTE.gold, 'left');
      text('♪', hot.x - 22, hot.y + 18, 22, PALETTE.gold, 'left');
    }
  }

  function drawDrawer(state) {
    const hot = HOTSPOTS[2];
    context.fillStyle = PALETTE.woodLight;
    roundRect(context, hot.x, hot.y, hot.width, hot.height, 8);
    context.fill();
    context.strokeStyle = PALETTE.woodDark;
    context.lineWidth = 3;
    roundRect(context, hot.x, hot.y, hot.width, hot.height, 8);
    context.stroke();
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(hot.x + 18, hot.y + 26, hot.width - 36, 6);
    if (!state.drawerUnlocked) {
      context.fillStyle = PALETTE.gold;
      ellipse(context, hot.x + hot.width / 2, hot.y + hot.height / 2 + 8, 12, 12);
      context.fillStyle = '#1e1024';
      context.fillRect(hot.x + hot.width / 2 - 2, hot.y + hot.height / 2 + 8, 4, 12);
      text('🔒', hot.x + hot.width / 2, hot.y + hot.height / 2 + 2, 18, '#fff3e0', 'center');
    } else {
      // Open drawer: dark inside, coffee beans spilling out.
      context.fillStyle = '#1e1024';
      roundRect(context, hot.x + 10, hot.y + 8, hot.width - 20, 26, 6);
      context.fill();
      context.fillStyle = '#5d3a24';
      ellipse(context, hot.x + 45, hot.y + 20, 12, 9);
      ellipse(context, hot.x + 75, hot.y + 22, 12, 9);
      ellipse(context, hot.x + 105, hot.y + 20, 12, 9);
    }
  }

  function drawAya(state, time) {
    const x = AYA.x;
    const y = AYA.y;
    const bob = Math.sin(time * 1.6) * 2;
    // Body and apron behind the counter.
    context.fillStyle = PALETTE.teal;
    roundRect(context, x + 18, y + 78, 114, 122, 18);
    context.fill();
    context.fillStyle = PALETTE.apron;
    roundRect(context, x + 38, y + 92, 74, 108, 12);
    context.fill();
    context.fillStyle = '#fff3e0';
    context.fillRect(x + 68, y + 92, 14, 108);
    // Arms reaching toward the counter.
    context.strokeStyle = PALETTE.skin;
    context.lineWidth = 16;
    context.beginPath();
    context.moveTo(x + 26, y + 100);
    context.lineTo(x - 6, y + 158);
    context.stroke();
    context.beginPath();
    context.moveTo(x + 124, y + 100);
    context.lineTo(x + 152, y + 150);
    context.stroke();
    // Head, hair bun and face.
    context.fillStyle = PALETTE.skin;
    ellipse(context, x + 75, y + 48 + bob, 42, 46);
    context.fillStyle = PALETTE.hair;
    ellipse(context, x + 75, y + 16 + bob, 44, 26);
    ellipse(context, x + 75, y - 6 + bob, 18, 16);
    context.fillStyle = '#e76f51';
    ellipse(context, x + 75, y - 8 + bob, 8, 6);
    context.fillStyle = '#1e1024';
    ellipse(context, x + 58, y + 44 + bob, 5, 7);
    ellipse(context, x + 92, y + 44 + bob, 5, 7);
    context.fillStyle = '#e2703a';
    ellipse(context, x + 52, y + 62 + bob, 9, 6);
    ellipse(context, x + 98, y + 62 + bob, 9, 6);
    context.strokeStyle = '#7a3a2e';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(x + 75, y + 58 + bob, 14, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
    // Name tag.
    context.fillStyle = '#fff3e0';
    roundRect(context, x + 48, y + 118, 54, 22, 6);
    context.fill();
    text('AYA', x + 75, y + 134, 14, '#1e1024', 'center', FONT_SANS);
  }

  function drawDedi(state, time) {
    const x = DEDI.x;
    const y = DEDI.y;
    const happy = state.won || state.brewed;
    // Body and cap.
    context.fillStyle = PALETTE.shirt;
    roundRect(context, x + 20, y + 82, 130, 118, 18);
    context.fill();
    context.fillStyle = '#e8b04b';
    context.fillRect(x + 20, y + 82, 130, 10);
    context.fillStyle = PALETTE.skin;
    ellipse(context, x + 85, y + 48, 40, 44);
    context.fillStyle = '#264653';
    ellipse(context, x + 85, y + 14, 44, 20);
    context.fillRect(x + 41, y + 8, 88, 12);
    // Moustache, eyes and smile (bigger when the coffee arrives).
    context.fillStyle = '#2b1d16';
    ellipse(context, x + 85, y + 62, 22, 7);
    context.fillStyle = '#1e1024';
    ellipse(context, x + 68, y + 42, 5, 6);
    ellipse(context, x + 102, y + 42, 5, 6);
    context.strokeStyle = '#7a3a2e';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(x + 85, y + (happy ? 62 : 68), happy ? 18 : 10, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
    // Arms resting on the counter, one hand raised when served.
    context.strokeStyle = PALETTE.skin;
    context.lineWidth = 15;
    context.beginPath();
    context.moveTo(x + 28, y + 104);
    context.lineTo(x + 2, y + 158);
    context.stroke();
    context.beginPath();
    context.moveTo(x + 142, y + 104);
    context.lineTo(x + (happy ? 168 : 150), y + (happy ? 118 : 152));
    context.stroke();
    // Cup on the counter once brewed, empty before.
    if (state.brewed || state.won) {
      context.fillStyle = '#fff3e0';
      roundRect(context, x - 38, y + 128, 34, 30, 6);
      context.fill();
      context.fillStyle = '#5d3a24';
      ellipse(context, x - 21, y + 134, 12, 4);
    }
    // Speech bubble.
    context.fillStyle = '#fff3e0';
    roundRect(context, x - 30, y - 62, 210, 52, 12);
    context.fill();
    context.beginPath();
    context.moveTo(x + 70, y - 12);
    context.lineTo(x + 58, y + 6);
    context.lineTo(x + 92, y - 12);
    context.closePath();
    context.fill();
    text(state.won ? 'Nikmat!' : state.brewed ? 'Wah, kopiku!' : 'Kopi senja satu…', x + 75, y - 28, 20, '#1e1024', 'center');
  }

  function drawHotspot(state, hotspot, index, time) {
    const selected = state.selected === index;
    const hovered = state.hovered === index;
    const pulse = 0.55 + 0.45 * Math.sin(time * 3 + index * 1.7);
    context.save();
    context.strokeStyle = selected ? '#fff3e0' : PALETTE.gold;
    context.lineWidth = selected ? 5 : 3;
    context.globalAlpha = selected ? 1 : 0.55 + 0.45 * pulse;
    context.setLineDash([10, 7]);
    roundRect(context, hotspot.x - 8, hotspot.y - 8, hotspot.width + 16, hotspot.height + 16, 14);
    context.stroke();
    context.restore();
    if (hovered || selected) {
      context.fillStyle = 'rgba(242,201,76,0.14)';
      roundRect(context, hotspot.x - 8, hotspot.y - 8, hotspot.width + 16, hotspot.height + 16, 14);
      context.fill();
    }
    // Label chip above the hotspot.
    const label = `${hotspot.key} · ${hotspot.label}`;
    context.font = `bold 17px ${FONT_SANS}`;
    const labelWidth = context.measureText(label).width + 24;
    const lx = hotspot.x + hotspot.width / 2 - labelWidth / 2;
    const ly = hotspot.y - 34;
    context.fillStyle = selected ? PALETTE.gold : 'rgba(30,16,36,0.9)';
    roundRect(context, lx, ly, labelWidth, 26, 13);
    context.fill();
    text(label, hotspot.x + hotspot.width / 2, ly + 18, 17, selected ? '#1e1024' : '#fff3e0', 'center', FONT_SANS);
    if (selected) text('▼', hotspot.x + hotspot.width / 2, ly - 4, 16, PALETTE.gold, 'center');
  }

  function drawDialogue(state) {
    context.fillStyle = PALETTE.dialogue;
    roundRect(context, 70, 580, 1140, 60, 12);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(context, 70, 580, 1140, 60, 12);
    context.stroke();
    text(state.dialogue, 640, 618, 21, PALETTE.text, 'center');
  }

  function drawInventory(state) {
    context.fillStyle = PALETTE.inventory;
    roundRect(context, 70, 650, 1140, 62, 12);
    context.fill();
    text('INVENTARIS', 92, 688, 18, PALETTE.muted, 'left', FONT_SANS);
    const slots = [
      { id: 'key', name: 'Kunci Kecil', has: state.keyTaken },
      { id: 'beans', name: 'Biji Kopi', has: state.beansTaken },
    ];
    slots.forEach((slot, i) => {
      const x = 230 + i * 260;
      context.fillStyle = slot.has ? PALETTE.slot : PALETTE.slotEmpty;
      roundRect(context, x, 658, 48, 46, 8);
      context.fill();
      context.strokeStyle = slot.has ? PALETTE.gold : '#5d4a6d';
      context.lineWidth = 2;
      roundRect(context, x, 658, 48, 46, 8);
      context.stroke();
      if (slot.id === 'key' && slot.has) {
        context.strokeStyle = PALETTE.gold;
        context.lineWidth = 4;
        context.beginPath();
        context.arc(x + 18, 681, 8, 0, Math.PI * 2);
        context.stroke();
        context.beginPath();
        context.moveTo(x + 25, 681);
        context.lineTo(x + 40, 681);
        context.moveTo(x + 35, 681);
        context.lineTo(x + 35, 688);
        context.moveTo(x + 40, 681);
        context.lineTo(x + 40, 688);
        context.stroke();
      } else if (slot.id === 'beans' && slot.has) {
        context.fillStyle = '#5d3a24';
        ellipse(context, x + 18, 678, 10, 8);
        ellipse(context, x + 32, 686, 10, 8);
        context.fillStyle = '#8a5a33';
        ellipse(context, x + 18, 678, 5, 4);
      } else {
        text('· · ·', x + 24, 686, 18, '#5d4a6d', 'center');
      }
      text(slot.name, x + 58, 686, 18, slot.has ? PALETTE.text : PALETTE.muted, 'left', FONT_SANS);
    });
    text('Klik hotspot · 1/2/3 + Enter · Klik Pak Dedi untuk menyajikan', 1190, 688, 16, PALETTE.muted, 'right', FONT_SANS);
  }

  function drawPanel(title, lines, prompt) {
    context.fillStyle = 'rgba(20,10,28,0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundRect(context, 340, 170, 600, 380, 18);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    roundRect(context, 340, 170, 600, 380, 18);
    context.stroke();
    text(title, 640, 250, 46, PALETTE.gold, 'center');
    lines.forEach((line, i) => text(line, 640, 310 + i * 36, 22, PALETTE.text, 'center'));
    text(prompt, 640, 510, 22, PALETTE.gold, 'center');
  }

  function drawBanner(title, lines, prompt) {
    // A compact banner at the top, so the painted scene, the characters
    // and the hotspots stay visible behind it on title and win screens.
    context.fillStyle = 'rgba(36,20,40,0.92)';
    roundRect(context, 330, 48, 620, 196, 16);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    roundRect(context, 330, 48, 620, 196, 16);
    context.stroke();
    text(title, 640, 110, 44, PALETTE.gold, 'center');
    lines.forEach((line, i) => text(line, 640, 152 + i * 32, 21, PALETTE.text, 'center'));
    text(prompt, 640, 226, 20, PALETTE.gold, 'center');
  }

  /** Paint one frame: the scene, then the HUD or a panel for the screen. */
  function draw(state, screen, time) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky(time);
    drawStringLights(time);
    drawStall();
    drawKettle(state, time);
    drawRadio(state, time);
    drawDrawer(state);
    drawAya(state, time);
    drawDedi(state, time);
    if (screen === SCREEN_PLAY) {
      HOTSPOTS.forEach((hotspot, index) => drawHotspot(state, hotspot, index, time));
      // Pak Dedi glows once the coffee is ready to serve.
      if (state.brewed) {
        context.save();
        context.strokeStyle = '#fff3e0';
        context.lineWidth = 4;
        context.globalAlpha = 0.7 + 0.3 * Math.sin(time * 4);
        context.setLineDash([10, 7]);
        roundRect(context, DEDI.x - 14, DEDI.y - 14, DEDI.width + 28, DEDI.height + 28, 16);
        context.stroke();
        context.restore();
        text('Sajikan! Klik Pak Dedi', DEDI.x + DEDI.width / 2, DEDI.y - 70, 18, PALETTE.gold, 'center', FONT_SANS);
      }
      drawDialogue(state);
      drawInventory(state);
      text('WARUNG KOPI SENJA', 90, 34, 20, 'rgba(255,243,224,0.85)', 'left', FONT_SANS);
      const step = state.won ? 4 : state.brewed ? 3 : state.beansTaken ? 2 : state.keyTaken ? 1 : 0;
      text(`Langkah ${step}/4 · temukan kunci → buka laci → seduh → sajikan`, 1190, 34, 18, 'rgba(255,243,224,0.85)', 'right', FONT_SANS);
    } else if (screen === SCREEN_TITLE) {
      HOTSPOTS.forEach((hotspot, index) => drawHotspot(state, hotspot, index, time));
      drawDialogue(state);
      drawInventory(state);
      drawBanner(
        'Warung Kopi Senja',
        ['Cangkir Terakhir Aya', 'Satu pelanggan menunggu. Satu laci terkunci.'],
        'Klik atau tekan Enter untuk mulai',
      );
    } else if (screen === SCREEN_WIN) {
      HOTSPOTS.forEach((hotspot, index) => drawHotspot(state, hotspot, index, time));
      drawDialogue(state);
      drawInventory(state);
      drawBanner(
        'Terima kasih!',
        ['Kopi Senja tersaji.', 'Pak Dedi tersenyum. Warung boleh tutup dengan tenang.'],
        'Tekan R atau klik untuk main lagi',
      );
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, view };
}
