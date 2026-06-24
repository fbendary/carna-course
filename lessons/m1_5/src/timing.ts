import { FPS } from '../../../videos/src/design-system';
export { FPS } from '../../../videos/src/design-system';
export type SceneEntry = { key: string; name: string; durationInFrames: number };
export const SCENES: SceneEntry[] = [
  { key: 'hook', name: 'Hook — Chips vs Potatoes', durationInFrames: 398 },
  { key: 'bliss-point', name: 'Bliss Point Engineering', durationInFrames: 934 },
  { key: 'satiety-removal', name: 'Stripping Satiety Signals', durationInFrames: 1327 },
  { key: 'comparison', name: 'Whole vs Processed Comparison', durationInFrames: 744 },
  { key: 'children-targeting', name: 'Targeting Children', durationInFrames: 1411 },
  { key: 'food-deserts', name: 'Food Deserts & Low-Income Communities', durationInFrames: 1490 },
  { key: 'funded-science', name: 'Industry-Funded Science', durationInFrames: 1517 },
  { key: 'lean-washing', name: 'Lean Washing', durationInFrames: 1092 },
  { key: 'business-logic', name: "It's Just Business", durationInFrames: 996 },
  { key: 'coke-quote', name: 'Coca-Cola Growth Opportunity', durationInFrames: 444 },
  { key: 'problem-statement', name: "That's the Problem", durationInFrames: 310 },
  { key: 'fight-back', name: 'Fight Back', durationInFrames: 230 },
];
export const TOTAL_FRAMES = SCENES.reduce((sum, s) => sum + s.durationInFrames, 0);
