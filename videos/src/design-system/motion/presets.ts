import { Easing } from 'remotion';

export const springs = {
  primary: { stiffness: 100, damping: 16 },
  supporting: { stiffness: 140, damping: 20 },
  pop: { stiffness: 200, damping: 20 },
  drop: { stiffness: 120, damping: 12 },
  settle: { stiffness: 90, damping: 18 },
} as const;

export type SpringName = keyof typeof springs;

export const easings = {
  decelerate: Easing.out(Easing.cubic),
  standard: Easing.inOut(Easing.ease),
  linear: Easing.linear,
} as const;

export type EasingName = keyof typeof easings;

export const staggerStep = {
  primary: 6,
  supporting: 5,
} as const;

export const durations = {
  fade: 12,
  fadeSlide: 18,
  scalePop: 16,
  drawShort: 18,
  drawLong: 50,
  count: 48,
  pulse: 12,
  flash: 12,
  exit: 14,
} as const;

export const distances = {
  primaryY: 24,
  supportingY: 12,
  primaryX: 32,
} as const;

export const clamp = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;
