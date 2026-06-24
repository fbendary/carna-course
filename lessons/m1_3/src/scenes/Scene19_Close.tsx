import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts } from '../ds';
import { kf, lin, breathe } from '../anim';

// "not about perfection — making the healthy choice the easy choice, one habit at a time."
export const Scene19_Close: React.FC = () => {
  const f = useCurrentFrame();
  const pre = kf(f, [10, 40, 120, 150], [0, 1, 1, 0]);
  const lineOp = kf(f, [140, 168], [0, 1]);
  const lineSc = kf(f, [140, 172], [0.96, 1]) * breathe(f, 90, 0.01);
  const dash = 1 - lin(f, [168, 192], [0, 1]);
  const subOp = kf(f, [210, 250], [0, 1]);
  return (
    <SceneFrame>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', opacity: pre, fontFamily: `${fonts.mono}, monospace`, fontSize: 32, letterSpacing: 8, textTransform: 'uppercase', color: colors.plumSubtle }}>
          Not about perfection
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: lineOp, transform: `scale(${lineSc})`, transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
          <div style={{ fontFamily: `${fonts.headline}, sans-serif`, fontWeight: 700, fontSize: 76, color: colors.ink, textAlign: 'center', letterSpacing: '-0.01em', maxWidth: 1400 }}>
            Make the healthy choice the easy choice.
          </div>
          <svg width={760} height={10} style={{ overflow: 'visible' }}>
            <line x1={0} y1={5} x2={760} y2={5} stroke={colors.gold} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={dash} />
          </svg>
          <div style={{ fontFamily: `${fonts.mono}, monospace`, fontSize: 26, letterSpacing: 6, textTransform: 'uppercase', color: colors.goldRich, opacity: subOp }}>
            One small habit at a time
          </div>
        </div>
      </AbsoluteFill>
    </SceneFrame>
  );
};
