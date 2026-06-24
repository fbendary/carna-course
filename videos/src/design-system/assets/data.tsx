import React from 'react';
import { colors } from '../theme';
import { fonts } from '../fonts';
import { useScalePop, useDrawOn, useFadeSlide, useCountUp, useBreathe } from '../motion';
import type { AssetProps } from './AssetProps';

const headlineFamily = `${fonts.headline}, 'Plus Jakarta Sans', sans-serif`;
const monoFamily = `${fonts.mono}, 'DM Mono', monospace`;

type TitleProps = AssetProps & {
  lines: string | string[];
  fontSize?: number;
  align?: 'start' | 'middle';
  underline?: boolean;
  underlineWidth?: number;
};

export const DataSceneTitle: React.FC<TitleProps> = ({
  lines,
  fontSize = 120,
  align = 'middle',
  underline = true,
  underlineWidth = 340,
  color = colors.ink,
  accent = colors.gold,
  startFrame = 0,
}) => {
  const pop = useScalePop({ startFrame, fromScale: 0.92, spring: 'primary' });
  const draw = useDrawOn({ startFrame: startFrame + 20, durationInFrames: 18 });
  const arr = Array.isArray(lines) ? lines : [lines];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: align === 'middle' ? 'center' : 'flex-start', gap: 18, color }}>
      <div
        style={{
          opacity: pop.opacity,
          transform: pop.transform,
          transformBox: 'fill-box',
          transformOrigin: align === 'middle' ? '50% 100%' : '0% 100%',
          fontFamily: headlineFamily,
          fontWeight: 700,
          fontSize,
          letterSpacing: '-0.02em',
          lineHeight: 1.05,
          textAlign: align === 'middle' ? 'center' : 'left',
        }}
      >
        {arr.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
      {underline ? (
        <svg width={underlineWidth} height={8} style={{ overflow: 'visible' }}>
          <line
            x1={0}
            y1={4}
            x2={underlineWidth}
            y2={4}
            stroke={accent}
            strokeWidth={6}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={draw.strokeDasharray}
            strokeDashoffset={draw.strokeDashoffset}
          />
        </svg>
      ) : null}
    </div>
  );
};

export const DataChapterNumber: React.FC<AssetProps & { text: string }> = ({ text, color = colors.goldRich, startFrame = 0 }) => {
  const s = useFadeSlide({ startFrame, direction: 'up', distance: 8, durationInFrames: 12, spring: 'supporting' });
  return (
    <div style={{ opacity: s.opacity, transform: s.transform, fontFamily: monoFamily, fontSize: 28, letterSpacing: '2.5px', textTransform: 'uppercase', color }}>
      {text}
    </div>
  );
};

export const DataChapterMarker: React.FC<AssetProps & { chapter: string; title: string | string[]; align?: 'start' | 'middle' }> = ({
  chapter,
  title,
  align = 'middle',
  color = colors.ink,
  accent = colors.gold,
  startFrame = 0,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: align === 'middle' ? 'center' : 'flex-start', gap: 22 }}>
    <DataChapterNumber text={chapter} startFrame={startFrame} />
    <DataSceneTitle lines={title} startFrame={startFrame + 8} align={align} color={color} accent={accent} fontSize={96} />
  </div>
);

export const DataCounterNumber: React.FC<AssetProps & { target: number; from?: number; durationInFrames?: number; decimals?: number; unit?: string; caption?: string }> = ({
  target,
  from = 0,
  durationInFrames = 48,
  decimals = 0,
  unit,
  caption,
  color = colors.ink,
  startFrame = 0,
}) => {
  const value = useCountUp({ startFrame, from, target, durationInFrames, decimals });
  const pop = useScalePop({ startFrame, fromScale: 0.8, spring: 'pop' });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: pop.opacity, transform: pop.transform }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, fontFamily: monoFamily, fontVariantNumeric: 'tabular-nums', fontSize: 140, color }}>
        <span>{value}</span>
        {unit ? <span style={{ fontSize: 56, color: colors.goldRich }}>{unit}</span> : null}
      </div>
      {caption ? (
        <div style={{ fontFamily: monoFamily, fontSize: 28, letterSpacing: 2, textTransform: 'uppercase', color: colors.creamMuted }}>{caption}</div>
      ) : null}
    </div>
  );
};

export const DataLabel: React.FC<AssetProps & { text: string; fontSize?: number }> = ({ text, fontSize = 48, color = colors.ink, startFrame = 0 }) => {
  const s = useFadeSlide({ startFrame, direction: 'left', distance: 16, durationInFrames: 12, spring: 'supporting' });
  return <div style={{ opacity: s.opacity, transform: s.transform, fontFamily: monoFamily, fontSize, color }}>{text}</div>;
};

export const DataMathOperator: React.FC<AssetProps & { glyph?: 'plus' | 'equals' }> = ({ glyph = 'plus', accent = colors.gold, startFrame = 0 }) => {
  const pop = useScalePop({ startFrame, fromScale: 0.6, spring: 'pop' });
  return (
    <div style={{ opacity: pop.opacity, transform: pop.transform, fontFamily: monoFamily, fontSize: 72, fontWeight: 700, color: accent }}>
      {glyph === 'plus' ? '+' : '='}
    </div>
  );
};

export const DataClosingLine: React.FC<AssetProps & { text: string; fontSize?: number; underlineWidth?: number }> = ({
  text,
  fontSize = 68,
  underlineWidth = 760,
  color = colors.ink,
  accent = colors.gold,
  startFrame = 0,
}) => {
  const pop = useScalePop({ startFrame, fromScale: 0.96, spring: 'primary' });
  const breathe = useBreathe({});
  const draw = useDrawOn({ startFrame: startFrame + 20, durationInFrames: 18 });
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 16,
        opacity: pop.opacity * breathe.opacity,
        transform: `${pop.transform} ${breathe.transform}`,
        color,
      }}
    >
      <div style={{ fontFamily: headlineFamily, fontWeight: 700, fontSize, textAlign: 'center', letterSpacing: '-0.01em' }}>{text}</div>
      <svg width={underlineWidth} height={8} style={{ overflow: 'visible' }}>
        <line
          x1={0}
          y1={4}
          x2={underlineWidth}
          y2={4}
          stroke={accent}
          strokeWidth={5}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={draw.strokeDasharray}
          strokeDashoffset={draw.strokeDashoffset}
        />
      </svg>
    </div>
  );
};
