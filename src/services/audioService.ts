import { AdhanVoice } from '../types';

let audioCtx: AudioContext | null = null;
let currentPlayingSource: AudioNode | HTMLAudioElement | null = null;
let isAudioPlaying = false;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Stop any ongoing audio alert
 */
export function stopAudio(): void {
  if (currentPlayingSource) {
    if ('stop' in currentPlayingSource && typeof currentPlayingSource.stop === 'function') {
      try {
        currentPlayingSource.stop();
      } catch {}
    } else if (currentPlayingSource instanceof HTMLAudioElement) {
      currentPlayingSource.pause();
      currentPlayingSource.currentTime = 0;
    }
    currentPlayingSource = null;
  }
  isAudioPlaying = false;
}

export function isAudioAlertPlaying(): boolean {
  return isAudioPlaying;
}

/**
 * Play a gentle spiritual bell / beep chime (two harmonious tones with gentle decay)
 */
export function playBeepChime(): Promise<void> {
  stopAudio();
  return new Promise((resolve) => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;

      // Primary oscillator: 528 Hz (Ancient Solfeggio / Calm bell)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(528, now);
      osc1.frequency.exponentialRampToValueAtTime(520, now + 1.2);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(660, now);
      osc2.frequency.exponentialRampToValueAtTime(650, now + 1.2);

      gainNode.gain.setValueAtTime(0.01, now);
      gainNode.gain.linearRampToValueAtTime(0.3, now + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.1);
      osc2.stop(now + 2.1);

      // Trigger tactile vibration on Android / mobile
      if ('vibrate' in navigator) {
        navigator.vibrate([150, 80, 150]);
      }

      setTimeout(() => {
        resolve();
      }, 2100);
    } catch {
      resolve();
    }
  });
}

/**
 * Synthesizes a calming, rich Adhan Takbeer phrase ("Allahu Akbar, Allahu Akbar")
 * using multi-oscillator formant synthesis with warm reverb resonance.
 */
export function playSynthesizedAdhan(): Promise<void> {
  stopAudio();
  isAudioPlaying = true;

  return new Promise((resolve) => {
    try {
      const ctx = getAudioContext();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.35, ctx.currentTime);
      masterGain.connect(ctx.destination);

      // Bayati/Rast melodic sequence frequencies: D4, F4, G4, A4, G4, F4, E4, D4
      const notes = [
        { freq: 293.66, dur: 1.4, word: 'Al-laa' }, // D4
        { freq: 349.23, dur: 1.2, word: 'hu' },     // F4
        { freq: 392.00, dur: 2.2, word: 'Ak-bar' }, // G4
        { freq: 0, dur: 0.4, word: 'pause' },
        { freq: 293.66, dur: 1.4, word: 'Al-laa' }, // D4
        { freq: 349.23, dur: 1.2, word: 'hu' },     // F4
        { freq: 440.00, dur: 1.5, word: 'Ak-' },    // A4
        { freq: 392.00, dur: 2.5, word: 'baaar' },  // G4
      ];

      let startTime = ctx.currentTime + 0.1;

      notes.forEach((note) => {
        if (note.freq > 0) {
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const oscSub = ctx.createOscillator();
          const noteGain = ctx.createGain();

          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(note.freq, startTime);
          // slight pitch bend upwards at start (spiritual vocal ornamentation)
          osc1.frequency.linearRampToValueAtTime(note.freq * 1.01, startTime + 0.3);
          osc1.frequency.linearRampToValueAtTime(note.freq, startTime + note.dur - 0.2);

          // Warm harmonic overtone (Octave + 5th)
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(note.freq * 1.5, startTime);

          // Gentle deep sub-vocal base
          oscSub.type = 'sine';
          oscSub.frequency.setValueAtTime(note.freq * 0.5, startTime);

          // Envelope: Soft attack, sustained chant, smooth decay
          noteGain.gain.setValueAtTime(0.001, startTime);
          noteGain.gain.linearRampToValueAtTime(0.28, startTime + 0.25);
          noteGain.gain.setValueAtTime(0.24, startTime + note.dur - 0.3);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + note.dur);

          osc1.connect(noteGain);
          osc2.connect(noteGain);
          oscSub.connect(noteGain);
          noteGain.connect(masterGain);

          osc1.start(startTime);
          osc2.start(startTime);
          oscSub.start(startTime);

          osc1.stop(startTime + note.dur + 0.1);
          osc2.stop(startTime + note.dur + 0.1);
          oscSub.stop(startTime + note.dur + 0.1);
        }
        startTime += note.dur;
      });

      // Vibrate mobile device
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200, 100, 400]);
      }

      const totalDuration = (startTime - ctx.currentTime) * 1000;
      setTimeout(() => {
        isAudioPlaying = false;
        resolve();
      }, totalDuration);
    } catch {
      isAudioPlaying = false;
      resolve();
    }
  });
}

/**
 * High quality Adhan online audio streams fallback to synthesized adhan if network fails
 */
const ADHAN_AUDIO_URLS: Record<AdhanVoice, string> = {
  makkah: 'https://cdn.aladhan.com/audio/adhans/makkah.mp3',
  madinah: 'https://cdn.aladhan.com/audio/adhans/madina.mp3',
  alaqsa: 'https://cdn.aladhan.com/audio/adhans/alaqsa.mp3',
  soft_melodious: 'https://cdn.aladhan.com/audio/adhans/cairo.mp3',
};

/**
 * Play Full Adhan according to voice setting
 */
export async function playAdhan(voice: AdhanVoice = 'makkah'): Promise<void> {
  stopAudio();
  isAudioPlaying = true;

  try {
    const url = ADHAN_AUDIO_URLS[voice] || ADHAN_AUDIO_URLS.makkah;
    const audio = new Audio(url);
    audio.volume = 0.85;
    currentPlayingSource = audio;

    // Trigger mobile vibration
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200, 100, 500]);
    }

    await audio.play();

    audio.onended = () => {
      isAudioPlaying = false;
      currentPlayingSource = null;
    };

    audio.onerror = () => {
      // If streaming fails (e.g. CORS or offline), fallback seamlessly to Web Audio synthesizer!
      playSynthesizedAdhan();
    };
  } catch {
    // Fallback to built-in synthesizer
    await playSynthesizedAdhan();
  }
}
