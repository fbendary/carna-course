// Frame durations synced to the voiceover: 244.85s @ 60fps = 14,691 frames.
export const FPS = 60;

export type SceneEntry = { key: string; name: string; durationInFrames: number };

export const SCENES: SceneEntry[] = [
  { key: 's01', name: '01 · Hook', durationInFrames: 126 },
  { key: 's02', name: '02 · Objection', durationInFrames: 624 },
  { key: 's03', name: '03 · Math', durationInFrames: 564 },
  { key: 's04', name: '04 · Comparison', durationInFrames: 1032 },
  { key: 's05', name: '05 · Reframe', durationInFrames: 654 },
  { key: 's06', name: '06 · Priority', durationInFrames: 960 },
  { key: 's07', name: '07 · Planning Gap', durationInFrames: 1116 },
  { key: 's08', name: '08 · Willpower', durationInFrames: 216 },
  { key: 's09', name: '09 · Cycle', durationInFrames: 1140 },
  { key: 's10', name: '10 · Umbrella', durationInFrames: 1302 },
  { key: 's11', name: '11 · Food Environment', durationInFrames: 1140 },
  { key: 's12', name: '12 · Wrong Tool', durationInFrames: 696 },
  { key: 's13', name: '13 · Change Environment', durationInFrames: 1008 },
  { key: 's14', name: '14 · Cooking', durationInFrames: 126 },
  { key: 's15', name: '15 · Skill', durationInFrames: 978 },
  { key: 's16', name: '16 · Payoff', durationInFrames: 1086 },
  { key: 's17', name: '17 · Not a Chef', durationInFrames: 480 },
  { key: 's18', name: '18 · Real Picture', durationInFrames: 972 },
  { key: 's19', name: '19 · Close', durationInFrames: 471 },
];

export const TOTAL_FRAMES = SCENES.reduce((sum, s) => sum + s.durationInFrames, 0); // 14691
