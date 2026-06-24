export const colors = {
  cream: '#FCF3E4',
  creamLight: '#FFFDF9',
  creamMuted: '#D9CAB1',
  aubergine: '#371931',
  aubergineDeep: '#25101F',
  plum: '#57345E',
  plumSubtle: '#6B4172',
  gold: '#FBDE9C',
  goldRich: '#C79A3F',
  goldLight: '#FFF8EA',
  ink: '#2A1C27',
  trueBlack: '#1A0D16',
  white: '#FFFFFF',
  success: '#4F7A52',
  warning: '#C08A3A',
  danger: '#A8443F',
} as const;

export const FPS = 60;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const SAFE_MARGIN = 96;

export const fontStacks = {
  headline: "'Plus Jakarta Sans', sans-serif",
  body: "'Inter', sans-serif",
  mono: "'DM Mono', monospace",
} as const;

export const goldGlowStops = [
  { offset: '0%', color: '#FFF8EA', opacity: 0.55 },
  { offset: '60%', color: '#FBDE9C', opacity: 0.18 },
  { offset: '100%', color: '#FBDE9C', opacity: 0 },
] as const;

export type SceneVariant = 'light' | 'dark';

export const sceneBackground: Record<SceneVariant, string> = {
  light: colors.cream,
  dark: colors.aubergine,
};

export const sceneForeground: Record<SceneVariant, string> = {
  light: colors.ink,
  dark: colors.cream,
};
