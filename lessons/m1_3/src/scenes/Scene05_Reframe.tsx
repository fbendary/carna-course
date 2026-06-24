import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, IconPlateRing, IconMealContainer } from '../ds';
import { kf, lin, breathe, wiggle } from '../anim';

const rows = [-3, -2, -1, 0, 1, 2, 3];
const FAN = 354;

// "less of a time cost, more of a time investment" → one small input, many returns.
export const Scene05_Reframe: React.FC = () => {
  const f = useCurrentFrame();
  const blockOp = kf(f, [0, 24], [0, 1]);
  const blockSc = kf(f, [0, 30], [0.6, 1]) * breathe(f, 100, 0.012);
  return (
    <SceneFrame bleed>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {rows.map((e, i) => {
          const py = 540 + e * 118;
          const d = 1 - lin(f, [FAN + i * 12, FAN + i * 12 + 32], [0, 1]);
          return <path key={i} d={`M620 540 Q960 ${(540 + py) / 2} 1320 ${py}`} stroke={colors.gold} strokeWidth={3} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={d} opacity={0.85} />;
        })}
      </svg>

      <div style={{ position: 'absolute', left: 420, top: 480, opacity: blockOp, transform: `scale(${blockSc})`, transformOrigin: 'center' }}>
        <div style={{ background: colors.plum, width: 200, height: 120, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <IconMealContainer size={84} color={colors.cream} />
        </div>
      </div>

      {rows.map((e, i) => {
        const py = 540 + e * 118;
        const appear = FAN + i * 12 + 26;
        const op = kf(f, [appear, appear + 16], [0, 1]);
        const sc = kf(f, [appear, appear + 22], [0.4, 1]);
        const bob = wiggle(f, 84, 5, i);
        return (
          <div key={i} style={{ position: 'absolute', left: 1320 - 56, top: py - 56, opacity: op, transform: `translateY(${bob}px) scale(${sc})` }}>
            <IconPlateRing size={112} color={colors.plum} />
          </div>
        );
      })}

      <div style={{ position: 'absolute', left: 380, top: 430, width: 280, textAlign: 'center', fontFamily: `${fonts.mono}, monospace`, fontSize: 26, letterSpacing: 6, textTransform: 'uppercase', color: colors.plumSubtle, opacity: kf(f, [30, 80], [0, 1]) }}>
        A little time
      </div>
      <div style={{ position: 'absolute', left: 1140, top: 250, width: 380, textAlign: 'center', fontFamily: `${fonts.mono}, monospace`, fontSize: 30, letterSpacing: 6, textTransform: 'uppercase', color: colors.goldRich, opacity: kf(f, [FAN + 50, FAN + 100], [0, 1]) }}>
        Much more back
      </div>
    </SceneFrame>
  );
};
