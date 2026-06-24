import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, GoldGlow, IconChipBag, IconSodaCup, IconDonut, IconApple, IconBanana, IconGrapeCluster } from '../ds';
import { kf, lin, wiggle } from '../anim';

const shelfY = [320, 540, 760];
const cols = [760, 960, 1160];
const junk = [IconChipBag, IconSodaCup, IconDonut];
const produce = [IconApple, IconGrapeCluster, IconBanana];

// "keep processed snacks out, fill the kitchen with fruit & veg → the easy choice."
export const Scene13_ChangeEnvironment: React.FC = () => {
  const f = useCurrentFrame();
  const draw = (d: number) => 1 - lin(f, [d, d + 26], [0, 1]);
  const glow = kf(f, [432, 470], [0, 1]);
  return (
    <SceneFrame bleed>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <g style={{ opacity: glow }}>
          <GoldGlow cx={960} cy={540} rx={420} ry={300} startFrame={432} mode="loop" peakOpacity={0.5} />
        </g>
        {shelfY.map((y, i) => (
          <line key={i} x1={620} y1={y + 60} x2={1300} y2={y + 60} stroke={colors.ink} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(i * 8)} />
        ))}
      </svg>

      {shelfY.map((y, r) =>
        cols.map((x, c) => {
          const Junk = junk[(r + c) % junk.length];
          const Fresh = produce[(r + c) % produce.length];
          const jOut = kf(f, [(r * 3 + c) * 10, 130 + (r * 3 + c) * 10], [0, 1]);
          const junkX = x + jOut * 520;
          const junkOp = 1 - jOut;
          const pIn = kf(f, [156 + (r * 3 + c) * 12, 300 + (r * 3 + c) * 12], [0, 1]);
          const freshX = x - (1 - pIn) * 520;
          const bob = wiggle(f, 84, 4, r * 3 + c);
          return (
            <React.Fragment key={`${r}-${c}`}>
              <div style={{ position: 'absolute', left: junkX - 36, top: y - 16, opacity: junkOp }}>
                <Junk size={72} color={colors.plumSubtle} />
              </div>
              <div style={{ position: 'absolute', left: freshX - 36, top: y - 16 + bob, opacity: pIn }}>
                <Fresh size={72} color={colors.plum} />
              </div>
            </React.Fragment>
          );
        }),
      )}

      <div style={{ position: 'absolute', bottom: 130, width: '100%', textAlign: 'center', fontFamily: `${fonts.mono}, monospace`, fontSize: 30, letterSpacing: 7, textTransform: 'uppercase', color: colors.goldRich, opacity: kf(f, [432, 480], [0, 1]) }}>
        The easy choice
      </div>
    </SceneFrame>
  );
};
