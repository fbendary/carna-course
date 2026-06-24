import React from 'react';
import { AbsoluteFill } from 'remotion';
import { colors } from '../theme';
import { useDropSettle, useShift, useSway, useScalePop, useDrawOn } from '../motion';
import { GoldGlow } from './GoldGlow';
import type { AssetProps } from './AssetProps';

const seeded = (i: number, m: number) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * m;

/* MarkGoldGlowField — the sanctioned glow as a placeable layer (Scene 13). */
export const MarkGoldGlowField: React.FC<AssetProps & { rx?: number; ry?: number }> = ({ rx = 260, ry = 200, startFrame = 0 }) => (
  <svg width={600} height={600} viewBox="0 0 600 600" style={{ overflow: 'visible' }}>
    <GoldGlow cx={300} cy={300} rx={rx} ry={ry} startFrame={startFrame} mode="loop" />
  </svg>
);

const JunkItem: React.FC<{ x: number; y: number; startFrame: number; color: string }> = ({ x, y, startFrame, color }) => {
  const drop = useDropSettle({ startFrame, fromY: -260, spring: 'drop' });
  return (
    <g transform={`translate(${x} ${y})`}>
      <g style={{ transformBox: 'fill-box', transformOrigin: '50% 100%', transform: drop.transform }}>
        <rect x={-22} y={-22} width={44} height={44} rx={10} fill={color} />
      </g>
    </g>
  );
};

/* MarkFridge — empty fridge, junk drops onto shelves (Scene 07). */
export const MarkFridge: React.FC<AssetProps & { junkCount?: number; startFrame?: number }> = ({ junkCount = 4, color = colors.ink, startFrame = 0 }) => {
  const shelves = [330, 400, 470];
  const slots = [[230, 330], [370, 330], [230, 400], [370, 470]];
  return (
    <svg width={600} height={600} viewBox="0 0 600 600" style={{ overflow: 'visible' }}>
      <GoldGlow cx={300} cy={300} rx={250} ry={270} startFrame={startFrame} mode="loop" peakOpacity={0.5} />
      <rect x={160} y={70} width={280} height={470} rx={36} stroke={color} strokeWidth={6} fill={colors.cream} />
      <line x1={168} y1={250} x2={432} y2={250} stroke={color} strokeWidth={6} strokeLinecap="round" />
      {shelves.map((y) => (
        <line key={y} x1={188} y1={y} x2={412} y2={y} stroke={color} strokeWidth={3} strokeLinecap="round" />
      ))}
      <rect x={182} y={110} width={14} height={100} rx={7} fill={color} />
      <rect x={182} y={290} width={14} height={220} rx={7} fill={color} />
      {slots.slice(0, junkCount).map(([x, y], i) => (
        <JunkItem key={i} x={x} y={y - 24} startFrame={startFrame + 30 + i * 12} color={colors.plum} />
      ))}
    </svg>
  );
};

