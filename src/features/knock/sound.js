let context;

function tone({ at, frequency, end = frequency, length, volume, type = 'sine' }) {
  const start = context.currentTime + at;
  const oscillator = new OscillatorNode(context, { type, frequency });
  const gain = new GainNode(context, { gain: volume });
  oscillator.frequency.exponentialRampToValueAtTime(end, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + length);
}

function play(tones) {
  try {
    context ??= new AudioContext();
    context.resume();
    tones.forEach(tone);
  } catch (error) {
    // The door opens without a sound as well.
    console.warn(error);
  }
}

export const playKnock = () => play([0, 0.16, 0.32].map((at) => ({ at, frequency: 190, end: 70, length: 0.1, volume: 0.5, type: 'triangle' })));
export const playBell = () =>
  play([
    { at: 0, frequency: 784, length: 0.7, volume: 0.22 },
    { at: 0.28, frequency: 622, length: 1, volume: 0.22 },
  ]);
