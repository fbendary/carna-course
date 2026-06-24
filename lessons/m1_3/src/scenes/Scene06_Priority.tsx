import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts } from '../ds';
import { kf, lin, wiggle } from '../anim';

const BX = 680;
const BW = 560;
const BH = 92;

const Block: React.FC<{ x: number; y: number; gold?: boolean; f: number; phase: number }> = ({ x, y, gold, f, phase }) => {
  const drift = wiggle(f, 120, 3, phase);
  return (
    <g transform={`translate(${x} ${y + drift})`}>
      <rect width={BW} height={BH} rx={20} fill={gold ? colors.gold : colors.plum} stroke={gold ? colors.goldRich : colors.plumSubtle} strokeWidth={gold ? 5 : 3} />
      <line x1={40} y1={BH / 2} x2={gold ? 260 : 230} y2={BH / 2} stroke={gold ? colors.goldRich : colors.creamMuted} strokeWidth={8} strokeLinecap="round" />
      {gold ? <circle cx={BW - 56} cy={BH / 2} r={14} fill={colors.goldRich} /> : null}
    </g>
  );
};

// "looking after health is worthwhile" → health sits high; "when life gets busy, it's the
// first thing we sacrifice" → priorities pile on and push it off the bottom.
export const Scene06_Priority: React.FC = () => {
  const f = useCurrentFrame();
  const plumYs = [250, 362, 474, 586];
  const plumAppear = [540, 605, 670, 735];
  const healthY = kf(f, [180, 540, 610, 680, 750, 836], [300, 300, 420, 540, 668, 980]);
  const uid = 'pri';
  return (
    <SceneFrame bleed>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <clipPath id={uid}>
            <rect x={640} y={190} width={640} height={580} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${uid})`}>
          <g style={{ opacity: kf(f, [180, 210], [0, 1]) }}>
            <Block x={BX} y={healthY} gold f={f} phase={0} />
          </g>
          {plumYs.map((ty, i) => {
            const y = kf(f, [plumAppear[i], plumAppear[i] + 26], [ty - 320, ty], (t) => 1 - Math.pow(1 - t, 3));
            const op = kf(f, [plumAppear[i], plumAppear[i] + 12], [0, 1]);
            return (
              <g key={i} style={{ opacity: op }}>
                <Block x={BX} y={y} f={f} phase={i + 1} />
              </g>
            );
          })}
        </g>
      </svg>

      <div style={{ position: 'absolute', top: 130, width: '100%', textAlign: 'center', fontFamily: `${fonts.mono}, monospace`, fontSize: 28, letterSpacing: 7, textTransform: 'uppercase', color: colors.goldRich, opacity: kf(f, [200, 250, 520, 560], [0, 1, 1, 0]) }}>
        Worth investing in
      </div>
      <div style={{ position: 'absolute', bottom: 150, width: '100%', textAlign: 'center', fontFamily: `${fonts.mono}, monospace`, fontSize: 28, letterSpacing: 7, textTransform: 'uppercase', color: colors.plumSubtle, opacity: kf(f, [560, 610], [0, 1]) }}>
        First to go
      </div>
    </SceneFrame>
  );
};
