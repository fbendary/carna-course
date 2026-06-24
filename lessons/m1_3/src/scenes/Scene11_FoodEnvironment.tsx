import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SceneFrame, colors, IconBurger, IconSodaCup, IconChipBag, IconDonut } from '../ds';
import { kf, seeded, wiggle } from '../anim';

const icons = [IconBurger, IconSodaCup, IconChipBag, IconDonut];
const MAX = 42;

// "calorie-dense food was once scarce… today it's everywhere" — scarcity explodes
// into overwhelming abundance, warm tint closing in.
export const Scene11_FoodEnvironment: React.FC = () => {
  const f = useCurrentFrame();
  const tint = kf(f, [498, 820, 1140], [0, 0.1, 0.14]);
  return (
    <SceneFrame bleed>
      {Array.from({ length: MAX }, (_, i) => {
        const Icon = icons[i % icons.length];
        // first 3 items appear slowly (scarce); the rest burst in on "everywhere"
        const appear = i < 3 ? 30 + i * 64 : 498 + (i - 3) * 6;
        const op = kf(f, [appear, appear + 14], [0, 1]);
        const pop = kf(f, [appear, appear + 20], [0.3, 1]);
        const x = 70 + seeded(i * 1.7) * 1760;
        const y = 70 + seeded(i * 2.9) * 930;
        const sz = 64 + seeded(i * 3.3) * 92;
        const rot = seeded(i * 4.1) * 28 - 14;
        const fx = wiggle(f, 90 + (i % 6) * 8, 7, i);
        const fy = wiggle(f, 100 + (i % 5) * 7, 7, i * 0.7);
        const col = i % 2 === 0 ? colors.plum : colors.plumSubtle;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, opacity: op, transform: `translate(${fx}px, ${fy}px) scale(${pop}) rotate(${rot}deg)` }}>
            <Icon size={sz} color={col} />
          </div>
        );
      })}
      <AbsoluteFill style={{ background: colors.gold, opacity: tint }} />
    </SceneFrame>
  );
};
