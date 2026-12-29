import fs from "node:fs";
import path from "node:path";

/**
 * Generates a gentle, warm celesta + emerald pad winter holiday melody loop
 * (`public/audio/christmas-magic.wav`) as a real stereo 16-bit PCM WAV asset.
 */
const SAMPLE_RATE = 22050;
const TEMPO_BPM = 96;
const BEAT_SEC = 60 / TEMPO_BPM;

const NOTE_FREQ = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

// Warm classic festive winter waltz / music-box phrase (32 beats = 20 seconds seamless loop)
const MELODY = [
  // Bar 1-2 (C major)
  [0, "E5", 1],
  [1, "E5", 1],
  [2, "E5", 2],
  // Bar 3-4 (C major -> G7)
  [4, "E5", 1],
  [5, "E5", 1],
  [6, "E5", 2],
  // Bar 5-6 (C -> F -> G)
  [8, "E5", 1],
  [9, "G5", 1],
  [10, "C5", 1.5],
  [11.5, "D5", 0.5],
  [12, "E5", 3.5],
  // Bar 7-8 (F major -> C)
  [16, "F5", 1],
  [17, "F5", 1],
  [18, "F5", 1.5],
  [19.5, "F5", 0.5],
  [20, "F5", 1],
  [21, "E5", 1],
  [22, "E5", 1],
  [23, "E5", 1],
  // Bar 9-10 (G7 -> C)
  [24, "D5", 1],
  [25, "D5", 1],
  [26, "E5", 1],
  [27, "D5", 1],
  [28, "G5", 2],
  [30, "C5", 2],
];

const CHORDS = [
  [0, 8, ["C4", "E4", "G4"]],
  [8, 8, ["C4", "E4", "G4"]],
  [16, 4, ["F4", "A4", "C5"]],
  [20, 4, ["C4", "E4", "G4"]],
  [24, 4, ["D4", "G4", "B4"]],
  [28, 4, ["C4", "E4", "G4"]],
];

const TOTAL_BEATS = 32;
const TOTAL_SEC = TOTAL_BEATS * BEAT_SEC;
const TOTAL_SAMPLES = Math.floor(TOTAL_SEC * SAMPLE_RATE);

const left = new Float32Array(TOTAL_SAMPLES);
const right = new Float32Array(TOTAL_SAMPLES);

// Add warm soft pad chords
for (const [startBeat, durBeats, notes] of CHORDS) {
  const startSample = Math.floor(startBeat * BEAT_SEC * SAMPLE_RATE);
  const length = Math.floor(durBeats * BEAT_SEC * SAMPLE_RATE);

  for (let i = 0; i < length; i++) {
    const idx = (startSample + i) % TOTAL_SAMPLES;
    const t = i / SAMPLE_RATE;
    const progress = i / length;
    const env =
      Math.sin(Math.PI * Math.min(1, progress * 6)) *
      Math.sin(Math.PI * Math.min(1, (1 - progress) * 4));

    let sample = 0;
    for (let n = 0; n < notes.length; n++) {
      const freq = NOTE_FREQ[notes[n]];
      sample += Math.sin(2 * Math.PI * freq * t) * 0.055;
    }

    left[idx] += sample * env;
    right[idx] += sample * env * 0.96;
  }
}

// Add celesta / music-box notes
for (const [startBeat, noteName, durBeats] of MELODY) {
  const freq = NOTE_FREQ[noteName];
  const startSample = Math.floor(startBeat * BEAT_SEC * SAMPLE_RATE);
  const length = Math.floor((durBeats + 0.6) * BEAT_SEC * SAMPLE_RATE);
  const pan = freq > 550 ? 0.56 : 0.44;

  for (let i = 0; i < length; i++) {
    const idx = (startSample + i) % TOTAL_SAMPLES;
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.014);
    const decay = Math.exp(-t * 3.1);
    const env = attack * decay;

    // Warm bell-celesta tone (fundamental + gentle 2nd & 3rd overtones)
    const tone =
      Math.sin(2 * Math.PI * freq * t) * 0.24 +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.06 * Math.exp(-t * 6) +
      Math.sin(2 * Math.PI * freq * 3 * t) * 0.02 * Math.exp(-t * 9);

    left[idx] += tone * env * (1 - pan + 0.3);
    right[idx] += tone * env * (pan + 0.3);
  }
}

// Smooth loop edge fades & soft normalize
const fadeSamples = Math.floor(0.08 * SAMPLE_RATE);
for (let i = 0; i < fadeSamples; i++) {
  const g = i / fadeSamples;
  left[i] *= g;
  right[i] *= g;
  left[TOTAL_SAMPLES - 1 - i] *= g;
  right[TOTAL_SAMPLES - 1 - i] *= g;
}

let peak = 0.001;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
}
const norm = 0.72 / peak;

// Build 16-bit stereo WAV buffer
const numChannels = 2;
const bytesPerSample = 2;
const dataSize = TOTAL_SAMPLES * numChannels * bytesPerSample;
const buffer = Buffer.alloc(44 + dataSize);

buffer.write("RIFF", 0);
buffer.writeUInt32LE(36 + dataSize, 4);
buffer.write("WAVE", 8);
buffer.write("fmt ", 12);
buffer.writeUInt32LE(16, 16);
buffer.writeUInt16LE(1, 20); // PCM
buffer.writeUInt16LE(numChannels, 22);
buffer.writeUInt32LE(SAMPLE_RATE, 24);
buffer.writeUInt32LE(SAMPLE_RATE * numChannels * bytesPerSample, 28);
buffer.writeUInt16LE(numChannels * bytesPerSample, 32);
buffer.writeUInt16LE(16, 34);
buffer.write("data", 36);
buffer.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const l = Math.max(-1, Math.min(1, left[i] * norm));
  const r = Math.max(-1, Math.min(1, right[i] * norm));
  buffer.writeInt16LE(Math.round(l * 32767), offset);
  buffer.writeInt16LE(Math.round(r * 32767), offset + 2);
  offset += 4;
}

const outPath = path.join(process.cwd(), "public", "audio", "christmas-magic.wav");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, buffer);
console.log(`Generated ${outPath} (${(buffer.length / 1024).toFixed(1)} KB)`);
