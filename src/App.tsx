import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import {
  FOOTER_LINKS,
  MotionMode,
  QualityTier,
  STORY_CHAPTERS,
  TrackId,
} from '@/src/types/shell';
import {
  getPreferredMotion,
  getSavedGridVisible,
  getSavedLastChapter,
  getSavedMuted,
  getSavedQuality,
  getSavedTrack,
  saveGridVisible,
  saveLastChapter,
  saveMotion,
  saveMuted,
  saveQuality,
  saveTrack,
} from '@/src/utils/storage';
import { hasFineHoverPointer } from '@/src/utils/webgl';
import { audioEngine } from '@/src/audio/audioEngine';
import { BackgroundCanvas } from '@/src/components/three/BackgroundCanvas';
import { GlobalControls } from '@/src/components/ui/GlobalControls';
import { ControlPanel } from '@/src/components/ui/ControlPanel';
import { CreditsDrawer } from '@/src/components/ui/CreditsDrawer';
import { Footer } from '@/src/components/ui/Footer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [muted, setMuted] = useState<boolean>(() => getSavedMuted());
  const [quality, setQuality] = useState<QualityTier>(() => getSavedQuality());
  const [motion, setMotion] = useState<MotionMode>(() => getPreferredMotion());
  const [gridVisible, setGridVisible] = useState<boolean>(() =>
    getSavedGridVisible()
  );
  const [trackId, setTrackId] = useState<TrackId>(() => getSavedTrack());
  const [lastChapterId, setLastChapterId] = useState<string>(() =>
    getSavedLastChapter()
  );
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [droneEnabled, setDroneEnabled] = useState<boolean>(() =>
    hasFineHoverPointer()
  );

  // Scroll progress ref (0 -> 1) read directly inside R3F useFrame, never React state.
  const scrollProgressRef = useRef(0);
  const storyContainerRef = useRef<HTMLDivElement>(null);

  // Initialize Howler audio engine once and clean up on unmount.
  useEffect(() => {
    audioEngine.init(muted);
    return () => {
      audioEngine.dispose();
    };
    // Intentionally run once on mount; mute updates flow through handleToggleMute.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep desktop-only 3D drone cursor synced to fine hover pointer capability.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine) and (hover: hover)');
    const update = () => setDroneEnabled(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Sync GSAP ScrollTrigger progress into scrollProgressRef (zero React state churn).
  useEffect(() => {
    const triggerEl = storyContainerRef.current;
    if (!triggerEl) return;

    const trigger = ScrollTrigger.create({
      trigger: triggerEl,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    const onScrollFallback = () => {
      const rect = triggerEl.getBoundingClientRect();
      const maxScroll = Math.max(triggerEl.offsetHeight - window.innerHeight, 1);
      const raw = -rect.top / maxScroll;
      scrollProgressRef.current = Math.max(0, Math.min(1, raw));
    };

    window.addEventListener('scroll', onScrollFallback, { passive: true });
    onScrollFallback();

    return () => {
      trigger.kill();
      window.removeEventListener('scroll', onScrollFallback);
    };
  }, []);

  // Track last visited chapter for Resume button persistence.
  useEffect(() => {
    const sections = STORY_CHAPTERS.map((ch) =>
      document.getElementById(ch.id)
    ).filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          const nextId = visible[0].target.id;
          setLastChapterId(nextId);
          saveLastChapter(nextId);
        }
      },
      { threshold: [0.35, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({
        behavior: motion === 'reduced' ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [motion]
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      saveMuted(next);
      audioEngine.setMuted(next, trackId);
      return next;
    });
  }, [trackId]);

  const handleQualityChange = useCallback((tier: QualityTier) => {
    setQuality(tier);
    saveQuality(tier);
  }, []);

  const handleMotionChange = useCallback((mode: MotionMode) => {
    setMotion(mode);
    saveMotion(mode);
  }, []);

  const handleGridToggle = useCallback(() => {
    setGridVisible((prev) => {
      const next = !prev;
      saveGridVisible(next);
      return next;
    });
  }, []);

  const handleTrackChange = useCallback(
    (nextTrack: TrackId) => {
      setTrackId(nextTrack);
      saveTrack(nextTrack);
      if (!muted) {
        audioEngine.playTrack(nextTrack, 650);
      }
    },
    [muted]
  );

  const handleResetCamera = useCallback(() => {
    setResetSignal((s) => s + 1);
  }, []);

  const handleSkipStory = useCallback(() => {
    scrollToSection('contact');
  }, [scrollToSection]);

  const handleResume = useCallback(() => {
    scrollToSection(lastChapterId);
  }, [lastChapterId, scrollToSection]);

  const handleCanvasPulse = useCallback(() => {
    audioEngine.triggerRippleSfx();
  }, []);

  const resumeChapterTitle = useMemo(() => {
    return (
      STORY_CHAPTERS.find((c) => c.id === lastChapterId)?.title ?? 'Wake'
    );
  }, [lastChapterId]);

  return (
    <div className="min-h-[100dvh] bg-[#1b1f24] text-[#eef4f8]">
      <GlobalControls
        muted={muted}
        resumeChapterTitle={resumeChapterTitle}
        canResume={lastChapterId !== 'wake'}
        onToggleMute={handleToggleMute}
        onSkipStory={handleSkipStory}
        onResume={handleResume}
      />

      <main ref={storyContainerRef} className="relative">
        {/* Sticky 100dvh WebGL canvas layer (empty clicks pass straight through) */}
        <div className="absolute inset-0 z-0">
          <BackgroundCanvas
            quality={quality}
            motion={motion}
            gridVisible={gridVisible}
            droneEnabled={droneEnabled}
            scrollProgressRef={scrollProgressRef}
            resetSignal={resetSignal}
            onQualityChange={handleQualityChange}
            onCanvasPulse={handleCanvasPulse}
          />
        </div>

        {/* Scroll-linked story shell overlay (pointer-events-none on empty canvas) */}
        <div className="pointer-events-none relative z-10">
          {/* Chapter 01: Wake / Hero */}
          <section
            id="wake"
            className="flex min-h-[100dvh] items-center px-5 pt-20 pb-16 sm:px-8 lg:px-12"
          >
            <div className="pointer-events-auto scrim-surface w-full max-w-[500px] p-6 sm:p-8">
              <p className="text-xs font-medium tracking-[0.06em] text-[#a7e3f2]">
                Advit Mishra
                <span className="mx-2 text-[#3a6a8a]" aria-hidden="true">
                  ·
                </span>
                B.Tech CSE ’29, SIRT Bhopal
              </p>

              <h1
                className="font-display mt-3 text-[clamp(2.5rem,5vw,4rem)] leading-[1.04] font-bold tracking-tight text-[#eef4f8]"
                style={{ textWrap: 'balance' }}
              >
                Unfinished
              </h1>

              <p className="mt-4 text-lg font-medium leading-snug text-[#eef4f8]">
                I build AI systems that save time.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#b9cad6]">
                Engineer by Choice. Gamer by Passion. Scroll to move through the
                repair shell, or click anywhere on the open grid to send a
                signal pulse.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('identity')}
                  className="flex min-h-[44px] items-center gap-2 bg-[#a7e3f2] px-5 text-sm font-semibold text-[#1b1f24] transition-colors hover:bg-[#c5edf7]"
                >
                  <span>Begin story</span>
                  <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleSkipStory}
                  className="min-h-[44px] px-2 text-sm font-medium text-[#b9cad6] underline underline-offset-4 transition-colors hover:text-[#a7e3f2]"
                >
                  Skip to contact
                </button>
              </div>
            </div>
          </section>

          {/* Chapters 02 – 07: Shell chapter anchors driving scroll choreography */}
          {STORY_CHAPTERS.slice(1, -1).map((chapter) => (
            <section
              key={chapter.id}
              id={chapter.id}
              className="flex min-h-[84dvh] items-center px-5 py-16 sm:px-8 lg:px-12"
            >
              <div className="pointer-events-auto scrim-surface w-full max-w-[460px] p-6 sm:p-8">
                <div className="flex items-center gap-2 text-xs text-[#b9cad6]">
                  <span className="font-mono-data text-[#a7e3f2]">
                    {chapter.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{chapter.subtitle}</span>
                  <span aria-hidden="true">·</span>
                  <span>{chapter.focusLabel}</span>
                </div>

                <h2
                  className="font-display mt-2.5 text-[clamp(1.75rem,3vw,2.35rem)] leading-tight font-semibold tracking-tight text-[#eef4f8]"
                  style={{ textWrap: 'balance' }}
                >
                  {chapter.title}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#b9cad6]">
                  {chapter.summary}
                </p>
              </div>
            </section>
          ))}

          {/* Chapter 08: Contact Capsule */}
          <section
            id="contact"
            className="flex min-h-[92dvh] items-center px-5 py-20 sm:px-8 lg:px-12"
          >
            <div className="pointer-events-auto scrim-surface w-full max-w-[600px] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs text-[#b9cad6]">
                <span className="font-mono-data text-[#a7e3f2]">08</span>
                <span aria-hidden="true">·</span>
                <span>Contact Capsule</span>
              </div>

              <h2
                className="font-display mt-2.5 text-[clamp(1.85rem,3.4vw,2.6rem)] leading-tight font-bold tracking-tight text-[#eef4f8]"
                style={{ textWrap: 'balance' }}
              >
                Proof &amp; Direct Links
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-[#b9cad6]">
                Explore Advit Mishra’s shipped systems, source code, and active
                profiles directly from here.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                {FOOTER_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-[48px] items-center justify-between border-b border-[rgba(58,106,138,0.4)] py-2 transition-colors hover:border-[#a7e3f2]"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#eef4f8] transition-colors group-hover:text-[#a7e3f2]">
                        {link.label}
                      </div>
                      <div className="text-xs text-[#b9cad6]">{link.handle}</div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#3a6a8a] transition-colors group-hover:text-[#a7e3f2]"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer onOpenCredits={() => setCreditsOpen(true)} />

      <ControlPanel
        quality={quality}
        motion={motion}
        gridVisible={gridVisible}
        trackId={trackId}
        muted={muted}
        onQualityChange={handleQualityChange}
        onMotionChange={handleMotionChange}
        onGridToggle={handleGridToggle}
        onResetCamera={handleResetCamera}
        onTrackChange={handleTrackChange}
        onOpenCredits={() => setCreditsOpen(true)}
      />

      <CreditsDrawer
        open={creditsOpen}
        onClose={() => setCreditsOpen(false)}
      />
    </div>
  );
}
