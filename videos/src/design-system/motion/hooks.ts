import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { springs, easings, durations, distances, clamp } from './presets';
import type { SpringName, EasingName } from './presets';

type Base = { startFrame?: number };

const local = (startFrame: number) => useCurrentFrame() - startFrame;

export const useFadeIn = ({
  startFrame = 0,
  durationInFrames = durations.fade,
  from = 0,
  to = 1,
  easing = 'decelerate' as EasingName,
}: Base & { durationInFrames?: number; from?: number; to?: number; easing?: EasingName } = {}) => {
  const f = local(startFrame);
  return interpolate(f, [0, durationInFrames], [from, to], { easing: easings[easing], ...clamp });
};

export const useFadeOut = ({
  startFrame = 0,
  durationInFrames = durations.exit,
  easing = 'decelerate' as EasingName,
}: Base & { durationInFrames?: number; easing?: EasingName } = {}) => {
  const f = local(startFrame);
  return interpolate(f, [0, durationInFrames], [1, 0], { easing: easings[easing], ...clamp });
};

type Direction = 'up' | 'down' | 'left' | 'right';

export const useFadeSlide = ({
  startFrame = 0,
  direction = 'up' as Direction,
  distance,
  durationInFrames = durations.fadeSlide,
  spring: springName = 'primary' as SpringName,
}: Base & { direction?: Direction; distance?: number; durationInFrames?: number; spring?: SpringName } = {}) => {
  const { fps } = useVideoConfig();
  const f = local(startFrame);
  const d = distance ?? (direction === 'left' || direction === 'right' ? distances.primaryX : distances.primaryY);
  const s = spring({ frame: f, fps, config: springs[springName] });
  const opacity = interpolate(f, [0, durationInFrames], [0, 1], clamp);
  const moved = interpolate(s, [0, 1], [d, 0]);
  const transform =
    direction === 'up'
      ? `translateY(${moved}px)`
      : direction === 'down'
        ? `translateY(${-moved}px)`
        : direction === 'left'
          ? `translateX(${moved}px)`
          : `translateX(${-moved}px)`;
  return { opacity, transform };
};

export const useScalePop = ({
  startFrame = 0,
  fromScale = 0.92,
  spring: springName = 'pop' as SpringName,
}: Base & { fromScale?: number; spring?: SpringName } = {}) => {
  const { fps } = useVideoConfig();
  const f = local(startFrame);
  const s = spring({ frame: f, fps, config: springs[springName] });
  const scale = interpolate(s, [0, 1], [fromScale, 1]);
  const opacity = interpolate(f, [0, durations.fade], [0, 1], clamp);
  return { opacity, transform: `scale(${scale})` };
};

export const useDropSettle = ({
  startFrame = 0,
  fromY = -120,
  spring: springName = 'drop' as SpringName,
  squash = false,
}: Base & { fromY?: number; spring?: SpringName; squash?: boolean } = {}) => {
  const { fps } = useVideoConfig();
  const f = local(startFrame);
  const s = spring({ frame: f, fps, config: springs[springName] });
  const y = interpolate(s, [0, 1], [fromY, 0]);
  const scaleY = squash ? interpolate(s, [0, 0.85, 1], [1, 1, 0.96], clamp) : 1;
  return { transform: `translateY(${y}px) scaleY(${scaleY})` };
};

export const useEnterAlong = ({
  startFrame = 0,
  from = [0, 0] as [number, number],
  to = [0, 0] as [number, number],
  durationInFrames = 24,
  easing = 'decelerate' as EasingName,
}: Base & { from?: [number, number]; to?: [number, number]; durationInFrames?: number; easing?: EasingName } = {}) => {
  const f = local(startFrame);
  const t = interpolate(f, [0, durationInFrames], [0, 1], { easing: easings[easing], ...clamp });
  const x = interpolate(t, [0, 1], [from[0], to[0]]);
  const y = interpolate(t, [0, 1], [from[1], to[1]]);
  return { transform: `translate(${x}px, ${y}px)` };
};

export const useDrawOn = ({
  startFrame = 0,
  durationInFrames = durations.drawShort,
  easing = 'decelerate' as EasingName,
}: Base & { durationInFrames?: number; easing?: EasingName } = {}) => {
  const f = local(startFrame);
  const progress = interpolate(f, [0, durationInFrames], [0, 1], { easing: easings[easing], ...clamp });
  return { strokeDasharray: '1 1', strokeDashoffset: 1 - progress, pathLength: 1 as const };
};

export const usePathTravel = ({ progress = 0 }: { progress?: number } = {}) => {
  const p = Math.max(0, Math.min(1, progress));
  return { offsetDistance: `${p * 100}%` };
};

