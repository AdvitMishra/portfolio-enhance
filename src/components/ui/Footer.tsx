import { ArrowUpRight } from 'lucide-react';
import { FOOTER_LINKS } from '@/src/types/shell';

interface FooterProps {
  onOpenCredits: () => void;
}

export function Footer({ onOpenCredits }: FooterProps) {
  return (
    <footer className="relative z-20 border-t border-[rgba(167,227,242,0.14)] bg-[#1b1f24]/95 px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col justify-between gap-8 border-b border-[rgba(167,227,242,0.12)] pb-10 md:flex-row md:items-end">
          <div>
            <p className="font-display text-2xl font-bold tracking-tight text-[#eef4f8]">
              Advit Mishra
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#b9cad6]">
              I build AI systems that save time. Engineer by Choice. Gamer by
              Passion. 2nd-year B.Tech CSE ’29 at SIRT Bhopal.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCredits}
            className="self-start text-xs font-medium text-[#b9cad6] underline underline-offset-4 transition-colors hover:text-[#a7e3f2] md:self-auto"
          >
            Music &amp; Game Media Credits
          </button>
        </div>

        <nav
          aria-label="External profiles and contact links"
          className="grid grid-cols-1 gap-x-8 gap-y-5 py-8 sm:grid-cols-2 lg:grid-cols-3"
        >
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-3 border-b border-[rgba(58,106,138,0.28)] pb-3 transition-colors hover:border-[#a7e3f2]"
            >
              <div>
                <div className="font-display text-base font-semibold text-[#eef4f8] transition-colors group-hover:text-[#a7e3f2]">
                  {link.label}
                </div>
                <div className="mt-0.5 text-xs text-[#b9cad6]">
                  <span>{link.handle}</span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{link.note}</span>
                </div>
              </div>
              <ArrowUpRight
                className="mt-1 h-4 w-4 shrink-0 text-[#3a6a8a] transition-colors group-hover:text-[#a7e3f2]"
                aria-hidden="true"
              />
            </a>
          ))}
        </nav>

        <div className="flex flex-col gap-2 pt-2 text-xs text-[#9cb1c0] sm:flex-row sm:items-center sm:justify-between">
          <span>Unfinished — Core Shell</span>
          <span>Click anywhere on empty canvas to emit a signal pulse</span>
        </div>
      </div>
    </footer>
  );
}
