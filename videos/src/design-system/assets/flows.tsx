import React from 'react';
import { colors } from '../theme';
import { useDrawOn, usePathTravel, useLoopTravel, useScalePop } from '../motion';
import type { AssetProps } from './AssetProps';

const stroke = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };

/* FlowFanLines — one source fans N lines to icon plates (Scene 05). */
export const FlowFanLines: React.FC<AssetProps & { count?: number; icons?: React.ReactNode[]; startFrame?: number }> = ({
  count = 5,
  icons = [],
  color = colors.plum,
  accent = colors.gold,
  startFrame = 0,
}) => {
  const ends = Array.from({ length: count }, (_, i) => 48 + (count === 1 ? 72 : (i * 144) / (count - 1)));
  return (
    <svg width={1200} height={240} viewBox="0 0 1200 240" style={{ overflow: 'visible' }}>
      <rect x={64} y={96} width={96} height={48} rx={12} stroke={color} strokeWidth={3} {...stroke} />
      {ends.map((y, i) => {
        const d = useDrawOn({ startFrame: startFrame + 8 + i * 6, durationInFrames: 22 });
        return (
          <path key={i} d={`M160 120 Q600 ${(120 + y) / 2} 1040 ${y}`} stroke={color} strokeWidth={2.5} pathLength={1} strokeDasharray={d.strokeDasharray} strokeDashoffset={d.strokeDashoffset} {...stroke} />
        );
      })}
      {ends.map((y, i) => (
        <g key={i} transform={`translate(1040 ${y})`}>
          <circle r={26} stroke={accent} strokeWidth={2.5} fill={colors.cream} />
          {icons[i] ? <g transform="translate(-14 -14) scale(0.58)">{icons[i]}</g> : null}
        </g>
      ))}
    </svg>
  );
};

/* FlowBranchingLines — 2 sources branch to 3 shared plates (Scene 16). */
export const FlowBranchingLines: React.FC<AssetProps & { sourceIcons?: React.ReactNode[]; plateIcons?: React.ReactNode[]; startFrame?: number }> = ({
  sourceIcons = [],
  plateIcons = [],
  color = colors.plum,
  accent = colors.gold,
  startFrame = 0,
}) => {
  const sources = [80, 160];
  const plates = [56, 120, 184];
  let k = 0;
  return (
    <svg width={1200} height={240} viewBox="0 0 1200 240" style={{ overflow: 'visible' }}>
      {sources.map((sy, si) =>
        plates.map((py, pi) => {
          const d = useDrawOn({ startFrame: startFrame + 10 + k++ * 5, durationInFrames: 24 });
          return (
            <path key={`${si}-${pi}`} d={`M168 ${sy} C520 ${sy} 680 ${py} 1032 ${py}`} stroke={color} strokeWidth={2} pathLength={1} strokeDasharray={d.strokeDasharray} strokeDashoffset={d.strokeDashoffset} {...stroke} />
          );
        }),
      )}
      {sources.map((sy, si) => (
        <g key={si} transform={`translate(108 ${sy})`}>
          <rect x={-60} y={-30} width={120} height={60} rx={12} stroke={color} strokeWidth={3} fill={colors.cream} />
          {sourceIcons[si] ? <g transform="translate(-18 -18) scale(0.75)">{sourceIcons[si]}</g> : null}
        </g>
      ))}
      {plates.map((py, pi) => (
        <g key={pi} transform={`translate(1032 ${py})`}>
          <circle r={28} stroke={accent} strokeWidth={2.5} fill={colors.cream} />
          {plateIcons[pi] ? <g transform="translate(-16 -16) scale(0.66)">{plateIcons[pi]}</g> : null}
        </g>
      ))}
    </svg>
  );
};

/* FlowGrowthCurve — rising curve draws, gold marker travels to the end (Scene 15). */
export const FlowGrowthCurve: React.FC<AssetProps & { startFrame?: number }> = ({ color = colors.ink, accent = colors.gold, startFrame = 0 }) => {
  const d = useDrawOn({ startFrame, durationInFrames: 56 });
  const progress = 1 - d.strokeDashoffset;
  const travel = usePathTravel({ progress });
  const path = 'M96 180 C380 176 560 150 760 118 S1040 80 1104 72';
  return (
    <svg width={1200} height={240} viewBox="0 0 1200 240" style={{ overflow: 'visible' }}>
      <line x1={48} y1={192} x2={1152} y2={192} stroke={colors.plumSubtle} strokeWidth={2} opacity={0.35} strokeLinecap="round" />
      <path d={path} stroke={color} strokeWidth={4} pathLength={1} strokeDasharray={d.strokeDasharray} strokeDashoffset={d.strokeDashoffset} {...stroke} />
      <g style={{ offsetPath: `path('${path}')`, offsetDistance: travel.offsetDistance } as React.CSSProperties}>
        <circle r={9} fill={progress > 0.98 ? accent : color} />
      </g>
    </svg>
  );
};

