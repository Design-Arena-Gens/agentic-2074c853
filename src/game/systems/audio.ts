import { Howl } from 'howler';

function wavFromSamples(samples: Float32Array, sampleRate: number): string {
  const numFrames = samples.length;
  const bytesPerSample = 2; // 16-bit PCM
  const blockAlign = bytesPerSample * 1;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numFrames * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i)); };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // format: PCM
  view.setUint16(22, 1, true); // channels
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // bits per sample
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  const base64 = btoa(binary);
  return `data:audio/wav;base64,${base64}`;
}

function generateTone(freq: number, seconds = 0.3, volume = 0.4) {
  const sampleRate = 44100;
  const length = Math.floor(sampleRate * seconds);
  const samples = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const env = Math.exp(-3 * t / seconds);
    samples[i] = Math.sin(2 * Math.PI * freq * t) * env * volume;
  }
  const url = wavFromSamples(samples, sampleRate);
  return new Howl({ src: [url], volume: 1.0 });
}

export class AudioSystem {
  swingSound: Howl | null = null;
  ambience: Record<string, Howl> = {};
  currentAmbience: string | null = null;
  scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) { this.scene = scene; this.init(); }

  init() {
    // simple cached tone for swing
    this.swingSound = generateTone(520, 0.08, 0.3);

    const mkAmb = (freq: number) => generateTone(freq, 2.5, 0.12);
    this.ambience['forest'] = mkAmb(220);
    this.ambience['village'] = mkAmb(320);
    this.ambience['ruins'] = mkAmb(180);
    this.ambience['cave'] = mkAmb(140);
    this.ambience['desert'] = mkAmb(260);
    this.ambience['tundra'] = mkAmb(100);
  }

  swing() { this.swingSound?.play(); }

  startAmbience(biome: string) {
    this.updateAmbience(biome);
  }

  updateAmbience(biome: string) {
    if (this.currentAmbience === biome) return;
    if (this.currentAmbience) { this.ambience[this.currentAmbience]?.stop(); }
    this.currentAmbience = biome;
    this.ambience[biome]?.loop(true);
    this.ambience[biome]?.play();
  }
}