/* HeroShelfLayout — 3 shelves with injected items (Scenes 07/13). */
export const HeroShelfLayout: React.FC<AssetProps & { rows?: React.ReactNode[][] }> = ({ rows = [], color = colors.ink }) => {
  const ys = [180, 340, 500];
  return (
    <svg width={800} height={600} viewBox="0 0 800 600" style={{ overflow: 'visible' }}>
      {ys.map((y, r) => {
        const items = rows[r] ?? [];
        const n = Math.max(items.length, 1);
        return (
          <g key={r}>
            <line x1={80} y1={y} x2={720} y2={y} stroke={color} strokeWidth={6} strokeLinecap="round" />
            {items.map((node, c) => {
              const cx = 80 + (640 / n) * (c + 0.5);
              return (
                <g key={c} transform={`translate(${cx - 36} ${y - 76}) scale(1.5)`}>
                  {node}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

const RainSeg: React.FC<{ x: number; y: number; intensity: number }> = ({ x, y, intensity }) => (
  <line x1={x} y1={y} x2={x + 12} y2={y + 34} stroke={colors.plumSubtle} strokeWidth={6} strokeLinecap="round" opacity={0.2 + intensity * 0.6} />
);

/* HeroUmbrella — umbrella tilts over escalating rain (Scenes 10/12). */
export const HeroUmbrella: React.FC<AssetProps & { rainIntensity?: number; umbrella: React.ReactNode }> = ({ rainIntensity = 0.6, umbrella }) => {
  const sway = useSway({ mode: 'escalate', amplitude: 12, driver: rainIntensity });
  const visible = Math.round(rainIntensity * 40);
  return (
    <svg width={800} height={600} viewBox="0 0 800 600" style={{ overflow: 'visible' }}>
      <GoldGlow cx={400} cy={200} rx={230} ry={140} mode="loop" peakOpacity={0.5} />
      {Array.from({ length: visible }, (_, i) => (
        <RainSeg key={i} x={40 + seeded(i + 1, 720)} y={-40 + seeded(i + 7, 660)} intensity={rainIntensity} />
      ))}
      <g style={{ transformBox: 'view-box', transformOrigin: '400px 420px', transform: sway.transform }}>
        <g transform="translate(400 240) scale(11.25) translate(-24 -24)">{umbrella}</g>
      </g>
    </svg>
  );
};

const FoodItem: React.FC<{ x: number; y: number; rot: number; scale: number; startFrame: number; node: React.ReactNode }> = ({ x, y, rot, scale, startFrame, node }) => {
  const pop = useScalePop({ startFrame, fromScale: 0.4, spring: 'pop' });
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: pop.opacity, transform: `${pop.transform} rotate(${rot}deg) scale(${scale})`, transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
      {node}
    </div>
  );
};

/* PlateFoodEnvironment — escalating density of food + warm tint (Scene 11). */
export const PlateFoodEnvironment: React.FC<AssetProps & { density?: number; icons: React.ReactNode[]; startFrame?: number }> = ({ density = 1, icons, startFrame = 0 }) => {
  const count = Math.round(density * 24);
  return (
    <AbsoluteFill>
      {Array.from({ length: count }, (_, i) => (
        <FoodItem
          key={i}
          x={60 + seeded(i + 1, 1740)}
          y={60 + seeded(i + 5, 940)}
          rot={seeded(i + 9, 36) - 18}
          scale={1.2 + seeded(i + 3, 1.6)}
          startFrame={startFrame + i * 3}
          node={icons[i % icons.length]}
        />
      ))}
      <AbsoluteFill style={{ background: colors.gold, opacity: 0.1 * density }} />
    </AbsoluteFill>
  );
};

const StackBlock: React.FC<{ index: number; slot: number; health?: boolean; startFrame: number }> = ({ index, slot, health, startFrame }) => {
  const shift = useShift({ startFrame, from: index * 96, to: slot * 96, axis: 'y', spring: 'settle' });
  return (
    <g transform="translate(120 80)">
      <g style={{ transformBox: 'fill-box', transformOrigin: '50% 50%', transform: shift.transform }}>
        <rect width={360} height={80} rx={20} fill={health ? colors.gold : colors.plum} stroke={health ? colors.goldRich : colors.plumSubtle} strokeWidth={health ? 5 : 4} />
        <line x1={30} y1={40} x2={210} y2={40} stroke={health ? colors.goldRich : colors.creamMuted} strokeWidth={8} strokeLinecap="round" />
      </g>
    </g>
  );
};

/* MarkPriorityStack — health block pushed down + cropped (Scene 06). */
export const MarkPriorityStack: React.FC<AssetProps & { healthPosition?: number; startFrame?: number }> = ({ healthPosition = 4, startFrame = 0 }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg width={600} height={600} viewBox="0 0 600 600" style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id={`stack-${uid}`}>
          <rect x={100} y={64} width={400} height={488} />
        </clipPath>
      </defs>
      <g clipPath={`url(#stack-${uid})`}>
        <StackBlock index={0} slot={0} startFrame={startFrame} />
        <StackBlock index={1} slot={1} startFrame={startFrame} />
        <StackBlock index={2} slot={2} startFrame={startFrame} />
        <StackBlock index={3} slot={3} startFrame={startFrame} />
        <StackBlock index={1} slot={healthPosition + 1} health startFrame={startFrame} />
      </g>
    </svg>
  );
};

/* PlateSplitComparison — animated divider, left/right zones (Scene 04). */
export const PlateSplitComparison: React.FC<AssetProps & { left: React.ReactNode; right: React.ReactNode; startFrame?: number }> = ({
  left,
  right,
  accent = colors.plumSubtle,
  startFrame = 0,
}) => {
  const draw = useDrawOn({ startFrame, durationInFrames: 20 });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ left: 0, width: '50%', alignItems: 'center', justifyContent: 'center' }}>{left}</AbsoluteFill>
      <AbsoluteFill style={{ left: '50%', width: '50%', alignItems: 'center', justifyContent: 'center' }}>{right}</AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <line x1={960} y1={120} x2={960} y2={960} stroke={accent} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={draw.strokeDasharray} strokeDashoffset={draw.strokeDashoffset} />
      </svg>
    </AbsoluteFill>
  );
};
