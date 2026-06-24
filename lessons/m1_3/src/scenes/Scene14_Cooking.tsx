import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts } from '../ds';
import { kf, lin, breathe } from '../anim';

// "Finally, there's cooking." — chapter lockup.
export const Scene14_Cooking: React.FC = () => {
  const f = useCurrentFrame();
  const numOp = kf(f, [0, 14], [0, 1]);
  const numY = kf(f, [0, 16], [12, 0]);
  const titleOp = kf(f, [8, 26], [0, 1]);
  const titleSc = kf(f, [8, 30], [0.9, 1]) * breathe(f, 80, 0.012);
  const dash = 1 - lin(f, [36, 60], [0, 1]);
  const ringScale = kf(f, [0, 150], [0.55, 1.35]);
  const ringOp = kf(f, [6, 34, 120, 200], [0, 0.4, 0.28, 0]);
  return (
    <SceneFrame>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <svg width={620} height={620} viewBox="0 0 620 620" style={{ position: 'absolute' }}>
          <circle cx={310} cy={310} r={210} fill="none" stroke={colors.gold} strokeWidth={2} opacity={ringOp} style={{ transformBox: 'view-box', transformOrigin: '310px 310px', transform: `scale(${ringScale})` }} />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
          <div style={{ opacity: numOp, transform: `translateY(${numY}px)`, fontFamily: `${fonts.mono}, monospace`, fontSize: 30, letterSpacing: 8, color: colors.goldRich }}>03</div>
          <div style={{ opacity: titleOp, transform: `scale(${titleSc})`, transformBox: 'fill-box', transformOrigin: '50% 100%', fontFamily: `${fonts.headline}, sans-serif`, fontWeight: 700, fontSize: 128, color: colors.ink, letterSpacing: '-0.02em' }}>
            COOKING.
          </div>
          <svg width={380} height={10} style={{ overflow: 'visible' }}>
            <line x1={0} y1={5} x2={380} y2={5} stroke={colors.gold} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={dash} />
          </svg>
        </div>
      </AbsoluteFill>
    </SceneFrame>
  );
};
