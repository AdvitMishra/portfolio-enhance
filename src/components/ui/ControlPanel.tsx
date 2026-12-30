import { useEffect, useState } from 'react';
import { SlidersHorizontal, X, RotateCcw, Info, Music2 } from 'lucide-react';
import { AMBIENT_TRACKS, MotionMode, QualityTier, TrackId } from '@/src/types/shell';

interface ControlPanelProps {
  quality: QualityTier;
  motion: MotionMode;
  gridVisible: boolean;
  trackId: TrackId;
  muted: boolean;
  onQualityChange: (tier: QualityTier) => void;
  onMotionChange: (mode: MotionMode) => void;
  onGridToggle: () => void;
  onResetCamera: () => void;
  onTrackChange: (trackId: TrackId) => void;
  onOpenCredits: () => void;
}

export function ControlPanel({
  quality,
  motion,
  gridVisible,
  trackId,
  muted,
  onQualityChange,
  onMotionChange,
  onGridToggle,
  onResetCamera,
  onTrackChange,
  onOpenCredits,
}: ControlPanelProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      {open && (
        <aside
          aria-label="Background controls"
          className="scrim-panel mb-3 w-[min(320px,calc(100vw-2rem))] p-4 text-sm text-[#eef4f8]"
        >
          <div className="flex items-center justify-between border-b border-[rgba(167,227,242,0.14)] pb-3">
            <h2 className="font-display text-sm font-semibold tracking-tight text-[#eef4f8]">
              Scene Controls
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close scene controls"
              className="flex h-8 w-8 items-center justify-center text-[#b9cad6] transition-colors hover:text-[#a7e3f2]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {/* Quality tier */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs text-[#b9cad6]">
                <span>Quality</span>
                <span className="font-mono-data text-[#a7e3f2]">
                  {quality === 'high' ? 'Bloom · Full' : 'Eco · Fast'}
                </span>
              </div>
              <div className="grid grid-cols-2 border border-[rgba(58,106,138,0.45)]">
                <button
                  type="button"
                  onClick={() => onQualityChange('high')}
                  className={`min-h-[38px] text-xs font-medium transition-colors ${
                    quality === 'high'
                      ? 'bg-[#3a6a8a] text-[#eef4f8]'
                      : 'text-[#b9cad6] hover:text-[#eef4f8]'
                  }`}
                >
                  High
                </button>
                <button
                  type="button"
                  onClick={() => onQualityChange('low')}
                  className={`min-h-[38px] text-xs font-medium transition-colors ${
                    quality === 'low'
                      ? 'bg-[#3a6a8a] text-[#eef4f8]'
                      : 'text-[#b9cad6] hover:text-[#eef4f8]'
                  }`}
                >
                  Low
                </button>
              </div>
            </div>

            {/* Motion preference */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs text-[#b9cad6]">
                <span>Motion</span>
                <span className="font-mono-data text-[#a7e3f2]">
                  {motion === 'full' ? 'Parallax' : 'Reduced'}
                </span>
              </div>
              <div className="grid grid-cols-2 border border-[rgba(58,106,138,0.45)]">
                <button
                  type="button"
                  onClick={() => onMotionChange('full')}
                  className={`min-h-[38px] text-xs font-medium transition-colors ${
                    motion === 'full'
                      ? 'bg-[#3a6a8a] text-[#eef4f8]'
                      : 'text-[#b9cad6] hover:text-[#eef4f8]'
                  }`}
                >
                  Full
                </button>
                <button
                  type="button"
                  onClick={() => onMotionChange('reduced')}
                  className={`min-h-[38px] text-xs font-medium transition-colors ${
                    motion === 'reduced'
                      ? 'bg-[#3a6a8a] text-[#eef4f8]'
                      : 'text-[#b9cad6] hover:text-[#eef4f8]'
                  }`}
                >
                  Reduced
                </button>
              </div>
            </div>

            {/* Grid & Reset Camera */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={gridVisible}
                onClick={onGridToggle}
                className={`min-h-[40px] border px-3 text-xs font-medium transition-colors ${
                  gridVisible
                    ? 'border-[#a7e3f2]/60 bg-[#3a6a8a]/30 text-[#a7e3f2]'
                    : 'border-[rgba(58,106,138,0.45)] text-[#b9cad6] hover:text-[#eef4f8]'
                }`}
              >
                Grid: {gridVisible ? 'On' : 'Off'}
              </button>

              <button
                type="button"
                onClick={onResetCamera}
                className="flex min-h-[40px] items-center justify-center gap-1.5 border border-[rgba(58,106,138,0.45)] px-3 text-xs font-medium text-[#eef4f8] transition-colors hover:border-[#a7e3f2] hover:text-[#a7e3f2]"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Reset Camera</span>
              </button>
            </div>

            {/* Ambient Track Switcher */}
            <div className="border-t border-[rgba(167,227,242,0.14)] pt-3">
              <div className="mb-2 flex items-center justify-between text-xs text-[#b9cad6]">
                <span className="flex items-center gap-1.5">
                  <Music2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Ambient Track
                </span>
                <span className="text-[11px] text-[#8fa6b5]">
                  {muted ? 'Unmute to listen' : 'Playing'}
                </span>
              </div>
              <div className="space-y-1">
                {AMBIENT_TRACKS.map((track) => {
                  const active = track.id === trackId;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => onTrackChange(track.id)}
                      className={`flex min-h-[38px] w-full items-center justify-between px-3 text-left text-xs transition-colors ${
                        active
                          ? 'bg-[#3a6a8a]/40 text-[#a7e3f2]'
                          : 'text-[#b9cad6] hover:bg-[#3a6a8a]/20 hover:text-[#eef4f8]'
                      }`}
                    >
                      <span className="font-medium">{track.title}</span>
                      <span className="text-[11px] opacity-80">{track.mood}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Credits drawer trigger */}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenCredits();
              }}
              className="flex min-h-[40px] w-full items-center justify-between border-t border-[rgba(167,227,242,0.14)] pt-3 text-xs font-medium text-[#b9cad6] transition-colors hover:text-[#a7e3f2]"
            >
              <span className="flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Credits &amp; Notices
              </span>
              <span>Open</span>
            </button>
          </div>
        </aside>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? 'Hide background control panel' : 'Open background control panel'}
          className="scrim-panel flex min-h-[44px] items-center gap-2 px-4 text-xs font-medium text-[#eef4f8] transition-colors hover:border-[#a7e3f2] hover:text-[#a7e3f2]"
        >
          <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Controls</span>
        </button>
      </div>
    </div>
  );
}
