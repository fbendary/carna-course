import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, IconCookingPan, IconCar, IconDeliveryBox, IconMealContainer, IconPlateRing } from '../ds';
import { kf, lin, seeded, wiggle } from '../anim';

const chaosIcons = [IconCookingPan, IconCar, IconDeliveryBox];

const ChaosItem: React.FC<{ f: number; i: number }> = ({ f, i }) => {
  const appear = 24 + i * 32;
  const op = kf(f, [appear, appear + 14], [0, 1]);
  const pop = kf(f, [appear, appear + 18], [0.4, 1]);
  const x = 1010 + seeded(i * 1.3) * 760;
  const y = 200 + seeded(i * 2.7) * 620;
  const jx = wiggle(f, 26 + (i % 5) * 4, 9, i);
  const jy = wiggle(f, 30 + (i % 4) * 5, 9, i * 0.5);
  const rot = wiggle(f, 40, 6, i) + (seeded(i * 4.1) * 16 - 8);
  const Icon = chaosIcons[i % chaosIcons.length];
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: op, transform: `translate(${jx}px, ${jy}px) scale(${pop}) rotate(${rot}deg)` }}>
      <Icon size={92} color={colors.plum} />
    </div>
  );
};

const Plate: React.FC<{ f: number; i: number }> = ({ f, i }) => {
  const appear = 456 + i * 24;
  const op = kf(f, [appear, appear + 16], [0, 1]);
  const pop = kf(f, [appear, appear + 22], [0.6, 1]);
  const bob = wiggle(f, 90, 4, i * 0.3);
  const warm = kf(f, [732 + i * 10, 760 + i * 10, 820 + i * 10], [0, 1, 0]);
  return (
    <div style={{ position: 'relative', opacity: op, transform: `translateY(${bob}px) scale(${pop})` }}>
      <IconPlateRing size={120} color={colors.plum} />
      <div style={{ position: 'absolute', inset: -16, borderRadius: '50%', background: colors.gold, opacity: warm * 0.5, filter: 'none' }} />
    </div>
  );
};

// Left: meal-prep "already waiting". Right: every-meal-from-scratch / takeaway chaos.
export const Scene04_Comparison: React.FC = () => {
  const f = useCurrentFrame();
  const divider = 1 - lin(f, [0, 24], [0, 1]);
  const leftIn = kf(f, [430, 470], [0, 1]);
  return (
    <SceneFrame>
      {/* right chaos */}
      <AbsoluteFill>
        {Array.from({ length: 11 }, (_, i) => (
          <ChaosItem key={i} f={f} i={i} />
        ))}
      </AbsoluteFill>

      {/* left calm */}
      <AbsoluteFill style={{ opacity: leftIn }}>
        <div style={{ position: 'absolute', left: 360, top: 300, transform: `scale(${kf(f, [430, 460], [0.7, 1])})` }}>
          <IconMealContainer size={170} color={colors.plum} />
        </div>
        <div style={{ position: 'absolute', left: 250, top: 560, width: 470, display: 'flex', flexWrap: 'wrap', gap: 28 }}>
          {Array.from({ length: 5 }, (_, i) => (
            <Plate key={i} f={f} i={i} />
          ))}
        </div>
      </AbsoluteFill>

      {/* divider */}
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <line x1={960} y1={140} x2={960} y2={940} stroke={colors.plumSubtle} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={divider} />
      </svg>

      {/* labels */}
      <div style={{ position: 'absolute', left: 0, width: 960, top: 150, textAlign: 'center', fontFamily: `${fonts.mono}, monospace`, fontSize: 26, letterSpacing: 6, textTransform: 'uppercase', color: colors.goldRich, opacity: kf(f, [470, 510], [0, 1]) }}>
        Already waiting
      </div>
      <div style={{ position: 'absolute', left: 960, width: 960, top: 150, textAlign: 'center', fontFamily: `${fonts.mono}, monospace`, fontSize: 26, letterSpacing: 6, textTransform: 'uppercase', color: colors.plumSubtle, opacity: kf(f, [60, 110], [0, 1]) }}>
        Every meal · every day
      </div>
    </SceneFrame>
  );
};
