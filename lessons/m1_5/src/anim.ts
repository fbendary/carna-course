import { interpolate, Easing } from 'remotion';

type Ease = (t: number) => number;

/** Deterministic pseudo-random in [0,1) — safe for Remotion (no Math.random at render). */
export const seeded = (n: number) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

/** Eased, clamped keyframe interpolation. */
export const kf = (f: number, frames: number[], values: number[], easing: Ease = Easing.inOut(Easing.ease)) =>
  interpolate(f, frames, values, { easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** Linear clamped (for draw-on offsets etc). */
export const lin = (f: number, frames: number[], values: number[]) =>
  interpolate(f, frames, values, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** Continuous subtle breathing scale — keeps held elements alive. */
export const breathe = (f: number, period = 90, amp = 0.012) => 1 + Math.sin((f / period) * Math.PI * 2) * amp;

/** Continuous oscillation in px/deg. */
export const wiggle = (f: number, period = 60, amp = 4, phase = 0) => Math.sin((f / period + phase) * Math.PI * 2) * amp;

/** Seconds → local frames at 60fps (for transcript-synced beats). */
export const sec = (s: number) => Math.round(s * 60);