export const useLoopTravel = ({ loopDurationFrames = 120 }: { loopDurationFrames?: number } = {}) => {
  const frame = useCurrentFrame();
  const d = (frame % loopDurationFrames) / loopDurationFrames;
  return { offsetDistance: `${d * 100}%` };
};

export const useCountUp = ({
  startFrame = 0,
  from = 0,
  target = 0,
  durationInFrames = durations.count,
  decimals = 0,
  easing = 'decelerate' as EasingName,
}: Base & { from?: number; target?: number; durationInFrames?: number; decimals?: number; easing?: EasingName } = {}) => {
  const f = local(startFrame);
  const v = interpolate(f, [0, durationInFrames], [from, target], { easing: easings[easing], ...clamp });
  return v.toFixed(decimals);
};

export const usePulse = ({
  startFrame = 0,
  mode = 'flash' as 'flash' | 'loop',
  peakOpacity = 0.9,
  peakScale = 1.08,
  durationInFrames = durations.pulse,
  period = 100,
}: Base & {
  mode?: 'flash' | 'loop';
  peakOpacity?: number;
  peakScale?: number;
  durationInFrames?: number;
  period?: number;
} = {}) => {
  const frame = useCurrentFrame();
  const f = frame - startFrame;
  if (mode === 'loop') {
    const ph = (Math.sin((frame / period) * Math.PI * 2) + 1) / 2;
    return { opacity: interpolate(ph, [0, 1], [0.5, peakOpacity]), transform: `scale(${interpolate(ph, [0, 1], [1, peakScale])})` };
  }
  const opacity = interpolate(f, [0, durationInFrames / 2, durationInFrames], [0, peakOpacity, 0], clamp);
  const scale = interpolate(f, [0, durationInFrames / 2, durationInFrames], [0.9, peakScale, 1], clamp);
  return { opacity, transform: `scale(${scale})` };
};

export const useFlash = ({
  startFrame = 0,
  durationInFrames = durations.flash,
}: Base & { durationInFrames?: number } = {}) => {
  const f = local(startFrame);
  return interpolate(f, [0, durationInFrames * 0.33, durationInFrames], [0, 1, 0], clamp);
};

export const useBreathe = ({
  amplitudeScale = 0.012,
  amplitudeOpacity = 0.1,
  period = 90,
}: { amplitudeScale?: number; amplitudeOpacity?: number; period?: number } = {}) => {
  const frame = useCurrentFrame();
  const ph = Math.sin((frame / period) * Math.PI * 2);
  return { transform: `scale(${1 + ph * amplitudeScale})`, opacity: 1 - Math.abs(ph) * amplitudeOpacity };
};

export const useSpin = ({
  startFrame = 0,
  degPerFrame = 6,
  mode = 'continuous' as 'continuous' | 'stop',
  stopAngle = 360,
  spring: springName = 'primary' as SpringName,
}: Base & { degPerFrame?: number; mode?: 'continuous' | 'stop'; stopAngle?: number; spring?: SpringName } = {}) => {
  const { fps } = useVideoConfig();
  const f = local(startFrame);
  if (mode === 'stop') {
    const s = spring({ frame: f, fps, config: springs[springName] });
    return { transform: `rotate(${interpolate(s, [0, 1], [0, stopAngle])}deg)` };
  }
  return { transform: `rotate(${(f * degPerFrame) % 360}deg)` };
};

export const useSway = ({
  amplitude = 8,
  period = 120,
  mode = 'oscillate' as 'oscillate' | 'escalate',
  driver = 0,
}: { amplitude?: number; period?: number; mode?: 'oscillate' | 'escalate'; driver?: number } = {}) => {
  const frame = useCurrentFrame();
  const deg =
    mode === 'oscillate'
      ? Math.sin((frame / period) * Math.PI * 2) * amplitude
      : interpolate(driver, [0, 1], [0, amplitude], clamp);
  return { transform: `rotate(${deg}deg)` };
};

export const useShift = ({
  startFrame = 0,
  from = 0,
  to = 0,
  axis = 'y' as 'x' | 'y',
  spring: springName = 'settle' as SpringName,
}: Base & { from?: number; to?: number; axis?: 'x' | 'y'; spring?: SpringName } = {}) => {
  const { fps } = useVideoConfig();
  const f = local(startFrame);
  const s = spring({ frame: f, fps, config: springs[springName] });
  const val = interpolate(s, [0, 1], [from, to]);
  return { transform: axis === 'x' ? `translateX(${val}px)` : `translateY(${val}px)` };
};

export const staggerDelay = (
  index: number,
  { step = 6, baseFrame = 0 }: { step?: number; baseFrame?: number } = {},
) => baseFrame + index * step;
