import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SceneFrame, colors, IconApple, IconBanana, IconGrapeCluster, IconChipBag, IconSodaCup, IconBurger, IconDonut } from '../ds';
import { kf, lin, wiggle } from '../anim';

const produce = [IconApple, IconBanana, IconGrapeCluster, IconGrapeCluster, IconApple, IconBanana];
const junk = [IconChipBag, IconSodaCup, IconBurger, IconDonut, IconBurger, IconChipBag];
const cols = [840, 960, 1080];
const rowY = [330, 510, 690];
const slots = rowY.flatMap((y) => cols.map((x) => ({ x, y })));

export const Scene07_PlanningGap: React.FC = () => {
  const f = useCurrentFrame();
  const draw = 1 - lin(f, [0, 52], [0, 1]);
  const produceOp = kf(f, [288, 348, 585, 650], [0, 1, 1, 0]);
  return (
    <SceneFrame bleed>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <rect x={760} y={170} width={400} height={740} rx={34} fill={colors.cream} stroke={colors.ink} strokeWidth={6} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw} />
        <line x1={760} y1={420} x2={1160} y2={420} stroke={colors.ink} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lin(f, [30, 60], [0, 1])} />
        <line x1={760} y1={600} x2={1160} y2={600} stroke={colors.ink} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lin(f, [36, 66], [0, 1])} />
        <line x1={760} y1={780} x2={1160} y2={780} stroke={colors.ink} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lin(f, [42, 72], [0, 1])} />
        <rect x={788} y={250} width={16} height={120} rx={8} fill={colors.ink} opacity={1 - draw} />
      </svg>

      {/* healthy food — appears then fades when planning fails */}
      {slots.slice(0, 6).map((s, i) => {
        const Icon = produce[i];
        const bob = wiggle(f, 80, 4, i);
        return (
          <div key={`p${i}`} style={{ position: 'absolute', left: s.x - 40, top: s.y - 40, opacity: produceOp, transform: `translateY(${bob}px)` }}>
            <Icon size={80} color={colors.plum} />
          </div>
        );
      })}

      {/* convenience food — drops in and fills the empty fridge */}
      {slots.map((s, i) => {
        const Icon = junk[i % junk.length];
        const appear = 823 + i * 34;
        const op = kf(f, [appear, appear + 16], [0, 1]);
        const y = kf(f, [appear, appear + 28], [s.y - 220, s.y], (t) => 1 - Math.pow(1 - t, 3));
        const bob = wiggle(f, 70, 3, i);
        return (
          <div key={`j${i}`} style={{ position: 'absolute', left: s.x - 38, top: y - 38 + bob, opacity: op }}>
            <Icon size={76} color={colors.plum} />
          </div>
        );
      })}
    </SceneFrame>
  );
};
