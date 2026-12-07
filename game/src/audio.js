// All sound is WebAudio, synthesised here — no audio files, no network.
// The context is created lazily on the first user gesture, so browsers
// that block autoplay before an interaction never complain.

export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(frequency, seconds, type, gainValue, when) {
    const ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    const start = ctx.currentTime + (when || 0);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  }

  return {
    click() {
      tone(660, 0.09, 'sine', 0.12);
    },
    pickup() {
      tone(523, 0.12, 'sine', 0.14);
      tone(784, 0.18, 'sine', 0.14, 0.09);
    },
    unlock() {
      tone(392, 0.12, 'triangle', 0.14);
      tone(523, 0.12, 'triangle', 0.14, 0.1);
      tone(659, 0.22, 'triangle', 0.14, 0.2);
    },
    brew() {
      tone(220, 0.35, 'sine', 0.1);
      tone(330, 0.35, 'sine', 0.08, 0.15);
      tone(440, 0.4, 'sine', 0.08, 0.3);
    },
    win() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((note, index) => tone(note, 0.3, 'triangle', 0.14, index * 0.14));
    },
  };
}
