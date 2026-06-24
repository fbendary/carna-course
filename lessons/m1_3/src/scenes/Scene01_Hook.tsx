import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts } from '../ds';
import { kf, lin, breathe } from '../anim';

// "Let's start with time." — title lands, gold clock-hand sweeps behind it.
export const Scene01_Hook: React.FC = () => {
  const f = useCurrentFrame();
  const op = lin(f, [0, 14], [0, 1]);
  const scale = kf(f, [0, 20], [0.9, 1]) * breathe(f, 80, 0.012);
  const dash = 1 - lin(f, [22, 46], [0, 1]);
  const sweep = lin(f, [8, 122], [-90, 290]);
  const sweepOp = kf(f, [8, 26, 104, 126], [0, 0.5, 0.5, 0]);
  return (
    <SceneFrame>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <svg width={560} height={560} viewBox="0 0 560 560" style={{ position: 'absolute' }}>
          <circle cx={280} cy={280} r={188} fill="none" stroke={colors.gold} strokeWidth={2} opacity={sweepOp * 0.4} />
          <g style={{ transformBox: 'view-box', transformOrigin: '280px 280px', transform: `rotate(${sweep}deg)` }}>
            <line x1={280} y1={280} x2={280} y2={96} stroke={colors.gold} strokeWidth={3} strokeLinecap="round" opacity={sweepOp} />
          </g>
        </svg>
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              opacity: op,
              transform: `scale(${scale})`,
              transformBox: 'fill-box',
              transformOrigin: '50% 100%',
              fontFamily: `${fonts.headline}, sans-serif`,
              fontWeight: 700,
              fontSize: 150,
              color: colors.ink,
              letterSpacing: '-0.02em',
            }}
          >
            TIME.
          </div>
          <svg width={280} height={10} style={{ overflow: 'visible' }}>
            <line x1={0} y1={5} x2={280} y2={5} stroke={colors.gold} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={dash} />
          </svg>
        </div>
      </AbsoluteFill>
    </SceneFrame>
  );
};
