import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts } from '../ds';
import { kf, lin } from '../anim';

const curve = 'M150 800 C520 790 720 660 980 520 S1540 280 1740 220';

// "cooking is a skill… it improves with practice" — a rising mastery curve.
export const Scene15_Skill: React.FC = () => {
  const f = useCurrentFrame();
  const axis = 1 - lin(f, [330, 370], [0, 1]);
  const draw = 1 - lin(f, [378, 774], [0, 1]);
  const progress = 1 - draw;
  const atTop = progress > 0.98;
  return (
    <SceneFrame bleed>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <line x1={150} y1={840} x2={1760} y2={840} stroke={colors.plumSubtle} strokeWidth={3} strokeLinecap="round" opacity={0.4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={axis} />
        <line x1={150} y1={840} x2={150} y2={200} stroke={colors.plumSubtle} strokeWidth={3} strokeLinecap="round" opacity={0.4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={axis} />
        <circle cx={150} cy={800} r={10} fill={colors.plum} opacity={kf(f, [360, 390], [0, 1])} />
        <path d={curve} fill="none" stroke={colors.ink} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw} />
        {progress > 0.01 ? (
          <g style={{ offsetPath: `path('${curve}')`, offsetDistance: `${progress * 100}%` } as React.CSSProperties}>
            <circle r={16} fill={colors.gold} opacity={0.35} />
            <circle r={10} fill={atTop ? colors.goldRich : colors.plum} />
          </g>
        ) : null}
      </svg>
      <div style={{ position: 'absolute', left: 220, top: 760, fontFamily: `${fonts.mono}, monospace`, fontSize: 24, letterSpacing: 5, textTransform: 'uppercase', color: colors.plumSubtle, opacity: kf(f, [380, 420], [0, 1]) }}>
        You are here
      </div>
      <div style={{ position: 'absolute', right: 200, top: 150, fontFamily: `${fonts.mono}, monospace`, fontSize: 30, letterSpacing: 6, textTransform: 'uppercase', color: colors.goldRich, opacity: kf(f, [740, 790], [0, 1]) }}>
        Improves with practice
      </div>
    </SceneFrame>
  );
};
