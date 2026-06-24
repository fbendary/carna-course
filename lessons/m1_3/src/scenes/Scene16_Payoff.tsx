import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, IconFork, IconPlateRing } from '../ds';
import { kf, lin, wiggle } from '../anim';

const cardY = [300, 520, 740];
const plateY = Array.from({ length: 12 }, (_, i) => 150 + i * 70);

// "a handful of recipes → dozens of meals… you get to eat what you made."
export const Scene16_Payoff: React.FC = () => {
  const f = useCurrentFrame();
  const forkPop = kf(f, [942, 968], [0, 1]);
  return (
    <SceneFrame bleed>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {cardY.map((cy, j) =>
          plateY.slice(j * 4, j * 4 + 4).map((py, k) => {
            const idx = j * 4 + k;
            const d = 1 - lin(f, [240 + idx * 14, 240 + idx * 14 + 34], [0, 1]);
            return <path key={idx} d={`M520 ${cy} C760 ${cy} 1040 ${py} 1300 ${py}`} fill="none" stroke={colors.gold} strokeWidth={2.5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={d} opacity={0.8} />;
          }),
        )}
        {cardY.map((cy, j) => {
          const op = kf(f, [60 + j * 30, 90 + j * 30], [0, 1]);
          const sc = kf(f, [60 + j * 30, 100 + j * 30], [0.6, 1]);
          return (
            <g key={j} transform={`translate(380 ${cy})`}>
              <g style={{ transformBox: 'fill-box', transformOrigin: '50% 50%', transform: `scale(${sc})`, opacity: op }}>
                <rect x={-110} y={-70} width={220} height={140} rx={16} fill={colors.plum} />
                <line x1={-70} y1={-20} x2={70} y2={-20} stroke={colors.creamMuted} strokeWidth={6} strokeLinecap="round" />
                <line x1={-70} y1={10} x2={40} y2={10} stroke={colors.creamMuted} strokeWidth={6} strokeLinecap="round" />
                <line x1={-70} y1={40} x2={60} y2={40} stroke={colors.creamMuted} strokeWidth={6} strokeLinecap="round" />
              </g>
            </g>
          );
        })}
      </svg>

      {plateY.map((py, i) => {
        const appear = 240 + i * 14 + 34;
        const op = kf(f, [appear, appear + 16], [0, 1]);
        const sc = kf(f, [appear, appear + 20], [0.4, 1]);
        const bob = wiggle(f, 86, 4, i);
        return (
          <div key={i} style={{ position: 'absolute', left: 1300 - 36, top: py - 36 + bob, opacity: op, transform: `scale(${sc})` }}>
            <IconPlateRing size={72} color={colors.plum} />
          </div>
        );
      })}

      <div style={{ position: 'absolute', left: 0, width: '100%', bottom: 90, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: forkPop, transform: `scale(${0.6 + forkPop * 0.4})` }}>
        <IconFork size={92} color={colors.goldRich} />
        <div style={{ fontFamily: `${fonts.mono}, monospace`, fontSize: 26, letterSpacing: 6, textTransform: 'uppercase', color: colors.goldRich }}>An immediate reward</div>
      </div>
    </SceneFrame>
  );
};