/* FlowCycleLoop — 4 icon nodes, a dot loops the ring forever (Scene 09). */
export const FlowCycleLoop: React.FC<AssetProps & { icons?: React.ReactNode[]; loopDurationFrames?: number }> = ({
  icons = [],
  color = colors.plum,
  accent = colors.gold,
  loopDurationFrames = 180,
}) => {
  const nodes = [
    [300, 110],
    [490, 300],
    [300, 490],
    [110, 300],
  ];
  const ring = 'M300 110 A190 190 0 0 1 490 300 A190 190 0 0 1 300 490 A190 190 0 0 1 110 300 A190 190 0 0 1 300 110';
  const travel = useLoopTravel({ loopDurationFrames });
  return (
    <svg width={600} height={600} viewBox="0 0 600 600" style={{ overflow: 'visible' }}>
      <path d={ring} stroke={accent} strokeWidth={4} strokeDasharray="10 10" {...stroke} />
      {nodes.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={58} stroke={color} strokeWidth={5} fill={colors.cream} />
          {icons[i] ? <g transform="translate(-28 -28) scale(1.16)">{icons[i]}</g> : null}
        </g>
      ))}
      <g style={{ offsetPath: `path('${ring}')`, offsetDistance: travel.offsetDistance } as React.CSSProperties}>
        <circle r={10} fill={accent} />
      </g>
    </svg>
  );
};

/* FlowThreeRowSummary — 3 rows [icon → arrow → icon] + gold underline (Scene 18). */
export const FlowThreeRowSummary: React.FC<AssetProps & { rows?: { left: React.ReactNode; right: React.ReactNode }[]; startFrame?: number }> = ({
  rows = [],
  color = colors.plum,
  accent = colors.gold,
  startFrame = 0,
}) => {
  const ys = [56, 120, 184];
  const under = useDrawOn({ startFrame: startFrame + 60, durationInFrames: 22 });
  return (
    <svg width={1200} height={240} viewBox="0 0 1200 240" style={{ overflow: 'visible' }}>
      {ys.map((y, i) => {
        const arrow = useDrawOn({ startFrame: startFrame + 8 + i * 14, durationInFrames: 18 });
        return (
          <g key={i}>
            <g transform={`translate(220 ${y})`}>
              <circle r={24} stroke={color} strokeWidth={3} fill={colors.cream} />
              {rows[i]?.left ? <g transform="translate(-18 -18) scale(0.75)">{rows[i].left}</g> : null}
            </g>
            <line x1={256} y1={y} x2={944} y2={y} stroke={color} strokeWidth={3} pathLength={1} strokeDasharray={arrow.strokeDasharray} strokeDashoffset={arrow.strokeDashoffset} strokeLinecap="round" />
            <path d={`M932 ${y - 8} L944 ${y} L932 ${y + 8}`} stroke={color} strokeWidth={3} {...stroke} />
            <g transform={`translate(980 ${y})`}>
              <circle r={24} stroke={accent} strokeWidth={3} fill={colors.cream} />
              {rows[i]?.right ? <g transform="translate(-18 -18) scale(0.75)">{rows[i].right}</g> : null}
            </g>
          </g>
        );
      })}
      <line x1={200} y1={224} x2={1000} y2={224} stroke={accent} strokeWidth={4} pathLength={1} strokeDasharray={under.strokeDasharray} strokeDashoffset={under.strokeDashoffset} strokeLinecap="round" />
    </svg>
  );
};

/* FlowMathBuildRow — [icon+num] + [icon+num] = [icon+num] (Scene 03). */
export const FlowMathBuildRow: React.FC<AssetProps & { terms: { icon?: React.ReactNode; label: string; result?: boolean }[]; operators?: ('plus' | 'equals')[]; startFrame?: number }> = ({
  terms,
  operators = ['plus', 'equals'],
  color = colors.ink,
  accent = colors.gold,
  startFrame = 0,
}) => {
  const items: React.ReactNode[] = [];
  terms.forEach((t, i) => {
    const pop = useScalePop({ startFrame: startFrame + i * 24, fromScale: 0.7, spring: 'pop' });
    items.push(
      <div key={`t${i}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: pop.opacity, transform: pop.transform }}>
        {t.icon ? <div style={{ width: 64, height: 64 }}>{t.icon}</div> : null}
        <div style={{ fontFamily: 'monospace', fontSize: 56, color: t.result ? accent : color }}>{t.label}</div>
      </div>,
    );
    if (i < terms.length - 1) {
      const op = useScalePop({ startFrame: startFrame + i * 24 + 12, fromScale: 0.6, spring: 'pop' });
      items.push(
        <div key={`o${i}`} style={{ fontFamily: 'monospace', fontSize: 64, color: accent, opacity: op.opacity, transform: op.transform }}>
          {operators[i] === 'equals' ? '=' : '+'}
        </div>,
      );
    }
  });
  return <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>{items}</div>;
};
