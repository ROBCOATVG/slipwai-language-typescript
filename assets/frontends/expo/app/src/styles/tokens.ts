/**
 * Every value this project's look is made of, and nothing else.
 *
 * A screen never writes a colour, a size or a gap of its own: it uses a style from `base.ts`, which is
 * built from these, or builds its own from these. So a decision about the look is one edit here. The
 * values are a baseline to react to, not a design: replace them with the brand's, and keep the names.
 */
export const color = {
  page: '#f6f7f9',
  surface: '#ffffff',
  border: '#d9dde3',
  text: '#1b1f24',
  muted: '#5b6470',
  accent: '#1f5fbf',
  ok: '#1b6b3a',
  failed: '#a4262c',
} as const;

/** Gaps and padding, in the one scale everything is spaced on. */
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { panel: 8 } as const;

export const type = {
  title: { fontSize: 20, fontWeight: '600' },
  heading: { fontSize: 18, fontWeight: '600' },
  subheading: { fontSize: 16, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 20 },
} as const;

/** The widest a screen's content grows, so a line of text stays readable on a tablet or a desktop. */
export const measure = 720;
