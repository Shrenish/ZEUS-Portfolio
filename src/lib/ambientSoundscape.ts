"use client";

/**
 * Creates a small, opt-in ocean-and-wind soundscape with the Web Audio API.
 * No downloaded music or audio file is used. The sound is generated locally
 * and starts only after the visitor explicitly enables it.
 */
export function createAmbientSoundscape(): (() => void) | null {
  if (typeof window === "undefined") return null;

  const AudioContextConstructor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextConstructor) return null;

  let context: AudioContext;
  try {
    context = new AudioContextConstructor();
  } catch {
    return null;
  }

  const master = context.createGain();
  master.gain.value = 0.0001;
  master.connect(context.destination);
  master.gain.setTargetAtTime(0.38, context.currentTime, 0.9);

  const bufferDuration = 4;
  const noiseBuffer = context.createBuffer(
    1,
    Math.floor(context.sampleRate * bufferDuration),
    context.sampleRate
  );
  const channel = noiseBuffer.getChannelData(0);
  for (let i = 0; i < channel.length; i += 1) {
    channel[i] = (Math.random() * 2 - 1) * 0.42;
  }

  const sources: AudioBufferSourceNode[] = [];
  const oscillators: OscillatorNode[] = [];

  // Low, filtered noise creates distant rolling surf.
  const surfSource = context.createBufferSource();
  surfSource.buffer = noiseBuffer;
  surfSource.loop = true;
  const surfFilter = context.createBiquadFilter();
  surfFilter.type = "lowpass";
  surfFilter.frequency.value = 360;
  surfFilter.Q.value = 0.55;
  const surfGain = context.createGain();
  surfGain.gain.value = 0.12;
  surfSource.connect(surfFilter);
  surfFilter.connect(surfGain);
  surfGain.connect(master);
  surfSource.start();
  sources.push(surfSource);

  // A very soft filtered layer adds coastal wind without becoming hissy.
  const windSource = context.createBufferSource();
  windSource.buffer = noiseBuffer;
  windSource.loop = true;
  const windFilter = context.createBiquadFilter();
  windFilter.type = "bandpass";
  windFilter.frequency.value = 780;
  windFilter.Q.value = 0.36;
  const windGain = context.createGain();
  windGain.gain.value = 0.018;
  windSource.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(master);
  windSource.start();
  sources.push(windSource);

  // Slow amplitude modulation makes the surf feel less static.
  const swell = context.createOscillator();
  swell.type = "sine";
  swell.frequency.value = 0.095;
  const swellDepth = context.createGain();
  swellDepth.gain.value = 0.035;
  swell.connect(swellDepth);
  swellDepth.connect(surfGain.gain);
  swell.start();
  oscillators.push(swell);

  void context.resume();

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    try {
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setTargetAtTime(0.0001, context.currentTime, 0.12);
      window.setTimeout(() => {
        sources.forEach((source) => {
          try { source.stop(); } catch { /* already stopped */ }
          source.disconnect();
        });
        oscillators.forEach((oscillator) => {
          try { oscillator.stop(); } catch { /* already stopped */ }
          oscillator.disconnect();
        });
        master.disconnect();
        void context.close();
      }, 500);
    } catch {
      void context.close();
    }
  };
}
