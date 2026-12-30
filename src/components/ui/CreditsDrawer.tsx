import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface CreditsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CreditsDrawer({ open, onClose }: CreditsDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="credits-title"
    >
      <button
        type="button"
        aria-label="Dismiss credits drawer"
        onClick={onClose}
        className="absolute inset-0 bg-[#0d1014]/75"
      />

      <div className="scrim-panel relative z-10 flex h-full w-[min(420px,100vw)] flex-col justify-between overflow-y-auto p-6 text-[#eef4f8]">
        <div>
          <div className="flex items-center justify-between border-b border-[rgba(167,227,242,0.16)] pb-4">
            <h2
              id="credits-title"
              className="font-display text-xl font-semibold tracking-tight text-[#eef4f8]"
            >
              Credits &amp; Notices
            </h2>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close credits"
              className="flex h-10 w-10 items-center justify-center text-[#b9cad6] transition-colors hover:text-[#a7e3f2]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-[#b9cad6]">
            <section>
              <h3 className="font-display text-base font-semibold text-[#eef4f8]">
                Music &amp; Audio
              </h3>
              <p className="mt-2">
                Ambient soundscapes for this core shell (Dormant Core, Steel
                Horizon, Signal Drift) and UI ripple feedback are synthesized
                procedurally in-browser and routed through Howler.js so there
                are zero external audio asset failures.
              </p>
              <p className="mt-2 text-xs text-[#9cb1c0]">
                Any future external soundtrack cues added across chapters will
                carry full Creative Commons Attribution 4.0 (CC BY 4.0) artist,
                title, and license links in this drawer.
              </p>
            </section>

            <section className="border-t border-[rgba(167,227,242,0.14)] pt-5">
              <h3 className="font-display text-base font-semibold text-[#eef4f8]">
                Game Media Notice
              </h3>
              <p className="mt-2">
                References to games, franchises, logos, or official muted
                background gameplay embeds appearing in the Gamer DNA chapter
                belong strictly to their respective publishers and rights
                holders. They are used purely for personal portfolio context
                with no commercial affiliation or endorsement implied.
              </p>
            </section>

            <section className="border-t border-[rgba(167,227,242,0.14)] pt-5">
              <h3 className="font-display text-base font-semibold text-[#eef4f8]">
                Visual Assets
              </h3>
              <p className="mt-2">
                No AI-generated images are used in this project. All 3D
                geometry, perspective circuit grids, lighting environments, and
                ripple effects are rendered procedurally via Three.js and React
                Three Fiber.
              </p>
            </section>
          </div>
        </div>

        <div className="mt-8 border-t border-[rgba(167,227,242,0.14)] pt-4 text-xs text-[#9cb1c0]">
          Advit Mishra · B.Tech CSE ’29 · SIRT Bhopal
        </div>
      </div>
    </div>
  );
}
