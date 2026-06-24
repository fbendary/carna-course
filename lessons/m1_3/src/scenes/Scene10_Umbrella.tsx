import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import { SceneFrame, colors } from '../ds';

const seeded = (n: number) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};
const ease = (f: number, fr: number[], v: number[]) =>
  interpolate(f, fr, v, { easing: Easing.inOut(Easing.ease), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

const RAIN_MAX = 150;
const APEX_X = 960;
const APEX_Y = 250;
const RIM_Y = 470;
const HANDLE_Y = 640;

const canopyPath =
  'M740 470 Q740 270 960 252 Q1180 270 1180 470 Q1125 435 1070 470 Q1015 435 960 470 Q905 435 850 470 Q795 435 740 470 Z';
const ribTargets = [740, 850, 960, 1070, 1180];

export const Scene10_Umbrella: React.FC = () => {
  const f = useCurrentFrame();

  // narration-synced master curves
  const intensity = ease(f, [0, 150, 330, 510, 720, 900, 1302], [0, 0.1, 0.16, 0.5, 0.8, 1, 1]);
  const wind = ease(f, [330, 510, 810, 1100], [0, 0.35, 1.05, 1.05]);
  const invert = interpolate(f, [790, 875], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const draw = interpolate(f, [0, 46], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const tiltBase = ease(f, [0, 330, 510, 720, 810, 1000, 1302], [0, 0, -5, -12, -19, -25, -23]);
  const gust = Math.sin(f / 21) * intensity * 4 + Math.sin(f / 7) * intensity * 1.5;
  const tilt = tiltBase + gust;

  const storm = ease(f, [430, 760, 1100, 1302], [0, 0.14, 0.2, 0.17]);
  const captionOpacity = interpolate(f, [25, 70, 460, 540], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // rain
  const visible = Math.floor(intensity * RAIN_MAX);
  const drops: React.ReactNode[] = [];
  for (let i = 0; i < visible; i++) {
    const sx = seeded(i * 1.7) * 1980;
    const speed = 9 + intensity * 17 + seeded(i * 2.3) * 6;
    const y = ((f * speed + seeded(i * 3.1) * 1300) % 1260) - 120;
    const slant = 0.18 + wind * 0.85;
    let x = sx + (y + 120) * slant * 0.35 + f * wind * 1.1;
    x = ((x % 2040) + 2040) % 2040 - 60;
    const len = 16 + intensity * 26;
    drops.push(
      <line
        key={i}
        x1={x}
        y1={y}
        x2={x - len * slant}
        y2={y + len}
        stroke={colors.plumSubtle}
        strokeWidth={4 + intensity * 2}
        strokeLinecap="round"
        opacity={0.16 + intensity * 0.5}
      />,
    );
  }

  // wind streaks at peak
  const streaks: React.ReactNode[] = [];
  if (intensity > 0.6) {
    for (let i = 0; i < 8; i++) {
      const y = seeded(i * 5.2) * 1080;
      const x = ((f * (26 + i * 3) + seeded(i * 7.7) * 1920) % 2200) - 200;
      streaks.push(
        <line key={`s${i}`} x1={x} y1={y} x2={x + 220} y2={y + 26} stroke={colors.plumSubtle} strokeWidth={2} strokeLinecap="round" opacity={(intensity - 0.6) * 0.5} />,
      );
    }
  }

  const dashRevealed = { strokeDasharray: '1 1', strokeDashoffset: draw, pathLength: 1 as const };

  return (
    <SceneFrame>
      {/* storm darkening */}
      <AbsoluteFill style={{ background: colors.aubergine, opacity: storm }} />

      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {streaks}
        {drops}

        {/* umbrella — tilts about the handle base, bell can invert */}
        <g style={{ transformBox: 'view-box', transformOrigin: `${APEX_X}px ${HANDLE_Y}px`, transform: `rotate(${tilt}deg)` }}>
          <line x1={APEX_X} y1={APEX_Y} x2={APEX_X} y2={HANDLE_Y} stroke={colors.ink} strokeWidth={7} strokeLinecap="round" {...dashRevealed} />
          <path d={`M${APEX_X} ${HANDLE_Y} Q${APEX_X} ${HANDLE_Y + 28} ${APEX_X - 28} ${HANDLE_Y + 28} Q${APEX_X - 46} ${HANDLE_Y + 28} ${APEX_X - 46} ${HANDLE_Y + 12}`} stroke={colors.ink} strokeWidth={7} fill="none" strokeLinecap="round" {...dashRevealed} />

          {/* bell = canopy + ribs, flips on invert about the rim line */}
          <g style={{ transformBox: 'view-box', transformOrigin: `${APEX_X}px ${RIM_Y}px`, transform: `scaleY(${1 - invert * 1.78}) scaleX(${1 + invert * 0.12})` }}>
            <path d={canopyPath} stroke={colors.ink} strokeWidth={7} fill={colors.cream} strokeLinejoin="round" strokeLinecap="round" {...dashRevealed} />
            {ribTargets.map((rx, i) => (
              <line key={i} x1={APEX_X} y1={APEX_Y + 2} x2={rx} y2={RIM_Y} stroke={colors.ink} strokeWidth={4} strokeLinecap="round" {...dashRevealed} />
            ))}
          </g>
        </g>
      </svg>

      {/* anchor caption */}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 250 }}>
        <div style={{ opacity: captionOpacity, fontFamily: 'monospace', fontSize: 30, letterSpacing: 8, textTransform: 'uppercase', color: colors.goldRich }}>
          Willpower
        </div>
      </AbsoluteFill>
    </SceneFrame>
  );
};
