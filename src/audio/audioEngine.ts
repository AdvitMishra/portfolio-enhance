import { Howl, Howler } from 'howler';
import { AMBIENT_TRACKS, AmbientTrack, TrackId } from '@/src/types/shell';

const SAMPLE_RATE = 22050;

function writeString(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i += 1) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function encodeWavBlobUrl(samples: Float32Array, sampleRate: number): string {
  const byteLength = 44 + samples.length * 2;
  const buffer = new ArrayBuffer(byteLength);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, byteLength - 8, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

function synthesizeAmbientLoop(track: AmbientTrack): string {
  const totalSamples = SAMPLE_RATE * track.durationSec;
  const samples = new Float32Array(totalSamples);
  const twoPi = Math.PI * 2;

  for (let i = 0; i < totalSamples; i += 1) {
    const t = i / SAMPLE_RATE;
    const loopPhase = i / totalSamples;
    const lfo = 0.72 + 0.28 * Math.sin(twoPi * track.pulseHz * t);
    const shimmer = 0.5 + 0.5 * Math.sin(twoPi * (1 / track.durationSec) * t);

    let value = 0;
    for (let c = 0; c < track.chordRatios.length; c += 1) {
      const ratio = track.chordRatios[c];
      const freq = track.baseFreq * ratio;
      // Quantize cycle counts so start and end meet seamlessly with zero click.
      const cycles = Math.round(freq * track.durationSec);
      const detuneCycles = cycles + (c % 2 === 0 ? 1 : -1);
      const weight = c === 0 ? 0.42 : 0.2 / c;
      value +=
        (Math.sin(twoPi * cycles * loopPhase) * 0.7 +
          Math.sin(twoPi * detuneCycles * loopPhase) * 0.3) *
        weight;
    }

    const sub =
      Math.sin(twoPi * Math.round(track.baseFreq * 0.5 * track.durationSec) * loopPhase) *
      0.24;

    const envelope = Math.min(1, loopPhase * 20, (1 - loopPhase) * 20);
    samples[i] = (value * lfo + sub * (0.8 + 0.2 * shimmer)) * 0.34 * envelope;
  }

  return encodeWavBlobUrl(samples, SAMPLE_RATE);
}

function synthesizeUiPulse(): string {
  const durationSec = 0.26;
  const totalSamples = Math.floor(SAMPLE_RATE * durationSec);
  const samples = new Float32Array(totalSamples);
  const twoPi = Math.PI * 2;

  for (let i = 0; i < totalSamples; i += 1) {
    const t = i / SAMPLE_RATE;
    const decay = Math.exp(-t * 14);
    const freq = 340 + Math.exp(-t * 18) * 180;
    samples[i] = Math.sin(twoPi * freq * t) * decay * 0.22;
  }

  return encodeWavBlobUrl(samples, SAMPLE_RATE);
}

class AudioEngine {
  private tracks = new Map<TrackId, Howl>();
  private trackUrls: string[] = [];
  private rippleHowl: Howl | null = null;
  private activeTrackId: TrackId | null = null;
  private muted = true;
  private initialized = false;

  public init(initialMuted: boolean): void {
    this.muted = initialMuted;
    Howler.mute(initialMuted);
    if (this.initialized) return;
    this.initialized = true;

    const rippleUrl = synthesizeUiPulse();
    this.trackUrls.push(rippleUrl);
    this.rippleHowl = new Howl({
      src: [rippleUrl],
      format: ['wav'],
      volume: 0.45,
      preload: true,
    });
  }

  private ensureTrack(trackId: TrackId): Howl {
    const existing = this.tracks.get(trackId);
    if (existing) return existing;

    const meta =
      AMBIENT_TRACKS.find((t) => t.id === trackId) ?? AMBIENT_TRACKS[0];
    const url = synthesizeAmbientLoop(meta);
    this.trackUrls.push(url);

    const howl = new Howl({
      src: [url],
      format: ['wav'],
      loop: true,
      volume: 0,
      preload: true,
    });
    this.tracks.set(trackId, howl);
    return howl;
  }

  public setMuted(muted: boolean, trackId: TrackId): void {
    this.muted = muted;
    Howler.mute(muted);

    if (!muted) {
      this.playTrack(trackId, 650);
    }
  }

  public playTrack(trackId: TrackId, fadeMs = 700): void {
    const next = this.ensureTrack(trackId);

    if (this.activeTrackId && this.activeTrackId !== trackId) {
      const prev = this.tracks.get(this.activeTrackId);
      if (prev && prev.playing()) {
        const prevVol = prev.volume();
        prev.fade(prevVol, 0, fadeMs);
        window.setTimeout(() => {
          if (this.activeTrackId !== trackId) return;
          if (prev.volume() < 0.01) prev.pause();
        }, fadeMs + 60);
      }
    }

    this.activeTrackId = trackId;
    if (!next.playing()) {
      next.play();
    }
    next.fade(next.volume(), 0.36, fadeMs);
  }

  public triggerRippleSfx(): void {
    if (this.muted || !this.rippleHowl) return;
    this.rippleHowl.play();
  }

  public dispose(): void {
    this.tracks.forEach((howl) => {
      howl.stop();
      howl.unload();
    });
    this.tracks.clear();

    if (this.rippleHowl) {
      this.rippleHowl.stop();
      this.rippleHowl.unload();
      this.rippleHowl = null;
    }

    this.trackUrls.forEach((url) => URL.revokeObjectURL(url));
    this.trackUrls = [];
    this.activeTrackId = null;
    this.initialized = false;
  }
}

export const audioEngine = new AudioEngine();
