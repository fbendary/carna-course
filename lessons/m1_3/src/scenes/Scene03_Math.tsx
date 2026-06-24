import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, IconGroceryBag, IconMealContainer, GoldGlow } from '../ds';
import { kf, lin, wiggle } from '../anim';

const Term: React.FC<{ f: number; appear: number; icon?: React.ReactNode; value: number; phase: number; gold?: boolean }> = ({ f, appear, icon, value, phase, gold }) => {
  const op = kf(f, [appear, appear + 16], [0, 1]);
  const sc = kf(f, [appear, appear + 22], [0.7, 1]);
  const bob = wiggle(f, 80, 6, phase);
  const n = Math.round(lin(f, [appear, appear + 42], [0, value]));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: op, transform: `translateY(${bob}px) scale(${sc})`, position: 'relative' }}>
      {gold ? (
        <svg width={360} height={360} viewBox="0 0 360 360" style={{ position: 'absolute', top: -40, pointerEvents: 'none' }}>
          <GoldGlow cx={180} cy={180} rx={150} ry={150} startFrame={appear} mode="flash" peakOpacity={0.85} />
        </svg>
      ) : null}
      {icon ? <div style={{ width: 132, height: 132 }}>{icon}</div> : <div style={{ height: 132 }} />}
      <div style={{ fontFamily: `${fonts.mono}, monospace`, fontVariantNumeric: 'tabular-nums', fontSize: 104, color: gold ? colors.goldRich : colors.ink }}>
        {n} hr{value > 1 ? 's' : ''}
      </div>
    </div>
  );
};

const Op: React.FC<{ f: number; appear: number; glyph: string }> = ({ f, appear, glyph }) => {
  const op = kf(f, [appear, appear + 12], [0, 1]);
  const sc = kf(f, [appear, appear + 16], [0.4, 1]);
  return <div style={{ fontFamily: `${fonts.mono}, monospace`, fontSize: 88, color: colors.gold, opacity: op, transform: `scale(${sc})`, paddingBottom: 40 }}>{glyph}</div>;
};

// "an hour shopping (1) + two hours prep (2) = three hours a week (3)" — synced count-up.
export const Scene03_Math: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <SceneFrame>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
          <Term f={f} appear={0} icon={<IconGroceryBag size={132} color={colors.plum} />} value={1} phase={0} />
          <Op f={f} appear={150} glyph="+" />
          <Term f={f} appear={300} icon={<IconMealContainer size={132} color={colors.plum} />} value={2} phase={0.5} />
          <Op f={f} appear={410} glyph="=" />
          <Term f={f} appear={432} value={3} phase={0.25} gold />
        </div>
      </AbsoluteFill>
    </SceneFrame>
  );
};
