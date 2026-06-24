import React from 'react';
import {
  useFadeIn,
  useFadeOut,
  useFadeSlide,
  useScalePop,
  useDropSettle,
  useEnterAlong,
  useDrawOn,
  usePulse,
  useFlash,
  useBreathe,
  useSpin,
  useSway,
  useShift,
} from './hooks';

const base: React.CSSProperties = {
  transformBox: 'fill-box',
  willChange: 'transform, opacity',
};

type Wrap = { children?: React.ReactNode; style?: React.CSSProperties; startFrame?: number };

export const FadeIn: React.FC<Wrap & Parameters<typeof useFadeIn>[0]> = ({ children, style, ...p }) => {
  const opacity = useFadeIn(p);
  return <div style={{ ...base, opacity, ...style }}>{children}</div>;
};

export const FadeOut: React.FC<Wrap & Parameters<typeof useFadeOut>[0]> = ({ children, style, ...p }) => {
  const opacity = useFadeOut(p);
  return <div style={{ ...base, opacity, ...style }}>{children}</div>;
};

export const FadeSlide: React.FC<Wrap & Parameters<typeof useFadeSlide>[0]> = ({ children, style, ...p }) => {
  const s = useFadeSlide(p);
  return <div style={{ ...base, opacity: s.opacity, transform: s.transform, ...style }}>{children}</div>;
};

export const ScalePop: React.FC<Wrap & Parameters<typeof useScalePop>[0]> = ({ children, style, ...p }) => {
  const s = useScalePop(p);
  return <div style={{ ...base, opacity: s.opacity, transform: s.transform, ...style }}>{children}</div>;
};

export const DropSettle: React.FC<Wrap & Parameters<typeof useDropSettle>[0]> = ({ children, style, ...p }) => {
  const s = useDropSettle(p);
  return <div style={{ ...base, transform: s.transform, ...style }}>{children}</div>;
};

export const EnterAlong: React.FC<Wrap & Parameters<typeof useEnterAlong>[0]> = ({ children, style, ...p }) => {
  const s = useEnterAlong(p);
  return <div style={{ ...base, transform: s.transform, ...style }}>{children}</div>;
};

export const Pulse: React.FC<Wrap & Parameters<typeof usePulse>[0]> = ({ children, style, ...p }) => {
  const s = usePulse(p);
  return <div style={{ ...base, opacity: s.opacity, transform: s.transform, ...style }}>{children}</div>;
};

export const Flash: React.FC<Wrap & Parameters<typeof useFlash>[0]> = ({ children, style, ...p }) => {
  const opacity = useFlash(p);
  return <div style={{ ...base, opacity, ...style }}>{children}</div>;
};

export const Breathe: React.FC<Wrap & Parameters<typeof useBreathe>[0]> = ({ children, style, ...p }) => {
  const s = useBreathe(p);
  return <div style={{ ...base, opacity: s.opacity, transform: s.transform, ...style }}>{children}</div>;
};

export const Spin: React.FC<Wrap & Parameters<typeof useSpin>[0]> = ({ children, style, ...p }) => {
  const s = useSpin(p);
  return <div style={{ ...base, transform: s.transform, ...style }}>{children}</div>;
};

export const Sway: React.FC<Wrap & Parameters<typeof useSway>[0]> = ({ children, style, ...p }) => {
  const s = useSway(p);
  return <div style={{ ...base, transform: s.transform, ...style }}>{children}</div>;
};

export const Shift: React.FC<Wrap & Parameters<typeof useShift>[0]> = ({ children, style, ...p }) => {
  const s = useShift(p);
  return <div style={{ ...base, transform: s.transform, ...style }}>{children}</div>;
};

// Draw-on renders an SVG <g>; stroke-dasharray / stroke-dashoffset are inherited
// presentation properties, so child <path pathLength={1}> elements reveal together.
export const DrawOn: React.FC<{ children?: React.ReactNode } & Parameters<typeof useDrawOn>[0]> = ({ children, ...p }) => {
  const s = useDrawOn(p);
  return <g style={{ strokeDasharray: s.strokeDasharray, strokeDashoffset: s.strokeDashoffset }}>{children}</g>;
};

type StaggerProps = {
  children: React.ReactNode;
  step?: number;
  baseFrame?: number;
  order?: 'forward' | 'reverse';
};

export const Stagger: React.FC<StaggerProps> = ({ children, step = 6, baseFrame = 0, order = 'forward' }) => {
  const arr = React.Children.toArray(children) as React.ReactElement<{ startFrame?: number }>[];
  return (
    <>
      {arr.map((child, i) => {
        const idx = order === 'reverse' ? arr.length - 1 - i : i;
        return React.cloneElement(child, {
          key: i,
          startFrame: (child.props.startFrame ?? 0) + baseFrame + idx * step,
        });
      })}
    </>
  );
};
