import { BarriersVideo } from './BarriersVideo';
import { TOTAL_FRAMES, FPS } from './timing';

export { BarriersVideo } from './BarriersVideo';

export const barriersMeta = {
  id: 'm1-3-barriers',
  component: BarriersVideo,
  durationInFrames: TOTAL_FRAMES,
  fps: FPS,
  width: 1920,
  height: 1080,
} as const;
