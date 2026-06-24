import React from 'react';
import { AbsoluteFill } from 'remotion';

type Box = { children?: React.ReactNode; style?: React.CSSProperties; gap?: number };

export const Center: React.FC<Box> = ({ children, style }) => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', ...style }}>{children}</AbsoluteFill>
);

export const Row: React.FC<Box & { align?: React.CSSProperties['alignItems']; justify?: React.CSSProperties['justifyContent'] }> = ({
  children,
  style,
  gap = 0,
  align = 'center',
  justify = 'center',
}) => (
  <div style={{ display: 'flex', flexDirection: 'row', alignItems: align, justifyContent: justify, gap, ...style }}>
    {children}
  </div>
);

export const Column: React.FC<Box & { align?: React.CSSProperties['alignItems']; justify?: React.CSSProperties['justifyContent'] }> = ({
  children,
  style,
  gap = 0,
  align = 'center',
  justify = 'center',
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: align, justifyContent: justify, gap, ...style }}>
    {children}
  </div>
);

export const Grid: React.FC<Box & { columns?: number }> = ({ children, style, gap = 0, columns = 2 }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap, ...style }}>{children}</div>
);

export const Stack: React.FC<Box> = ({ children, style }) => (
  <div style={{ display: 'grid', placeItems: 'center', ...style }}>
    {React.Children.map(children, (c) => (
      <div style={{ gridArea: '1 / 1' }}>{c}</div>
    ))}
  </div>
);
