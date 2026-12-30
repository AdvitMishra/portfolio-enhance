import { MotionMode, QualityTier, TrackId } from '@/src/types/shell';

const KEYS = {
  muted: 'unfinished:muted',
  quality: 'unfinished:quality',
  motion: 'unfinished:motion',
  grid: 'unfinished:grid',
  track: 'unfinished:track',
  lastChapter: 'unfinished:last-chapter',
} as const;

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function getSavedMuted(): boolean {
  const value = readRaw(KEYS.muted);
  if (value === null) return true;
  return value === 'true';
}

export function saveMuted(muted: boolean): void {
  writeRaw(KEYS.muted, String(muted));
}

export function getSavedQuality(): QualityTier {
  const value = readRaw(KEYS.quality);
  if (value === 'high' || value === 'low') return value;
  const isCompact =
    typeof window !== 'undefined' &&
    window.matchMedia('(max-width: 767px)').matches;
  return isCompact ? 'low' : 'high';
}

export function saveQuality(quality: QualityTier): void {
  writeRaw(KEYS.quality, quality);
}

export function getPreferredMotion(): MotionMode {
  const saved = readRaw(KEYS.motion);
  if (saved === 'full' || saved === 'reduced') return saved;
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'reduced';
  }
  return 'full';
}

export function saveMotion(motion: MotionMode): void {
  writeRaw(KEYS.motion, motion);
}

export function getSavedGridVisible(): boolean {
  const value = readRaw(KEYS.grid);
  if (value === null) return true;
  return value === 'true';
}

export function saveGridVisible(visible: boolean): void {
  writeRaw(KEYS.grid, String(visible));
}

export function getSavedTrack(): TrackId {
  const value = readRaw(KEYS.track);
  if (
    value === 'dormant-core' ||
    value === 'steel-horizon' ||
    value === 'signal-drift'
  ) {
    return value;
  }
  return 'dormant-core';
}

export function saveTrack(trackId: TrackId): void {
  writeRaw(KEYS.track, trackId);
}

export function getSavedLastChapter(): string {
  return readRaw(KEYS.lastChapter) ?? 'wake';
}

export function saveLastChapter(chapterId: string): void {
  writeRaw(KEYS.lastChapter, chapterId);
}
