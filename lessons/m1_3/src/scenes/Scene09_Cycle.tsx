import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, GoldGlow, IconArrowUp, IconShield, IconArrowDown, IconRefreshLoop } from '../ds';
import { kf, lin } from '../anim';

const CX = 960;
const CY = 500;
const R = 240;
const ringPath = `M${CX} ${CY - R} A${R} ${R} 0 1 1 ${CX - 0.1} ${CY - R}`;

const nodes = [
  { x: CX, y: CY - R, appear: 60, Icon: IconArrowUp, label: 'Commit' },
  { x: CX + R, y: CY, appear: 250, Icon: IconShield, label: 'Resist' },
  { x: CX, y: CY + R, appear: 420, Icon: IconArrowDown, label: 'Slip' },
  { x: CX - R, y: CY, appear: 600, Icon: IconRefreshLoop, label: 'Repeat' },
];

// "commit, resist for weeks, then slip, back to old habits" — a loop that never stops.
export const Scene09_Cycle: React.FC = () => {
  const f = useCurrentFrame();
  const ringOp = kf(f, [60, 260], [0, 0.7]);
  const prog = (Math.max(0, f - 650) * 0.85) % 100;
  const dim = kf(f, [780, 860], [1, 0.55]);
  return (
    <SceneFrame bleed>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <GoldGlow cx={CX} cy={CY} rx={150} ry={150} mode="loop" peakOpacity={0.28} />
        <g style={{ opacity: dim }}>
          <path d={ringPath} fill="none" stroke={colors.plumSubtle} strokeWidth={4} strokeDasharray="2 16" strokeLinecap="round" opacity={ringOp} />
          {nodes.map((n, i) => {
            const sc = kf(f, [n.appear, n.appear + 22], [0, 1]);
            const op = kf(f, [n.appear, n.appear + 16], [0, 1]);
            return (
              <g key={i} transform={`translate(${n.x} ${n.y})`}>
                <g style={{ transformBox: 'fill-box', transformOrigin: '50% 50%', transform: `scale(${sc})`, opacity: op }}>
                  <circle r={62} fill={colors.cream} stroke={colors.plum} strokeWidth={5} />
                </g>
              </g>
            );
          })}
        </g>
        {f > 650 ? (
          <g style={{ offsetPath: `path('${ringPath}')`, offsetDistance: `${prog}%` } as React.CSSProperties}>
            <circle r={17} fill={colors.gold} opacity={0.3} />
            <circle r={11} fill={colors.goldRich} />
          </g>
        ) : null}
      </svg>

      {nodes.map((n, i) => {
        const op = kf(f, [n.appear + 6, n.appear + 22], [0, 1]) * (i === 3 ? dim : 1);
        return (
          <div key={i} style={{ position: 'absolute', left: n.x - 34, top: n.y - 46, opacity: op, textAlign: 'center', width: 68 }}>
            <n.Icon size={68} color={colors.plum} />
            <div style={{ fontFamily: `${fonts.mono}, monospace`, fontSize: 18, letterSpacing: 3, textTransform: 'uppercase', color: colors.plumSubtle, marginTop: 84, width: 120, marginLeft: -26 }}>{n.label}</div>
          </div>
        );
      })}
    </SceneFrame>
  );
};
