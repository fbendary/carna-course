export { M1_5Video } from './M1_5Video';
import { M1_5Video } from './M1_5Video';
import { TOTAL_FRAMES } from './timing';
export const m1_5Meta = {
  id: 'm1-5',
  component: M1_5Video,
  durationInFrames: TOTAL_FRAMES,
  fps: 60,
  width: 1920,
  height: 1080,
} as const;
