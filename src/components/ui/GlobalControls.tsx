import { Volume2, VolumeX, ArrowDownToLine, RotateCcw } from 'lucide-react';

interface GlobalControlsProps {
  muted: boolean;
  resumeChapterTitle: string;
  canResume: boolean;
  onToggleMute: () => void;
  onSkipStory: () => void;
  onResume: () => void;
}

export function GlobalControls({
  muted,
  resumeChapterTitle,
  canResume,
  onToggleMute,
  onSkipStory,
  onResume,
}: GlobalControlsProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 h-14 px-4 sm:px-6">
      <div
        className="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-4 border-b border-[rgba(167,227,242,0.14)]"
        style={{ backgroundColor: 'rgba(27, 31, 36, 0.84)' }}
      >
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#wake"
          className="font-display pl-2 text-lg font-bold tracking-tight text-[#eef4f8] whitespace-nowrap shrink-0 transition-colors hover:text-[#a7e3f2]"
        >
          Unfinished
        </a>

        {/* Zone 2: Minimal chapter anchors on wide screens */}
        <nav
          aria-label="Story sections"
          className="hidden lg:flex items-center gap-6 text-sm text-[#b9cad6]"
        >
          <a
            href="#wake"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#a7e3f2]"
          >
            Wake
          </a>
          <a
            href="#eyes"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#a7e3f2]"
          >
            Eyes
          </a>
          <a
            href="#hands"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#a7e3f2]"
          >
            Hands
          </a>
          <a
            href="#memory"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#a7e3f2]"
          >
            Memory
          </a>
          <a
            href="#gamer-dna"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#a7e3f2]"
          >
            Gamer DNA
          </a>
        </nav>

        {/* Zone 3: Persistent required global controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 pr-1 shrink-0">
          {canResume && (
            <button
              type="button"
              onClick={onResume}
              title={`Resume at ${resumeChapterTitle}`}
              className="flex min-h-[40px] items-center gap-1.5 px-2.5 sm:px-3 text-xs font-medium text-[#b9cad6] whitespace-nowrap shrink-0 transition-colors hover:bg-[#3a6a8a]/25 hover:text-[#eef4f8]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Resume</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSkipStory}
            className="flex min-h-[40px] items-center gap-1.5 border border-[rgba(167,227,242,0.22)] px-2.5 sm:px-3.5 text-xs font-medium text-[#eef4f8] whitespace-nowrap shrink-0 transition-colors hover:border-[#a7e3f2] hover:text-[#a7e3f2]"
          >
            <ArrowDownToLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Skip story</span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={!muted}
            aria-label={muted ? 'Unmute ambient audio' : 'Mute ambient audio'}
            onClick={onToggleMute}
            className={`flex min-h-[40px] min-w-[44px] items-center justify-center gap-1.5 border px-2.5 sm:px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              !muted
                ? 'border-[#a7e3f2] bg-[#3a6a8a]/40 text-[#a7e3f2]'
                : 'border-[rgba(58,106,138,0.45)] text-[#b9cad6] hover:border-[#a7e3f2] hover:text-[#eef4f8]'
            }`}
          >
            {muted ? (
              <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden md:inline">{muted ? 'Muted' : 'Sound on'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
