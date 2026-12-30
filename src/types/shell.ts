export type QualityTier = 'high' | 'low';
export type MotionMode = 'full' | 'reduced';
export type TrackId = 'dormant-core' | 'steel-horizon' | 'signal-drift';

export interface AmbientTrack {
  id: TrackId;
  title: string;
  mood: string;
  durationSec: number;
  baseFreq: number;
  chordRatios: number[];
  pulseHz: number;
}

export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    id: 'dormant-core',
    title: 'Dormant Core',
    mood: 'Deep harmonic drone',
    durationSec: 12,
    baseFreq: 65.41,
    chordRatios: [1, 1.5, 2, 2.378],
    pulseHz: 0.16,
  },
  {
    id: 'steel-horizon',
    title: 'Steel Horizon',
    mood: 'Wide atmospheric fifths',
    durationSec: 12,
    baseFreq: 73.42,
    chordRatios: [1, 1.498, 2.245, 3],
    pulseHz: 0.22,
  },
  {
    id: 'signal-drift',
    title: 'Signal Drift',
    mood: 'Glass pulse texture',
    durationSec: 12,
    baseFreq: 82.41,
    chordRatios: [1, 1.189, 1.498, 2.0],
    pulseHz: 0.31,
  },
];

export interface ChapterMeta {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  focusLabel: string;
  progress: number;
}

export const STORY_CHAPTERS: ChapterMeta[] = [
  {
    id: 'wake',
    number: '01',
    title: 'Wake',
    subtitle: 'Advit Mishra',
    summary:
      'I build AI systems that save time. Engineer by Choice. Gamer by Passion. 2nd-year B.Tech CSE ’29 at SIRT Bhopal.',
    focusLabel: 'Chassis Initialization',
    progress: 0,
  },
  {
    id: 'identity',
    number: '02',
    title: 'Who Are You?',
    subtitle: 'Origin Frame',
    summary:
      'A guided repair sequence through the architecture, decisions, and systems that shape how I engineer software.',
    focusLabel: 'Core Identity',
    progress: 0.16,
  },
  {
    id: 'eyes',
    number: '03',
    title: 'Eyes',
    subtitle: 'Vision & Systems',
    summary:
      'Optical subsystem shell reserved for perception pipelines, applied AI workflows, and real-world problem framing.',
    focusLabel: 'Optical Array',
    progress: 0.32,
  },
  {
    id: 'voice',
    number: '04',
    title: 'Voice',
    subtitle: 'Interfaces & Clarity',
    summary:
      'Audio and interaction layer linking human intent to responsive interfaces, concise outputs, and calm feedback.',
    focusLabel: 'Acoustic Link',
    progress: 0.48,
  },
  {
    id: 'hands',
    number: '05',
    title: 'Hands',
    subtitle: 'Shipped Craft',
    summary:
      'Execution layer staging full-stack builds, automation tools, and measurable engineering proof.',
    focusLabel: 'Actuator Assembly',
    progress: 0.64,
  },
  {
    id: 'memory',
    number: '06',
    title: 'Memory Room',
    subtitle: 'Archive & Milestones',
    summary:
      'Persistent spatial archive connecting past experiments, lessons learned, and active technical directions.',
    focusLabel: 'Memory Nodes',
    progress: 0.78,
  },
  {
    id: 'gamer-dna',
    number: '07',
    title: 'Gamer DNA',
    subtitle: 'Instinct & Flow',
    summary:
      'Where tactical pacing, visual clarity, and real-time responsiveness inform every interface I construct.',
    focusLabel: 'Kinetic Core',
    progress: 0.9,
  },
  {
    id: 'contact',
    number: '08',
    title: 'Contact Capsule',
    subtitle: 'Proof & Direct Links',
    summary:
      'Skip straight here anytime to inspect Advit’s live portfolio, code repositories, competitive coding profile, and direct channels.',
    focusLabel: 'Signal Ready',
    progress: 1,
  },
];

export interface FooterLink {
  label: string;
  href: string;
  handle: string;
  note: string;
}

export const FOOTER_LINKS: FooterLink[] = [
  {
    label: 'GitHub',
    href: 'https://github.com/AdvitMishra',
    handle: 'AdvitMishra',
    note: 'Source code and builds',
  },
  {
    label: 'LeetCode',
    href: 'https://leetcode.com/u/advitmishra/',
    handle: 'advitmishra',
    note: 'Algorithmic practice',
  },
  {
    label: 'Linktree',
    href: 'https://linktr.ee/AdvitMishra',
    handle: 'Email · LinkedIn · Credly',
    note: 'Direct contact hub',
  },
  {
    label: 'Live Portfolio',
    href: 'https://portfolio-flax-rho-73.vercel.app/',
    handle: 'portfolio-flax-rho-73.vercel.app',
    note: 'Shipped project index',
  },
  {
    label: 'X (Twitter)',
    href: 'https://x.com/qx_advit',
    handle: '@qx_advit',
    note: 'Updates and notes',
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com/qx_advit',
    handle: '@qx_advit',
    note: 'Personal feed',
  },
];
