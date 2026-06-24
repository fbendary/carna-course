import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, GoldGlow } from '../ds';
import { kf, lin, breathe } from '../anim';

const CX = 960;
const CY = 460;
const R = 200;

// "I don't have time" → clock hands race anxiously, then "break it down": they
// stop and the dial resolves into 3 highlighted hour-blocks. (scene start 2.1s)
export const Scene02_Objection: React.FC = () => {
  const f = useCurrentFrame();
  const appear = kf(f, [0, 22], [0, 1]);
  const grp = kf(f, [0, 22], [0.72, 1]) * breathe(f, 110, 0.01);

  // fast race for the first ~5.6s ("I don't have time"), then decelerate to rest
  const race = lin(f, [0, 336], [0, 336 * 15]);
  const settle = kf(f, [336, 470], [0, 150], (t) => 1 - Math.pow(1 - t, 3));
  const fast = race + settle;
  const slow = fast * 0.085;

  const lit = (i: number) => kf(f, [470 + i * 36, 512 + i * 36], [0, 1]);
  const ticks = Array.from({ length: 12 }, (_, i) => i);

  return (
    <SceneFrame>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: appear }}>
        <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
          <g style={{ transformBox: 'view-box', transformOrigin: `${CX}px ${CY}px`, transform: `scale(${grp})` }}>
            <GoldGlow cx={CX} cy={CY} rx={250} ry={250} mode="loop" peakOpacity={0.38} />
            <circle cx={CX} cy={CY} r={R} fill={colors.cream} stroke={colors.ink} strokeWidth={6} />
            {ticks.map((i) => {
              const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
              const long = i % 4 === 0;
              const isHour = i === 0 || i === 4 || i === 8;
              const r1 = R - (long ? 30 : 18);
              const r2 = R - 6;
              return (
                <line
                  key={i}
                  x1={CX + Math.cos(a) * r1}
                  y1={CY + Math.sin(a) * r1}
                  x2={CX + Math.cos(a) * r2}
                  y2={CY + Math.sin(a) * r2}
                  stroke={isHour ? colors.goldRich : colors.ink}
                  strokeWidth={long ? 6 : 3}
                  strokeLinecap="round"
                  opacity={isHour ? 0.35 + 0.65 * lit(i === 0 ? 0 : i === 4 ? 1 : 2) : 0.7}
                />
              );
            })}
            <line x1={CX} y1={CY} x2={CX} y2={CY - 96} stroke={colors.ink} strokeWidth={9} strokeLinecap="round" style={{ transformBox: 'view-box', transformOrigin: `${CX}px ${CY}px`, transform: `rotate(${slow}deg)` }} />
            <line x1={CX} y1={CY} x2={CX} y2={CY - 158} stroke={colors.plum} strokeWidth={5} strokeLinecap="round" style={{ transformBox: 'view-box', transformOrigin: `${CX}px ${CY}px`, transform: `rotate(${fast}deg)` }} />
            <circle cx={CX} cy={CY} r={10} fill={colors.ink} />
          </g>
        </svg>
        <div style={{ position: 'absolute', bottom: 210, fontFamily: `${fonts.mono}, monospace`, fontSize: 30, letterSpacing: 8, textTransform: 'uppercase', color: colors.goldRich, opacity: kf(f, [360, 410], [0, 1]) }}>
          Less than you think
        </div>
      </AbsoluteFill>
    </SceneFrame>
  );
};
