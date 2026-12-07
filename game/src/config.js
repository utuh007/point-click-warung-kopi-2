// Warung Kopi Senja — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to fit the window, so no game rule depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds. */
export const STEP = 1 / 60;

export const PALETTE = {
  backdrop: '#1a1026',
  skyTop: '#2b1a4d',
  skyMid: '#7a3a6e',
  skyLow: '#e2703a',
  sun: '#ffd166',
  sunGlow: '#ff9e5e',
  roof: '#5d2f1d',
  roofEdge: '#8a4a2b',
  wood: '#8a5a33',
  woodDark: '#6b4423',
  woodLight: '#b07a45',
  counter: '#7a4a26',
  counterTop: '#a06a3a',
  wall: '#3d2438',
  shelf: '#5d3a24',
  text: '#fff3e0',
  muted: '#d9b8a3',
  gold: '#f2c94c',
  goldDim: '#c9a227',
  teal: '#2a9d8f',
  tealDark: '#1d6f66',
  apron: '#e76f51',
  skin: '#f2c89b',
  skinDark: '#d9a06f',
  hair: '#2b1d16',
  shirt: '#264653',
  panel: '#241428',
  panelEdge: '#f2c94c',
  dialogue: '#1e1024',
  inventory: '#2a1a33',
  slot: '#3d2a4d',
  slotEmpty: '#241a2e',
  win: '#ffd166',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Hotspots in logical coordinates, in the order the 1/2/3 keys select them. */
export const HOTSPOTS = [
  {
    id: 'kettle',
    key: '1',
    label: 'Teko Kopi',
    x: 150,
    y: 345,
    width: 170,
    height: 125,
  },
  {
    id: 'radio',
    key: '2',
    label: 'Radio Tua',
    x: 965,
    y: 225,
    width: 175,
    height: 95,
  },
  {
    id: 'drawer',
    key: '3',
    label: 'Laci Kayu',
    x: 745,
    y: 505,
    width: 150,
    height: 75,
  },
];

/** Pak Dedi, the waiting customer: clickable to serve once coffee is brewed. */
export const DEDI = { x: 1010, y: 300, width: 170, height: 175 };

/** Aya, the barista, standing behind the counter. */
export const AYA = { x: 545, y: 275, width: 150, height: 200 };

export const DIALOGUE = {
  intro: 'Aya: "Selamat senja! Satu cangkir kopi terakhir, tapi lacinya terkunci…"',
  kettleCold: 'Aya: "Teko kuningan ini panas. Ada kilau di belakangnya, tapi aku belum tahu apa itu."',
  radioClue: 'Radio: "…kunci laci ada di balik teko kopi, kawan…"',
  radioAgain: 'Radio: "Lagu senja mengalun pelan… kopi, kopi, kopi…"',
  keyFound: 'Aya: "Kunci kecil itu! Di balik teko — dapat! Sekarang buka lacinya."',
  drawerLocked: 'Aya: "Laci terkunci. Butuh kunci kecil."',
  drawerOpen: 'Aya: "Laci terbuka! Biji kopi robusta, masih wangi."',
  drawerEmpty: 'Aya: "Laci sudah kosong, bijinya sudah di tangan."',
  brewReady: 'Aya: "Biji kopi diseduh… aroma senja memenuhi warung!"',
  brewed: 'Aya: "Kopinya sudah jadi. Sajikan ke Pak Dedi!"',
  dediWaiting: 'Pak Dedi: "Kopi senja satu, ya… aku tunggu, tidak buru-buru."',
  win: 'Pak Dedi: "Terima kasih! Kopi Senja tersaji — nikmat sekali."',
};
