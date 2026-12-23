// Dor design tokens — option C (black & white).
// Change a value here and it changes everywhere in the app.

export const colors = {
  bg: '#FFFFFF',
  ink: '#111111',
  muted: '#8A8A8A',
  surface: '#F2F2F2', // cards, list rows, fields
  track: '#E6E6E6', // progress bar background
  line: 'rgba(0,0,0,0.06)',
  red: '#E5484D',
  warn: '#C98A12',
  // dark hero (top of Home, Pay) and the bottom navigation
  dark: '#050505',
  darkInk: '#FFFFFF',
  darkMuted: 'rgba(255,255,255,0.65)',
  darkSurface: 'rgba(255,255,255,0.08)',
  darkCircle: '#2A2A2A',
};

export const radius = {
  tile: 16, // list rows, cards
  field: 16,
  hero: 36,
  pill: 999,
};

export const space = {
  page: 20, // left and right padding of every screen
  gap: 12,
};

// IBM Plex Sans Arabic covers both Arabic and English.
export const fonts = {
  300: 'IBMPlexSansArabic_300Light',
  400: 'IBMPlexSansArabic_400Regular',
  500: 'IBMPlexSansArabic_500Medium',
  600: 'IBMPlexSansArabic_600SemiBold',
  700: 'IBMPlexSansArabic_700Bold',
} as const;

export type Weight = keyof typeof fonts;
