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
  redSoft: '#FDECEC', // "Remove" pill
  warn: '#C98A12',
  accent: '#FF5A1F', // orange: left to assign, due, focus ring, progress
  green: '#1E9E55', // paid
  pending: '#E8890C', // waiting
  glass: 'rgba(255,255,255,0.94)', // menus and sheets
  // dark hero (top of Home, Pay) and the bottom navigation
  dark: '#050505',
  darkInk: '#FFFFFF',
  darkMuted: 'rgba(255,255,255,0.65)',
  darkSurface: 'rgba(255,255,255,0.08)',
  darkCircle: '#2A2A2A',
};

export const radius = {
  tile: 16, // list rows
  card: 20, // grey cards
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

// One colour per person in split bars and legends, in member order.
export const personColors = ['#C98BF5', '#FFD21F', '#A27F86', '#B3B3B3', '#7FB6F5', '#8BD69A', '#F5A07F'];
