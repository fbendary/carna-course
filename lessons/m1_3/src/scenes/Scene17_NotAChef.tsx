import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, IconPlateRing, IconFork } from '../ds';
import { kf, lin, breathe } from '../anim';

const toque = 'M-96 70 L-96 10 Q-130 10 -130 -30 Q-130 -80 -78 -76 Q-70 -120 0 -104 Q70 -120 78 -76 Q130 -80 130 -30 Q130 10 96 10 L96 70 Z';

// "you don't need to be a chef — just a few simple meals you can make."
export const Scene17_NotAChef: React.FC = () => {
  const f = useCurrentFrame();
  const hatOp = kf(f, [0, 18, 120, 160], [0, 1, 1, 0]);
  const hatSc = kf(f, [0, 22], [0.7, 1]) * breathe(f, 80, 0.012);
  const strike = 1 - lin(f, [54, 110], [0, 1]);
  const strikeOp = kf(f, [54, 74, 120, 160], [0, 1, 1, 0]);
  const plateOp = kf(f, [150, 180], [0, 1]);
  const plateSc = kf(f, [150, 184], [0.6, 1]);
  return (
    <SceneFrame bleed>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <g transform="translate(960 460)" style={{ opacity: hatOp }}>
          <g style={{ transformBox: 'fill-box', transformOrigin: '50% 100%', transform: `scale(${hatSc})` }}>
            <path d={toque} fill={colors.cream} stroke={colors.ink} strokeWidth={6} strokeLinejoin="round" />
            <line x1={-96} y1={44} x2={96} y2={44} stroke={colors.ink} strokeWidth={5} strokeLinecap="round" />
          </g>
        </g>
        <line x1={800} y1={330} x2={1120} y2={600} stroke={colors.goldRich} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={strike} opacity={strikeOp} />
      </svg>

      <div style={{ position: 'absolute', left: 0, width: '100%', top: 360, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: plateOp, transform: `scale(${plateSc})` }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <IconPlateRing size={240} color={colors.plum} />
          <div style={{ position: 'absolute' }}>
            <IconFork size={120} color={colors.goldRich} />
          </div>
        </div>
        <div style={{ fontFamily: `${fonts.mono}, monospace`, fontSize: 28, letterSpacing: 7, textTransform: 'uppercase', color: colors.goldRich }}>A few simple meals</div>
      </div>
    </SceneFrame>
  );
};
