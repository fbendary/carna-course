import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, IconClock, IconCalendar, IconUmbrella, IconHouse, IconCookingPan, IconArrowUp } from '../ds';
import { kf, lin } from '../anim';

const rows = [
  { Left: IconClock, Right: IconCalendar, bl: 'Time', sl: 'Plan ahead' },
  { Left: IconUmbrella, Right: IconHouse, bl: 'Willpower', sl: 'Environment' },
  { Left: IconCookingPan, Right: IconArrowUp, bl: 'Cooking', sl: 'Practice' },
];
const ys = [300, 540, 780];

// "the barriers aren't really time, willpower or cooking — each has a lever."
export const Scene18_RealPicture: React.FC = () => {
  const f = useCurrentFrame();
  const under = 1 - lin(f, [732, 760], [0, 1]);
  return (
    <SceneFrame bleed>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {ys.map((y, i) => {
          const aDraw = 1 - lin(f, [432 + i * 50, 432 + i * 50 + 28], [0, 1]);
          return (
            <g key={i}>
              <line x1={780} y1={y} x2={1120} y2={y} stroke={colors.plum} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={aDraw} />
              <path d={`M1104 ${y - 14} L1126 ${y} L1104 ${y + 14}`} fill="none" stroke={colors.plum} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={kf(f, [432 + i * 50 + 24, 432 + i * 50 + 40], [0, 1])} />
            </g>
          );
        })}
        <line x1={560} y1={900} x2={1360} y2={900} stroke={colors.gold} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={under} />
      </svg>

      {rows.map((r, i) => {
        const y = ys[i];
        const bOp = kf(f, [i * 46, i * 46 + 22], [0, 1]);
        const sOp = kf(f, [432 + i * 50 + 26, 432 + i * 50 + 50], [0, 1]);
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: 560, top: y - 40, opacity: bOp, textAlign: 'center', width: 120, marginLeft: -60 }}>
              <r.Left size={80} color={colors.plum} />
              <div style={{ fontFamily: `${fonts.mono}, monospace`, fontSize: 18, letterSpacing: 3, textTransform: 'uppercase', color: colors.plumSubtle, marginTop: 8 }}>{r.bl}</div>
            </div>
            <div style={{ position: 'absolute', left: 1240, top: y - 40, opacity: sOp, textAlign: 'center', width: 160, marginLeft: -40 }}>
              <r.Right size={80} color={colors.goldRich} />
              <div style={{ fontFamily: `${fonts.mono}, monospace`, fontSize: 18, letterSpacing: 3, textTransform: 'uppercase', color: colors.goldRich, marginTop: 8 }}>{r.sl}</div>
            </div>
          </React.Fragment>
        );
      })}
    </SceneFrame>
  );
};
