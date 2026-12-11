export interface ThemeClasses {
  // Main Canvas
  canvasBg: string;
  canvasText: string;

  // Navbar
  navBgScrolled: string;
  navBgTop: string;
  navBorder: string;
  navPillBg: string;
  navPillBorder: string;
  navLinkDefault: string;
  navLinkHover: string;
  navLinkActive: string;

  // Cards & Surfaces
  cardBg: string;
  cardBorder: string;
  cardHoverBorder: string;
  cardShadow: string;
  cardSubtleBg: string;

  // Typography
  headingText: string;
  subheadingText: string;
  bodyText: string;
  mutedText: string;
  accentText: string;

  // Buttons
  primaryBtn: string;
  secondaryBtn: string;
  outlineBtn: string;

  // Badges & Accents
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;

  // Inputs & Controls
  inputBg: string;
  inputBorder: string;
  inputText: string;

  // Highlights
  accentColor: string;
  accentGlow: string;
}

const POWDER_LAVENDER_PEACH_STYLES: ThemeClasses = {
  canvasBg: 'bg-[#EBF3FC]',
  canvasText: 'text-[#18203B]',

  navBgScrolled: 'bg-[#EBF3FC]/90 backdrop-blur-xl border-b border-[#5C6CA8]/15',
  navBgTop: 'bg-[#EBF3FC]/75 backdrop-blur-md border-b border-[#5C6CA8]/10',
  navBorder: 'border-[#5C6CA8]/15',
  navPillBg: 'bg-white/80',
  navPillBorder: 'border-[#5C6CA8]/20',
  navLinkDefault: 'text-[#566085]',
  navLinkHover: 'hover:text-[#18203B]',
  navLinkActive: 'text-[#4E458E] font-semibold',

  cardBg: 'bg-white/85',
  cardBorder: 'border-[#5C6CA8]/16',
  cardHoverBorder: 'hover:border-[#8D7AD8]/45',
  cardShadow: 'shadow-[0_20px_50px_-20px_rgba(56,72,128,0.18)]',
  cardSubtleBg: 'bg-[#F2EFFC]',

  headingText: 'text-[#18203B]',
  subheadingText: 'text-[#28335B]',
  bodyText: 'text-[#2F3758]',
  mutedText: 'text-[#566085]',
  accentText: 'text-[#4E458E]',

  primaryBtn: 'btn-effect-bloom',
  secondaryBtn: 'btn-effect-shimmer',
  outlineBtn: 'btn-effect-magnetic-outline',

  badgeBg: 'bg-[#EFEAF9]',
  badgeText: 'text-[#4E458E]',
  badgeBorder: 'border-[#5C6CA8]/20',

  inputBg: 'bg-[#F5F8FD]',
  inputBorder: 'border-[#5C6CA8]/22 focus:border-[#7B6AD2]',
  inputText: 'text-[#18203B]',

  accentColor: '#7B6AD2',
  accentGlow: 'rgba(247, 184, 155, 0.32)',
};

export const getThemeClasses = (): ThemeClasses => POWDER_LAVENDER_PEACH_STYLES;
