import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts } from '../ds';
import { kf, lin, seeded } from '../anim';

const canopy = 'M-150 0 Q-150 -150 0 -160 Q150 -150 150 0 Q112 -30 75 0 Q37 -30 0 0 Q-37 -30 -75 0 Q-112 -30 -150 0 Z';

// "expecting willpower alone is asking too much of it" — the umbrella is the wrong
// tool; strike it through, then pivot to "change your environment".
export const Scene12_WrongTool: React.FC = () => {
  const f = useCurrentFrame();
  const umbOp = kf(f, [0, 20, 330, 380], [0, 1, 1, 0]);
  const strike = 1 - lin(f, [110, 170], [0, 1]);
  const strikeOp = kf(f, [110, 130, 330, 380], [0, 1, 1, 0]);
  const shiftOp = kf(f, [360, 400], [0, 1]);
  const arrow = 1 - lin(f, [370, 430], [0, 1]);

  const drops = Array.from({ length: 90 }, (_, i) => {
    const speed = 16 + seeded(i * 2.3) * 8;
    const y = ((f * speed + seeded(i * 3.1) * 1300) % 1240) - 120;
    let x = seeded(i * 1.7) * 1980 + (y + 120) * 0.6 + f * 1.1;
    x = ((x % 2040) + 2040) % 2040 - 60;
    return <line key={i} x1={x} y1={y} x2={x - 26} y2={y + 30} stroke={colors.plumSubtle} strokeWidth={5} strokeLinecap="round" opacity={0.45 * umbOp + 0.2} />;
  });

  return (
    <SceneFrame bleed>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {drops}
        <g transform="translate(820 460) scale(1.1)" style={{ opacity: umbOp }}>
          <path d={canopy} fill={colors.cream} stroke={colors.ink} strokeWidth={6} strokeLinejoin="round" />
          <line x1={0} y1={-158} x2={0} y2={150} stroke={colors.ink} strokeWidth={6} strokeLinecap="round" />
          <path d="M0 150 Q0 178 -26 178 Q-44 178 -44 162" fill="none" stroke={colors.ink} strokeWidth={6} strokeLinecap="round" />
        </g>
        <line x1={650} y1={300} x2={1010} y2={640} stroke={colors.goldRich} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={strike} opacity={strikeOp} />

        {/* pivot: arrow toward a new strategy */}
        <g style={{ opacity: shiftOp }}>
          <line x1={760} y1={540} x2={1120} y2={540} stroke={colors.goldRich} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={arrow} />
          <path d="M1100 522 L1124 540 L1100 558" fill="none" stroke={colors.goldRich} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={kf(f, [420, 440], [0, 1])} />
        </g>
      </svg>

      <div style={{ position: 'absolute', bottom: 200, width: '100%', textAlign: 'center', fontFamily: `${fonts.mono}, monospace`, fontSize: 30, letterSpacing: 7, textTransform: 'uppercase', color: colors.goldRich, opacity: shiftOp }}>
        Change the environment
      </div>
    </SceneFrame>
  );
};
