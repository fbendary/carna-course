# Carna Course Video Animations

Video compositions built with [Remotion](https://www.remotion.dev/) for Carna course lessons.

## Setup

Everything is installed and ready to go. The project includes:

- **remotion** — core video library
- **@remotion/cli** — command-line tools
- **@remotion/bundler** — bundling for web/rendering
- **@remotion/renderer** — video rendering engine
- **@remotion/google-fonts** — Google Fonts integration
- **@remotion/shapes** — shape primitives (circles, rectangles, etc.)
- **@remotion/paths** — SVG path utilities
- **TypeScript** — for type-safe development

## Quick Start

### View in Remotion Studio (interactive editor)
```bash
npm start
```
Opens `http://localhost:3000` with a live editor where you can:
- Preview videos in real-time
- Adjust composition props
- Test animations
- See frame-by-frame playback

### Render a video file
```bash
npm run render
```
Outputs `out/video.mp4` (1920×1080, 5 seconds @ 30fps by default)

### List all compositions
```bash
npm run list-compositions
```
Shows all registered video compositions.

### Preview a specific composition
```bash
npm run preview
```

## Project Structure

```
videos/
  src/
    index.ts                 ← Register your compositions here
    MyComposition.tsx        ← Sample composition (edit/copy this)
  out/                       ← Video output directory
  remotion.config.ts         ← Remotion settings (codec, fps, duration)
  tsconfig.json              ← TypeScript config
  package.json
```

## Create a New Composition

1. Create a new `.tsx` file in `src/`, e.g. `src/IntroVideo.tsx`:

```tsx
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

export const IntroVideo: React.FC<{ title: string }> = ({ title }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#2E1530', color: '#FCF3E4' }}>
      <h1>{title}</h1>
    </AbsoluteFill>
  );
};
```

2. Register it in `src/index.ts`:

```tsx
import { IntroVideo } from './IntroVideo';

// Inside RemotionRoot:
<Composition
  id="IntroVideo"
  component={IntroVideo}
  durationInFrames={150}
  fps={30}
  width={1920}
  height={1080}
  defaultProps={{ title: 'My Video' }}
/>
```

3. Run `npm start` to see it live in the studio.

## Key Remotion Concepts

- **`useCurrentFrame()`** — Get the current frame number (0 to durationInFrames-1)
- **`interpolate()`** — Smoothly animate values across a frame range
- **`AbsoluteFill`** — Full-screen container (100% width/height)
- **`Composition`** — A renderable video (register in `src/index.ts`)
- **Props** — Pass data to your composition (title, color, etc.)

## Configuration

Edit `remotion.config.ts` to change:
- `setCodec('h264')` — video format
- `setDurationInFrames(150)` — total frames
- Frame range, GIF loops, etc.

## Rendering Output

By default, videos render to `out/` as MP4 files. You can:
- Render as WebM, GIF, or sequence of PNGs
- Change resolution, framerate, or quality
- Use the CLI or Remotion's batch API

## Resources

- [Remotion Docs](https://www.remotion.dev/docs)
- [API Reference](https://www.remotion.dev/api)
- [Examples](https://www.remotion.dev/docs/examples)
- [Discord Community](https://discord.com/invite/6VzzNDwUwV)

---

Ready to create some video magic! 🎬
